import { prisma } from "@/lib/prisma";

interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TgMessage {
  message_id: number;
  from?: TgUser;
  chat: { id: number };
  text?: string;
}

interface TgCallbackQuery {
  id: string;
  from: TgUser;
  message?: TgMessage;
  data?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TgMessage;
  callback_query?: TgCallbackQuery;
}

export function getBotToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token || null;
}

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Resolves the public HTTPS Mini App URL (/tma).
 * On Vercel, automatically ignores stale local or expired trycloudflare.com URLs.
 */
export function getPublicMiniAppUrl(): string | null {
  const rawEnv =
    process.env.MINI_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";
  const isVercel = Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      process.env.VERCEL_URL
  );
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim() ||
    "";

  let raw = rawEnv;
  if (
    isVercel &&
    (!raw ||
      raw.includes("trycloudflare.com") ||
      raw.includes("localhost") ||
      raw.includes("127.0.0.1"))
  ) {
    raw = vercelHost
      ? `https://${vercelHost.replace(/^https?:\/\//, "")}`
      : "https://tiu-talented.vercel.app";
  }

  if (!raw || !raw.startsWith("https://")) {
    return null;
  }
  const clean = raw.replace(/\/+$/, "");
  return clean.endsWith("/tma") ? clean : `${clean}/tma`;
}

function getBaseAppUrl(): string | null {
  const mini = getPublicMiniAppUrl();
  if (!mini) return null;
  return mini.endsWith("/tma") ? mini.slice(0, -4) : mini;
}

export async function callTelegramApi(
  method: string,
  payload: Record<string, unknown> = {}
) {
  const token = getBotToken();
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    console.error(`Telegram API ${method} error:`, data);
    // Fallback without HTML parse_mode if entities fail
    if (
      method === "sendMessage" &&
      payload.parse_mode &&
      typeof data?.description === "string" &&
      data.description.toLowerCase().includes("parse")
    ) {
      const plainPayload = { ...payload };
      delete plainPayload.parse_mode;
      const retryRes = await fetch(
        `https://api.telegram.org/bot${token}/${method}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(plainPayload),
        }
      );
      return retryRes.json().catch(() => ({}));
    }
  }
  return data;
}

function formatGreetingTarget(user?: TgUser): string {
  if (!user) return "foydalanuvchi";
  if (user.username) return `@${escapeTelegramHtml(user.username)}`;
  const rawName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return rawName ? escapeTelegramHtml(rawName) : "talaba";
}

function buildPlatformIntro(
  lang: "uz" | "ru",
  user?: TgUser
): {
  text: string;
  reply_markup: Record<string, unknown>;
} {
  const miniAppUrl = getPublicMiniAppUrl();
  const baseUrl = getBaseAppUrl();
  const rawName = user?.first_name?.trim();
  const greetingName = rawName
    ? escapeTelegramHtml(rawName)
    : user?.username
    ? `@${escapeTelegramHtml(user.username)}`
    : lang === "ru"
    ? "студент"
    : "talaba";

  const text =
    lang === "ru"
      ? [
          `👋 Здравствуйте, <b>${greetingName}</b>!`,
          "🎓 <b>Добро пожаловать в TIU Talents — Tashkent International University</b>",
          "",
          "Здесь вы можете:",
          "• Вести портфолио и открывать 3D-звания (<b>Starter → Elite</b>)",
          "• Подтверждать достижения и зарабатывать <b>TIU-Coin</b>",
          "• Вступать в проектные команды, гранты и конкурсы",
          "• Обменивать TIU-Coin на официальный мерч в <b>TIU-Perks</b>",
          "",
          "👇 Выберите раздел ниже, чтобы открыть платформу:",
        ].join("\n")
      : [
          `👋 Xush kelibsiz, <b>${greetingName}</b>!`,
          "🎓 <b>TIU Talents — Toshkent Xalqaro Universiteti iqtidorli talabalar platformasi</b>",
          "",
          "Platforma imkoniyatlari:",
          "• Shaxsiy portfel va 3D raqamli unvonlar (<b>Starter → Elite</b>)",
          "• Yutuqlarni tasdiqlatib ball va <b>TIU-Coin</b> yig'ish",
          "• Loyiha jamoalari, grant va tanlovlarga qo'shilish",
          "• <b>TIU-Perks</b> do'konida rasmiy TIU merchlarga almashtirish",
          "",
          "👇 Boshlash uchun quyidagi tugmalardan birini bosing:",
        ].join("\n");

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];

  if (miniAppUrl && baseUrl) {
    inlineKeyboard.push([
      {
        text:
          lang === "ru"
            ? "🚀 Открыть TIU Talents Mini-App"
            : "🚀 TIU Talents Mini-Appni ochish",
        web_app: { url: miniAppUrl },
      },
    ]);
    inlineKeyboard.push([
      {
        text: lang === "ru" ? "👥 Команды" : "👥 Jamoalar",
        web_app: { url: `${baseUrl}/tma/teams` },
      },
      {
        text: lang === "ru" ? "🏆 Таланты" : "🏆 Iqtidorlilar",
        web_app: { url: `${baseUrl}/tma/talents` },
      },
    ]);
    inlineKeyboard.push([
      {
        text: lang === "ru" ? "🛍 Магазин TIU-Perks" : "🛍 TIU-Perks Do'koni",
        web_app: { url: `${baseUrl}/tma/rewards` },
      },
      {
        text: lang === "ru" ? "🏅 Звания" : "🏅 Unvonlar",
        web_app: { url: `${baseUrl}/tma/ranks` },
      },
    ]);
  } else {
    inlineKeyboard.push([
      {
        text: lang === "ru" ? "🚀 Открыть Mini-App" : "🚀 Mini-Appni ochish",
        callback_data: "miniapp:info",
      },
    ]);
  }

  inlineKeyboard.push([
    {
      text: lang === "ru" ? "📩 Помощь (/help)" : "📩 Murojaat (/help)",
      callback_data: "help:start",
    },
    {
      text: lang === "ru" ? "🌐 Язык" : "🌐 Til",
      callback_data: "lang:menu",
    },
  ]);

  return {
    text,
    reply_markup: { inline_keyboard: inlineKeyboard },
  };
}

async function sendLanguagePrompt(chatId: number, user?: TgUser) {
  const target = formatGreetingTarget(user);
  const miniAppUrl = getPublicMiniAppUrl();
  const text = [
    "🎓 <b>TIU Talents — Tashkent International University</b>",
    "",
    `Assalomu alaykum, <b>${target}</b>! 👋`,
    `Здравствуйте, <b>${target}</b>! 👋`,
    "",
    "🇺🇿 Davom etish uchun tilni tanlang yoki Mini-Appni oching:",
    "🇷🇺 Выберите язык для продолжения или откройте Mini-App:",
  ].join("\n");

  const inline_keyboard: Array<Array<Record<string, unknown>>> = [
    [
      { text: "🇺🇿 O'zbekcha", callback_data: "lang:uz" },
      { text: "🇷🇺 Русский", callback_data: "lang:ru" },
    ],
  ];

  if (miniAppUrl) {
    inline_keyboard.push([
      {
        text: "🚀 TIU Talents Mini-App",
        web_app: { url: miniAppUrl },
      },
    ]);
  }

  await callTelegramApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    reply_markup: { inline_keyboard },
  });
}

async function promptHelpMessage(
  chatId: number,
  telegramId: string,
  lang: "uz" | "ru"
) {
  try {
    await prisma.telegramBotSession.upsert({
      where: { telegramId },
      create: { telegramId, language: lang, state: "AWAITING_HELP" },
      update: { state: "AWAITING_HELP" },
    });
  } catch (err) {
    console.error("promptHelpMessage DB error:", err);
  }

  const text =
    lang === "ru"
      ? "📩 Напишите ваше сообщение, вопрос или жалобу и отправьте в этот чат. Обращение будет передано в отдел одарённых студентов TIU.\n\nДля отмены отправьте /cancel."
      : "📩 Xabar, taklif yoki shikoyatingizni yozib ushbu chatga yuboring. Murojaatingiz TIU Iqtidorli talabalar bo'limi ma'muriyatiga yetkaziladi.\n\nBekor qilish uchun /cancel yuboring.";

  await callTelegramApi("sendMessage", {
    chat_id: chatId,
    text,
  });
}

export async function handleTelegramUpdate(update: TelegramUpdate) {
  // 1. Callback Query handling (Language selection, Help button, Mini-App info)
  if (update.callback_query) {
    const cq = update.callback_query;
    const from = cq.from;
    const chatId = cq.message?.chat.id ?? from.id;
    const telegramId = String(from.id);
    const data = cq.data || "";

    await callTelegramApi("answerCallbackQuery", {
      callback_query_id: cq.id,
    }).catch(() => {});

    if (data === "lang:uz" || data === "lang:ru") {
      const lang: "uz" | "ru" = data === "lang:ru" ? "ru" : "uz";
      try {
        await prisma.telegramBotSession.upsert({
          where: { telegramId },
          create: {
            telegramId,
            username: from.username || null,
            firstName: from.first_name || null,
            language: lang,
            state: "IDLE",
          },
          update: {
            username: from.username || null,
            firstName: from.first_name || null,
            language: lang,
            state: "IDLE",
          },
        });
      } catch (err) {
        console.error("lang upsert DB error:", err);
      }

      const intro = buildPlatformIntro(lang, from);
      await callTelegramApi("sendMessage", {
        chat_id: chatId,
        text: intro.text,
        parse_mode: "HTML",
        reply_markup: intro.reply_markup,
      });
      return;
    }

    if (data === "lang:menu") {
      await sendLanguagePrompt(chatId, from);
      return;
    }

    if (data === "help:start") {
      let lang: "uz" | "ru" = "uz";
      try {
        const session = await prisma.telegramBotSession.findUnique({
          where: { telegramId },
        });
        lang = session?.language === "ru" ? "ru" : "uz";
      } catch {
        lang = "uz";
      }
      await promptHelpMessage(chatId, telegramId, lang);
      return;
    }

    if (data === "miniapp:info") {
      let lang: "uz" | "ru" = "uz";
      try {
        const session = await prisma.telegramBotSession.findUnique({
          where: { telegramId },
        });
        lang = session?.language === "ru" ? "ru" : "uz";
      } catch {
        lang = "uz";
      }
      await callTelegramApi("sendMessage", {
        chat_id: chatId,
        text:
          lang === "ru"
            ? "ℹ️ Для открытия Mini-App внутри Telegram укажите HTTPS-домен в переменной MINI_APP_URL."
            : "ℹ️ Mini-Appni Telegram ichida ochish uchun MINI_APP_URL=https://... manzilini kiriting.",
      });
      return;
    }

    return;
  }

  // 2. Message handling (/start, /menu, /help, /cancel, or support complaint text)
  const msg = update.message;
  if (!msg || !msg.from) return;

  const from = msg.from;
  const chatId = msg.chat.id;
  const telegramId = String(from.id);
  const text = (msg.text || "").trim();

  let session: { language: string; state: string } = {
    language: "uz",
    state: "IDLE",
  };
  try {
    session = await prisma.telegramBotSession.upsert({
      where: { telegramId },
      create: {
        telegramId,
        username: from.username || null,
        firstName: from.first_name || null,
        language: "uz",
        state: "IDLE",
      },
      update: {
        username: from.username || null,
        firstName: from.first_name || null,
      },
    });
  } catch (err) {
    console.error("session upsert DB error:", err);
  }

  const lang: "uz" | "ru" = session.language === "ru" ? "ru" : "uz";

  if (text.startsWith("/start")) {
    try {
      await prisma.telegramBotSession.update({
        where: { telegramId },
        data: { state: "IDLE" },
      });
    } catch {
      // Ignore if session wasn't persisted
    }
    await sendLanguagePrompt(chatId, from);
    return;
  }

  if (text.startsWith("/menu")) {
    const intro = buildPlatformIntro(lang, from);
    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text: intro.text,
      parse_mode: "HTML",
      reply_markup: intro.reply_markup,
    });
    return;
  }

  if (text.startsWith("/help")) {
    await promptHelpMessage(chatId, telegramId, lang);
    return;
  }

  if (text.startsWith("/cancel")) {
    try {
      await prisma.telegramBotSession.update({
        where: { telegramId },
        data: { state: "IDLE" },
      });
    } catch {
      // Ignore
    }
    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text:
        lang === "ru"
          ? "Действие отменено. Отправьте /start для главного меню."
          : "Amal bekor qilindi. Asosiy menyu uchun /start yuboring.",
    });
    return;
  }

  // User is submitting a /help message or complaint
  if (session.state === "AWAITING_HELP" && text.length > 0) {
    const fullName =
      [from.first_name, from.last_name].filter(Boolean).join(" ") ||
      from.username ||
      telegramId;

    let ticketId = `${Date.now()}`.slice(-8);
    try {
      const ticket = await prisma.supportMessage.create({
        data: {
          telegramId,
          username: from.username || null,
          fullName,
          language: lang,
          message: text,
          status: "NEW",
        },
      });
      ticketId = ticket.id.slice(0, 8);

      await prisma.telegramBotSession.update({
        where: { telegramId },
        data: { state: "IDLE" },
      });
    } catch (err) {
      console.error("supportMessage DB error:", err);
    }

    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
    if (adminChatId) {
      await callTelegramApi("sendMessage", {
        chat_id: adminChatId,
        text: [
          "📩 <b>Yangi murojaat / shikoyat (/help)</b>",
          `👤 Foydalanuvchi: ${escapeTelegramHtml(fullName)}${
            from.username ? ` (@${escapeTelegramHtml(from.username)})` : ""
          }`,
          `🆔 ID: <code>${escapeTelegramHtml(telegramId)}</code>`,
          `📝 Matn:\n${escapeTelegramHtml(text)}`,
        ].join("\n"),
        parse_mode: "HTML",
      });
    }

    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text:
        lang === "ru"
          ? `✅ Ваше обращение принято (№${ticketId}). Администрация TIU рассмотрит его в ближайшее время.`
          : `✅ Murojaatingiz qabul qilindi (№${ticketId}). TIU ma'muriyati tez orada ko'rib chiqadi.`,
    });
    return;
  }

  // Default fallback: show personalized platform intro & Mini App launcher
  const intro = buildPlatformIntro(lang, from);
  await callTelegramApi("sendMessage", {
    chat_id: chatId,
    text: intro.text,
    parse_mode: "HTML",
    reply_markup: intro.reply_markup,
  });
}
