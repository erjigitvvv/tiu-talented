import { prisma } from "@/lib/prisma";
import TmaOpportunitiesClient, {
  TmaOpportunityItem,
} from "./TmaOpportunitiesClient";

export const dynamic = "force-dynamic";

export default async function TmaOpportunitiesPage() {
  const opportunities = await prisma.opportunity.findMany({
    where: { status: "OPEN" },
    include: {
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { deadline: "asc" },
  });

  const formatted: TmaOpportunityItem[] = opportunities.map((opp) => ({
    id: opp.id,
    title: opp.title,
    type: opp.type,
    description: opp.description,
    requirements: opp.requirements || null,
    award: opp.award || null,
    imageUrl: opp.imageUrl || null,
    organizer: opp.organizer || null,
    format: opp.format || null,
    participationType: opp.participationType || null,
    directions: opp.directions || null,
    regulationUrl: opp.regulationUrl || null,
    regulationName: opp.regulationName || null,
    deadline: opp.deadline.toISOString(),
    quota: opp.quota,
    applicationsCount: opp._count.applications,
  }));

  return <TmaOpportunitiesClient opportunities={formatted} />;
}
