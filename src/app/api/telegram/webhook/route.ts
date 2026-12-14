import { NextResponse } from "next/server";
import { handleTelegramUpdate, TelegramUpdate } from "@/lib/telegram-bot";

export async function POST(request: Request) {
  try {
    const secretHeader = request.headers.get("x-telegram-bot-api-secret-token");
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (process.env.NODE_ENV === "production" && !expectedSecret) {
      return NextResponse.json(
        { error: "Webhook secret is not configured" },
        { status: 500 }
      );
    }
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
  return NextResponse.json({
    ok: true,
    service: "TIU Talents Telegram Bot Webhook",
  });
}
