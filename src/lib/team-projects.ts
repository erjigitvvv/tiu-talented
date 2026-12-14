export type TeamProjectStatus = "ISHGA_TUSHGAN" | "PROTOTIP" | "TADQIQOT";

export interface TeamProjectLink {
  label: string;
  url: string;
}

export interface TeamProjectItem {
  id: string;
  name: string;
  description: string;
  status: TeamProjectStatus;
  startedAt: string; // ISO date string
  imageUrl?: string | null;
  links: TeamProjectLink[];
}

export interface TeamContactInfo {
  telegramChannelHandle: string;
  telegramChannelUrl: string;
  telegramGroupHandle: string;
  telegramGroupUrl: string;
  leaderTelegram: string | null;
  leaderPhone: string | null;
  leaderEmail: string | null;
}

export const PROJECT_STATUS_META: Record<
  TeamProjectStatus,
  { label: string; className: string }
> = {
  ISHGA_TUSHGAN: {
    label: "Ishga tushgan",
    className: "bg-emerald-500/12 text-emerald-700 border border-emerald-500/25",
  },
  PROTOTIP: {
    label: "Prototip",
    className: "bg-blue-500/12 text-[#1D4ED8] border border-blue-500/25",
  },
  TADQIQOT: {
    label: "Tadqiqot",
    className: "bg-violet-500/12 text-violet-700 border border-violet-500/25",
  },
};

function slugifyHandle(input: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 22);
  return clean || "tiu_team";
}

export function buildDefaultTeamProjects(team: {
  id: string;
  name: string;
  category: string;
  projectUrl: string | null;
  createdAt: string;
}): TeamProjectItem[] {
  const created = new Date(team.createdAt);
  const safeCreated = Number.isNaN(created.getTime()) ? new Date() : created;

  const baseDate1 = safeCreated.toISOString();
  const date2 = new Date(safeCreated.getTime() + 1000 * 60 * 60 * 24 * 35);
  const baseDate2 = date2.toISOString();
  const date3 = new Date(safeCreated.getTime() + 1000 * 60 * 60 * 24 * 75);
  const baseDate3 = date3.toISOString();

  const cat = team.category.toLowerCase();
  const primaryLink = team.projectUrl || `https://github.com/tiu-talented/${slugifyHandle(team.name)}`;

  if (cat.includes("fintech") || cat.includes("biznes")) {
    return [
      {
        id: `${team.id}-proj-1`,
        name: "TIU Pay & Campus Wallet",
        description:
          "Talabalar uchun kampus ichidagi to'lovlar, stipendiya tahlili va byudjet rejalashtirish mini-ilovasi.",
        status: "ISHGA_TUSHGAN",
        startedAt: baseDate1,
        imageUrl:
          "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=900&auto=format&fit=crop&q=80",
        links: [
          { label: "Demo", url: primaryLink },
          { label: "GitHub", url: `https://github.com/tiu-talented/${slugifyHandle(team.name)}` },
        ],
      },
      {
        id: `${team.id}-proj-2`,
        name: "Micro-Scoring AI Engine",
        description:
          "Yosh tadbirkorlar uchun startap xavfini baholovchi ML skoring prototipi.",
        status: "PROTOTIP",
        startedAt: baseDate2,
        imageUrl:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop&q=80",
        links: [{ label: "Taqdimot", url: primaryLink }],
      },
    ];
  }

  if (cat.includes("kiber") || cat.includes("cyber")) {
    return [
      {
        id: `${team.id}-proj-1`,
        name: "ShieldScan Web Auditor",
        description:
          "Universitet veb-resurslari va API endpointlarini OWASP zaifliklariga avtomatik tekshiruvchi skaner.",
        status: "ISHGA_TUSHGAN",
        startedAt: baseDate1,
        imageUrl:
          "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900&auto=format&fit=crop&q=80",
        links: [
          { label: "GitHub", url: primaryLink },
          { label: "Dokumentatsiya", url: primaryLink },
        ],
      },
      {
        id: `${team.id}-proj-2`,
        name: "ZeroTrust Campus Auth Research",
        description:
          "Talaba sessiyalari va passkey autentifikatsiyasi bo'yicha amaliy kiberxavfsizlik tadqiqoti.",
        status: "TADQIQOT",
        startedAt: baseDate2,
        imageUrl:
          "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&auto=format&fit=crop&q=80",
        links: [{ label: "Maqola", url: primaryLink }],
      },
    ];
  }

  if (cat.includes("eco") || cat.includes("green")) {
    return [
      {
        id: `${team.id}-proj-1`,
        name: "SmartCampus IoT Energy",
        description:
          "Auditoriyalardagi yoritish va haroratni sensorlar orqali boshqarib elektr sarfini 22% kamaytiruvchi tizim.",
        status: "PROTOTIP",
        startedAt: baseDate1,
        imageUrl:
          "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=900&auto=format&fit=crop&q=80",
        links: [{ label: "Loyiha", url: primaryLink }],
      },
      {
        id: `${team.id}-proj-2`,
        name: "GreenMap Toshkent",
        description:
          "Shahar ekologik zonalari va chiqindilarni saralash punktlari interaktiv xaritasi.",
        status: "TADQIQOT",
        startedAt: baseDate2,
        imageUrl:
          "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=80",
        links: [{ label: "Tadqiqot", url: primaryLink }],
      },
    ];
  }

  if (cat.includes("dizayn") || cat.includes("media") || cat.includes("ux")) {
    return [
      {
        id: `${team.id}-proj-1`,
        name: "TIU Design System 2.0",
        description:
          "Universitet raqamli mahsulotlari uchun yagona komponentlar kutubxonasi va Figma tokenlari.",
        status: "ISHGA_TUSHGAN",
        startedAt: baseDate1,
        imageUrl:
          "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=900&auto=format&fit=crop&q=80",
        links: [
          { label: "Figma", url: primaryLink },
          { label: "Showcase", url: primaryLink },
        ],
      },
      {
        id: `${team.id}-proj-2`,
        name: "Interactive Campus 3D Tour",
        description:
          "Abituriyentlar uchun TIU kampusini telefon orqali interaktiv aylanish prototipi.",
        status: "PROTOTIP",
        startedAt: baseDate2,
        imageUrl:
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&auto=format&fit=crop&q=80",
        links: [{ label: "Prototip", url: primaryLink }],
      },
    ];
  }

  // Default AI / Tech / Research projects
  return [
    {
      id: `${team.id}-proj-1`,
      name: `${team.name} Core Platform`,
      description:
        "Talabalar va ilmiy tadqiqotchilar uchun real vaqtda ishlovchi raqamli yechim va avtomatlashtirilgan tahlil moduli.",
      status: "ISHGA_TUSHGAN",
      startedAt: baseDate1,
      imageUrl:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&auto=format&fit=crop&q=80",
      links: [
        { label: "Loyiha", url: primaryLink },
        { label: "GitHub", url: `https://github.com/tiu-talented/${slugifyHandle(team.name)}` },
      ],
    },
    {
      id: `${team.id}-proj-2`,
      name: "AI Mentor Assistant",
      description:
        "Talabalarga grant va xalqaro tanlovlarga tayyorlanishda yordam beruvchi aqlli prototip.",
      status: "PROTOTIP",
      startedAt: baseDate2,
      imageUrl:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&auto=format&fit=crop&q=80",
      links: [{ label: "Demo", url: primaryLink }],
    },
    {
      id: `${team.id}-proj-3`,
      name: "Ilmiy Ma'lumotlar Tahlili",
      description:
        "Universitet miqyosidagi ochiq ma'lumotlar asosida ilmiy maqola va prognoz modeli.",
      status: "TADQIQOT",
      startedAt: baseDate3,
      links: [{ label: "Tadqiqot", url: primaryLink }],
    },
  ];
}

export function buildTeamContacts(team: {
  slug: string;
  name: string;
  leaderTelegram?: string | null;
  leaderPhone?: string | null;
  leaderEmail?: string | null;
}): TeamContactInfo {
  const base = slugifyHandle(team.slug || team.name);
  const channelHandle = `@${base}_official`;
  const groupHandle = `@${base}_community`;

  return {
    telegramChannelHandle: channelHandle,
    telegramChannelUrl: `https://t.me/${base}_official`,
    telegramGroupHandle: groupHandle,
    telegramGroupUrl: `https://t.me/${base}_community`,
    leaderTelegram: team.leaderTelegram || null,
    leaderPhone: team.leaderPhone || null,
    leaderEmail: team.leaderEmail || null,
  };
}
