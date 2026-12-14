"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, X } from "lucide-react";
import TiuCoinIcon from "@/components/TiuCoinIcon";

export interface PushNotificationItem {
  id: string;
  type?: string;
  title: string;
  message: string;
  link?: string | null;
  isRead?: boolean;
  createdAt?: string;
}

const DISPLAY_DURATION_MS = 3200;
const EXIT_ANIMATION_MS = 280;
const POLL_INTERVAL_MS = 15000;
const SESSION_SEEN_KEY = "tiu_tma_seen_push_ids";

function readSeenFromSession(): Set<string> {
  try {
    const raw = sessionStorage.getItem(SESSION_SEEN_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function writeSeenToSession(ids: Set<string>) {
  try {
    const list = Array.from(ids).slice(-120);
    sessionStorage.setItem(SESSION_SEEN_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export default function TmaPushNotificationBanner() {
  const router = useRouter();
  const pathname = usePathname();
  const [queue, setQueue] = useState<PushNotificationItem[]>([]);
  const [active, setActive] = useState<PushNotificationItem | null>(null);
  const [closing, setClosing] = useState(false);
  const [firstName, setFirstName] = useState<string | null>(null);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const dismissCurrent = () => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setClosing(true);
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setActive(null);
      setClosing(false);
    }, EXIT_ANIMATION_MS);
  };

  // Dequeue next notification when idle
  useEffect(() => {
    if (!active && queue.length > 0) {
      const [next, ...rest] = queue;
      setQueue(rest);
      setClosing(false);
      setActive(next);
    }
  }, [active, queue]);

  // Auto-hide strictly after 3 seconds
  useEffect(() => {
    if (!active) return;

    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      dismissCurrent();
    }, DISPLAY_DURATION_MS);

    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [active]);

  // Poll /api/notifications + listen for custom instant push events
  useEffect(() => {
    seenIdsRef.current = readSeenFromSession();

    const enqueue = (items: PushNotificationItem[]) => {
      if (items.length === 0) return;
      setQueue((prev) => [...prev, ...items]);
    };

    const handleCustomPush = (event: Event) => {
      const custom = event as CustomEvent<PushNotificationItem>;
      if (!custom.detail?.title) return;
      const item: PushNotificationItem = {
        id: custom.detail.id || `local-${Date.now()}`,
        title: custom.detail.title,
        message: custom.detail.message || "",
        link: custom.detail.link || null,
        type: custom.detail.type || "SYSTEM",
      };
      enqueue([item]);
    };

    window.addEventListener("tma:push-notification", handleCustomPush);

    let cancelled = false;
    const isAuthScreen =
      pathname === "/tma" || pathname === "/login" || pathname === "/register";

    const poll = async () => {
      if (cancelled || isAuthScreen || document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/notifications", {
          cache: "no-store",
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data?.recipientFirstName === "string" && data.recipientFirstName) {
          setFirstName(data.recipientFirstName);
        }
        const list: PushNotificationItem[] = Array.isArray(data?.notifications)
          ? data.notifications
          : [];

        if (!initializedRef.current) {
          initializedRef.current = true;
          const now = Date.now();
          const freshArrivals: PushNotificationItem[] = [];

          for (const item of list) {
            const alreadySeen = seenIdsRef.current.has(item.id);
            seenIdsRef.current.add(item.id);
            const ageMs = item.createdAt
              ? now - new Date(item.createdAt).getTime()
              : Number.POSITIVE_INFINITY;
            if (!alreadySeen && !item.isRead && ageMs >= 0 && ageMs <= 12000) {
              freshArrivals.push(item);
            }
          }
          writeSeenToSession(seenIdsRef.current);
          if (freshArrivals.length > 0) {
            enqueue(freshArrivals.slice(0, 2));
          }
          return;
        }

        const newlyArrived: PushNotificationItem[] = [];
        for (const item of list) {
          if (!seenIdsRef.current.has(item.id)) {
            seenIdsRef.current.add(item.id);
            if (!item.isRead) {
              newlyArrived.push(item);
            }
          }
        }
        if (newlyArrived.length > 0) {
          writeSeenToSession(seenIdsRef.current);
          enqueue(newlyArrived.reverse());
        }
      } catch {
        // Ignore transient network errors
      }
    };

    poll();
    const interval = window.setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("tma:push-notification", handleCustomPush);
    };
  }, [pathname]);

  if (!active) return null;

  const handleOpen = () => {
    const targetLink = active.link;
    const notifId = active.id;
    dismissCurrent();

    if (notifId && !notifId.startsWith("local-")) {
      fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: notifId }),
      }).catch(() => {});
    }

    if (targetLink) {
      router.push(targetLink);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-3 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-24px)] max-w-md pointer-events-auto ${
        closing ? "animate-tma-push-out" : "animate-tma-push-in"
      }`}
    >
      <div
        onClick={handleOpen}
        className="relative overflow-hidden rounded-[22px] bg-white/92 backdrop-blur-2xl border border-white/95 shadow-[0_18px_40px_-8px_rgba(15,23,42,0.22),0_4px_14px_rgba(37,99,235,0.16)] p-3.5 pr-3 flex items-center gap-3 cursor-pointer active:scale-[0.985] transition-transform"
      >
        {active.type === "REWARD_REDEEMED" ||
        active.title.includes("TIU-Coin") ? (
          <TiuCoinIcon size={40} className="animate-tma-medallion-spin ring-2 ring-amber-400/70" />
        ) : (
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center flex-shrink-0">
            <Bell className="w-4.5 h-4.5 animate-tma-wave" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          {firstName && (
            <p className="text-[10px] font-extrabold text-[#1D4ED8] leading-tight mb-0.5 truncate">
              Salom, {firstName}! Sizga yangi xabar bor
            </p>
          )}
          <p className="text-xs font-extrabold text-slate-900 truncate">
            {active.title}
          </p>
          {active.message && (
            <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug mt-0.5">
              {active.message}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {active.link && (
            <ChevronRight className="w-4 h-4 text-[#2563EB]" />
          )}
          <button
            type="button"
            aria-label="Yopish"
            onClick={(e) => {
              e.stopPropagation();
              dismissCurrent();
            }}
            className="w-7 h-7 rounded-xl bg-slate-100/90 text-slate-500 hover:text-slate-800 flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3-second countdown progress bar */}
        <div
          key={active.id}
          aria-hidden="true"
          className="animate-tma-push-progress absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#60A5FA]"
        />
      </div>
    </div>
  );
}
