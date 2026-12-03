import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendUserPushNotification } from "@/lib/notifications";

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
    const role = typeof body.role === "string" && body.role.trim() ? body.role.trim() : "MEMBER";
    const joinNote = typeof body.joinNote === "string" ? body.joinNote.trim() : "";

    const [team, studentProfile] = await Promise.all([
      prisma.team.findUnique({
        where: { id: params.id },
      }),
      prisma.profile.findUnique({
        where: { userId: user.id },
        select: { fullName: true, groupName: true },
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

    // Check existing membership
    const existing = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: params.id,
          userId: user.id,
        },
      },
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
      // If previously REJECTED, allow re-applying by setting back to PENDING
      membership = await prisma.teamMember.update({
        where: { id: existing.id },
        data: {
          role,
          status: "PENDING",
          joinNote: joinNote || null,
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
          joinNote: joinNote || null,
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
      message: `${studentName}${groupSuffix} «${team.name}» jamoasiga qo'shilish so'rovini yubordi. Profilini ko'rib tasdiqlashingiz yoki rad etishingiz mumkin.`,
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
