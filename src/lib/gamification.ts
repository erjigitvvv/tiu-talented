export interface GamificationTier {
  key: "STARTER" | "ACTIVE" | "EXPERT" | "ELITE";
  name: string;
  subtitle: string;
  minPoints: number;
  nextMinPoints: number | null;
  badgeClass: string;
  imageUrl: string;
  essence: string;
  conditions: string[];
  perks: string[];
}

export const GAMIFICATION_TIERS: GamificationTier[] = [
  {
    key: "STARTER",
    name: "TIU Starter",
    subtitle: "Boshlang'ich bosqich",
    minPoints: 0,
    nextMinPoints: 151,
    badgeClass: "bg-slate-100 text-slate-700 border border-slate-200",
    imageUrl: "/images/tiers/tier-starter.jpg?v=2",
    essence:
      "TIU-Talented platformasiga ilk qadamini qo'ygan har bir talabaga beriladigan boshlang'ich rasmiy maqom. Profilni to'ldirib, jamoa va tanlovlarga qo'shilish uchun asosiy start nuqtasi.",
    conditions: [
      "Hero-Study (@tiumail.uz) pochtasi orqali ro'yxatdan o'tish",
      "0 dan 150 ballgacha bo'lgan bosqich",
      "Profil ma'lumotlari va qiziqishlarni kiritish (Quick-Win bonuslari)",
    ],
    perks: [
      "Kumush 3D TIU Starter unvon medalioni",
      "Quick-Win vazifalari orqali +120 TIU-Coin boshlang'ich bonus",
      "Barcha jamoa va tanlovlarga ariza topshirish imkoniyati",
    ],
  },
  {
    key: "ACTIVE",
    name: "TIU Active",
    subtitle: "Faol talaba darajasi",
    minPoints: 151,
    nextMinPoints: 401,
    badgeClass: "bg-blue-50 text-[#1D4ED8] border border-blue-200",
    imageUrl: "/images/tiers/tier-active.jpg?v=2",
    essence:
      "Universitet hayoti, loyiha jamoalari va tanlovlarda faol qatnashib, ilk tasdiqlangan natijalarini ko'rsatgan tashabbuskor talabalar unvoni.",
    conditions: [
      "Kamida 151 ta tasdiqlangan ball to'plash (151 – 400 ball)",
      "Bo'lim tomonidan tasdiqlangan yutuqlar yoki faol tanlov ishtiroki",
      "Jamoaviy loyihalarda qatnashish va profilni faol yuritish",
    ],
    perks: [
      "Qirollik ko'k 3D TIU Active unvon medalioni",
      "TIU-Perks do'konida Kampus va Merch sovrinlariga tezkor kirish",
      "Iqtidorlilar katalogida yuqori reyting ko'rinishi",
    ],
  },
  {
    key: "EXPERT",
    name: "TIU Expert",
    subtitle: "Yetakchi iqtidor va innovator",
    minPoints: 401,
    nextMinPoints: 901,
    badgeClass: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    imageUrl: "/images/tiers/tier-expert.jpg?v=2",
    essence:
      "O'z yo'nalishida kuchli bilim, bir nechta tasdiqlangan yutuqlar va real loyihalar yaratgan yetakchi talabalar hamda jamoa sardorlarining nufuzli unvoni.",
    conditions: [
      "Kamida 401 ta tasdiqlangan ball to'plash (401 – 900 ball)",
      "Respublika/xalqaro tanlovlar, ilmiy maqolalar yoki startap loyihalar",
      "Barqaror yuqori GPA va jamoaviy natijalar",
    ],
    perks: [
      "Indigo-binafsha 3D TIU Expert unvon medalioni",
      "Coworking / Innovatsion lab xonalarini band qilishda ustuvorlik",
      "Jamoa sardori va mentor sifatida alohida e'tirof",
    ],
  },
  {
    key: "ELITE",
    name: "TIU Elite",
    subtitle: "Oliy universitet elitasi",
    minPoints: 901,
    nextMinPoints: null,
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-300",
    imageUrl: "/images/tiers/tier-elite.jpg?v=2",
    essence:
      "Toshkent Xalqaro Universitetining eng kuchli, namunali va yuqori natijali top iqtidorli talabalariga beriladigan oliy unvon.",
    conditions: [
      "901 va undan yuqori tasdiqlangan umumiy ball to'plash",
      "Ko'plab tasdiqlangan yutuqlar, g'olibliklar va faol jamoa yetakchiligi",
      "Universitet nufuzini oshiruvchi real loyiha va tashabbuslar",
    ],
    perks: [
      "Oltin 3D aylanuvchi TIU Elite oliy unvon medalioni",
      "Rektor Tavsiyanoma Xati va Fast-Track Amaliyot yo'llanmasi ustuvorligi",
      "TIU Top Iqtidorlari vitrinasida eng yuqori maqom",
    ],
  },
];

export function getTierForPoints(totalPoints: number): GamificationTier {
  const pts = Math.max(0, totalPoints || 0);
  for (let i = GAMIFICATION_TIERS.length - 1; i >= 0; i--) {
    if (pts >= GAMIFICATION_TIERS[i].minPoints) {
      return GAMIFICATION_TIERS[i];
    }
  }
  return GAMIFICATION_TIERS[0];
}

export interface DigitalMedal {
  id:
    | "PORTFOLIO_PRO"
    | "TOP_GPA"
    | "TEAM_BUILDER"
    | "RESEARCHER"
    | "CAMPUS_SOLVER"
    | "ACTIVE_APPLICANT";
  title: string;
  shortDesc: string;
  coinBonus: number;
  unlocked: boolean;
  tone: "blue" | "amber" | "emerald" | "indigo" | "violet" | "sky";
}

export interface QuickWinTask {
  id: string;
  label: string;
  rewardCoins: number;
  done: boolean;
  href: string;
}

export interface TiuPerkItem {
  id: string;
  title: string;
  category: "KAMPUS" | "MERCH" | "KARYERA";
  description: string;
  costCoins: number;
  imageUrl?: string | null;
  pickupInfo?: string;
  minTier?: GamificationTier["key"];
}

export const TIU_PERKS_CATALOG: TiuPerkItem[] = [
  {
    id: "perk-hoodie",
    title: "TIU Rasmiy Hoodie",
    category: "MERCH",
    description:
      "Tashkent International University rasmiy logotipi tushirilgan premium ko'k rangli iliq hoodie (S–XL o'lchamlar).",
    costCoins: 450,
    imageUrl: "/images/merch/tiu-hoodie.jpg?v=2",
    pickupInfo: "TIU Bosh bino, 3-qavat, 305-xona (Iqtidorli talabalar bo'limi)",
  },
  {
    id: "perk-tshirt",
    title: "TIU Rasmiy Futbolka",
    category: "MERCH",
    description:
      "100% paxtali qirollik ko'k rangli Tashkent International University rasmiy futbolkasi — cheklangan kolleksiya.",
    costCoins: 280,
    imageUrl: "/images/merch/tiu-tshirt.jpg?v=2",
    pickupInfo: "TIU Bosh bino, 3-qavat, 305-xona",
  },
  {
    id: "perk-thermos",
    title: "TIU Rasmiy Termos",
    category: "MERCH",
    description:
      "Issiq va sovuqni 12 soat saqlaydigan mat ko'k zanglamaydigan Tashkent International University rasmiy termosi.",
    costCoins: 220,
    imageUrl: "/images/merch/tiu-thermos.jpg?v=2",
    pickupInfo: "TIU Bosh bino, 3-qavat, 305-xona",
  },
  {
    id: "perk-notebook",
    title: "TIU Rasmiy Bloknot",
    category: "MERCH",
    description:
      "Qattiq muqovali Tashkent International University rasmiy bloknoti va brendli ruchka to'plami.",
    costCoins: 150,
    imageUrl: "/images/merch/tiu-notebook.jpg?v=2",
    pickupInfo: "TIU Bosh bino, 3-qavat, 305-xona",
  },
  {
    id: "perk-coffee",
    title: "Kampus Kofe Vaucheri",
    category: "KAMPUS",
    description:
      "TIU kampus qahvaxonasida 1 ta bepul qahva yoki choy vaucheri.",
    costCoins: 80,
    pickupInfo: "TIU Kampus qahvaxonasida vaucher kodini ko'rsating",
  },
  {
    id: "perk-coworking",
    title: "Coworking / Lab 2 soat bron",
    category: "KAMPUS",
    description:
      "Jamoangiz yig'ilishi uchun TIU innovatsion lab xonasini bepul band qilish.",
    costCoins: 120,
    pickupInfo: "TIU Innovatsion Markaz administratori orqali",
  },
  {
    id: "perk-rector-letter",
    title: "Rektor Tavsiyanoma Xati",
    category: "KARYERA",
    description:
      "Grant, magistratura yoki ish uchun universitet nomidan rasmiy tavsiyanoma.",
    costCoins: 600,
    pickupInfo: "Iqtidorli talabalar bo'limi orqali rasmiylashtiriladi",
  },
  {
    id: "perk-internship",
    title: "Fast-Track Amaliyot Yo'llanmasi",
    category: "KARYERA",
    description:
      "Hamkor IT va moliya kompaniyalariga navbatsiz amaliyot suhbati.",
    costCoins: 800,
    pickupInfo: "Karyera markazi va Iqtidorlilar bo'limi orqali",
  },
];

export interface GamificationInput {
  totalPoints: number;
  gpa: number;
  approvedAchievementsCount: number;
  applicationsCount: number;
  acceptedApplicationsCount: number;
  activeTeamsCount: number;
  hasAvatar: boolean;
  hasBioOrHeadline: boolean;
  hasSkillsOrInterests: boolean;
  hasTelegram: boolean;
  spentCoins?: number;
}

export interface GamificationSummary {
  tier: GamificationTier;
  nextTier: GamificationTier | null;
  progressPercent: number;
  pointsToNextTier: number;
  quickWinTasks: QuickWinTask[];
  profileCompleteness: number;
  quickWinBonusCoins: number;
  medals: DigitalMedal[];
  unlockedMedalsCount: number;
  earnedCoins: number;
  spentCoins: number;
  availableCoins: number;
}

export function evaluateGamification(
  input: GamificationInput
): GamificationSummary {
  const pts = Math.max(0, input.totalPoints || 0);

  let tierIdx = 0;
  for (let i = GAMIFICATION_TIERS.length - 1; i >= 0; i--) {
    if (pts >= GAMIFICATION_TIERS[i].minPoints) {
      tierIdx = i;
      break;
    }
  }

  const tier = GAMIFICATION_TIERS[tierIdx];
  const nextTier = GAMIFICATION_TIERS[tierIdx + 1] || null;
  const progressPercent = nextTier
    ? Math.min(
        100,
        Math.max(
          4,
          Math.round(
            ((pts - tier.minPoints) / (nextTier.minPoints - tier.minPoints)) *
              100
          )
        )
      )
    : 100;
  const pointsToNextTier = nextTier ? Math.max(0, nextTier.minPoints - pts) : 0;

  // Quick Win Checklist (instant engagement & first-3-minute value)
  const quickWinTasks: QuickWinTask[] = [
    {
      id: "qw-avatar",
      label: "Profil rasmini yuklash",
      rewardCoins: 15,
      done: input.hasAvatar,
      href: "/tma/settings",
    },
    {
      id: "qw-bio",
      label: "Sarlavha yoki Bio yozish",
      rewardCoins: 15,
      done: input.hasBioOrHeadline,
      href: "/tma/settings",
    },
    {
      id: "qw-skills",
      label: "Ko'nikma va qiziqishlarni kiritish",
      rewardCoins: 15,
      done: input.hasSkillsOrInterests,
      href: "/tma/settings",
    },
    {
      id: "qw-telegram",
      label: "Telegram @username ulash",
      rewardCoins: 15,
      done: input.hasTelegram,
      href: "/tma/settings",
    },
    {
      id: "qw-action",
      label: "Jamoa yoki tanlovga qo'shilish",
      rewardCoins: 30,
      done: input.activeTeamsCount > 0 || input.applicationsCount > 0,
      href: "/tma/teams",
    },
  ];

  const completedTasks = quickWinTasks.filter((t) => t.done);
  const profileCompleteness = Math.round(
    (completedTasks.length / quickWinTasks.length) * 100
  );
  const quickWinBonusCoins =
    completedTasks.reduce((sum, t) => sum + t.rewardCoins, 0) +
    (profileCompleteness >= 80 ? 30 : 0);

  // Digital Medals (Raqamli Medallar)
  const medals: DigitalMedal[] = [
    {
      id: "PORTFOLIO_PRO",
      title: "100% Portfolio",
      shortDesc: "Profil ma'lumotlarini to'liq to'ldirgan",
      coinBonus: 50,
      unlocked:
        input.hasAvatar &&
        input.hasBioOrHeadline &&
        input.hasSkillsOrInterests &&
        input.hasTelegram,
      tone: "blue",
    },
    {
      id: "TOP_GPA",
      title: "Top GPA",
      shortDesc: "GPA 4.50 va undan yuqori",
      coinBonus: 100,
      unlocked: input.gpa >= 4.5,
      tone: "amber",
    },
    {
      id: "TEAM_BUILDER",
      title: "Team Builder",
      shortDesc: "Universitet jamoasida faol a'zo",
      coinBonus: 75,
      unlocked: input.activeTeamsCount > 0,
      tone: "indigo",
    },
    {
      id: "RESEARCHER",
      title: "Ilmiy Tadqiqotchi",
      shortDesc: "Kamida 1 ta tasdiqlangan yutuq",
      coinBonus: 100,
      unlocked: input.approvedAchievementsCount >= 1,
      tone: "emerald",
    },
    {
      id: "CAMPUS_SOLVER",
      title: "Campus Solver",
      shortDesc: "2+ yutuq yoki tasdiqlangan tanlov g'olibi",
      coinBonus: 150,
      unlocked:
        input.approvedAchievementsCount >= 2 ||
        input.acceptedApplicationsCount >= 1,
      tone: "violet",
    },
    {
      id: "ACTIVE_APPLICANT",
      title: "Faol Ishtirokchi",
      shortDesc: "Tanlov yoki grantga ariza topshirgan",
      coinBonus: 50,
      unlocked: input.applicationsCount >= 1,
      tone: "sky",
    },
  ];

  const unlockedMedals = medals.filter((m) => m.unlocked);
  const medalBonusCoins = unlockedMedals.reduce(
    (sum, m) => sum + m.coinBonus,
    0
  );

  const earnedCoins = pts + quickWinBonusCoins + medalBonusCoins;
  const spentCoins = Math.max(0, input.spentCoins ?? 0);
  const availableCoins = Math.max(0, earnedCoins - spentCoins);

  return {
    tier,
    nextTier,
    progressPercent,
    pointsToNextTier,
    quickWinTasks,
    profileCompleteness,
    quickWinBonusCoins,
    medals,
    unlockedMedalsCount: unlockedMedals.length,
    earnedCoins,
    spentCoins,
    availableCoins,
  };
}

export function computeSmartMatchScore(
  studentKeywords: string[],
  targetText: string
): number {
  if (studentKeywords.length === 0) return 1;
  const hay = targetText.toLowerCase();
  let score = 0;
  for (const kw of studentKeywords) {
    if (kw.length >= 2 && hay.includes(kw)) {
      score += 1;
    }
  }
  return score;
}
