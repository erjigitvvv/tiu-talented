import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";

const ALLOWED_STATUSES = new Set(["RECRUITING", "ACTIVE", "CLOSED"]);

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'ting" }, { status: 401 });
    }

    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        members: {
          select: { userId: true, role: true, status: true },
        },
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
        { error: "Faqat jamoa sardori yoki boshqaruvchi sozlamalarni o'zgartira oladi" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updateData: Record<string, string | null> = {};

    if (typeof body.name === "string") {
      const trimmed = body.name.trim();
      if (trimmed.length < 2) {
        return NextResponse.json(
          { error: "Jamoa nomi kamida 2 ta belgidan iborat bo'lishi kerak" },
          { status: 400 }
        );
      }
      updateData.name = trimmed;
    }

    if (typeof body.description === "string") {
      const trimmed = body.description.trim();
      if (trimmed.length < 5) {
        return NextResponse.json(
          { error: "Jamoa tavsifi kamida 5 ta belgidan iborat bo'lishi kerak" },
          { status: 400 }
        );
      }
      updateData.description = trimmed;
    }

    if (typeof body.category === "string" && body.category.trim()) {
      updateData.category = body.category.trim();
    }

    if (typeof body.faculty === "string") {
      updateData.faculty = body.faculty.trim() || null;
    }

    if (typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)) {
      updateData.status = body.status;
    }

    if (typeof body.neededRoles === "string") {
      updateData.neededRoles = body.neededRoles.trim() || null;
    }

    if (typeof body.projectUrl === "string") {
      updateData.projectUrl = body.projectUrl.trim() || null;
    }

    if (typeof body.avatarUrl === "string") {
      updateData.avatarUrl = body.avatarUrl.trim() || null;
    }

    const updated = await prisma.team.update({
      where: { id: team.id },
      data: updateData,
    });

    return NextResponse.json({ success: true, team: updated });
  } catch (error) {
    console.error("PATCH /api/teams/[id] error:", error);
    return NextResponse.json(
      { error: "Jamoa sozlamalarini saqlashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'ting" }, { status: 401 });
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

    if (!permissions.canDeleteTeam) {
      return NextResponse.json(
        { error: "Jamoani faqat administrator o'chira oladi" },
        { status: 403 }
      );
    }

    await prisma.team.delete({ where: { id: team.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/teams/[id] error:", error);
    return NextResponse.json(
      { error: "Jamoani o'chirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
