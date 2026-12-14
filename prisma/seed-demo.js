const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEMO_STUDENTS = [
  {
    email: "jaloliddin.mamarasulov@tiumail.uz",
    phone: "+998901234501",
    studentId: "TIU-2023-0001",
    firstName: "Jaloliddin",
    lastName: "Mamarasulov",
    fullName: "Jaloliddin Mamarasulov",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Computer Science",
    groupName: "CS-1-23",
    courseYear: 3,
    gpa: 4.95,
    headline: "Full-Stack & AI Systems Architect | TIU-Talented Creator | CS-1-23",
    bio: "Toshkent Xalqaro Universiteti CS-1-23 guruh talabasi, Full-Stack dasturiy muhandis va sun'iy intellekt tizimlari arxitektori. TIU-Talented iqtidorli talabalar ekotizimi, Telegram Mini-App va TIU-Coin gamifikatsiya platformasi muallifi.",
    avatarUrl: "/images/students/jaloliddin-mamarasulov.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80",
    skills:
      "TypeScript, Next.js, React, Node.js, PostgreSQL, Prisma, Docker, AI Agents, Telegram Mini Apps, System Design",
    interests:
      "Artificial Intelligence, Full-Stack Engineering, Product Architecture, EdTech Startups",
    experience: [
      "TIU-Talented (Asoschi & Lead Architect) — TIU iqtidorli talabalar portali, Telegram Mini-App va TIU-Coin gamifikatsiya tizimi",
      "Smart Campus AI & Bot Ecosystem — Real-vaqt bildirishnomalar, avtomatik verifikatsiya va Docker/Vercel bulut infratuzilmasi",
      "Full-Stack Web & SaaS Developer — Yuqori yuklamali Next.js, PostgreSQL va AI agent loyihalari",
    ].join("\n"),
    telegram: "@jaloliddin_cs",
    totalPoints: 1250,
    achievement: {
      title: "TIU-Talented Raqamli Ekotizimi — Asoschi va Bosh Arxitektor",
      category: "IT & Startap",
      points: 450,
    },
  },
  {
    email: "said.omirboyev@tiumail.uz",
    phone: "+998901234502",
    studentId: "TIU-2023-0002",
    firstName: "Said",
    lastName: "Omirboyev",
    fullName: "Omirboyev Said",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Computer Science",
    groupName: "CS-1-23",
    courseYear: 3,
    gpa: 4.92,
    headline: "Backend & AI Engineer | Product Developer | CS-1-23",
    bio: "Toshkent Xalqaro Universiteti CS-1-23 guruh talabasi, Backend va sun'iy intellekt muhandisi. Yuqori yuklamali API tizimlari, ma'lumotlar bazasi arxitekturasi va AI/EdTech loyihalarini ishlab chiqadi.",
    avatarUrl: "/images/students/said-omirboyev.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80",
    skills:
      "Python, TypeScript, Node.js, PostgreSQL, Prisma, Docker, FastAPI, Machine Learning, Git, Cloud Deploy",
    interests:
      "Backend Architecture, Machine Learning, Cloud Systems, Startup Engineering",
    experience: [
      "TIU-Talented (Co-Developer & Backend Engineer) — Ma'lumotlar bazasi arxitekturasi, xavfsizlik va API integratsiyasi",
      "AI & Data Automation Projects — Python, FastAPI va LLM asosidagi tahliliy servislar",
    ].join("\n"),
    telegram: "@said_omirboyev",
    totalPoints: 1180,
    achievement: {
      title: "Respublika Backend & Cloud Hackathon — 1-o'rin",
      category: "IT & Startap",
      points: 380,
    },
  },
  {
    email: "abbosxon.saidov@tiumail.uz",
    phone: "+998901234503",
    studentId: "TIU-2023-0003",
    firstName: "Abbosxon",
    lastName: "Saidov",
    fullName: "Saidov Abbosxon",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Computer Science",
    groupName: "CS-1-23",
    courseYear: 3,
    gpa: 4.89,
    headline: "Frontend & UI/UX Engineer | Product Designer | CS-1-23",
    bio: "Toshkent Xalqaro Universiteti CS-1-23 guruh talabasi, Frontend dasturchi va UI/UX dizayner. Mobil-first web interfeyslar, Telegram Mini-App dizayn tizimlari va interaktiv mahsulotlar yaratadi.",
    avatarUrl: "/images/students/abbosxon-saidov.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80",
    skills:
      "React, Next.js, TypeScript, Tailwind CSS, Figma, UI/UX Design, Design Systems, Web Performance",
    interests:
      "UI/UX Design, Frontend Architecture, Mobile-First Products, Gamification",
    experience: [
      "TIU-Talented (Frontend & UI/UX Lead) — Soft Modern interfeys, 3D unvonlar va TIU-Perks katalog dizayni",
      "Digital Product Designer — Universitet startaplari va mobil ilovalar uchun dizayn tizimlari",
    ].join("\n"),
    telegram: "@abbosxon_saidov",
    totalPoints: 1120,
    achievement: {
      title: "Respublika UI/UX & Product Design Challenge — 1-o'rin",
      category: "IT & Startap",
      points: 360,
    },
  },
  {
    email: "sardor.kurbanaliyev@tiumail.uz",
    phone: "+998901110001",
    studentId: "TIU-2026-0501",
    firstName: "Sardor",
    lastName: "Kurbanaliyev",
    fullName: "Sardor Kurbanaliyev",
    dekanat: "Biznes va Innovatsion Ta'lim Dekanati",
    faculty: "Biznes va Innovatsion Ta'lim Dekanati",
    specialty: "Xalqaro biznes va boshqaruv",
    groupName: "BM-22-01",
    courseYear: 3,
    gpa: 4.82,
    headline: "TIU Yoshlar ittifoqi boshlang'ich tashkiloti yoshlar yetakchisi",
    bio: "Tashkent International University Yoshlar ittifoqi boshlang'ich tashkiloti yoshlar yetakchisi. Talabalar tashabbuslari, kampus tadbirlari va ijtimoiy loyihalarni muvofiqlashtiradi.",
    avatarUrl: "/images/students/sardor-kurbanaliyev.jpg",
    bannerUrl: "/images/tiu-campus.jpg",
    skills: "Yetakchilik, Loyiha boshqaruvi, Notiqlik, Jamoa qurish, Tadbirlar tashkiloti",
    interests: "Yoshlar siyosati, Liderlik, Startaplar, Kampus tadbirlari",
    experience: "TIU Yoshlar ittifoqi boshlang'ich tashkiloti yoshlar yetakchisi",
    telegram: "@sardor_tiu",
    totalPoints: 920,
    achievement: {
      title: "Yilning eng faol yoshlar yetakchisi — TIU 2026",
      category: "Ijtimoiy & Yetakchilik",
      points: 200,
    },
  },
  {
    email: "mergan.amonov@tiumail.uz",
    phone: "+998901234588",
    studentId: "TIU-2026-0412",
    firstName: "Mergan",
    lastName: "Amonov",
    fullName: "Mergan Amonov",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Sun'iy intellekt va dasturiy injiniring",
    groupName: "IT-22-01",
    courseYear: 3,
    gpa: 4.85,
    headline: "AI Automation (RAG & LLM) | Software Engineer | 3D Artist",
    bio: "AI avtomatlashtirish (RAG & LLM tizimlari), dasturiy ta'minot muhandisligi va 3D grafika yo'nalishida faoliyat yurituvchi talaba. TIU Yoshlar Ittifoqi tadbirkorlik va innovatsion loyihalar koordinatori.",
    avatarUrl: "/images/students/mergan-amonov.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1639322537228-f710d846310a?w=1200&auto=format&fit=crop&q=80",
    skills: "AI Automation, RAG, LLM, Python, Software Engineering, Android, 3D Art, Blender",
    interests: "AI & LLM, Software Engineering, 3D Graphics, Competitive Programming",
    experience:
      "TIU Yoshlar Ittifoqi — Tadbirkorlik va innovatsion loyihalar koordinatori\nAI Automation Engineer — RAG & LLM agent tizimlari",
    telegram: "@mergan_amonov",
    totalPoints: 620,
    achievement: {
      title: "RAG & LLM AI Automation Hackathon — 1-o'rin",
      category: "IT & Startap",
      points: 200,
    },
  },
  {
    email: "xojiakbarshox.qoziyev@tiumail.uz",
    phone: "+998901110003",
    studentId: "TIU-2026-0503",
    firstName: "Xojiakbarshox",
    lastName: "Qoziyev",
    fullName: "Xojiakbarshox Qoziyev",
    dekanat: "Yurisprudensiya Dekanati",
    faculty: "Yurisprudensiya Dekanati",
    specialty: "Yurisprudensiya va xalqaro huquq",
    groupName: "LAW-22-01",
    courseYear: 3,
    gpa: 4.88,
    headline: "Yurisprudensiya fakulteti koordinatori | TIU Yoshlar Ittifoqi",
    bio: "Tashkent International University Yurisprudensiya fakulteti Yoshlar ittifoqi koordinatori.",
    avatarUrl: "/images/students/xojiakbarshox-qoziyev.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&auto=format&fit=crop&q=80",
    skills: "Yurisprudensiya, Debat, Huquqiy tahlil, Notiqlik, Tashkilotchilik",
    interests: "Konstitutsiyaviy huquq, Xalqaro huquq, Debat klubi, Yetakchilik",
    experience: "Yurisprudensiya fakulteti koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@xojiakbarshox_law",
    totalPoints: 540,
    achievement: {
      title: "“Huquq bilimdonlari” fakultet bosqichi tashkilotchisi va sovrindori",
      category: "Olimpiada & Tanlov",
      points: 160,
    },
  },
  {
    email: "shaxrizod.iskandarov@tiumail.uz",
    phone: "+998901110004",
    studentId: "TIU-2026-0504",
    firstName: "Shaxrizod",
    lastName: "Iskandarov",
    fullName: "Shaxrizod Iskandarov",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Intellektual tizimlar va tahlil",
    groupName: "IT-22-02",
    courseYear: 3,
    gpa: 4.79,
    headline: "Intellektual loyihalar koordinatori | Zakovat & Debat",
    bio: "TIU Yoshlar ittifoqi Intellektual loyihalar koordinatori. Zakovat va ilmiy viktorinalar tashkilotchisi.",
    avatarUrl: "/images/students/shaxrizod-iskandarov.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80",
    skills: "Zakovat, Strategik fikrlash, Tadbir menejmenti, Ilmiy tahlil",
    interests: "Intellektual o'yinlar, Ilm-fan, Mantiq, Jamoaviy musobaqalar",
    experience: "Intellektual loyihalar koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@shaxrizod_tiu",
    totalPoints: 510,
    achievement: {
      title: "TIU Zakovat Kubogi bosh koordinatori va g'olibi",
      category: "Olimpiada & Tanlov",
      points: 150,
    },
  },
  {
    email: "jasmina.mustafoyeva@tiumail.uz",
    phone: "+998901110005",
    studentId: "TIU-2026-0505",
    firstName: "Jasmina",
    lastName: "Mustafoyeva",
    fullName: "Jasmina Mustafoyeva",
    dekanat: "Xalqaro Munosabatlar Dekanati",
    faculty: "Xalqaro Munosabatlar Dekanati",
    specialty: "Xalqaro munosabatlar va diplomatiya",
    groupName: "IR-23-01",
    courseYear: 2,
    gpa: 4.91,
    headline: "Talaba qizlar koordinatori | TIU Yoshlar Ittifoqi",
    bio: "TIU Yoshlar ittifoqida Talaba qizlar koordinatori.",
    avatarUrl: "/images/students/jasmina-mustafoyeva.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&auto=format&fit=crop&q=80",
    skills: "Yetakchilik, Diplomatiya, Event Management, Mentorlik, IELTS",
    interests: "Ayollar yetakchiligi, Xalqaro grantlar, Madaniyat, Notiqlik",
    experience: "Talaba qizlar koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@jasmina_tiu",
    totalPoints: 490,
    achievement: {
      title: "TIU Women in Leadership forumi tashkilotchisi",
      category: "Ijtimoiy & Yetakchilik",
      points: 150,
    },
  },
  {
    email: "sevinch.aminjanova@tiumail.uz",
    phone: "+998901110002",
    studentId: "TIU-2026-0502",
    firstName: "Sevinch",
    lastName: "Aminjanova",
    fullName: "Sevinch Aminjanova",
    dekanat: "Iqtisodiyot va Moliya Dekanati",
    faculty: "Iqtisodiyot va Moliya Dekanati",
    specialty: "Moliya va ijtimoiy loyihalar",
    groupName: "EC-23-02",
    courseYear: 2,
    gpa: 4.74,
    headline: "“Yoshlar daftari” va metsenatlik dasturlari koordinatori",
    bio: "TIU Yoshlar ittifoqida “Yoshlar daftari” hamda metsenatlik dasturlari koordinatori.",
    avatarUrl: "/images/students/sevinch-aminjanova.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80",
    skills: "Ijtimoiy loyihalar, Grant yozish, Volontyorlik, Kommunikatsiya",
    interests: "Metsenatlik, Ijtimoiy tadbirkorlik, Grantlar, Ta'lim",
    experience: "“Yoshlar daftari” va metsenatlik dasturlari koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@sevinch_aminjanova",
    totalPoints: 460,
    achievement: {
      title: "Ijtimoiy qo'llab-quvvatlash va metsenatlik tashabbusi g'olibi",
      category: "Ijtimoiy & Yetakchilik",
      points: 140,
    },
  },
  {
    email: "diyorbek.ergashev@tiumail.uz",
    phone: "+998901110007",
    studentId: "TIU-2026-0507",
    firstName: "Diyorbek",
    lastName: "Ergashev",
    fullName: "Diyorbek Ergashev",
    dekanat: "Axborot Texnologiyalari Dekanati",
    faculty: "Axborot Texnologiyalari Dekanati",
    specialty: "Dasturiy injiniring va media",
    groupName: "IT-23-03",
    courseYear: 2,
    gpa: 4.65,
    headline: "Besh tashabbus loyihalari koordinatori | TIU Yoshlar Ittifoqi",
    bio: "TIU Yoshlar ittifoqida Besh tashabbus loyihalari koordinatori.",
    avatarUrl: "/images/students/diyorbek-ergashev.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80",
    skills: "Media va video, Tadbir tashkiloti, Kitobxonlik, Besh tashabbus, IT",
    interests: "Ijodiy tanlovlar, Sport, Media, Yoshlar loyihalari",
    experience: "Besh tashabbus loyihalari koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@your_ergashev",
    totalPoints: 380,
    achievement: {
      title: "“Besh tashabbus olimpiadasi” universitet bosqichi koordinatori",
      category: "Sport & Madaniyat",
      points: 130,
    },
  },
  {
    email: "sevinch.xamrayeva@tiumail.uz",
    phone: "+998901110006",
    studentId: "TIU-2026-0506",
    firstName: "Sevinch",
    lastName: "Xamrayeva",
    fullName: "Sevinch Xamrayeva",
    dekanat: "Biznes va Innovatsion Ta'lim Dekanati",
    faculty: "Biznes va Innovatsion Ta'lim Dekanati",
    specialty: "Biznes va innovatsion ta'lim",
    groupName: "BI-23-01",
    courseYear: 2,
    gpa: 4.76,
    headline: "Biznes va innovatsion ta'lim fakulteti koordinatori",
    bio: "TIU Biznes va innovatsion ta'lim fakulteti Yoshlar ittifoqi koordinatori.",
    avatarUrl: "/images/students/sevinch-xamrayeva.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&auto=format&fit=crop&q=80",
    skills: "Biznes tahlil, Innovatsion ta'lim, Prezentatsiya, Jamoa boshqaruvi",
    interests: "Biznes, EdTech, Startaplar, Marketing",
    experience: "Biznes va innovatsion ta'lim fakulteti koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@sevinch_xamrayeva",
    totalPoints: 340,
    achievement: {
      title: "TIU Business Case Championship — 2-o'rin",
      category: "IT & Startap",
      points: 120,
    },
  },
  {
    email: "saidmuxtor.shamsiyev@tiumail.uz",
    phone: "+998901110008",
    studentId: "TIU-2026-0508",
    firstName: "Saidmuxtor",
    lastName: "Shamsiyev",
    fullName: "Saidmuxtor Shamsiyev",
    dekanat: "Yurisprudensiya Dekanati",
    faculty: "Yurisprudensiya Dekanati",
    specialty: "Davlat boshqaruvi va huquq",
    groupName: "LAW-22-03",
    courseYear: 3,
    gpa: 4.68,
    headline: "Harbiy-vatanparvarlik loyihalari koordinatori | TIU Yoshlar Ittifoqi",
    bio: "TIU Yoshlar ittifoqida Harbiy-vatanparvarlik loyihalari koordinatori.",
    avatarUrl: "/images/students/saidmuxtor-shamsiyev.jpg",
    bannerUrl:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80",
    skills: "Tashkilotchilik, Sport, Vatanparvarlik loyihalari, Jamoaviy yetakchilik",
    interests: "Harbiy-vatanparvarlik, Sport, Huquq, Yoshlar harakati",
    experience: "Harbiy-vatanparvarlik loyihalari koordinatori — TIU Yoshlar Ittifoqi",
    telegram: "@saidmuxtor_tiu",
    totalPoints: 320,
    achievement: {
      title: "Vatanparvarlik va sport haftaligi faol tashkilotchisi",
      category: "Sport & Madaniyat",
      points: 120,
    },
  },
];

const DEMO_OPPORTUNITIES = [
  {
    title: "“Huquq bilimdonlari” respublika bilimlar bellashuvi",
    type: "COMPETITION",
    description:
      "O'zbekiston Respublikasi Konstitutsiyasi kuni hamda 9-dekabr — Xalqaro korrupsiyaga qarshi kurashish kuni munosabati bilan Ta'lim va ilm-fan vazirligi Talaba-yoshlar bilan ishlash markazi tomonidan o'tkaziladigan respublika bilimlar bellashuvi.\n\n1-o'rin — 6 mln so'm | 2-o'rin — 5 mln so'm | 3-o'rin — 4 mln so'm + QR-sertifikat.\nRo'yxatdan o'tish: @talabatanlovbot",
    requirements:
      "Barcha (davlat, xususiy va xorijiy) oliy ta'lim tashkilotlarining bakalavr va magistratura talabalari @talabatanlovbot orqali ishtirok etishi mumkin.",
    deadline: new Date("2026-12-28T18:59:00.000Z"),
    quota: 3,
    status: "OPEN",
    award: "1-o'rin: 6 mln | 2-o'rin: 5 mln | 3-o'rin: 4 mln so'm + QR-sertifikat",
    imageUrl: "/images/opportunities/huquq-bilimdonlari.jpg",
    contactInfo: "@talabatanlovbot | https://t.me/tiu_edu/15318",
    organizer: "Ta'lim va ilm-fan vazirligi — Talaba-yoshlar bilan ishlash markazi",
    format: "HYBRID",
    participationType: "INDIVIDUAL",
    directions: "Huquqshunoslik, Konstitutsiya, Korrupsiyaga qarshi kurashish, Barcha yo'nalishlar",
    regulationUrl:
      "https://docs.google.com/document/d/1renK9zSzf0Ctd2J3mpnbZZh1z6uTHN-8/edit?usp=sharing&ouid=116626773679525368685&rtpof=true&sd=true",
    regulationName: "“Huquq bilimdonlari” tanlov nizomi (Google Docs)",
  },
  {
    title: "“Mening Konstitutsiyam” videoroliklar tanlovi (Chellenj)",
    type: "COMPETITION",
    description:
      "O'zbekiston Respublikasi Konstitutsiyasi qabul qilinganligining 34 yilligi munosabati bilan Tashkent International University Yoshlar Ittifoqi tomonidan #MeningKonstitutsiyam heshtegi ostida videoroliklar tanlovi!",
    requirements:
      "Tayyorlangan videoroliklarni @your_ergashev manziliga yuboring.",
    deadline: new Date("2026-12-25T18:59:00.000Z"),
    quota: 3,
    status: "OPEN",
    award: "TIU Yoshlar Ittifoqi diplomi, esdalik sovg'alari va TIU-Coin ballari",
    imageUrl: "/images/opportunities/mening-konstitutsiyam.jpg",
    contactInfo: "@your_ergashev (TIU Yoshlar Ittifoqi)",
    organizer: "Tashkent International University Yoshlar Ittifoqi",
    format: "ONLINE",
    participationType: "BOTH",
    directions: "Videorolik, Huquqiy savodxonlik, Konstitutsiya, Yoshlar Ittifoqi, Ijodiy tanlov",
  },
  {
    title: "“Mening Konstitutsiyam va davlat tilim” insholar va rasmlar tanlovi",
    type: "COMPETITION",
    description:
      "Tashkent International University talabalari o'rtasida “Mening Konstitutsiyam va davlat tilim” mavzusida eng yaxshi insholar va rasmlar tanlovi! Universitetning A-bino foyesi, soat 15:00.",
    requirements:
      "Insho yoki rasm yo'nalishidan birini tanlab @az134_56 orqali ro'yxatdan o'ting.",
    deadline: new Date("2026-12-24T10:00:00.000Z"),
    quota: 6,
    status: "OPEN",
    award: "Universitet diplomi, qimmatbaho sovg'alar va TIU-Coin ballari",
    imageUrl: "/images/opportunities/insho-rasm-tanlovi.jpg",
    contactInfo: "@az134_56 | TIU A-bino foyesi (15:00)",
    organizer: "Tashkent International University (TIU)",
    format: "OFFLINE",
    participationType: "INDIVIDUAL",
    directions: "Eng yaxshi insholar, Eng yaxshi rasmlar, Konstitutsiya, Davlat tili",
  },
];

async function main() {
  const existingStudents = await prisma.user.count({ where: { role: "STUDENT" } });
  const existingTeams = await prisma.team.count();
  const existingOpps = await prisma.opportunity.count();

  if (existingStudents >= 5 && existingTeams >= 5 && existingOpps >= 3) {
    console.log("Demo data already present. Skipping seed-demo.");
    return;
  }

  console.log("Seeding real TIU demo dataset...");
  const pwHash = await bcrypt.hash("TiuDemo2026!", 10);
  const adminPass = await bcrypt.hash("admin123", 10);
  const deptPass = await bcrypt.hash("dept123", 10);

  // Ensure admin & dept accounts exist
  for (const sys of [
    {
      email: "admin@tiu.uz",
      passwordHash: adminPass,
      role: "SUPER_ADMIN",
      fullName: "Dr. Alisher Vohidov",
      faculty: "Rektorat",
      groupName: "Rahbariyat",
    },
    {
      email: "department@tiu.uz",
      passwordHash: deptPass,
      role: "DEPT_ADMIN",
      fullName: "Shahzod Normatov",
      faculty: "Iqtidorli talabalar bilan ishlash bo'limi",
      groupName: "Bo'lim Boshlig'i",
    },
  ]) {
    let u = await prisma.user.findUnique({ where: { email: sys.email } });
    if (!u) {
      u = await prisma.user.create({
        data: {
          email: sys.email,
          passwordHash: sys.passwordHash,
          role: sys.role,
          profile: {
            create: {
              fullName: sys.fullName,
              faculty: sys.faculty,
              groupName: sys.groupName,
              courseYear: 0,
              gpa: 5.0,
            },
          },
        },
      });
    }
  }

  const userIdsByEmail = {};
  for (const s of DEMO_STUDENTS) {
    let u = await prisma.user.findUnique({ where: { email: s.email } });
    if (!u) {
      u = await prisma.user.create({
        data: {
          email: s.email,
          phone: s.phone,
          studentId: s.studentId,
          passwordHash: pwHash,
          role: "STUDENT",
        },
      });
    }
    userIdsByEmail[s.email] = u.id;

    const { email, phone, studentId, achievement, ...profileFields } = s;
    await prisma.profile.upsert({
      where: { userId: u.id },
      create: { userId: u.id, phone, ...profileFields },
      update: {},
    });

    const achCount = await prisma.achievement.count({ where: { userId: u.id } });
    if (achCount === 0 && achievement) {
      await prisma.achievement.create({
        data: {
          userId: u.id,
          title: achievement.title,
          category: achievement.category,
          description: `${s.fullName} — ${s.headline}.`,
          proofUrl: "https://tiu-talented.vercel.app/tma",
          status: "APPROVED",
          points: achievement.points,
          reviewedAt: new Date(),
        },
      });
    }
  }

  const jId = userIdsByEmail["jaloliddin.mamarasulov@tiumail.uz"];
  const sId = userIdsByEmail["said.omirboyev@tiumail.uz"];
  const aId = userIdsByEmail["abbosxon.saidov@tiumail.uz"];
  const mId = userIdsByEmail["mergan.amonov@tiumail.uz"];
  const smId = userIdsByEmail["saidmuxtor.shamsiyev@tiumail.uz"];

  const teamsData = [
    {
      name: "TIU AI & Robotics Lab",
      slug: "tiu-ai-robotics-lab",
      category: "Ilmiy tadqiqot",
      faculty: "Axborot Texnologiyalari Dekanati",
      description:
        "Sun'iy intellekt, LLM & RAG agentlar, kompyuter ko'rishi va aqlli kampus platformalari ustida ishlovchi TIU flagman ilmiy-amaliy jamoasi.",
      neededRoles: "AI Engineer, Backend Developer, UI/UX Designer",
      avatarUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://tiu-talented.vercel.app/tma",
      leaderId: jId,
      members: [
        { userId: jId, role: "Jamoa sardori", orderIndex: 1 },
        { userId: sId, role: "Backend & AI", orderIndex: 2 },
        { userId: aId, role: "UI/UX & Frontend", orderIndex: 3 },
        { userId: mId, role: "RAG & 3D", orderIndex: 4 },
      ],
    },
    {
      name: "TIU Futbol Jamoasi (FC TIU)",
      slug: "tiu-futbol-jamoasi",
      category: "Sport & Madaniyat",
      faculty: "Barcha fakultetlar",
      description:
        "Tashkent International University rasmiy futbol terma jamoasi. Respublika talabalar ligasi va universitetlararo kuboklar ishtirokchisi.",
      neededRoles: "Hujumchi, Yarim himoyachi, Himoyachi, Darvozabon",
      avatarUrl: "/images/teams/tiu-football.jpg",
      projectUrl: "https://t.me/tiu_edu",
      leaderId: smId,
      members: [
        { userId: smId, role: "Jamoa sardori", orderIndex: 1 },
        { userId: userIdsByEmail["sardor.kurbanaliyev@tiumail.uz"], role: "Hujumchi", orderIndex: 2 },
        { userId: userIdsByEmail["diyorbek.ergashev@tiumail.uz"], role: "Yarim himoyachi", orderIndex: 3 },
        { userId: jId, role: "Hujumchi", orderIndex: 4 },
        { userId: aId, role: "Yarim himoyachi", orderIndex: 5 },
      ],
    },
    {
      name: "CyberShield TIU",
      slug: "cybershield-tiu",
      category: "Hakaton jamoasi",
      faculty: "Axborot Texnologiyalari Dekanati",
      description:
        "Xalqaro CTF musobaqalari, veb-xavfsizlik auditi, kriptografiya va tarmoq himoyasi yo'nalishida faoliyat yurituvchi kiberxavfsizlik jamoasi.",
      neededRoles: "Pentester, Reverse Engineer, Security Researcher",
      avatarUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://tiu-talented.vercel.app/tma",
      leaderId: sId,
      members: [{ userId: sId, role: "Jamoa sardori", orderIndex: 1 }],
    },
    {
      name: "Nexa UX & Media Studio",
      slug: "nexa-ux-media-studio",
      category: "Startap",
      faculty: "Dizayn va Raqamli Media Dekanati",
      description:
        "Zamonaviy mobil ilovalar dizayni, 3D vizuallashtirish, brending va universitet media loyihalarini yaratuvchi kreativ jamoa.",
      neededRoles: "UI/UX Designer, Motion Designer, 3D Artist",
      avatarUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://tiu-talented.vercel.app/tma",
      leaderId: aId,
      members: [
        { userId: aId, role: "Jamoa sardori", orderIndex: 1 },
        { userId: mId, role: "3D Artist", orderIndex: 2 },
      ],
    },
    {
      name: "TIU FinTech Lab",
      slug: "tiu-fintech-lab",
      category: "Startap",
      faculty: "Iqtisodiyot va Moliya Dekanati",
      description:
        "Talabalar uchun raqamli to'lov tizimlari, mikromoliyaviy algoritmlar va xavfsiz tranzaksiya platformalarini ishlab chiquvchi startap jamoasi.",
      neededRoles: "Backend Developer, FinTech Analyst, Product Manager",
      avatarUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://tiu-talented.vercel.app/tma",
      leaderId: mId,
      members: [
        { userId: mId, role: "Jamoa sardori", orderIndex: 1 },
        { userId: jId, role: "System Architect", orderIndex: 2 },
        { userId: sId, role: "Backend Lead", orderIndex: 3 },
      ],
    },
  ];

  for (const td of teamsData) {
    if (!td.leaderId) continue;
    const { members, ...teamFields } = td;
    let team = await prisma.team.findUnique({ where: { slug: td.slug } });
    if (!team) {
      team = await prisma.team.create({ data: teamFields });
    }
    for (const m of members) {
      if (!m.userId) continue;
      await prisma.teamMember.upsert({
        where: { teamId_userId: { teamId: team.id, userId: m.userId } },
        create: {
          teamId: team.id,
          userId: m.userId,
          role: m.role,
          orderIndex: m.orderIndex,
          status: "ACCEPTED",
        },
        update: {},
      });
    }
  }

  for (const opp of DEMO_OPPORTUNITIES) {
    const exists = await prisma.opportunity.findFirst({
      where: { title: opp.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.opportunity.create({ data: opp });
    }
  }

  console.log("Real TIU demo dataset ready.");
}

main()
  .catch((e) => {
    console.error("seed-demo error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
