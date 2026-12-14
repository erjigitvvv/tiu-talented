import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";
import { parseJoinPayload } from "@/lib/team-join-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Avtorizatsiyadan o'ting" },
        { status: 401 }
      );
    }

    const teams = await prisma.team.findMany({
      where: {
        OR: [
          { leaderId: user.id },
          {
            members: {
              some: {
                userId: user.id,
                status: { in: ["ACCEPTED", "PENDING"] },
              },
            },
          },
        ],
      },
      include: {
        leader: {
          select: {
            id: true,
            profile: {
              select: {
                fullName: true,
                avatarUrl: true,
                groupName: true,
                faculty: true,
                dekanat: true,
              },
            },
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                profile: {
                  select: {
                    fullName: true,
                    avatarUrl: true,
                    groupName: true,
                    faculty: true,
                    dekanat: true,
                    specialty: true,
                    gpa: true,
                    telegram: true,
                    totalPoints: true,
                  },
                },
                _count: {
                  select: {
                    achievements: { where: { status: "APPROVED" } },
                    teamMembers: { where: { status: "ACCEPTED" } },
                    ledTeams: true,
                  },
                },
              },
            },
          },
          orderBy: [{ orderIndex: "asc" }, { joinedAt: "asc" }],
        },
        achievements: {
          orderBy: { dateAchieved: "desc" },
        },
        _count: {
          select: {
            achievements: true,
            feedbacks: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = teams
      .map((team) => {
        const permissions = evaluateTeamPermissions(
          { id: user.id, role: user.role },
          { id: team.id, leaderId: team.leaderId },
          team.members.map((m) => ({
            userId: m.userId,
            role: m.role,
            status: m.status,
          }))
        );

        const acceptedMembers = team.members
          .filter((m) => m.status === "ACCEPTED")
          .map((m) => ({
            id: m.id,
            userId: m.userId,
            role: m.role,
            status: m.status,
            orderIndex: m.orderIndex,
            joinedAt: m.joinedAt.toISOString(),
            fullName: m.user.profile?.fullName || "Talaba",
            avatarUrl: m.user.profile?.avatarUrl || null,
            groupName: m.user.profile?.groupName || "",
            faculty: m.user.profile?.dekanat || m.user.profile?.faculty || "",
            specialty: m.user.profile?.specialty || null,
            totalPoints: m.user.profile?.totalPoints ?? 0,
            isLeader: m.userId === team.leaderId,
          }));

        const pendingRequests = permissions.canManageRequests
          ? team.members
              .filter((m) => m.status === "PENDING")
              .map((m) => {
                const parsed = parseJoinPayload(m.joinNote);
                const otherTeamsCount = Math.max(
                  m.user._count?.teamMembers ?? 0,
                  m.user._count?.ledTeams ?? 0
                );
                return {
                  id: m.id,
                  userId: m.userId,
                  role: m.role,
                  status: m.status,
                  joinNote: parsed.motivation || null,
                  portfolioUrl: parsed.portfolioUrl || null,
                  joinedAt: m.joinedAt.toISOString(),
                  fullName: m.user.profile?.fullName || "Talaba",
                  avatarUrl: m.user.profile?.avatarUrl || null,
                  groupName: m.user.profile?.groupName || "",
                  faculty:
                    m.user.profile?.dekanat || m.user.profile?.faculty || "",
                  gpa: m.user.profile?.gpa ?? 0,
                  telegram: m.user.profile?.telegram || null,
                  approvedAchievementsCount:
                    m.user._count?.achievements ?? 0,
                  activeTeamsCount: otherTeamsCount,
                  totalPoints: m.user.profile?.totalPoints ?? 0,
                };
              })
          : [];

        const myMemberRecord = team.members.find((m) => m.userId === user.id);

        return {
          id: team.id,
          name: team.name,
          slug: team.slug,
          description: team.description,
          category: team.category,
          faculty: team.faculty,
          avatarUrl: team.avatarUrl,
          projectUrl: team.projectUrl,
          status: team.status,
          neededRoles: team.neededRoles,
          leaderId: team.leaderId,
          leaderName: team.leader.profile?.fullName || "Sardor",
          myMemberId: myMemberRecord?.id || null,
          myRole: myMemberRecord?.role || (permissions.isLeader ? "LEADER" : "MEMBER"),
          achievementsCount: team._count.achievements,
          feedbacksCount: team._count.feedbacks,
          permissions,
          members: acceptedMembers,
          pendingRequests,
          achievements: team.achievements.map((a) => ({
            id: a.id,
            title: a.title,
            rank: a.rank,
            description: a.description || null,
            imageUrl: a.imageUrl || null,
            dateAchieved: a.dateAchieved.toISOString(),
            createdAt: a.createdAt.toISOString(),
          })),
        };
      })
      // Sort: Sardor teams first, then Accepted member teams, then Pending requests
      .sort((a, b) => {
        const rank = (r: string) =>
          r === "LEADER" ? 0 : r === "MEMBER" ? 1 : r === "ADMIN" ? 2 : 3;
        return rank(a.permissions.actorRole) - rank(b.permissions.actorRole);
      });

    return NextResponse.json({ teams: formatted });
  } catch (error) {
    console.error("GET /api/teams/my error:", error);
    return NextResponse.json(
      { error: "Jamoalarni yuklashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
