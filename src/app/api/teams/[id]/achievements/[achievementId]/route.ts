import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string; achievementId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        members: { select: { userId: true, role: true, status: true } },
      },
    });

    if (!team) {
      return NextResponse.json({ error: "Jamoa topilmadi" }, { status: 404 });
    }

    const permissions = evaluateTeamPermissions(
      { id: user.id, role: user.role },
      { id: team.id, leaderId: team.leaderId },
      team.members
    );

    if (!permissions.canEditSettings) {
      return NextResponse.json(
        { error: "Faqat jamoa sardori yoki administrator yutuqni tahrirlay oladi" },
        { status: 403 }
      );
    }

    const existing = await prisma.teamAchievement.findFirst({
      where: { id: params.achievementId, teamId: team.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Yutuq topilmadi" }, { status: 404 });
    }

    const { title, rank, description, imageUrl, dateAchieved } =
      await request.json();

    const data: {
      title?: string;
      rank?: string;
      description?: string | null;
      imageUrl?: string | null;
      dateAchieved?: Date;
    } = {};

    if (typeof title === "string" && title.trim()) {
      data.title = title.trim();
    }
    if (typeof rank === "string" && rank.trim()) {
      data.rank = rank.trim();
    }
    if (typeof description === "string") {
      data.description = description.trim() || null;
    }
    if (typeof imageUrl === "string") {
      data.imageUrl = imageUrl.trim() || null;
    }
    if (typeof dateAchieved === "string" && !Number.isNaN(Date.parse(dateAchieved))) {
      data.dateAchieved = new Date(dateAchieved);
    }

    const updated = await prisma.teamAchievement.update({
      where: { id: existing.id },
      data,
    });

    return NextResponse.json({
      success: true,
      achievement: {
        id: updated.id,
        title: updated.title,
        rank: updated.rank,
        description: updated.description,
        imageUrl: updated.imageUrl,
        dateAchieved: updated.dateAchieved.toISOString(),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/teams/[id]/achievements/[achievementId] error:", error);
    return NextResponse.json(
      { error: "Yutuqni tahrirlashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string; achievementId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        members: { select: { userId: true, role: true, status: true } },
      },
    });

    if (!team) {
      return NextResponse.json({ error: "Jamoa topilmadi" }, { status: 404 });
    }

    const permissions = evaluateTeamPermissions(
      { id: user.id, role: user.role },
      { id: team.id, leaderId: team.leaderId },
      team.members
    );

    if (!permissions.canEditSettings) {
      return NextResponse.json(
        { error: "Faqat jamoa sardori yoki administrator yutuqni o'chira oladi" },
        { status: 403 }
      );
    }

    const existing = await prisma.teamAchievement.findFirst({
      where: { id: params.achievementId, teamId: team.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Yutuq topilmadi" }, { status: 404 });
    }

    await prisma.teamAchievement.delete({ where: { id: existing.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/teams/[id]/achievements/[achievementId] error:", error);
    return NextResponse.json(
      { error: "Yutuqni o'chirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
