import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  signToken,
  COOKIE_NAME,
  TokenPayload,
  getAuthCookieOptions,
} from "@/lib/auth";
import { verifyTelegramInitData } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const initData = typeof body?.initData === "string" ? body.initData : "";

    const tgUser = verifyTelegramInitData(initData);
    if (!tgUser) {
      return NextResponse.json(
        { error: "Telegram sessiya ma'lumotlari tasdiqlanmadi" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { telegramId: tgUser.id },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        telegramUser: tgUser,
      });
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role as TokenPayload["role"],
      studentId: user.studentId,
    });

    const response = NextResponse.json({
      authenticated: true,
      sessionToken: token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        studentId: user.studentId,
        telegramId: user.telegramId,
        fullName: user.profile?.fullName,
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      ...getAuthCookieOptions(request),
    });

    return response;
  } catch (error) {
    console.error("Telegram auth error:", error);
    return NextResponse.json(
      { error: "Telegram orqali kirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
