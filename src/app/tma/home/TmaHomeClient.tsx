"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Bell,
  Building2,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Circle,
  FileText,
  Medal,
  Settings,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { GamificationSummary } from "@/lib/gamification";
import TiuCoinIcon from "@/components/TiuCoinIcon";
import TierBadgeIcon, { StudentTierPill } from "@/components/TierBadgeIcon";

export interface TmaNotificationItem {
  id: string;
  type: "ACHIEVEMENT" | "OPPORTUNITY" | "APPLICATION" | "TEAM";
  title: string;
  subtitle: string;
  href: string;
  createdAt: string;
}

interface TmaHomeClientProps {
  gamification: GamificationSummary;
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
  gamification,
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

  // Trigger a 3s global push notification whenever the student earns new TIU-Coins
  useEffect(() => {
    try {
      const key = `tiu_earned_coins_${user.id}`;
      const prevRaw = localStorage.getItem(key);
      const prevCoins = prevRaw ? parseInt(prevRaw, 10) : null;
      if (prevCoins !== null && gamification.earnedCoins > prevCoins) {
        const diff = gamification.earnedCoins - prevCoins;
        window.dispatchEvent(
          new CustomEvent("tma:push-notification", {
            detail: {
              title: `+${diff} TIU-Coin qo'shildi!`,
              message: `Jami balansingiz: ${gamification.availableCoins} TIU-Coin. TIU-Perks do'konida almashtirishingiz mumkin.`,
              link: "/tma/rewards",
            },
          })
        );
      }
      localStorage.setItem(key, String(gamification.earnedCoins));
    } catch {
      // Ignore storage restrictions
    }
  }, [user.id, gamification.earnedCoins, gamification.availableCoins]);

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
    <div className="relative min-h-screen overflow-hidden">
      {/* Dynamic Spatial TIU Campus Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-32 animate-tma-campus-pan"
        style={{ backgroundImage: "url('/images/tiu-campus.jpg')" }}
      />

      {/* Animated Floating Spatial Aurora Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-tma-orb-1 absolute -top-20 -left-16 w-72 h-72 rounded-full bg-gradient-to-br from-[#3b82f6]/35 via-[#60a5fa]/25 to-transparent blur-3xl" />
        <div className="animate-tma-orb-2 absolute top-1/4 -right-24 w-80 h-80 rounded-full bg-gradient-to-bl from-[#6366f1]/30 via-[#38bdf8]/22 to-transparent blur-3xl" />
        <div className="animate-tma-orb-3 absolute bottom-12 left-1/4 w-72 h-72 rounded-full bg-gradient-to-tr from-[#2563eb]/24 via-[#0ea5e9]/18 to-transparent blur-3xl" />
      </div>

      {/* Frosted Spatial Atmospheric Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#f4f7fd]/76 via-[#eef3fb]/68 to-[#e9f0fa]/88 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-w-xl mx-auto px-4 pt-5 pb-6 space-y-5">
      {/* 1. Prominent Spatial Greeting Header + Notification Button */}
      <header className="animate-tma-fade-up flex items-start justify-between gap-3 pt-1">
        <div className="flex items-center space-x-3.5 min-w-0">
          <Link
            href="/tma/settings"
            className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-xl overflow-hidden ring-[3px] ring-white/95 flex-shrink-0"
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
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-sm sm:text-base font-bold text-[#1D4ED8] leading-snug tracking-tight">
                Salom, xush kelibsiz!
              </p>
              <StudentTierPill tier={gamification.tier} size="xs" />
            </div>
            <h1 className="text-2xl sm:text-[28px] font-black text-slate-900 tracking-tight leading-tight flex items-center gap-2 truncate">
              <span className="truncate">{displayName}</span>
              <span
                className="animate-tma-wave text-2xl sm:text-[28px] leading-none flex-shrink-0"
                aria-hidden="true"
              >
                👋
              </span>
            </h1>
          </div>
        </div>

        {/* Circular Frosted Glass Notification Button (no shadow) */}
        <button
          type="button"
          onClick={() => setNotifOpen(true)}
          aria-label="Bildirishnomalar"
          className="relative tma-neu-chip !shadow-none w-12 h-12 rounded-2xl flex items-center justify-center text-[#1D4ED8] flex-shrink-0 mt-0.5"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      {/* 2. TIU Campus Hero Metrics Card (no shadow) */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] p-5 text-white border border-white/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity animate-tma-campus-pan"
          style={{ backgroundImage: "url('/images/tiu-campus.jpg')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1d4ed8]/80 via-[#1e40af]/75 to-[#0f172a]/80" />
        <div
          aria-hidden="true"
          className="animate-tma-hero-sheen pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/15 blur-2xl animate-tma-orb-1" />
        <div className="pointer-events-none absolute -bottom-12 left-6 w-32 h-32 rounded-full bg-blue-300/20 blur-2xl animate-tma-orb-2" />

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

      {/* 2.5. Gamification Hub: TIU-Coin Wallet + Tier Progress + Digital Medals */}
      <section className="tma-glass-card !shadow-none rounded-[26px] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <TierBadgeIcon tier={gamification.tier} size={46} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <TiuCoinIcon size={18} />
                <span className="text-base font-black text-slate-900">
                  {gamification.availableCoins}
                </span>
                <span className="text-[11px] font-extrabold text-amber-600">
                  TIU-Coin
                </span>
              </div>
              <div className="text-[10.5px] font-bold text-slate-500 truncate mt-0.5">
                Unvon: <strong className="text-[#1D4ED8]">{gamification.tier.name}</strong>{" "}
                • {gamification.unlockedMedalsCount}/{gamification.medals.length} medal
              </div>
            </div>
          </div>

          <Link
            href="/tma/rewards"
            className="tma-royal-btn !shadow-none px-3 py-2 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 flex-shrink-0"
          >
            <span>Do&apos;kon</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tier Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
            <span>{gamification.tier.name}</span>
            <span>
              {gamification.nextTier
                ? `${gamification.nextTier.name} gacha ${gamification.pointsToNextTier} ball`
                : "Maksimal daraja"}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
              style={{ width: `${gamification.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Unlocked Digital Medals Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {gamification.medals.map((medal) => (
            <Link
              key={medal.id}
              href="/tma/rewards"
              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold whitespace-nowrap inline-flex items-center gap-1 flex-shrink-0 border ${
                medal.unlocked
                  ? "bg-blue-50 text-[#1D4ED8] border-blue-200"
                  : "bg-slate-50 text-slate-400 border-slate-200/70"
              }`}
            >
              <Medal className="w-3 h-3" />
              <span>{medal.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2.6. Quick Win Checklist (shows until 100% completed) */}
      {!isAdmin && gamification.profileCompleteness < 100 && (
        <section className="tma-glass-card !shadow-none rounded-[26px] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tezkor start (Quick Win)</span>
              </h2>
              <p className="text-[10.5px] text-slate-500 mt-0.5">
                Vazifalarni bajaring va +30 bonus TIU-Coin oling
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1D4ED8] text-[11px] font-black">
              {gamification.profileCompleteness}%
            </span>
          </div>

          <div className="space-y-1.5">
            {gamification.quickWinTasks
              .filter((t) => !t.done)
              .slice(0, 3)
              .map((task) => (
                <Link
                  key={task.id}
                  href={task.href}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white/75 border border-white hover:border-blue-200 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 min-w-0">
                    <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    <span className="truncate">{task.label}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-black flex-shrink-0">
                    +{task.rewardCoins} coin
                  </span>
                </Link>
              ))}
          </div>
        </section>
      )}

      {/* 3. Quick Sections Grid */}
      <section className="grid grid-cols-2 gap-3">
        {quickSections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Link
              key={sec.href}
              href={sec.href}
              className="tma-glass-card !shadow-none rounded-[24px] p-4 flex items-center space-x-3 transition-transform active:scale-[0.98]"
            >
              <div
                className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${sec.accent} flex items-center justify-center flex-shrink-0`}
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
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>Sizga mos jamoalar</span>
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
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
                className="tma-glass-card !shadow-none rounded-[22px] p-3 flex items-center justify-between gap-3 transition-transform active:scale-[0.99]"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-white overflow-hidden flex-shrink-0">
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
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>Sizga mos tanlovlar</span>
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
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
                className="tma-glass-card !shadow-none rounded-[22px] p-3.5 flex items-center justify-between gap-3 transition-transform active:scale-[0.99]"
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
            className="tma-glass-card !shadow-none w-full max-w-md rounded-[28px] p-5 space-y-4 max-h-[82vh] flex flex-col animate-tma-notif-open"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center">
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
                className="tma-neu-chip !shadow-none w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800"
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
                      className={`tma-neu-chip !shadow-none w-full text-left rounded-2xl p-3.5 space-y-1.5 animate-tma-fade-up transition-transform active:scale-[0.985] ${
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
    </div>
  );
}
