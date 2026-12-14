import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  comparePassword,
  signToken,
  COOKIE_NAME,
  TokenPayload,
  getAuthCookieOptions,
} from "@/lib/auth";
import { normalizePhone, validateTiuMail } from "@/lib/validation";
import { verifyTelegramInitData } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const { login, password, email, telegramInitData, strictTiuMail } = await request.json();
    const identifier = (email || login || "").trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Hero-Study email (misol@tiumail.uz) va parolni kiriting" },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.toLowerCase();

    if (strictTiuMail) {
      const emailCheck = validateTiuMail(cleanIdentifier);
      if (!emailCheck.valid) {
        return NextResponse.json(
          { error: emailCheck.error },
          { status: 400 }
        );
      }
    }

    const normalizedPhone = normalizePhone(identifier);

    // Agar strictTiuMail yoqilgan bo'lsa faqat @tiumail.uz bo'yicha qidirish
    const user = strictTiuMail
      ? await prisma.user.findUnique({
          where: { email: cleanIdentifier },
          include: { profile: true },
        })
      : await prisma.user.findFirst({
          where: {
            OR: [
              { email: cleanIdentifier },
              { phone: identifier },
              ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
              { studentId: identifier.toUpperCase() },
            ],
          },
          include: { profile: true },
        });

    if (!user) {
      return NextResponse.json(
        { error: "Bunday foydalanuvchi topilmadi" },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Parol noto'g'ri kiritildi" },
        { status: 401 }
      );
    }

    // Optional Telegram Mini App account linking upon successful login
    let linkedTelegramId = user.telegramId;
    if (typeof telegramInitData === "string" && telegramInitData && !user.telegramId) {
      const tgUser = verifyTelegramInitData(telegramInitData);
      if (tgUser) {
        const existingTgOwner = await prisma.user.findUnique({
          where: { telegramId: tgUser.id },
          select: { id: true },
        });
        if (!existingTgOwner) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              telegramId: tgUser.id,
              ...(user.profile && !user.profile.telegram && tgUser.username
                ? {
                    profile: {
                      update: {
                        telegram: `@${tgUser.username}`,
                      },
                    },
                  }
                : {}),
            },
          });
          linkedTelegramId = tgUser.id;
        }
      }
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role as TokenPayload["role"],
      studentId: user.studentId,
    });

    const response = NextResponse.json({
      success: true,
      sessionToken: token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        telegramId: linkedTelegramId,
        role: user.role,
        studentId: user.studentId,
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
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Tizimga kirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
