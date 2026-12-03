import { prisma } from "@/lib/prisma";

interface SendPushParams {
  userId: string;
  type: "TEAM_JOIN_REQUEST" | "TEAM_JOIN_APPROVED" | "TEAM_JOIN_REJECTED" | "SYSTEM";
  title: string;
  message: string;
  link?: string;
}

/**
 * 1. Saves an in-app Notification row in SQLite (visible inside TMA immediately).
 * 2. If the recipient has a linked Telegram ID and TELEGRAM_BOT_TOKEN is configured,
 *    sends a real Telegram Bot Push Notification with a Mini App button!
 */
export async function sendUserPushNotification({
  userId,
  type,
  title,
  message,
  link,
}: SendPushParams) {
  try {
    const [notification, recipient] = await Promise.all([
      prisma.notification.create({
        data: {
          userId,
          type,
          title,
          message,
          link: link || null,
        },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { telegramId: true },
      }),
    ]);

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const baseMiniAppUrl = process.env.MINI_APP_URL;

    if (botToken && recipient?.telegramId) {
      const targetUrl =
        baseMiniAppUrl && link
          ? `${baseMiniAppUrl.replace(/\/tma\/?$/, "")}${link}`
          : baseMiniAppUrl;

      const text = `🔔 <b>${escapeHtml(title)}</b>\n\n${escapeHtml(message)}`;
      const payload: Record<string, unknown> = {
        chat_id: recipient.telegramId,
        text,
        parse_mode: "HTML",
      };

      if (targetUrl) {
        payload.reply_markup = {
          inline_keyboard: [
            [
              {
                text: "📲 Ilovada ko'rish",
                web_app: { url: targetUrl },
              },
            ],
          ],
        };
      }

      // Fire-and-forget with 4s timeout so API response is never blocked
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
        .catch(() => {})
        .finally(() => clearTimeout(timeout));
    }

    return notification;
  } catch (error) {
    console.error("sendUserPushNotification error:", error);
    return null;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
