import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  signToken,
  COOKIE_NAME,
  TokenPayload,
  getAuthCookieOptions,
} from "@/lib/auth";
import {
  normalizePhone,
  validatePassword,
  validateTiuMail,
} from "@/lib/validation";
import { verifyTelegramInitData } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const {
      firstName,
      lastName,
      phone,
      email,
      password,
      confirmPassword,
      telegramInitData,
    } = await request.json();

    const cleanFirstName = typeof firstName === "string" ? firstName.trim() : "";
    const cleanLastName = typeof lastName === "string" ? lastName.trim() : "";
    const rawPhone = typeof phone === "string" ? phone.trim() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanFirstName || !cleanLastName || !rawPhone || !rawPassword || !email) {
      return NextResponse.json(
        { error: "Ism, familiya, telefon raqam, Hero-Study email va parolni kiritish majburiy" },
        { status: 400 }
      );
    }

    if (typeof confirmPassword === "string" && confirmPassword !== rawPassword) {
      return NextResponse.json(
        { error: "Kiritilgan parollar bir-biriga mos kelmadi" },
        { status: 400 }
      );
    }

    const passwordCheck = validatePassword(rawPassword);
    if (!passwordCheck.valid) {
      return NextResponse.json(
        { error: passwordCheck.error },
        { status: 400 }
      );
    }

    const emailCheck = validateTiuMail(email);
    if (!emailCheck.valid) {
      return NextResponse.json(
        { error: emailCheck.error },
        { status: 400 }
      );
    }
    const cleanEmail = emailCheck.cleanEmail;

    const cleanPhone = normalizePhone(rawPhone);
    const digitCount = cleanPhone.replace(/\D/g, "").length;
    if (digitCount < 9) {
      return NextResponse.json(
        { error: "Telefon raqam noto'g'ri formatda kiritilgan" },
        { status: 400 }
      );
    }

    // Tekshirish: telefon yoki email oldin ro'yxatdan o'tganmi?
    const phoneCandidates = Array.from(new Set([cleanPhone, rawPhone]));
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          ...phoneCandidates.map((p) => ({ phone: p })),
          ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Ushbu telefon raqam yoki email allaqachon ro'yxatdan o'tgan" },
        { status: 400 }
      );
    }

    // Optional Telegram Mini App verification and linking
    let verifiedTgUser =
      typeof telegramInitData === "string" && telegramInitData
        ? verifyTelegramInitData(telegramInitData)
        : null;

    if (verifiedTgUser) {
      const existingByTg = await prisma.user.findUnique({
        where: { telegramId: verifiedTgUser.id },
        select: { id: true },
      });
      if (existingByTg) {
        verifiedTgUser = null;
      }
    }

    const fullName = `${cleanFirstName} ${cleanLastName}`;
    const passwordHash = await hashPassword(rawPassword);

    const user = await prisma.user.create({
      data: {
        phone: cleanPhone,
        email: cleanEmail,
        telegramId: verifiedTgUser?.id ?? null,
        passwordHash,
        role: "STUDENT",
        profile: {
          create: {
            firstName: cleanFirstName,
            lastName: cleanLastName,
            fullName,
            phone: cleanPhone,
            telegram: verifiedTgUser?.username
              ? `@${verifiedTgUser.username}`
              : null,
            avatarUrl: verifiedTgUser?.photoUrl || null,
            dekanat: "Axborot Texnologiyalari Dekanati",
            faculty: "Axborot Texnologiyalari Dekanati",
            specialty: "Yo'nalish tanlanmagan",
            groupName: "Biriktirilmagan",
            courseYear: 1,
            totalPoints: 0,
          },
        },
      },
      include: { profile: true },
    });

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
        phone: user.phone,
        email: user.email,
        telegramId: user.telegramId,
        role: user.role,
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
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Ro'yxatdan o'tishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
