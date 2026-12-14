import fs from "fs";
import path from "path";

// Load .env.local if present
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN?.trim();
const WEBHOOK_ENDPOINT =
  process.env.LOCAL_WEBHOOK_URL?.trim() ||
  "http://localhost:3000/api/telegram/webhook";
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || "";

if (!BOT_TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN topilmadi (.env.local ni tekshiring).");
  process.exit(1);
}

const TG_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function tgCall(method, body = {}) {
  const res = await fetch(`${TG_API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function startPolling() {
  // Remove any old webhook so getUpdates polling works cleanly
  await tgCall("deleteWebhook", { drop_pending_updates: false });

  // Register official bot branding (name, short bio, welcome description, commands)
  const nameRes = await tgCall("setMyName", { name: "TIU Talents" });
  const shortUzRes = await tgCall("setMyShortDescription", {
    short_description:
      "Tashkent International University iqtidorli talabalar portali — reyting, jamoalar, TIU-Coin va rasmiy merch.",
  });
  await tgCall("setMyShortDescription", {
    language_code: "ru",
    short_description:
      "Портал одарённых студентов TIU — рейтинг, команды, TIU-Coin и официальный мерч университета.",
  });
  const descUzRes = await tgCall("setMyDescription", {
    description: [
      "🎓 TIU Talents — Toshkent Xalqaro Universitetining rasmiy iqtidorli talabalar platformasi.",
      "",
      "Nimalar qila olasiz:",
      "• Shaxsiy portfel va universitet reytingini kuzatish",
      "• Yutuqlarni tasdiqlatib ball va TIU-Coin yig'ish",
      "• TIU Starter → Active → Expert → Elite unvonlariga ko'tarilish",
      "• Loyiha jamoalari, grant va tanlovlarga qo'shilish",
      "• TIU-Perks do'konida rasmiy TIU merch va imtiyozlarga almashtirish",
      "",
      "Boshlash uchun «Start» tugmasini bosing 👇",
    ].join("\n"),
  });
  await tgCall("setMyDescription", {
    language_code: "ru",
    description: [
      "🎓 TIU Talents — официальная платформа одарённых студентов Tashkent International University.",
      "",
      "Возможности платформы:",
      "• Личное портфолио и рейтинг студентов университета",
      "• Подтверждение достижений, начисление баллов и TIU-Coin",
      "• Цифровые звания: TIU Starter → Active → Expert → Elite",
      "• Вступление в команды, гранты и конкурсы",
      "• Обмен TIU-Coin на официальный мерч и привилегии TIU-Perks",
      "",
      "Нажмите «Start», чтобы начать 👇",
    ].join("\n"),
  });
  console.log(
    "Bot qadoqlash yangilandi | name:",
    nameRes?.ok,
    "| shortBio:",
    shortUzRes?.ok,
    "| desc:",
    descUzRes?.ok
  );

  // Register /start, /menu and /help commands in Telegram bot menu
  await tgCall("setMyCommands", {
    commands: [
      { command: "start", description: "Platformani boshlash va til tanlash" },
      { command: "menu", description: "Asosiy menyu va Mini-App tugmalari" },
      { command: "help", description: "Savol, taklif yoki murojaat yuborish" },
    ],
  });

  // Register Mini App Menu Button when HTTPS MINI_APP_URL is configured
  const rawMiniApp = process.env.MINI_APP_URL?.trim() || "";
  if (rawMiniApp.startsWith("https://")) {
    const cleanUrl = rawMiniApp.replace(/\/+$/, "");
    const miniAppUrl = cleanUrl.endsWith("/tma") ? cleanUrl : `${cleanUrl}/tma`;
    const menuRes = await tgCall("setChatMenuButton", {
      menu_button: {
        type: "web_app",
        text: "TIU Talents",
        web_app: { url: miniAppUrl },
      },
    });
    console.log("Mini App Menu Button ulandi:", miniAppUrl, "| ok:", menuRes?.ok);
  }

  console.log("TIU Talents Telegram Bot polling ishga tushdi...");
  console.log(`Webhook handler: ${WEBHOOK_ENDPOINT}`);

  let offset = 0;
  while (true) {
    try {
      const data = await tgCall("getUpdates", {
        offset,
        timeout: 25,
        allowed_updates: ["message", "callback_query"],
      });

      if (data?.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          try {
            await fetch(WEBHOOK_ENDPOINT, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(WEBHOOK_SECRET
                  ? { "x-telegram-bot-api-secret-token": WEBHOOK_SECRET }
                  : {}),
              },
              body: JSON.stringify(update),
            });
          } catch (err) {
            console.error("Webhook forward xatosi:", err.message);
          }
        }
      }
    } catch (err) {
      console.error("Polling xatosi:", err.message);
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}

startPolling();
