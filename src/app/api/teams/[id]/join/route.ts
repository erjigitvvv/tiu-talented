import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendUserPushNotification } from "@/lib/notifications";
import { sanitizeHybridRoleInput } from "@/lib/team-roles";
import {
  encodeJoinPayload,
  getCooldownRemainingDays,
  MAX_ACTIVE_TEAMS_PER_STUDENT,
  parseJoinPayload,
  REJECTION_COOLDOWN_DAYS,
} from "@/lib/team-join-utils";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Jamoaga qo'shilish uchun avval tizimga kiring" },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        { error: "Faqat talabalar jamoaga a'zo bo'la oladi" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const role = sanitizeHybridRoleInput(body.role) || "MEMBER";
    const motivation =
      typeof body.joinNote === "string"
        ? body.joinNote.trim()
        : typeof body.motivation === "string"
        ? body.motivation.trim()
        : "";
    const portfolioUrlRaw =
      typeof body.portfolioUrl === "string" ? body.portfolioUrl.trim() : "";

    if (motivation.length < 5) {
      return NextResponse.json(
        {
          error:
            "Iltimos, «Jamoaga qanday amaliy foyda bera olasiz?» savoliga qisqacha (kamida 1 jumla) javob yozing.",
        },
        { status: 400 }
      );
    }

    const [team, studentProfile, acceptedMemberships, ledTeams] =
      await Promise.all([
        prisma.team.findUnique({
          where: { id: params.id },
        }),
        prisma.profile.findUnique({
          where: { userId: user.id },
          select: { fullName: true, groupName: true },
        }),
        prisma.teamMember.findMany({
          where: { userId: user.id, status: "ACCEPTED" },
          select: { teamId: true },
        }),
        prisma.team.findMany({
          where: { leaderId: user.id },
          select: { id: true },
        }),
      ]);

    if (!team) {
      return NextResponse.json({ error: "Jamoa topilmadi" }, { status: 404 });
    }

    if (team.leaderId === user.id) {
      return NextResponse.json(
        { error: "Siz ushbu jamoa sardorisiz" },
        { status: 400 }
      );
    }

    // Rule 1: Max 3 active teams per student
    const activeTeamIds = new Set<string>([
      ...acceptedMemberships.map((m) => m.teamId),
      ...ledTeams.map((t) => t.id),
    ]);

    if (
      !activeTeamIds.has(params.id) &&
      activeTeamIds.size >= MAX_ACTIVE_TEAMS_PER_STUDENT
    ) {
      return NextResponse.json(
        {
          error: `Bir talaba bir vaqtning o'zida ko'pi bilan ${MAX_ACTIVE_TEAMS_PER_STUDENT} ta jamoada faol bo'lishi mumkin.`,
        },
        { status: 400 }
      );
    }

    // Check existing membership & Rule 2: 7-day cooldown after rejection
    const existing = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: params.id,
          userId: user.id,
        },
      },
    });

    const encodedJoinNote = encodeJoinPayload({
      motivation,
      portfolioUrl: portfolioUrlRaw || null,
      rejectReason: null,
      rejectedAt: null,
    });

    let membership;

    if (existing) {
      if (existing.status === "ACCEPTED") {
        return NextResponse.json(
          { error: "Siz ushbu jamoaga allaqachon a'zosiz" },
          { status: 400 }
        );
      }
      if (existing.status === "PENDING") {
        return NextResponse.json(
          { error: "Sizning a'zolik so'rovingiz ko'rib chiqilmoqda" },
          { status: 400 }
        );
      }
      if (existing.status === "REJECTED") {
        const parsedPrev = parseJoinPayload(existing.joinNote);
        const daysLeft = getCooldownRemainingDays(
          parsedPrev.rejectedAt,
          existing.joinedAt
        );
        if (daysLeft > 0) {
          return NextResponse.json(
            {
              error: `Ushbu jamoaga qayta ariza topshirish uchun yana ${daysLeft} kun kutishingiz kerak (${REJECTION_COOLDOWN_DAYS} kunlik tanaffus).`,
              cooldownDaysLeft: daysLeft,
            },
            { status: 429 }
          );
        }
      }

      membership = await prisma.teamMember.update({
        where: { id: existing.id },
        data: {
          role,
          status: "PENDING",
          joinNote: encodedJoinNote,
          joinedAt: new Date(),
        },
      });
    } else {
      membership = await prisma.teamMember.create({
        data: {
          teamId: params.id,
          userId: user.id,
          role,
          status: "PENDING",
          joinNote: encodedJoinNote,
        },
      });
    }

    // Push notification to Team Sardor (in-app + Telegram Bot)
    const studentName = studentProfile?.fullName || "Talaba";
    const groupSuffix = studentProfile?.groupName
      ? ` (${studentProfile.groupName})`
      : "";

    await sendUserPushNotification({
      userId: team.leaderId,
      type: "TEAM_JOIN_REQUEST",
      title: "Yangi jamoaga qo'shilish so'rovi!",
      message: `${studentName}${groupSuffix} «${team.name}» jamoasiga qo'shilish so'rovini yubordi.`,
      link: "/tma/settings?view=team",
    });

    return NextResponse.json({ success: true, membership });
  } catch (error) {
    console.error("Team join error:", error);
    return NextResponse.json(
      { error: "Jamoaga qo'shilishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
