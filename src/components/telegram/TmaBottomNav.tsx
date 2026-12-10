"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Home, Settings, Trophy, Users } from "lucide-react";
import { useTelegram } from "./TelegramProvider";

const AUTH_ROUTES = new Set(["/tma", "/login", "/register"]);

export default function TmaBottomNav() {
  const { isMiniApp, lang } = useTelegram();
  const pathname = usePathname();

  if (!isMiniApp || AUTH_ROUTES.has(pathname)) {
    return null;
  }

  const isRu = lang === "ru";

  const tabs = [
    {
      label: isRu ? "Главная" : "Asosiy",
      href: "/tma/home",
      icon: Home,
      isActive: pathname === "/tma/home",
    },
    {
      label: isRu ? "Команды" : "Jamoalar",
      href: "/tma/teams",
      icon: Users,
      isActive:
        pathname.startsWith("/tma/teams") || pathname.startsWith("/teams"),
    },
    {
      label: isRu ? "Таланты" : "Iqtidor",
      href: "/tma/talents",
      icon: Trophy,
      isActive:
        pathname.startsWith("/tma/talents") || pathname.startsWith("/talents"),
    },
    {
      label: isRu ? "Конкурсы" : "Tanlov",
      href: "/tma/opportunities",
      icon: Award,
      isActive:
        pathname.startsWith("/tma/opportunities") ||
        pathname.startsWith("/opportunities") ||
        pathname.startsWith("/dashboard/student/opportunities"),
    },
    {
      label: isRu ? "Настройки" : "Sozlama",
      href: "/tma/settings",
      icon: Settings,
      isActive: pathname.startsWith("/tma/settings"),
    },
  ];

  return (
    <div
      className="fixed bottom-4 inset-x-0 z-50 px-3 pointer-events-none"
      style={{
        bottom: "max(1rem, calc(env(safe-area-inset-bottom) + 0.5rem))",
      }}
    >
      <nav
        aria-label="Mini App asosiy navigatsiya"
        className="pointer-events-auto max-w-[410px] mx-auto bg-slate-950 border-[3px] border-slate-950 shadow-[5px_5px_0_#1d4ed8] p-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={tab.isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-2 px-1 transition-all border-2 ${
                  tab.isActive
                    ? "bg-amber-400 text-slate-950 border-white shadow-[2px_2px_0_#2563eb] -translate-y-1"
                    : "bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 mb-1" />
                <span className="font-pixel text-[10px] font-bold leading-none tracking-wide truncate max-w-full">
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
