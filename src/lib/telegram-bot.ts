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

function getBotToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token || null;
}

function getMiniAppUrl(): string | null {
  const raw =
    process.env.MINI_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";
  if (!raw || !raw.startsWith("https://")) {
    return null;
  }
  const clean = raw.replace(/\/+$/, "");
  return clean.endsWith("/tma") ? clean : `${clean}/tma`;
}

async function callTelegramApi(
  method: string,
  payload: Record<string, unknown>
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
  }
  return data;
}

function formatGreetingTarget(user?: TgUser): string {
  if (!user) return "foydalanuvchi";
  if (user.username) return `@${user.username}`;
  return [user.first_name, user.last_name].filter(Boolean).join(" ") || "talaba";
}

function getBaseAppUrl(): string | null {
  const mini = getMiniAppUrl();
  if (!mini) return null;
  return mini.endsWith("/tma") ? mini.slice(0, -4) : mini;
}

function buildPlatformIntro(
  lang: "uz" | "ru",
  user?: TgUser
): {
  text: string;
  reply_markup: Record<string, unknown>;
} {
  const miniAppUrl = getMiniAppUrl();
  const baseUrl = getBaseAppUrl();
  const greetingName =
    user?.first_name?.trim() ||
    (user?.username ? `@${user.username}` : lang === "ru" ? "студент" : "talaba");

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
  const miniAppUrl = getMiniAppUrl();
  const text = [
    `🎓 <b>TIU Talents — Tashkent International University</b>`,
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
  await prisma.telegramBotSession.upsert({
    where: { telegramId },
    create: { telegramId, language: lang, state: "AWAITING_HELP" },
    update: { state: "AWAITING_HELP" },
  });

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
    });

    if (data === "lang:uz" || data === "lang:ru") {
      const lang: "uz" | "ru" = data === "lang:ru" ? "ru" : "uz";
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
      const session = await prisma.telegramBotSession.findUnique({
        where: { telegramId },
      });
      const lang: "uz" | "ru" = session?.language === "ru" ? "ru" : "uz";
      await promptHelpMessage(chatId, telegramId, lang);
      return;
    }

    if (data === "miniapp:info") {
      const session = await prisma.telegramBotSession.findUnique({
        where: { telegramId },
      });
      const lang: "uz" | "ru" = session?.language === "ru" ? "ru" : "uz";
      await callTelegramApi("sendMessage", {
        chat_id: chatId,
        text:
          lang === "ru"
            ? "ℹ️ Для открытия Mini-App внутри Telegram укажите HTTPS-домен в переменной MINI_APP_URL (.env.local) и перезапустите сервер."
            : "ℹ️ Mini-Appni Telegram ichida ochish uchun .env.local faylida MINI_APP_URL=https://... manzilini kiriting.",
      });
      return;
    }

    return;
  }

  // 2. Message handling (/start, /help, /cancel, or support complaint text)
  const msg = update.message;
  if (!msg || !msg.from) return;

  const from = msg.from;
  const chatId = msg.chat.id;
  const telegramId = String(from.id);
  const text = (msg.text || "").trim();

  const session = await prisma.telegramBotSession.upsert({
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

  const lang: "uz" | "ru" = session.language === "ru" ? "ru" : "uz";

  if (text.startsWith("/start")) {
    await prisma.telegramBotSession.update({
      where: { telegramId },
      data: { state: "IDLE" },
    });
    await sendLanguagePrompt(chatId, from);
    return;
  }

  if (text.startsWith("/help")) {
    await promptHelpMessage(chatId, telegramId, lang);
    return;
  }

  if (text.startsWith("/cancel")) {
    await prisma.telegramBotSession.update({
      where: { telegramId },
      data: { state: "IDLE" },
    });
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

    await prisma.telegramBotSession.update({
      where: { telegramId },
      data: { state: "IDLE" },
    });

    // Optional forwarding to admin Telegram chat if configured
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
    if (adminChatId) {
      await callTelegramApi("sendMessage", {
        chat_id: adminChatId,
        text: [
          "📩 <b>Yangi murojaat / shikoyat (/help)</b>",
          `👤 Foydalanuvchi: ${fullName}${from.username ? ` (@${from.username})` : ""}`,
          `🆔 ID: <code>${telegramId}</code>`,
          `📝 Matn:\n${text}`,
        ].join("\n"),
        parse_mode: "HTML",
      });
    }

    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text:
        lang === "ru"
          ? `✅ Ваше обращение принято (№${ticket.id.slice(0, 8)}). Администрация TIU рассмотрит его в ближайшее время.`
          : `✅ Murojaatingiz qabul qilindi (№${ticket.id.slice(0, 8)}). TIU ma'muriyati tez orada ko'rib chiqadi.`,
    });
    return;
  }

  // Default fallback: show platform intro & Mini App launcher
  const intro = buildPlatformIntro(lang);
  await callTelegramApi("sendMessage", {
    chat_id: chatId,
    text: intro.text,
    parse_mode: "HTML",
    reply_markup: intro.reply_markup,
  });
}
