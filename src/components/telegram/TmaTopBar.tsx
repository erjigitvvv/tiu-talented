"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { useTelegram } from "./TelegramProvider";

interface MiniUser {
  id: string;
  role: "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN";
  profile?: {
    fullName?: string;
    avatarUrl?: string | null;
    totalPoints?: number;
  } | null;
}

export default function TmaTopBar() {
  const { isMiniApp } = useTelegram();
  const pathname = usePathname();
  const [user, setUser] = useState<MiniUser | null>(null);

  const hideTopBar = pathname === "/tma" || pathname === "/tma/home";

  useEffect(() => {
    if (!isMiniApp || hideTopBar) return;
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setUser(data?.user ?? null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isMiniApp, hideTopBar, pathname]);

  if (!isMiniApp || hideTopBar) {
    return null;
  }

  const homeHref = "/tma/home";

  const fullName = user?.profile?.fullName || "Talaba";
  const shortName = fullName.split(" ")[0] || "Talaba";
  const points = user?.profile?.totalPoints ?? 0;

  return (
    <header className="sticky top-0 z-40 h-14 px-3.5 sm:px-6 bg-white border-b-[3px] border-slate-950 shadow-[0_4px_0_#0f172a]">
      <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-2">
        <Link href={homeHref} className="flex items-center space-x-2">
          <img
            src="/images/tiu-talents-logo.jpg"
            alt="TIU Talents"
            className="h-8 w-auto object-contain mix-blend-multiply"
          />
          <span className="font-pixel text-sm font-bold tracking-wider text-slate-950">
            TIU PIXEL
          </span>
        </Link>

        {user ? (
          <Link
            href="/tma/settings"
            className="tma-neu-chip flex items-center space-x-2 py-1 pl-1.5 pr-2.5"
          >
            <div className="w-7 h-7 bg-tiu-900 text-white flex items-center justify-center text-xs font-pixel font-bold overflow-hidden border-2 border-slate-950">
              {user.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                shortName.charAt(0).toUpperCase()
              )}
            </div>
            <span className="font-pixel text-xs font-bold text-slate-950 max-w-[90px] truncate">
              {shortName}
            </span>
            {user.role === "STUDENT" && (
              <span className="inline-flex items-center space-x-1 text-[11px] font-pixel font-bold text-slate-950 bg-amber-300 px-1.5 py-0.5 border-2 border-slate-950">
                <Trophy className="w-3 h-3 text-slate-950" />
                <span>{points}</span>
              </span>
            )}
          </Link>
        ) : (
          <Link
            href="/tma"
            className="tma-royal-btn px-3.5 py-1.5 text-xs font-bold"
          >
            KIRISH
          </Link>
        )}
      </div>
    </header>
  );
}
