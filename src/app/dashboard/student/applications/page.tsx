import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseJoinPayload } from "@/lib/team-join-utils";
import StudentApplicationsClient, {
  OpportunityApplicationItem,
  TeamApplicationItem,
} from "./StudentApplicationsClient";

export const dynamic = "force-dynamic";

export default async function StudentApplicationsPage() {
  const user = await getCurrentUser();

  const [applications, teamApplications] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user!.id },
      include: { opportunity: true },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.teamMember.findMany({
      where: { userId: user!.id },
      include: {
        team: {
          include: {
            leader: {
              select: {
                profile: { select: { fullName: true } },
              },
            },
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    }),
  ]);

  const formattedTeams: TeamApplicationItem[] = teamApplications.map((tm) => {
    const parsed = parseJoinPayload(tm.joinNote);
    return {
      id: tm.id,
      teamId: tm.team.id,
      teamName: tm.team.name,
      teamCategory: tm.team.category,
      leaderName: tm.team.leader.profile?.fullName || "Sardor",
      role: tm.role,
      status: tm.status,
      motivation: parsed.motivation || null,
      portfolioUrl: parsed.portfolioUrl || null,
      rejectReason: parsed.rejectReason || null,
      joinedAt: tm.joinedAt.toISOString(),
    };
  });

  const formattedOpps: OpportunityApplicationItem[] = applications.map(
    (app) => ({
      id: app.id,
      opportunityId: app.opportunity.id,
      opportunityTitle: app.opportunity.title,
      opportunityType: app.opportunity.type,
      status: app.status,
      coverLetter: app.coverLetter,
      portfolioUrl: app.portfolioUrl || null,
      adminNotes: app.adminNotes || null,
      appliedAt: app.appliedAt.toISOString(),
    })
  );

  return (
    <StudentApplicationsClient
      teamApplications={formattedTeams}
      opportunityApplications={formattedOpps}
    />
  );
}
