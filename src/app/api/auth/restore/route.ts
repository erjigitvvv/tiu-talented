import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyToken,
  signToken,
  COOKIE_NAME,
  TokenPayload,
  getAuthCookieOptions,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const rawToken = typeof body?.token === "string" ? body.token.trim() : "";

    if (!rawToken) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const payload = verifyToken(rawToken);
    if (!payload?.userId) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const freshToken = signToken({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role as TokenPayload["role"],
      studentId: user.studentId,
    });

    const response = NextResponse.json({
      authenticated: true,
      sessionToken: freshToken,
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
      value: freshToken,
      ...getAuthCookieOptions(request),
    });

    return response;
  } catch (error) {
    console.error("Session restore error:", error);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
