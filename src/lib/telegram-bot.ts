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

function buildPlatformIntro(lang: "uz" | "ru"): {
  text: string;
  reply_markup: Record<string, unknown>;
} {
  const miniAppUrl = getMiniAppUrl();

  const text =
    lang === "ru"
      ? [
          "🎓 <b>Платформа одарённых студентов Tashkent International University (TIU Talents)</b>",
          "",
          "Здесь вы можете:",
          "• Создать личный профиль и следить за своим рейтингом",
          "• Загружать сертификаты, дипломы и научные достижения",
          "• Вступать в команды для хакатонов и научных проектов",
          "• Подавать заявки на гранты, стипендии и конкурсы",
          "",
          "📩 Если у вас есть вопрос, предложение или жалоба — отправьте команду /help.",
        ].join("\n")
      : [
          "🎓 <b>Tashkent International University iqtidorli talabalar platformasi (TIU Talents)</b>",
          "",
          "Platforma imkoniyatlari:",
          "• Shaxsiy talaba profili va universitet reytingini kuzatish",
          "• Sertifikat, diplom va ilmiy yutuqlarni yuklab ball to'plash",
          "• Hakaton va ilmiy loyiha jamoalariga qo'shilish",
          "• Grant, stipendiya va ko'rik-tanlovlarga ariza topshirish",
          "",
          "📩 Savol, taklif yoki shikoyatingiz bo'lsa — /help buyrug'ini yuboring.",
        ].join("\n");

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];

  if (miniAppUrl) {
    inlineKeyboard.push([
      {
        text: lang === "ru" ? "🚀 Открыть Mini-App" : "🚀 Mini-Appni ochish",
        web_app: { url: miniAppUrl },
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
      text:
        lang === "ru"
          ? "📩 Сообщение / Жалоба (/help)"
          : "📩 Xabar yoki shikoyat (/help)",
      callback_data: "help:start",
    },
  ]);

  inlineKeyboard.push([
    {
      text: lang === "ru" ? "🌐 Сменить язык" : "🌐 Tilni o'zgartirish",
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
  const text = [
    `Assalomu alaykum, <b>${target}</b>! 👋`,
    `Здравствуйте, <b>${target}</b>! 👋`,
    "",
    "🇺🇿 Davom etish uchun tilni tanlang:",
    "🇷🇺 Выберите язык для продолжения:",
  ].join("\n");

  await callTelegramApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🇺🇿 O'zbekcha", callback_data: "lang:uz" },
          { text: "🇷🇺 Русский", callback_data: "lang:ru" },
        ],
      ],
    },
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

      const intro = buildPlatformIntro(lang);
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
