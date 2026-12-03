import crypto from "crypto";

export interface VerifiedTelegramUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
  photoUrl: string | null;
}

const MAX_AUTH_AGE_SECONDS = 86400; // 24 hours

/**
 * Verifies Telegram WebApp initData signature using HMAC-SHA256 against TELEGRAM_BOT_TOKEN.
 * Returns the verified Telegram user object, or null if invalid/expired.
 */
export function verifyTelegramInitData(initData: string): VerifiedTelegramUser | null {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken || !initData || typeof initData !== "string") {
      return null;
    }

    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) {
      return null;
    }

    params.delete("hash");

    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join("\n");

    const secretKey = crypto
      .createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();

    const calculatedHash = crypto
      .createHmac("sha256", secretKey)
      .update(dataCheckString)
      .digest("hex");

    const hashBuf = Buffer.from(hash, "hex");
    const calcBuf = Buffer.from(calculatedHash, "hex");
    if (hashBuf.length === 0 || hashBuf.length !== calcBuf.length) {
      return null;
    }

    if (!crypto.timingSafeEqual(hashBuf, calcBuf)) {
      return null;
    }

    const authDateRaw = params.get("auth_date");
    if (!authDateRaw || !/^\d+$/.test(authDateRaw)) {
      return null;
    }

    const authDate = Number(authDateRaw);
    const now = Math.floor(Date.now() / 1000);
    if (now - authDate > MAX_AUTH_AGE_SECONDS || authDate > now + 300) {
      return null;
    }

    const userRaw = params.get("user");
    if (!userRaw) {
      return null;
    }

    const parsedUser = JSON.parse(userRaw);
    if (!parsedUser || parsedUser.id === undefined || parsedUser.id === null) {
      return null;
    }

    return {
      id: String(parsedUser.id),
      firstName: typeof parsedUser.first_name === "string" ? parsedUser.first_name : "",
      lastName: typeof parsedUser.last_name === "string" ? parsedUser.last_name : "",
      username: typeof parsedUser.username === "string" ? parsedUser.username : null,
      photoUrl: typeof parsedUser.photo_url === "string" ? parsedUser.photo_url : null,
    };
  } catch {
    return null;
  }
}
