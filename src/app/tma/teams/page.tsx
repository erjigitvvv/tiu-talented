import { prisma } from "@/lib/prisma";
import TmaTeamsCarousel, { TmaCarouselTeam } from "./TmaTeamsCarousel";

export const dynamic = "force-dynamic";

export default async function TmaTeamsPage() {
  const teams = await prisma.team.findMany({
    include: {
      leader: {
        include: {
          profile: true,
        },
      },
      members: {
        where: { status: "ACCEPTED" },
        include: {
          user: {
            select: {
              id: true,
              profile: {
                select: {
                  fullName: true,
                  avatarUrl: true,
                  totalPoints: true,
                },
              },
            },
          },
        },
        orderBy: [{ orderIndex: "asc" }, { joinedAt: "asc" }],
      },
      achievements: {
        select: { id: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const enriched = teams.map((team) => {
    const totalPoints = team.members.reduce(
      (sum, m) => sum + (m.user.profile?.totalPoints ?? 0),
      0
    );

    const memberAvatars = team.members.slice(0, 4).map((m) => ({
      id: m.userId,
      fullName: m.user.profile?.fullName || "Talaba",
      avatarUrl: m.user.profile?.avatarUrl || null,
    }));

    return {
      id: team.id,
      name: team.name,
      description: team.description,
      category: team.category,
      faculty: team.faculty || "TIU",
      status: team.status,
      neededRoles: team.neededRoles || null,
      avatarUrl: team.avatarUrl || null,
      leaderId: team.leaderId,
      leaderName: team.leader.profile?.fullName || "Jamoa sardori",
      leaderAvatar: team.leader.profile?.avatarUrl || null,
      memberCount: team.members.length,
      memberAvatars,
      achievementCount: team.achievements.length,
      totalPoints,
      createdAt: team.createdAt.toISOString(),
    };
  });

  // Sort by totalPoints desc, then achievementCount desc
  enriched.sort(
    (a, b) =>
      b.totalPoints - a.totalPoints || b.achievementCount - a.achievementCount
  );

  const formattedTeams: TmaCarouselTeam[] = enriched.map((team, idx) => ({
    ...team,
    rank: idx + 1,
  }));

  return <TmaTeamsCarousel teams={formattedTeams} />;
}
