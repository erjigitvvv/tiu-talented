import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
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
        { error: "Faqat jamoa sardori yoki administrator yutuq qo'sha oladi" },
        { status: 403 }
      );
    }

    const { title, rank, description, imageUrl, dateAchieved } =
      await request.json();

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Yutuq sarlavhasi kiritilishi shart" },
        { status: 400 }
      );
    }

    const parsedDate =
      dateAchieved && !Number.isNaN(Date.parse(dateAchieved))
        ? new Date(dateAchieved)
        : new Date();

    const achievement = await prisma.teamAchievement.create({
      data: {
        teamId: team.id,
        title: title.trim(),
        rank:
          typeof rank === "string" && rank.trim()
            ? rank.trim()
            : "Jamoa yutug'i",
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : null,
        imageUrl:
          typeof imageUrl === "string" && imageUrl.trim()
            ? imageUrl.trim()
            : null,
        dateAchieved: parsedDate,
      },
    });

    return NextResponse.json({
      success: true,
      achievement: {
        id: achievement.id,
        title: achievement.title,
        rank: achievement.rank,
        description: achievement.description,
        imageUrl: achievement.imageUrl,
        dateAchieved: achievement.dateAchieved.toISOString(),
        createdAt: achievement.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/teams/[id]/achievements error:", error);
    return NextResponse.json(
      { error: "Yutuq qo'shishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
