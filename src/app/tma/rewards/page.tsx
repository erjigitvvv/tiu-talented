import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateGamification, TIU_PERKS_CATALOG } from "@/lib/gamification";
import { getUserRedemptions, getUserSpentCoins } from "@/lib/tiu-coins-store";
import TmaRewardsClient from "./TmaRewardsClient";

export const dynamic = "force-dynamic";

export default async function TmaRewardsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/tma");
  }

  const [
    profile,
    approvedAch,
    allApps,
    acceptedApps,
    acceptedMemberships,
    ledTeams,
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
  ]);

  const activeTeamsCount = new Set([
    ...acceptedMemberships.map((m) => m.teamId),
    ...ledTeams.map((t) => t.id),
  ]).size;

  const [redemptions, spentCoins] = await Promise.all([
    getUserRedemptions(user.id),
    getUserSpentCoins(user.id),
  ]);

  const summary = evaluateGamification({
    totalPoints: profile?.totalPoints ?? 0,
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

  return (
    <TmaRewardsClient
      summary={summary}
      perks={TIU_PERKS_CATALOG}
      initialRedemptions={redemptions}
    />
  );
}
