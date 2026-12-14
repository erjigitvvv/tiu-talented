import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendUserPushNotification } from "@/lib/notifications";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "DEPT_ADMIN" && user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const vouchers = await prisma.perkRedemption.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { voucherCode: { contains: q } },
                { perkTitle: { contains: q } },
                { user: { profile: { fullName: { contains: q } } } },
              ],
            }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: {
              select: {
                fullName: true,
                faculty: true,
                groupName: true,
              },
            },
          },
        },
      },
      orderBy: { redeemedAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ vouchers });
  } catch (error) {
    console.error("GET /api/admin/vouchers error:", error);
    return NextResponse.json(
      { error: "Vaucherlarni yuklashda xatolik" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "DEPT_ADMIN" && user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const id = typeof body.id === "string" ? body.id : "";
    const action = body.action === "FULFILL" || body.action === "CANCEL" ? body.action : "";
    const adminNote = typeof body.adminNote === "string" ? body.adminNote.trim() : null;

    if (!id || !action) {
      return NextResponse.json(
        { error: "id va action (FULFILL | CANCEL) talab qilinadi" },
        { status: 400 }
      );
    }

    const existing = await prisma.perkRedemption.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Vaucher topilmadi" }, { status: 404 });
    }
    if (existing.status !== "ISSUED") {
      return NextResponse.json(
        { error: "Ushbu vaucher allaqachon yakunlangan" },
        { status: 400 }
      );
    }

    const nextStatus = action === "FULFILL" ? "FULFILLED" : "CANCELLED";

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.perkRedemption.update({
        where: { id },
        data: {
          status: nextStatus,
          fulfilledById: user.id,
          fulfilledAt: new Date(),
          adminNote,
        },
      });

      if (nextStatus === "CANCELLED") {
        await tx.coinTransaction.create({
          data: {
            userId: existing.userId,
            amount: Math.abs(existing.costCoins),
            type: "REFUND",
            description: `Vaucher bekor qilindi (${existing.voucherCode}) — coin qaytarildi`,
            refId: existing.voucherCode,
          },
        });
      }

      return row;
    });

    await sendUserPushNotification({
      userId: existing.userId,
      type: "REWARD_REDEEMED",
      title:
        nextStatus === "FULFILLED"
          ? `Sovrin topshirildi: ${existing.perkTitle}`
          : `Vaucher bekor qilindi: ${existing.perkTitle}`,
      message:
        nextStatus === "FULFILLED"
          ? `${existing.voucherCode} kodli vaucheringiz tasdiqlandi va topshirildi!`
          : `${existing.voucherCode} bekor qilindi. ${existing.costCoins} TIU-Coin hisobingizga qaytarildi.`,
      link: "/tma/rewards",
    });

    return NextResponse.json({ success: true, voucher: updated });
  } catch (error) {
    console.error("PATCH /api/admin/vouchers error:", error);
    return NextResponse.json(
      { error: "Vaucherni yangilashda xatolik" },
      { status: 500 }
    );
  }
}
