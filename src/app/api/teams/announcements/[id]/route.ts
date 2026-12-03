import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    const ann = await prisma.teamAnnouncement.findUnique({
      where: { id: params.id },
      include: { team: { select: { leaderId: true } } },
    });

    if (!ann) {
      return NextResponse.json({ error: "E'lon topilmadi" }, { status: 404 });
    }

    const isAdmin = user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN";
    const isLeader = ann.team.leaderId === user.id;

    if (!isLeader && !isAdmin) {
      return NextResponse.json(
        { error: "Faqat jamoa sardori yoki administrator e'lonni o'chira oladi" },
        { status: 403 }
      );
    }

    await prisma.teamAnnouncement.delete({ where: { id: ann.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/teams/announcements/[id] error:", error);
    return NextResponse.json(
      { error: "E'lonni o'chirishda xatolik" },
      { status: 500 }
    );
  }
}
