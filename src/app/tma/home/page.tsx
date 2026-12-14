import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  computeSmartMatchScore,
  evaluateGamification,
} from "@/lib/gamification";
import { getUserSpentCoins } from "@/lib/tiu-coins-store";
import TmaHomeClient, { TmaNotificationItem } from "./TmaHomeClient";

export const dynamic = "force-dynamic";

export default async function TmaHomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/tma");
  }

  const [
    achievements,
    applications,
    teamMemberships,
    teams,
    opportunities,
  ] = await Promise.all([
    prisma.achievement.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        opportunity: {
          select: { id: true, title: true },
        },
      },
    }),
    prisma.teamMember.findMany({
      where: { userId: user.id },
      orderBy: { joinedAt: "desc" },
      include: {
        team: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.team.findMany({
      take: 10,
      orderBy: { createdAt: "asc" },
      include: {
        members: {
          where: { status: "ACCEPTED" },
          select: { id: true },
        },
        achievements: {
          select: { id: true },
        },
      },
    }),
    prisma.opportunity.findMany({
      where: { status: "OPEN" },
      take: 10,
      orderBy: { deadline: "asc" },
    }),
  ]);

  const applicationsCount = applications.length;
  const approvedCount = achievements.filter(
    (a) => a.status === "APPROVED"
  ).length;
  const pendingCount = achievements.filter(
    (a) => a.status === "PENDING"
  ).length;

  const notifications: TmaNotificationItem[] = [];

  for (const ach of achievements.slice(0, 2)) {
    const statusText =
      ach.status === "APPROVED"
        ? `Yutuq tasdiqlandi (+${ach.points} ball)`
        : ach.status === "REJECTED"
        ? "Yutuq qaytarildi — izohni ko'ring"
        : "Yutuq tekshiruv navbatida";

    notifications.push({
      id: `ach-${ach.id}`,
      type: "ACHIEVEMENT",
      title: statusText,
      subtitle: ach.title,
      href:
        ach.status === "APPROVED" ? `/tma/talents/${user.id}` : "/tma/settings",
      createdAt: ach.updatedAt.toISOString(),
    });
  }

  for (const app of applications.slice(0, 2)) {
    const appStatusLabel =
      app.status === "ACCEPTED"
        ? "Arizangiz qabul qilindi"
        : app.status === "REJECTED"
        ? "Ariza rad etildi"
        : app.status === "UNDER_REVIEW"
        ? "Arizangiz ko'rib chiqilmoqda"
        : "Ariza yuborildi";

    notifications.push({
      id: `app-${app.id}`,
      type: "APPLICATION",
      title: appStatusLabel,
      subtitle: app.opportunity.title,
      href: `/tma/opportunities/${app.opportunity.id}`,
      createdAt: app.updatedAt.toISOString(),
    });
  }

  for (const tm of teamMemberships) {
    notifications.push({
      id: `team-${tm.id}`,
      type: "TEAM",
      title:
        tm.status === "ACCEPTED"
          ? `Jamoa a'zosi: ${tm.team.name}`
          : `Jamoa so'rovi: ${tm.team.name}`,
      subtitle: tm.role,
      href: `/tma/teams/${tm.team.id}`,
      createdAt: tm.joinedAt.toISOString(),
    });
  }

  for (const opp of opportunities.slice(0, 3)) {
    notifications.push({
      id: `opp-${opp.id}`,
      type: "OPPORTUNITY",
      title: `Ochiq tanlov: ${opp.title}`,
      subtitle: opp.award || `Kvota: ${opp.quota} o'rin`,
      href: `/tma/opportunities/${opp.id}`,
      createdAt: opp.createdAt.toISOString(),
    });
  }

  notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const profile = user.profile;
  const acceptedApplicationsCount = applications.filter(
    (a) => a.status === "ACCEPTED"
  ).length;
  const activeTeamsCount = new Set(
    teamMemberships.filter((m) => m.status === "ACCEPTED").map((m) => m.teamId)
  ).size;

  const spentCoins = await getUserSpentCoins(user.id);

  const gamification = evaluateGamification({
    totalPoints: profile?.totalPoints ?? 0,
    gpa: profile?.gpa ?? 0,
    approvedAchievementsCount: approvedCount,
    applicationsCount,
    acceptedApplicationsCount,
    activeTeamsCount,
    hasAvatar: Boolean(profile?.avatarUrl),
    hasBioOrHeadline: Boolean(profile?.bio || profile?.headline),
    hasSkillsOrInterests: Boolean(profile?.skills || profile?.interests),
    hasTelegram: Boolean(profile?.telegram),
    spentCoins,
  });

  // Smart Matching: rank teams & opportunities by student's skills/interests/faculty
  const studentKeywords = [
    ...(profile?.skills ? profile.skills.split(/[,·•]/) : []),
    ...(profile?.interests ? profile.interests.split(/[,·•]/) : []),
    profile?.faculty || "",
    profile?.specialty || "",
  ]
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 2);

  const smartTeams = [...teams]
    .sort(
      (a, b) =>
        computeSmartMatchScore(
          studentKeywords,
          `${b.name} ${b.category} ${b.faculty || ""} ${b.description}`
        ) -
        computeSmartMatchScore(
          studentKeywords,
          `${a.name} ${a.category} ${a.faculty || ""} ${a.description}`
        )
    )
    .slice(0, 3);

  const smartOpportunities = [...opportunities]
    .sort(
      (a, b) =>
        computeSmartMatchScore(
          studentKeywords,
          `${b.title} ${b.type} ${b.directions || ""} ${b.description}`
        ) -
        computeSmartMatchScore(
          studentKeywords,
          `${a.title} ${a.type} ${a.directions || ""} ${a.description}`
        )
    )
    .slice(0, 3);

  return (
    <TmaHomeClient
      gamification={gamification}
      user={{
        id: user.id,
        role: user.role as "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN",
        firstName: profile?.firstName || null,
        fullName: profile?.fullName || user.phone || user.email || "Talaba",
        faculty: profile?.dekanat || profile?.faculty || "TIU",
        groupName: profile?.groupName || "",
        gpa: profile?.gpa ?? 0,
        totalPoints: profile?.totalPoints ?? 0,
        avatarUrl: profile?.avatarUrl || null,
      }}
      stats={{
        totalPoints: profile?.totalPoints ?? 0,
        gpa: profile?.gpa ?? 0,
        approvedCount,
        pendingCount,
        applicationsCount,
      }}
      featuredTeams={smartTeams.map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        faculty: t.faculty || "TIU",
        avatarUrl: t.avatarUrl || null,
        memberCount: t.members.length,
        achievementCount: t.achievements.length,
      }))}
      featuredOpportunities={smartOpportunities.map((o) => ({
        id: o.id,
        title: o.title,
        type: o.type,
        award: o.award || null,
        deadline: o.deadline.toISOString(),
      }))}
      notifications={notifications.slice(0, 6)}
    />
  );
}
