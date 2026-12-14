import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const RAW_JWT_SECRET = process.env.JWT_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !RAW_JWT_SECRET) {
  console.warn(
    "WARNING: JWT_SECRET environment variable is not set in production. Please configure JWT_SECRET in Vercel Environment Variables."
  );
}
const JWT_SECRET = RAW_JWT_SECRET || "tiu-talented-super-secret-key-2026-development";
export const COOKIE_NAME = "tiu_auth_token";

export function getAuthCookieOptions(request: Request) {
  const proto = request.headers.get("x-forwarded-proto");
  const isHttps = proto === "https" || request.url.startsWith("https://");
  return {
    httpOnly: true,
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
  };
}

export interface TokenPayload {
  userId: string;
  email?: string | null;
  phone?: string | null;
  role: "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN";
  studentId?: string | null;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        profile: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      studentId: user.studentId,
      telegramId: user.telegramId,
      role: user.role,
      profile: user.profile,
    };
  } catch {
    return null;
  }
}
