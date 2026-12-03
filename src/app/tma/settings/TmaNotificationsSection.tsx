"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  UserPlus,
  XCircle,
} from "lucide-react";
import { TmaLanguage } from "@/components/telegram/TelegramProvider";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${day}.${month} ${hh}:${mm}`;
}

export default function TmaNotificationsSection({
  lang,
  onBack,
  onOpenTeam,
  onUnreadChange,
}: {
  lang: TmaLanguage;
  onBack: () => void;
  onOpenTeam: () => void;
  onUnreadChange: (count: number) => void;
}) {
  const isRu = lang === "ru";
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (res.ok) {
        setItems(Array.isArray(data.notifications) ? data.notifications : []);
        onUnreadChange(typeof data.unreadCount === "number" ? data.unreadCount : 0);
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [onUnreadChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    }).catch(() => {});
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    onUnreadChange(0);
  };

  const markOneRead = async (id: string) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
    setItems((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      onUnreadChange(next.filter((n) => !n.isRead).length);
      return next;
    });
  };

  return (
    <div
      key="settings-notifications"
      className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isRu ? "Настройки" : "Sozlamalar"}</span>
        </button>

        {items.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="tma-neu-chip px-3 py-2 rounded-2xl text-[11px] font-extrabold text-[#1D4ED8] inline-flex items-center space-x-1"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{isRu ? "Прочитать все" : "Barchasini o'qish"}</span>
          </button>
        )}
      </div>

      <div>
        <h1 className="font-sans text-xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <Bell className="w-5 h-5 text-[#2563EB]" />
          <span>{isRu ? "Уведомления" : "Xabarnomalar"}</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {isRu
            ? "Запросы в команду и ответы капитанов"
            : "Jamoa so'rovlari va sardor javoblari"}
        </p>
      </div>

      {loading ? (
        <div className="tma-glass-card rounded-[26px] p-8 text-center text-xs font-semibold text-slate-500">
          {isRu ? "Загрузка..." : "Yuklanmoqda..."}
        </div>
      ) : items.length === 0 ? (
        <div className="tma-glass-card rounded-[26px] p-8 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-semibold text-slate-500">
            {isRu ? "Пока нет уведомлений" : "Hozircha xabarnomalar yo'q"}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const Icon =
              item.type === "TEAM_JOIN_APPROVED"
                ? CheckCircle2
                : item.type === "TEAM_JOIN_REJECTED"
                ? XCircle
                : UserPlus;
            const iconColor =
              item.type === "TEAM_JOIN_APPROVED"
                ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                : item.type === "TEAM_JOIN_REJECTED"
                ? "text-red-600 bg-red-50 border-red-100"
                : "text-[#2563EB] bg-blue-50 border-blue-100";

            const isTeamRequest = item.type === "TEAM_JOIN_REQUEST";

            const body = (
              <div
                className={`tma-glass-card rounded-[22px] p-3.5 flex items-start gap-3 transition-all ${
                  !item.isRead ? "ring-1 ring-[#2563EB]/30 bg-blue-50/40" : ""
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${iconColor}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {item.title}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 flex-shrink-0">
                      {formatTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 leading-relaxed">
                    {item.message}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
              </div>
            );

            if (isTeamRequest) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markOneRead(item.id);
                    onOpenTeam();
                  }}
                  className="w-full text-left"
                >
                  {body}
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.link || "/dashboard/student/applications"}
                onClick={() => markOneRead(item.id)}
                className="block"
              >
                {body}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
