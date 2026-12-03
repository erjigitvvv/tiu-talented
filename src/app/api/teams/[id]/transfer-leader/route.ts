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
      return NextResponse.json({ error: "Avtorizatsiyadan o'ting" }, { status: 401 });
    }

    const { newLeaderUserId } = await request.json();
    if (!newLeaderUserId || typeof newLeaderUserId !== "string") {
      return NextResponse.json(
        { error: "Yangi sardor tanlanishi shart" },
        { status: 400 }
      );
    }

    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        members: { select: { id: true, userId: true, role: true, status: true } },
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

    if (!permissions.isLeader && !permissions.isAdmin) {
      return NextResponse.json(
        { error: "Faqat sardor yoki administrator sardorlikni o'tkaza oladi" },
        { status: 403 }
      );
    }

    if (newLeaderUserId === team.leaderId) {
      return NextResponse.json(
        { error: "Bu talaba allaqachon jamoa sardori" },
        { status: 400 }
      );
    }

    const targetMember = team.members.find(
      (m) => m.userId === newLeaderUserId && m.status === "ACCEPTED"
    );
    if (!targetMember) {
      return NextResponse.json(
        { error: "Yangi sardor jamoaning tasdiqlangan a'zosi bo'lishi kerak" },
        { status: 400 }
      );
    }

    const oldLeaderMember = team.members.find((m) => m.userId === team.leaderId);

    await prisma.$transaction(async (tx) => {
      await tx.team.update({
        where: { id: team.id },
        data: { leaderId: newLeaderUserId },
      });

      if (oldLeaderMember) {
        await tx.teamMember.update({
          where: { id: oldLeaderMember.id },
          data: { role: "MEMBER", orderIndex: 2 },
        });
      }

      await tx.teamMember.update({
        where: { id: targetMember.id },
        data: { role: "LEADER", orderIndex: 1 },
      });
    });

    return NextResponse.json({ success: true, newLeaderUserId });
  } catch (error) {
    console.error("POST /api/teams/[id]/transfer-leader error:", error);
    return NextResponse.json(
      { error: "Sardorlikni topshirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
