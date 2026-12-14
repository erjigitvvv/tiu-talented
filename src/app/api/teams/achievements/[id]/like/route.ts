import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Like bosish uchun tizimga kiring" },
        { status: 401 }
      );
    }

    const achievementId = params.id;
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.userLike.findUnique({
        where: {
          userId_targetType_targetId: {
            userId: user.id,
            targetType: "TEAM_ACHIEVEMENT",
            targetId: achievementId,
          },
        },
      });

      if (existing) {
        await tx.userLike.delete({ where: { id: existing.id } });
        const current = await tx.teamAchievement.findUnique({
          where: { id: achievementId },
          select: { likesCount: true },
        });
        const nextCount = Math.max(0, (current?.likesCount ?? 1) - 1);
        const updated = await tx.teamAchievement.update({
          where: { id: achievementId },
          data: { likesCount: nextCount },
        });
        return { liked: false, likesCount: updated.likesCount };
      }

      await tx.userLike.create({
        data: {
          userId: user.id,
          targetType: "TEAM_ACHIEVEMENT",
          targetId: achievementId,
        },
      });
      const updated = await tx.teamAchievement.update({
        where: { id: achievementId },
        data: { likesCount: { increment: 1 } },
      });
      return { liked: true, likesCount: updated.likesCount };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Team achievement like error:", error);
    return NextResponse.json(
      { error: "Like bosishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
