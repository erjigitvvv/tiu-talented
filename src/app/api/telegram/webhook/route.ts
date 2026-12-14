import { NextResponse } from "next/server";
import {
  callTelegramApi,
  getBotToken,
  getPublicMiniAppUrl,
  handleTelegramUpdate,
  TelegramUpdate,
} from "@/lib/telegram-bot";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const secretHeader = request.headers.get("x-telegram-bot-api-secret-token");
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (expectedSecret && secretHeader !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const update = (await request.json()) as TelegramUpdate;
    if (!update || typeof update.update_id !== "number") {
      return NextResponse.json({ ok: true });
    }

    await handleTelegramUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET() {
  const token = getBotToken();
  const miniAppUrl = getPublicMiniAppUrl();
  let bot: { ok: boolean; username?: string } = { ok: false };

  if (token) {
    try {
      const me = await callTelegramApi("getMe");
      bot = {
        ok: Boolean(me?.ok),
        username: me?.result?.username,
      };
    } catch {
      bot = { ok: false };
    }
  }

  return NextResponse.json({
    ok: true,
    service: "TIU Talents Telegram Bot Webhook",
    hasBotToken: Boolean(token),
    bot,
    miniAppUrl,
  });
}
