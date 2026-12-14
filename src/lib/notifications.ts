import { prisma } from "@/lib/prisma";
import { getPublicMiniAppUrl } from "@/lib/telegram-bot";

export type NotificationType =
  | "TEAM_JOIN_REQUEST"
  | "TEAM_JOIN_APPROVED"
  | "TEAM_JOIN_REJECTED"
  | "NEW_OPPORTUNITY"
  | "APPLICATION_ACCEPTED"
  | "APPLICATION_REJECTED"
  | "ACHIEVEMENT_APPROVED"
  | "ACHIEVEMENT_REJECTED"
  | "REWARD_REDEEMED"
  | "SYSTEM";

interface SendPushParams {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

/**
 * 1. Saves an in-app Notification row in SQLite (visible inside TMA immediately via 3s push banner).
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

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const baseMiniAppUrl = getPublicMiniAppUrl();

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

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      try {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } catch {
        // Ignore transient Telegram API errors
      } finally {
        clearTimeout(timeout);
      }
    }

    return notification;
  } catch (error) {
    console.error("sendUserPushNotification error:", error);
    return null;
  }
}

/**
 * Broadcasts a smart notification to all active students when a new opportunity/grant is published.
 */
export async function broadcastNewOpportunityNotification(params: {
  opportunityId: string;
  title: string;
  type: string;
  award?: string | null;
}) {
  try {
    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
      select: { id: true, telegramId: true },
      take: 200,
    });

    const awardPart = params.award ? ` Mukofot: ${params.award}.` : "";
    const title = `Yangi ${params.type}: ${params.title}`;
    const message = `TIU Talented platformasida yangi imkoniyat ochildi!${awardPart} Hoziroq ko'rib ariza topshiring.`;
    const link = `/tma/opportunities/${params.opportunityId}`;

    // Batch create in-app notifications + fire-and-forget Telegram pushes
    await Promise.allSettled(
      students.map((st) =>
        sendUserPushNotification({
          userId: st.id,
          type: "NEW_OPPORTUNITY",
          title,
          message,
          link,
        })
      )
    );
  } catch (error) {
    console.error("broadcastNewOpportunityNotification error:", error);
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
