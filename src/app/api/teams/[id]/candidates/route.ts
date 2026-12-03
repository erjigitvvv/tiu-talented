import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";

export const dynamic = "force-dynamic";

export async function GET(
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

    if (!permissions.canManageRequests) {
      return NextResponse.json(
        { error: "Faqat sardor yoki administrator a'zo qo'sha oladi" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();

    const acceptedIds = new Set(
      team.members
        .filter((m) => m.status === "ACCEPTED")
        .map((m) => m.userId)
    );
    acceptedIds.add(team.leaderId);

    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        profile: { isNot: null },
      },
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
            totalPoints: true,
          },
        },
      },
      orderBy: {
        profile: {
          totalPoints: "desc",
        },
      },
    });

    const candidates = students
      .filter((s) => !acceptedIds.has(s.id) && s.profile)
      .filter((s) => {
        if (!q) return true;
        const p = s.profile!;
        const hay = [
          p.fullName,
          p.groupName,
          p.faculty,
          p.dekanat || "",
          p.specialty || "",
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 15)
      .map((s) => ({
        userId: s.id,
        fullName: s.profile!.fullName,
        avatarUrl: s.profile!.avatarUrl || null,
        groupName: s.profile!.groupName,
        faculty: s.profile!.dekanat || s.profile!.faculty,
        specialty: s.profile!.specialty || null,
        totalPoints: s.profile!.totalPoints,
      }));

    return NextResponse.json({ candidates });
  } catch (error) {
    console.error("GET /api/teams/[id]/candidates error:", error);
    return NextResponse.json(
      { error: "Talabalarni qidirishda xatolik" },
      { status: 500 }
    );
  }
}
