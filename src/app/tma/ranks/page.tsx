import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Gift,
  Info,
  Lock,
  Medal,
  ShoppingBag,
  Sparkles,
  Target,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  evaluateGamification,
  GAMIFICATION_TIERS,
} from "@/lib/gamification";
import { getUserSpentCoins } from "@/lib/tiu-coins-store";
import TierBadgeIcon from "@/components/TierBadgeIcon";
import TiuCoinIcon from "@/components/TiuCoinIcon";

export const dynamic = "force-dynamic";

export default async function TmaRanksGuidePage() {
  const user = await getCurrentUser();

  let currentPoints = 0;
  let summary = evaluateGamification({
    totalPoints: 0,
    gpa: 0,
    approvedAchievementsCount: 0,
    applicationsCount: 0,
    acceptedApplicationsCount: 0,
    activeTeamsCount: 0,
    hasAvatar: false,
    hasBioOrHeadline: false,
    hasSkillsOrInterests: false,
    hasTelegram: false,
    spentCoins: 0,
  });

  if (user) {
    const [
      profile,
      approvedAch,
      allApps,
      acceptedApps,
      acceptedMemberships,
      ledTeams,
      spentCoins,
    ] = await Promise.all([
      prisma.profile.findUnique({ where: { userId: user.id } }),
      prisma.achievement.count({
        where: { userId: user.id, status: "APPROVED" },
      }),
      prisma.application.count({ where: { userId: user.id } }),
      prisma.application.count({
        where: { userId: user.id, status: "ACCEPTED" },
      }),
      prisma.teamMember.findMany({
        where: { userId: user.id, status: "ACCEPTED" },
        select: { teamId: true },
      }),
      prisma.team.findMany({
        where: { leaderId: user.id },
        select: { id: true },
      }),
      getUserSpentCoins(user.id),
    ]);

    currentPoints = profile?.totalPoints ?? 0;
    const activeTeamsCount = new Set([
      ...acceptedMemberships.map((m) => m.teamId),
      ...ledTeams.map((t) => t.id),
    ]).size;

    summary = evaluateGamification({
      totalPoints: currentPoints,
      gpa: profile?.gpa ?? 0,
      approvedAchievementsCount: approvedAch,
      applicationsCount: allApps,
      acceptedApplicationsCount: acceptedApps,
      activeTeamsCount,
      hasAvatar: Boolean(profile?.avatarUrl),
      hasBioOrHeadline: Boolean(profile?.bio || profile?.headline),
      hasSkillsOrInterests: Boolean(profile?.skills || profile?.interests),
      hasTelegram: Boolean(profile?.telegram),
      spentCoins,
    });
  }

  const currentTierIdx = GAMIFICATION_TIERS.findIndex(
    (t) => t.key === summary.tier.key
  );

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-12 space-y-5">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/rewards"
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Orqaga</span>
        </Link>

        <Link
          href="/tma/rewards"
          className="tma-royal-btn inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>TIU-Perks Do&apos;koni</span>
        </Link>
      </div>

      {/* Page Header + Current Status */}
      <section className="rounded-[28px] bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] p-5 text-white space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>TIU Unvonlar Tizimi</span>
            </span>
            <h1 className="text-lg sm:text-xl font-black tracking-tight leading-snug pt-0.5">
              Raqamli Unvonlar va Darajalar
            </h1>
            <p className="text-[11.5px] text-blue-100 leading-snug">
              Har bir darajaning mohiyati, talab qilinadigan shartlari va beradigan imtiyozlari.
            </p>
          </div>
          <div className="animate-tma-medallion-spin flex-shrink-0">
            <TierBadgeIcon tier={summary.tier} size={62} />
          </div>
        </div>

        {user && (
          <div className="rounded-2xl bg-white/12 p-3 space-y-2 border border-white/15">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>
                Joriy unvoningiz:{" "}
                <span className="text-amber-300">{summary.tier.name}</span>
              </span>
              <span>{currentPoints} ball</span>
            </div>
            <div className="h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-500"
                style={{ width: `${summary.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10.5px] text-blue-100 font-semibold">
              <span>
                {summary.nextTier
                  ? `${summary.nextTier.name} darajasigacha ${summary.pointsToNextTier} ball qoldi`
                  : "Tabriklaymiz! Siz eng oliy TIU Elite darajasidasiz!"}
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-amber-200">
                <TiuCoinIcon size={14} />
                {summary.availableCoins} coin
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 4 Detailed Digital Rank Cards */}
      <section className="space-y-3.5">
        {GAMIFICATION_TIERS.map((tierItem, idx) => {
          const isCurrent = user ? tierItem.key === summary.tier.key : false;
          const isUnlocked = user ? idx <= currentTierIdx : false;
          const rangeText = tierItem.nextMinPoints
            ? `${tierItem.minPoints} – ${tierItem.nextMinPoints - 1} ball`
            : `${tierItem.minPoints}+ ball`;

          return (
            <article
              key={tierItem.key}
              className={`tma-glass-card rounded-[26px] p-4 sm:p-5 space-y-3.5 transition-all ${
                isCurrent
                  ? "ring-2 ring-[#2563EB]/70 border-[#2563EB]/40"
                  : ""
              }`}
            >
              {/* Rank Top Header */}
              <div className="flex items-center gap-3.5">
                <div className="relative flex-shrink-0">
                  <div
                    className={
                      isCurrent || tierItem.key === "ELITE"
                        ? "animate-tma-medallion-spin"
                        : ""
                    }
                  >
                    <TierBadgeIcon
                      tier={tierItem}
                      size={64}
                      className={
                        user && !isUnlocked ? "grayscale-[35%] opacity-85" : ""
                      }
                    />
                  </div>
                  {user && !isUnlocked && (
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center ring-2 ring-white">
                      <Lock className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="text-base font-black text-slate-900 tracking-tight">
                      {tierItem.name}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${tierItem.badgeClass}`}
                    >
                      {rangeText}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-500">
                    {idx + 1}-daraja • {tierItem.subtitle}
                  </p>
                  {user && (
                    <div className="pt-0.5">
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#1D4ED8]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sizning joriy unvoningiz</span>
                        </span>
                      ) : isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ochilgan daraja</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400">
                          <Lock className="w-3 h-3" />
                          <span>
                            Ochilishiga yana{" "}
                            {Math.max(0, tierItem.minPoints - currentPoints)}{" "}
                            ball kerak
                          </span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Mohiyati (Essence / Meaning) */}
              <div className="rounded-2xl bg-slate-50/90 border border-slate-100 p-3 space-y-1">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#1D4ED8] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  <span>Unvon mohiyati</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {tierItem.essence}
                </p>
              </div>

              {/* Shartlari (Conditions / Requirements) */}
              <div className="space-y-1.5 px-0.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Olish shartlari (usloviyalari)</span>
                </div>
                <ul className="space-y-1.5">
                  {tierItem.conditions.map((cond, cIdx) => (
                    <li
                      key={cIdx}
                      className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{cond}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Imtiyozlari (Perks) */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 px-0.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-amber-500" />
                  <span>Beradigan imtiyozlari</span>
                </div>
                <ul className="space-y-1">
                  {tierItem.perks.map((perk, pIdx) => (
                    <li
                      key={pIdx}
                      className="text-xs font-semibold text-slate-600 flex items-start gap-2 leading-snug"
                    >
                      <span className="text-amber-500 font-black">•</span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      {/* Digital Medals Summary */}
      <section className="tma-glass-card rounded-[26px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Medal className="w-4 h-4 text-[#2563EB]" />
            <span>Raqamli Medallar va Bonuslar</span>
          </h2>
          <span className="text-[11px] font-extrabold text-[#1D4ED8]">
            6 ta medal
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {summary.medals.map((medal) => (
            <div
              key={medal.id}
              className={`rounded-2xl p-3 border space-y-1 ${
                medal.unlocked
                  ? "bg-blue-50/70 border-blue-200 text-slate-900"
                  : "bg-slate-50/80 border-slate-200/80 text-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Award
                  className={`w-4 h-4 ${
                    medal.unlocked ? "text-[#1D4ED8]" : "text-slate-400"
                  }`}
                />
                <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-600">
                  <TiuCoinIcon size={13} />+{medal.coinBonus}
                </span>
              </div>
              <div className="text-xs font-black leading-tight">
                {medal.title}
              </div>
              <p className="text-[10.5px] text-slate-500 leading-snug">
                {medal.shortDesc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
