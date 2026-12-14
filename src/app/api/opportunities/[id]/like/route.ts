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

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.userLike.findUnique({
        where: {
          userId_targetType_targetId: {
            userId: user.id,
            targetType: "OPPORTUNITY",
            targetId: params.id,
          },
        },
      });

      if (existing) {
        await tx.userLike.delete({ where: { id: existing.id } });
        const current = await tx.opportunity.findUnique({
          where: { id: params.id },
          select: { likesCount: true },
        });
        const nextCount = Math.max(0, (current?.likesCount ?? 1) - 1);
        const updated = await tx.opportunity.update({
          where: { id: params.id },
          data: { likesCount: nextCount },
        });
        return { liked: false, likesCount: updated.likesCount };
      }

      await tx.userLike.create({
        data: {
          userId: user.id,
          targetType: "OPPORTUNITY",
          targetId: params.id,
        },
      });
      const updated = await tx.opportunity.update({
        where: { id: params.id },
        data: { likesCount: { increment: 1 } },
      });
      return { liked: true, likesCount: updated.likesCount };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Opportunity like error:", error);
    return NextResponse.json(
      { error: "Like bosishda xatolik" },
      { status: 500 }
    );
  }
}
