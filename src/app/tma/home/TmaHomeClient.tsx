"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  Bell,
  Building2,
  CheckCheck,
  ChevronRight,
  FileText,
  Settings,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";

export interface TmaNotificationItem {
  id: string;
  type: "ACHIEVEMENT" | "OPPORTUNITY" | "APPLICATION" | "TEAM";
  title: string;
  subtitle: string;
  href: string;
  createdAt: string;
}

interface TmaHomeClientProps {
  user: {
    id: string;
    role: "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN";
    firstName: string | null;
    fullName: string;
    faculty: string;
    groupName: string;
    gpa: number;
    totalPoints: number;
    avatarUrl: string | null;
  };
  stats: {
    totalPoints: number;
    gpa: number;
    approvedCount: number;
    pendingCount: number;
    applicationsCount: number;
  };
  featuredTeams: {
    id: string;
    name: string;
    category: string;
    faculty: string;
    avatarUrl: string | null;
    memberCount: number;
    achievementCount: number;
  }[];
  featuredOpportunities: {
    id: string;
    title: string;
    type: string;
    award: string | null;
    deadline: string;
  }[];
  notifications: TmaNotificationItem[];
}

export default function TmaHomeClient({
  user,
  stats,
  featuredTeams,
  featuredOpportunities,
  notifications,
}: TmaHomeClientProps) {
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  const displayName = user.firstName || user.fullName;
  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;
  const isAdmin = user.role !== "STUDENT";

  const handleNotificationClick = (item: TmaNotificationItem) => {
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setNotifOpen(false);
    router.push(item.href);
  };

  const quickSections = [
    {
      label: "Jamoalar",
      desc: "Loyiha guruhlari",
      href: "/tma/teams",
      icon: Users,
      accent: "from-[#2563EB] to-[#1D4ED8] text-white",
    },
    {
      label: "Iqtidorlilar",
      desc: "Top talabalar",
      href: "/tma/talents",
      icon: Trophy,
      accent: "from-blue-50 to-indigo-50 text-[#1D4ED8] border border-blue-100",
    },
    {
      label: "Tanlovlar",
      desc: "Grant va musobaqa",
      href: "/tma/opportunities",
      icon: Award,
      accent: "from-blue-50 to-indigo-50 text-[#1D4ED8] border border-blue-100",
    },
    {
      label: "Sozlamalar",
      desc: "Profil va tizim",
      href: "/tma/settings",
      icon: Settings,
      accent: "from-blue-50 to-indigo-50 text-[#1D4ED8] border border-blue-100",
    },
  ];

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-6 space-y-5">
      {/* 1. Native Mini App Top Header: Greeting with Animated Waving Hand + Notification Icon */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <Link
            href="/tma/settings"
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-base overflow-hidden shadow-[0_8px_18px_rgba(37,99,235,0.28)] ring-2 ring-white flex-shrink-0"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </Link>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 leading-tight">
              Salom, xush kelibsiz
            </p>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-1.5 truncate">
              <span className="truncate">{displayName}</span>
              <span
                className="animate-tma-wave text-xl leading-none flex-shrink-0"
                aria-hidden="true"
              >
                👋
              </span>
            </h1>
          </div>
        </div>

        {/* Circular Frosted Glass-Neumorphic Notification Button */}
        <button
          type="button"
          onClick={() => setNotifOpen(true)}
          aria-label="Bildirishnomalar"
          className="relative tma-neu-chip w-11 h-11 rounded-2xl flex items-center justify-center text-[#1D4ED8] flex-shrink-0"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white shadow-sm">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      {/* 2. Royal Blue Frosted Hero Metrics Card */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] p-5 text-white shadow-[0_18px_38px_-8px_rgba(37,99,235,0.45)] border border-white/25">
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-6 w-32 h-32 rounded-full bg-blue-300/20 blur-2xl" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <span className="tma-chip-glass inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>TIU Talented Profil</span>
              </span>
              <p className="text-xs font-semibold text-white/90 truncate pt-0.5">
                {user.faculty}
                {user.groupName && user.groupName !== "Biriktirilmagan"
                  ? ` • ${user.groupName}`
                  : ""}
              </p>
            </div>

            {isAdmin ? (
              <Link
                href="/dashboard/department"
                className="tma-chip-glass px-3 py-1.5 rounded-full hover:bg-white/25 text-[11px] font-extrabold transition-all flex-shrink-0 inline-flex items-center space-x-1"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bo&apos;lim paneli</span>
              </Link>
            ) : (
              <Link
                href="/dashboard/student/achievements"
                className="tma-chip-glass px-3 py-1.5 rounded-full hover:bg-white/25 text-[11px] font-extrabold transition-all flex-shrink-0"
              >
                + Yutuq qo&apos;shish
              </Link>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="tma-chip-glass rounded-2xl p-2.5 text-center">
              <div className="text-base sm:text-lg font-black leading-tight">
                {stats.totalPoints}
              </div>
              <div className="text-[9.5px] font-semibold text-blue-100 mt-0.5">
                Umumiy ball
              </div>
            </div>
            <div className="tma-chip-glass rounded-2xl p-2.5 text-center">
              <div className="text-base sm:text-lg font-black leading-tight">
                {stats.gpa > 0 ? stats.gpa.toFixed(2) : "—"}
              </div>
              <div className="text-[9.5px] font-semibold text-blue-100 mt-0.5">
                GPA
              </div>
            </div>
            <div className="tma-chip-glass rounded-2xl p-2.5 text-center">
              <div className="text-base sm:text-lg font-black leading-tight">
                {stats.approvedCount}
              </div>
              <div className="text-[9.5px] font-semibold text-blue-100 mt-0.5">
                Tasdiqlangan
              </div>
            </div>
            <div className="tma-chip-glass rounded-2xl p-2.5 text-center">
              <div className="text-base sm:text-lg font-black leading-tight">
                {stats.applicationsCount}
              </div>
              <div className="text-[9.5px] font-semibold text-blue-100 mt-0.5">
                Arizalar
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Quick Sections Grid */}
      <section className="grid grid-cols-2 gap-3">
        {quickSections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Link
              key={sec.href}
              href={sec.href}
              className="tma-glass-card rounded-[24px] p-4 flex items-center space-x-3 transition-transform active:scale-[0.98]"
            >
              <div
                className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${sec.accent} flex items-center justify-center flex-shrink-0 shadow-sm`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                  {sec.label}
                </div>
                <div className="text-[10.5px] text-slate-500 truncate">
                  {sec.desc}
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* 4. Featured Teams Preview */}
      {featuredTeams.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold text-slate-900">
              Faol Jamoalar
            </h2>
            <Link
              href="/tma/teams"
              className="text-xs font-bold text-[#1D4ED8] inline-flex items-center space-x-0.5 hover:underline"
            >
              <span>Barchasi</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {featuredTeams.map((team) => (
              <Link
                key={team.id}
                href={`/tma/teams/${team.id}`}
                className="tma-glass-card rounded-[22px] p-3 flex items-center justify-between gap-3 transition-transform active:scale-[0.99]"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-white overflow-hidden flex-shrink-0 shadow-xs">
                    {team.avatarUrl ? (
                      <img
                        src={team.avatarUrl}
                        alt={team.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#2563EB]">
                        <Users className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                      {team.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {team.category} • {team.memberCount} a&apos;zo •{" "}
                      {team.achievementCount} yutuq
                    </p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-xl bg-blue-50/90 text-[#1D4ED8] flex items-center justify-center flex-shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 5. Active Opportunities Preview */}
      {featuredOpportunities.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold text-slate-900">
              Ochiq Tanlovlar va Grantlar
            </h2>
            <Link
              href="/tma/opportunities"
              className="text-xs font-bold text-[#1D4ED8] inline-flex items-center space-x-0.5 hover:underline"
            >
              <span>Barchasi</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {featuredOpportunities.map((opp) => (
              <Link
                key={opp.id}
                href={`/tma/opportunities/${opp.id}`}
                className="tma-glass-card rounded-[22px] p-3.5 flex items-center justify-between gap-3 transition-transform active:scale-[0.99]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase">
                      {opp.type}
                    </span>
                    <span className="text-[10.5px] text-slate-400 font-medium">
                      {new Date(opp.deadline).toLocaleDateString("uz-UZ")}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                    {opp.title}
                  </h3>
                  {opp.award && (
                    <p className="text-[11px] font-semibold text-emerald-700 truncate">
                      {opp.award}
                    </p>
                  )}
                </div>
                <div className="w-8 h-8 rounded-xl bg-blue-50/90 text-[#1D4ED8] flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Animated Notifications Drawer / Modal */}
      {notifOpen && (
        <div
          onClick={() => setNotifOpen(false)}
          className="fixed inset-0 z-[60] bg-slate-900/45 backdrop-blur-md flex items-start sm:items-center justify-center p-3 pt-6 sm:p-4 animate-tma-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tma-glass-card w-full max-w-md rounded-[28px] p-5 space-y-4 max-h-[82vh] flex flex-col animate-tma-notif-open"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shadow-sm">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Bildirishnomalar
                  </h3>
                  <p className="text-[10.5px] text-slate-500">
                    Bosing va tegishli bo&apos;limga o&apos;ting
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Yopish"
                className="tma-neu-chip w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-0.5 flex-1">
              {notifications.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Hozircha yangi bildirishnomalar yo&apos;q.
                </div>
              ) : (
                notifications.map((item, idx) => {
                  const isRead = readIds.includes(item.id);
                  const badgeLabel =
                    item.type === "ACHIEVEMENT"
                      ? "Yutuq"
                      : item.type === "APPLICATION"
                      ? "Ariza"
                      : item.type === "TEAM"
                      ? "Jamoa"
                      : "Tanlov";

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      style={{ animationDelay: `${idx * 55}ms` }}
                      className={`tma-neu-chip w-full text-left rounded-2xl p-3.5 space-y-1.5 animate-tma-fade-up transition-transform active:scale-[0.985] ${
                        !isRead ? "border-l-4 border-l-[#2563EB]" : "opacity-75"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="tma-chip-dark px-2 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-wider">
                          {badgeLabel}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {new Date(item.createdAt).toLocaleDateString("uz-UZ")}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-slate-900 line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#1D4ED8] flex-shrink-0" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => setReadIds(notifications.map((n) => n.id))}
                className="tma-royal-btn w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Barchasini o&apos;qilgan deb belgilash</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
