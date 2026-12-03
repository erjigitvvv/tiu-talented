"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Home, Settings, Trophy } from "lucide-react";
import { useTelegram } from "./TelegramProvider";

const AUTH_ROUTES = new Set(["/tma", "/login", "/register"]);

/**
 * Custom 3-person silhouette icon matching the uploaded group icon cleanly without watermarks.
 */
function TeamsGroupIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="6.5" cy="8.2" r="2.4" />
      <path d="M2.2 16.8c0-2.3 1.85-3.9 4.3-3.9 1.05 0 2 .32 2.75.88-1.15.86-1.92 2.08-2.15 3.57H2.2v-.55z" />
      <circle cx="17.5" cy="8.2" r="2.4" />
      <path d="M17.5 12.9c2.45 0 4.3 1.6 4.3 3.9v.55h-4.9c-.23-1.49-1-2.71-2.15-3.57.75-.56 1.7-.88 2.75-.88z" />
      <circle cx="12" cy="10" r="2.75" />
      <path d="M7.1 19.6c0-2.7 2.18-4.65 4.9-4.65s4.9 1.95 4.9 4.65v1.15H7.1V19.6z" />
    </svg>
  );
}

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
      icon: TeamsGroupIcon,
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

  const foundIndex = tabs.findIndex((t) => t.isActive);
  const activeIdx = foundIndex >= 0 ? foundIndex : 0;
  const ActiveIcon = tabs[activeIdx].icon;

  // 200%-wide SVG with curved U-notch centered at x=500 (of 1000).
  // Shifting by -(45 - activeIdx * 10)% aligns the notch directly under each of the 5 equal columns.
  const notchShiftPercent = -(45 - activeIdx * 10);
  const fabLeftPercent = activeIdx * 20 + 10;

  return (
    <div
      className="fixed bottom-5 inset-x-0 z-50 px-4 pointer-events-none"
      style={{
        bottom: "max(1.25rem, calc(env(safe-area-inset-bottom) + 0.5rem))",
      }}
    >
      <nav
        aria-label="Mini App asosiy navigatsiya"
        className="pointer-events-auto relative max-w-[392px] mx-auto h-[68px]"
      >
        {/* Sliding Curved-Notch Dark Floating Bar (Matching Uploaded FAB Reference) */}
        <div className="absolute inset-0 overflow-hidden rounded-[26px] shadow-[0_20px_44px_-8px_rgba(15,23,42,0.42)]">
          <svg
            viewBox="0 0 1000 68"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              transform: `translateX(${notchShiftPercent}%)`,
              transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="w-[200%] h-full block"
          >
            <path
              d="M 0 0 L 434 0 C 452 0 458 10 464 22 C 471 36 484 44 500 44 C 516 44 529 36 536 22 C 542 10 548 0 566 0 L 1000 0 L 1000 68 L 0 68 Z"
              fill="#0F172A"
            />
          </svg>
        </div>

        {/* Floating Royal-Blue Circular FAB Sitting Inside the Curved Notch */}
        <div
          aria-hidden="true"
          style={{
            left: `${fabLeftPercent}%`,
            transition: "left 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="pointer-events-none absolute -top-[20px] -translate-x-1/2 z-20 w-[52px] h-[52px] rounded-full bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white shadow-[0_12px_26px_rgba(37,99,235,0.55)] flex items-center justify-center ring-2 ring-white/25"
        >
          <ActiveIcon key={activeIdx} className="w-5 h-5 animate-tma-fab-pop" />
        </div>

        {/* 5 Interactive Tab Slots */}
        <div className="relative z-30 grid grid-cols-5 h-full">
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const active = idx === activeIdx;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                aria-current={active ? "page" : undefined}
                className="flex flex-col items-center justify-center h-full group"
              >
                <div
                  className={`flex items-center justify-center transition-all duration-300 ${
                    active
                      ? "opacity-0 scale-50 -translate-y-4 pointer-events-none"
                      : "text-slate-400 group-hover:text-white group-active:scale-90"
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                </div>
                <span
                  className={`text-[9px] leading-none tracking-tight whitespace-nowrap transition-all duration-300 ${
                    active
                      ? "mt-5 font-extrabold text-blue-300"
                      : "mt-1.5 font-semibold text-slate-400 group-hover:text-slate-200"
                  }`}
                >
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
