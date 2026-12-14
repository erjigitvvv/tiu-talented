import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import TmaTeamDetailClient, {
  TmaTeamAchievementItem,
  TmaTeamFeedbackItem,
  TmaTeamMemberItem,
} from "./TmaTeamDetailClient";
import {
  getCooldownRemainingDays,
  parseJoinPayload,
} from "@/lib/team-join-utils";

export const dynamic = "force-dynamic";

interface TmaTeamDetailPageProps {
  params: {
    id: string;
  };
}

export default async function TmaTeamDetailPage({
  params,
}: TmaTeamDetailPageProps) {
  const [team, allTeams, currentUser] = await Promise.all([
    prisma.team.findUnique({
      where: { id: params.id },
      include: {
        leader: {
          include: {
            profile: true,
            _count: {
              select: { achievements: { where: { status: "APPROVED" } } },
            },
          },
        },
        members: {
          include: {
            user: {
              include: {
                profile: true,
                _count: {
                  select: { achievements: { where: { status: "APPROVED" } } },
                },
              },
            },
          },
          orderBy: { orderIndex: "asc" },
        },
        achievements: {
          orderBy: { dateAchieved: "desc" },
        },
        feedbacks: {
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.team.findMany({
      select: {
        id: true,
        members: {
          where: { status: "ACCEPTED" },
          select: {
            user: {
              select: {
                profile: { select: { totalPoints: true } },
              },
            },
          },
        },
        _count: { select: { achievements: true } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!team) {
    notFound();
  }

  // Compute global team ranking by total points -> achievements
  const rankedTeams = allTeams
    .map((t) => ({
      id: t.id,
      points: t.members.reduce(
        (sum, m) => sum + (m.user.profile?.totalPoints ?? 0),
        0
      ),
      achCount: t._count.achievements,
    }))
    .sort((a, b) => b.points - a.points || b.achCount - a.achCount);

  const rankIdx = rankedTeams.findIndex((t) => t.id === team.id);
  const rank = rankIdx >= 0 ? rankIdx + 1 : 1;
  const totalTeams = rankedTeams.length;

  const userMembership = currentUser
    ? team.members.find((m) => m.userId === currentUser.id)
    : null;

  const isLoggedIn = Boolean(currentUser);
  const isStudent = currentUser?.role === "STUDENT";
  const isLeader = currentUser?.id === team.leaderId;
  const isAlreadyMember = isLeader || userMembership?.status === "ACCEPTED";
  const isPending = userMembership?.status === "PENDING";

  let cooldownDaysLeft = 0;
  let lastRejectReason: string | null = null;
  if (userMembership?.status === "REJECTED") {
    const parsed = parseJoinPayload(userMembership.joinNote);
    cooldownDaysLeft = getCooldownRemainingDays(
      parsed.rejectedAt,
      userMembership.joinedAt
    );
    lastRejectReason = parsed.rejectReason;
  }

  let activeTeamsCount = 0;
  if (currentUser && isStudent) {
    const [acceptedList, ledList] = await Promise.all([
      prisma.teamMember.findMany({
        where: { userId: currentUser.id, status: "ACCEPTED" },
        select: { teamId: true },
      }),
      prisma.team.findMany({
        where: { leaderId: currentUser.id },
        select: { id: true },
      }),
    ]);
    activeTeamsCount = new Set([
      ...acceptedList.map((m) => m.teamId),
      ...ledList.map((t) => t.id),
    ]).size;
  }

  const acceptedMembers = team.members.filter((m) => m.status === "ACCEPTED");

  // Ensure team leader is strictly first (#1)
  const sortedMembers = [...acceptedMembers].sort((a, b) => {
    if (a.userId === team.leaderId && b.userId !== team.leaderId) return -1;
    if (b.userId === team.leaderId && a.userId !== team.leaderId) return 1;
    return a.orderIndex - b.orderIndex;
  });

  const formattedMembers: TmaTeamMemberItem[] = sortedMembers.map((m) => ({
    id: m.id,
    userId: m.userId,
    isLeader: m.userId === team.leaderId,
    role: m.role,
    fullName: m.user.profile?.fullName || "Talaba",
    groupName: m.user.profile?.groupName || "Biriktirilmagan",
    avatarUrl: m.user.profile?.avatarUrl || null,
    faculty: m.user.profile?.faculty || team.faculty || "TIU",
    gpa: m.user.profile?.gpa ?? 0,
    achievementsCount: m.user._count?.achievements ?? 0,
    totalPoints: m.user.profile?.totalPoints ?? 0,
  }));

  if (!formattedMembers.some((m) => m.userId === team.leaderId)) {
    formattedMembers.unshift({
      id: `leader-${team.leaderId}`,
      userId: team.leaderId,
      isLeader: true,
      role: "LEADER",
      fullName: team.leader.profile?.fullName || "Jamoa sardori",
      groupName: team.leader.profile?.groupName || "Biriktirilmagan",
      avatarUrl: team.leader.profile?.avatarUrl || null,
      faculty: team.leader.profile?.faculty || team.faculty || "TIU",
      gpa: team.leader.profile?.gpa ?? 0,
      achievementsCount: team.leader._count?.achievements ?? 0,
      totalPoints: team.leader.profile?.totalPoints ?? 0,
    });
  }

  const totalTeamPoints = formattedMembers.reduce(
    (sum, m) => sum + m.totalPoints,
    0
  );

  const formattedAchievements: TmaTeamAchievementItem[] = team.achievements.map(
    (ach) => ({
      id: ach.id,
      title: ach.title,
      rank: ach.rank,
      dateAchieved: ach.dateAchieved.toISOString(),
      imageUrl: ach.imageUrl || null,
      description: ach.description || "",
      viewsCount: ach.viewsCount,
      likesCount: ach.likesCount,
    })
  );

  const formattedFeedbacks: TmaTeamFeedbackItem[] = team.feedbacks.map((fb) => ({
    id: fb.id,
    authorName: fb.authorName,
    authorRole: fb.authorRole || "Mentor / Bo'lim",
    authorAvatar: fb.authorAvatar || null,
    content: fb.content,
    rating: fb.rating,
    createdAt: fb.createdAt.toISOString(),
  }));

  return (
    <TmaTeamDetailClient
      team={{
        id: team.id,
        name: team.name,
        description: team.description,
        category: team.category,
        faculty: team.faculty || "TIU",
        slug: team.slug,
        status: team.status,
        neededRoles: team.neededRoles || null,
        avatarUrl: team.avatarUrl || null,
        projectUrl: team.projectUrl || null,
        createdAt: team.createdAt.toISOString(),
        rank,
        totalTeams,
        totalTeamPoints,
        leader: {
          id: team.leader.id,
          fullName: team.leader.profile?.fullName || "Jamoa sardori",
          telegram: team.leader.profile?.telegram || null,
          phone: team.leader.profile?.phone || null,
          email: team.leader.email || null,
        },
        members: formattedMembers,
        achievements: formattedAchievements,
        feedbacks: formattedFeedbacks,
      }}
      isLoggedIn={isLoggedIn}
      isStudent={isStudent}
      isLeader={isLeader}
      isAlreadyMember={isAlreadyMember}
      isPending={isPending}
      cooldownDaysLeft={cooldownDaysLeft}
      lastRejectReason={lastRejectReason}
      activeTeamsCount={activeTeamsCount}
    />
  );
}
