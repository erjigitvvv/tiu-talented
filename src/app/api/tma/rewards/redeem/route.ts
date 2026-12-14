import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateGamification, TIU_PERKS_CATALOG } from "@/lib/gamification";
import { redeemPerkAtomically } from "@/lib/tiu-coins-store";
import { sendUserPushNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Avtorizatsiyadan o'ting" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const perkId = typeof body.perkId === "string" ? body.perkId : "";
    const perk = TIU_PERKS_CATALOG.find((p) => p.id === perkId);

    if (!perk) {
      return NextResponse.json(
        { error: "Imtiyoz topilmadi" },
        { status: 404 }
      );
    }

    const [
      profile,
      approvedAch,
      allApps,
      acceptedApps,
      acceptedMemberships,
      ledTeams,
    ] = await Promise.all([
      prisma.profile.findUnique({ where: { userId: user.id } }),
      prisma.achievement.count({
        where: { userId: user.id, status: "APPROVED" },
      }),
      prisma.application.count({ where: { userId: user.id } }),
      prisma.application.count({
        where: { userId: user.id, status: "ACCEPTED" },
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

    const activeTeamsCount = new Set([
      ...acceptedMemberships.map((m) => m.teamId),
      ...ledTeams.map((t) => t.id),
    ]).size;

    const summary = evaluateGamification({
      totalPoints: profile?.totalPoints ?? 0,
      gpa: profile?.gpa ?? 0,
      approvedAchievementsCount: approvedAch,
      applicationsCount: allApps,
      acceptedApplicationsCount: acceptedApps,
      activeTeamsCount,
      hasAvatar: Boolean(profile?.avatarUrl),
      hasBioOrHeadline: Boolean(profile?.bio || profile?.headline),
      hasSkillsOrInterests: Boolean(profile?.skills || profile?.interests),
      hasTelegram: Boolean(profile?.telegram),
      spentCoins: 0,
    });

    const redeemResult = await redeemPerkAtomically({
      userId: user.id,
      perkId: perk.id,
      perkTitle: perk.title,
      costCoins: perk.costCoins,
      earnedCoins: summary.earnedCoins,
    });

    if (!redeemResult.ok) {
      return NextResponse.json(
        { error: redeemResult.error },
        { status: redeemResult.status }
      );
    }

    const redemption = redeemResult.record;

    await sendUserPushNotification({
      userId: user.id,
      type: "REWARD_REDEEMED",
      title: `Vaucher olindi: ${perk.title}`,
      message: `${perk.costCoins} TIU-Coin evaziga «${perk.title}» faollashtirildi. Vaucher kodi: ${redemption.voucherCode}`,
      link: "/tma/rewards",
    });

    return NextResponse.json({
      success: true,
      redemption,
      availableCoins: redeemResult.remainingCoins,
    });
  } catch (error) {
    console.error("POST /api/tma/rewards/redeem error:", error);
    return NextResponse.json(
      { error: "Almashtirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
