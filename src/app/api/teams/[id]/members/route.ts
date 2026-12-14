import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateTeamPermissions } from "@/lib/team-permissions";
import { sendUserPushNotification } from "@/lib/notifications";
import { sanitizeHybridRoleInput } from "@/lib/team-roles";
import {
  encodeJoinPayload,
  MAX_ACTIVE_TEAMS_PER_STUDENT,
  parseJoinPayload,
  REJECTION_COOLDOWN_DAYS,
} from "@/lib/team-join-utils";

const ALLOWED_STATUSES = new Set(["ACCEPTED", "REJECTED"]);

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    const { userId, role } = await request.json();
    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Talaba tanlanishi shart" },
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

    if (!permissions.canManageRequests) {
      return NextResponse.json(
        { error: "Faqat sardor yoki administrator a'zo qo'sha oladi" },
        { status: 403 }
      );
    }

    const candidate = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!candidate || candidate.role !== "STUDENT") {
      return NextResponse.json(
        { error: "Faqat talabalarni jamoaga qo'shish mumkin" },
        { status: 400 }
      );
    }

    const resolvedRole = sanitizeHybridRoleInput(role) || "MEMBER";

    const existing = team.members.find((m) => m.userId === userId);
    if (existing) {
      if (existing.status === "ACCEPTED") {
        return NextResponse.json(
          { error: "Bu talaba allaqachon jamoa a'zosi" },
          { status: 400 }
        );
      }
      const updated = await prisma.teamMember.update({
        where: { id: existing.id },
        data: { status: "ACCEPTED", role: resolvedRole },
      });
      return NextResponse.json({ success: true, member: updated });
    }

    const created = await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId,
        role: resolvedRole,
        status: "ACCEPTED",
        orderIndex: 10,
      },
    });

    return NextResponse.json({ success: true, member: created });
  } catch (error) {
    console.error("POST /api/teams/[id]/members error:", error);
    return NextResponse.json(
      { error: "A'zo qo'shishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    const { memberId, status, role, rejectReason } = await request.json();

    if (!memberId) {
      return NextResponse.json({ error: "A'zo identifikatori kerak" }, { status: 400 });
    }

    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        members: {
          select: { id: true, userId: true, role: true, status: true, joinNote: true },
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

    if (!permissions.canManageRequests && !permissions.canAssignRoles) {
      return NextResponse.json(
        { error: "Bu amalni bajarishga vakolatingiz yo'q" },
        { status: 403 }
      );
    }

    const targetMember = team.members.find((m) => m.id === memberId);
    if (!targetMember) {
      return NextResponse.json({ error: "A'zo topilmadi" }, { status: 404 });
    }

    const data: { status?: string; role?: string; joinNote?: string | null } = {};
    const cleanRejectReason =
      typeof rejectReason === "string" && rejectReason.trim()
        ? rejectReason.trim().slice(0, 140)
        : null;

    if (typeof status === "string") {
      if (!ALLOWED_STATUSES.has(status)) {
        return NextResponse.json({ error: "Noto'g'ri holat" }, { status: 400 });
      }
      if (targetMember.userId === team.leaderId && status === "REJECTED") {
        return NextResponse.json(
          { error: "Sardorni rad etib bo'lmaydi" },
          { status: 400 }
        );
      }

      if (status === "ACCEPTED" && targetMember.status !== "ACCEPTED") {
        const [acceptedTeams, ledTeams] = await Promise.all([
          prisma.teamMember.findMany({
            where: { userId: targetMember.userId, status: "ACCEPTED" },
            select: { teamId: true },
          }),
          prisma.team.findMany({
            where: { leaderId: targetMember.userId },
            select: { id: true },
          }),
        ]);
        const activeIds = new Set([
          ...acceptedTeams.map((t) => t.teamId),
          ...ledTeams.map((t) => t.id),
        ]);
        if (!activeIds.has(team.id) && activeIds.size >= MAX_ACTIVE_TEAMS_PER_STUDENT) {
          return NextResponse.json(
            {
              error: `Ushbu talaba allaqachon ${MAX_ACTIVE_TEAMS_PER_STUDENT} ta faol jamoada a'zo (maksimal limit).`,
            },
            { status: 400 }
          );
        }
      }

      if (status === "REJECTED") {
        const prev = parseJoinPayload(targetMember.joinNote);
        data.joinNote = encodeJoinPayload({
          motivation: prev.motivation,
          portfolioUrl: prev.portfolioUrl,
          rejectReason: cleanRejectReason || "Sardor tomonidan rad etildi",
          rejectedAt: new Date().toISOString(),
        });
      }

      data.status = status;
    }

    if (typeof role === "string") {
      const sanitizedRole = sanitizeHybridRoleInput(role);
      if (!sanitizedRole) {
        return NextResponse.json(
          { error: "Rol nomi kamida 2 ta belgidan iborat bo'lishi kerak" },
          { status: 400 }
        );
      }
      if (targetMember.userId === team.leaderId) {
        return NextResponse.json(
          { error: "Sardor rolini o'zgartirish uchun avval sardorlikni topshiring" },
          { status: 400 }
        );
      }
      data.role = sanitizedRole;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "Yangilash uchun ma'lumot yuborilmadi" },
        { status: 400 }
      );
    }

    const updated = await prisma.teamMember.update({
      where: { id: memberId },
      data,
    });

    // Send Push Notification to the student when their request is ACCEPTED or REJECTED
    if (data.status === "ACCEPTED" && targetMember.status === "PENDING") {
      await sendUserPushNotification({
        userId: targetMember.userId,
        type: "TEAM_JOIN_APPROVED",
        title: "So'rovingiz tasdiqlandi!",
        message: `Tabriklaymiz! Siz «${team.name}» jamoasiga a'zo sifatida qabul qilindingiz.`,
        link: `/tma/teams/${team.id}`,
      });
    } else if (data.status === "REJECTED" && targetMember.status === "PENDING") {
      const reasonSuffix = cleanRejectReason
        ? ` Sabab: «${cleanRejectReason}».`
        : "";
      await sendUserPushNotification({
        userId: targetMember.userId,
        type: "TEAM_JOIN_REJECTED",
        title: "So'rovingiz rad etildi",
        message: `«${team.name}» jamoasiga so'rovingiz rad etildi.${reasonSuffix} ${REJECTION_COOLDOWN_DAYS} kundan so'ng qayta ariza topshirishingiz mumkin.`,
        link: `/tma/teams/${team.id}`,
      });
    }

    return NextResponse.json({ success: true, member: updated });
  } catch (error) {
    console.error("Member update error:", error);
    return NextResponse.json(
      { error: "A'zo holatini o'zgartirishda xatolik" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    }

    let memberId: string | undefined;
    try {
      const body = await request.json();
      memberId = body?.memberId;
    } catch {
      // Allow empty body when leaving team as self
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

    const targetMember = memberId
      ? team.members.find((m) => m.id === memberId)
      : team.members.find((m) => m.userId === user.id);

    if (!targetMember) {
      return NextResponse.json({ error: "A'zolik topilmadi" }, { status: 404 });
    }

    const isSelf = targetMember.userId === user.id;

    if (isSelf) {
      if (!permissions.canLeaveTeam) {
        return NextResponse.json(
          {
            error:
              permissions.leaveBlockedReason ||
              "Hozircha jamoadan chiqa olmaysiz",
          },
          { status: 400 }
        );
      }
    } else {
      if (!permissions.canRemoveMembers) {
        return NextResponse.json(
          { error: "Boshqa a'zoni chiqarishga vakolatingiz yo'q" },
          { status: 403 }
        );
      }
      if (targetMember.userId === team.leaderId) {
        return NextResponse.json(
          { error: "Sardorni jamoadan chiqarib bo'lmaydi" },
          { status: 400 }
        );
      }
    }

    await prisma.teamMember.delete({ where: { id: targetMember.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/teams/[id]/members error:", error);
    return NextResponse.json(
      { error: "A'zoni o'chirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
