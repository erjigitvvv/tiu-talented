import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export interface RedeemedPerkRecord {
  id: string;
  userId: string;
  perkId: string;
  perkTitle: string;
  costCoins: number;
  voucherCode: string;
  status: string;
  fulfilledAt?: string | null;
  redeemedAt: string;
}

// Per-user in-flight mutex to prevent rapid parallel double-spend clicks
const activeRedeemUsers = new Set<string>();

export async function getUserRedemptions(
  userId: string
): Promise<RedeemedPerkRecord[]> {
  const rows = await prisma.perkRedemption.findMany({
    where: { userId },
    orderBy: { redeemedAt: "desc" },
  });

  return rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    perkId: r.perkId,
    perkTitle: r.perkTitle,
    costCoins: r.costCoins,
    voucherCode: r.voucherCode,
    status: r.status,
    fulfilledAt: r.fulfilledAt ? r.fulfilledAt.toISOString() : null,
    redeemedAt: r.redeemedAt.toISOString(),
  }));
}

export async function getUserSpentCoins(userId: string): Promise<number> {
  const agg = await prisma.perkRedemption.aggregate({
    where: {
      userId,
      status: { not: "CANCELLED" },
    },
    _sum: {
      costCoins: true,
    },
  });
  return agg._sum.costCoins ?? 0;
}

export async function redeemPerkAtomically(params: {
  userId: string;
  perkId: string;
  perkTitle: string;
  costCoins: number;
  earnedCoins: number;
}): Promise<
  | { ok: true; record: RedeemedPerkRecord; remainingCoins: number }
  | { ok: false; status: number; error: string }
> {
  if (activeRedeemUsers.has(params.userId)) {
    return {
      ok: false,
      status: 429,
      error: "Almashtirish jarayoni davom etmoqda, biroz kuting.",
    };
  }

  activeRedeemUsers.add(params.userId);
  try {
    const result = await prisma.$transaction(async (tx) => {
      const agg = await tx.perkRedemption.aggregate({
        where: {
          userId: params.userId,
          status: { not: "CANCELLED" },
        },
        _sum: { costCoins: true },
      });
      const currentSpent = agg._sum.costCoins ?? 0;
      const available = Math.max(0, params.earnedCoins - currentSpent);

      if (available < params.costCoins) {
        return {
          ok: false as const,
          status: 400,
          error: `TIU-Coin yetarli emas. Sizda ${available} ta, kerak: ${params.costCoins} ta.`,
        };
      }

      const suffix = crypto.randomBytes(3).toString("hex").slice(0, 5).toUpperCase();
      const voucherCode = `TIU-${new Date().getFullYear()}-${suffix}`;

      const created = await tx.perkRedemption.create({
        data: {
          userId: params.userId,
          perkId: params.perkId,
          perkTitle: params.perkTitle,
          costCoins: params.costCoins,
          voucherCode,
          status: "ISSUED",
        },
      });

      await tx.coinTransaction.create({
        data: {
          userId: params.userId,
          amount: -Math.abs(params.costCoins),
          type: "PERK_REDEEM",
          description: `Vaucher olindi: ${params.perkTitle} (${voucherCode})`,
          refId: voucherCode,
        },
      });

      return {
        ok: true as const,
        record: {
          id: created.id,
          userId: created.userId,
          perkId: created.perkId,
          perkTitle: created.perkTitle,
          costCoins: created.costCoins,
          voucherCode: created.voucherCode,
          status: created.status,
          fulfilledAt: null,
          redeemedAt: created.redeemedAt.toISOString(),
        },
        remainingCoins: available - params.costCoins,
      };
    });

    return result;
  } finally {
    activeRedeemUsers.delete(params.userId);
  }
}
