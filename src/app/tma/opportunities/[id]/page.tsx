import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import TmaOpportunityDetailClient from "./TmaOpportunityDetailClient";

export const dynamic = "force-dynamic";

interface TmaOpportunityDetailPageProps {
  params: {
    id: string;
  };
}

export default async function TmaOpportunityDetailPage({
  params,
}: TmaOpportunityDetailPageProps) {
  const opp = await prisma.opportunity.findUnique({
    where: { id: params.id },
    include: {
      comments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!opp) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  const isLoggedIn = Boolean(currentUser);
  const isStudent = currentUser?.role === "STUDENT";

  let applicationStatus: string | null = null;
  if (currentUser && isStudent) {
    const existingApp = await prisma.application.findUnique({
      where: {
        opportunityId_userId: {
          opportunityId: opp.id,
          userId: currentUser.id,
        },
      },
      select: { status: true },
    });
    applicationStatus = existingApp?.status ?? null;
  }

  return (
    <TmaOpportunityDetailClient
      opportunity={{
        id: opp.id,
        title: opp.title,
        type: opp.type,
        description: opp.description,
        requirements: opp.requirements || null,
        award: opp.award || null,
        imageUrl: opp.imageUrl || null,
        contactInfo: opp.contactInfo || null,
        organizer: opp.organizer || null,
        format: opp.format || null,
        participationType: opp.participationType || null,
        directions: opp.directions || null,
        regulationUrl: opp.regulationUrl || null,
        regulationName: opp.regulationName || null,
        deadline: opp.deadline.toISOString(),
        quota: opp.quota,
        status: opp.status,
      }}
      isLoggedIn={isLoggedIn}
      isStudent={isStudent}
      applicationStatus={applicationStatus}
      initialComments={opp.comments.map((c) => ({
        id: c.id,
        authorName: c.authorName,
        authorAvatar: c.authorAvatar || null,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
      }))}
    />
  );
}
