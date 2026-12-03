const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Baza tozalanmoqda...");
  await prisma.studentPortfolioOpportunity.deleteMany();
  await prisma.teamFeedback.deleteMany();
  await prisma.opportunityComment.deleteMany();
  await prisma.newsComment.deleteMany();
  await prisma.teamAchievementComment.deleteMany();
  await prisma.teamAchievement.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.achievementReview.deleteMany();
  await prisma.application.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.newsEvent.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  console.log("Parollar shifrlanmoqda...");
  const adminPass = await bcrypt.hash("admin123", 10);
  const deptPass = await bcrypt.hash("dept123", 10);
  const studentPass = await bcrypt.hash("student123", 10);

  // 1. Super Admin
  const admin = await prisma.user.create({
    data: {
      email: "admin@tiu.uz",
      passwordHash: adminPass,
      role: "SUPER_ADMIN",
      profile: {
        create: {
          fullName: "Dr. Alisher Vohidov",
          faculty: "Rektorat",
          groupName: "Rahbariyat",
          courseYear: 0,
          gpa: 5.0,
          phone: "+998 71 200 00 01",
          telegram: "@vohidov_tiu",
          bio: "TIU Bosh Administratori va Ilmiy ishlar bo'yicha mas'ul prorektor",
          avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
          skills: "Management, Education, Strategic Planning",
          totalPoints: 0,
        },
      },
    },
  });

  // 2. Department Coordinator (Bo'lim rahbari)
  const dept = await prisma.user.create({
    data: {
      email: "department@tiu.uz",
      passwordHash: deptPass,
      role: "DEPT_ADMIN",
      profile: {
        create: {
          fullName: "Shahzod Normatov",
          faculty: "Iqtidorli talabalar bilan ishlash bo'limi",
          groupName: "Bo'lim Boshlig'i",
          courseYear: 0,
          gpa: 5.0,
          phone: "+998 71 200 00 02",
          telegram: "@shahzod_normatov",
          bio: "Iqtidorli yoshlar bilan ishlash bo'yicha yetakchi mutaxassis va mentor",
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
          skills: "Talent Discovery, Mentorship, Event Organization",
          totalPoints: 0,
        },
      },
    },
  });

  // 3. Talaba 1: Jasur Aliyev (Top-1)
  const student1 = await prisma.user.create({
    data: {
      email: "jasur@student.tiu.uz",
      phone: "+998901234567",
      studentId: "TIU20230101",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Jasur",
          lastName: "Aliyev",
          fullName: "Jasur Aliyev",
          dekanat: "Axborot Texnologiyalari Dekanati",
          faculty: "Axborot Texnologiyalari",
          specialty: "Dasturiy injiniring",
          groupName: "SE-22-01",
          courseYear: 3,
          gpa: 4.92,
          phone: "+998 90 123 45 67",
          telegram: "@jasur_aliyev_dev",
          instagram: "@jasur_codes",
          bio: "Full Stack Developer va AI tadqiqotchisi. Respublika hakatoni g'olibi, xalqaro ICPC yarim finalchisi.",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&auto=format&fit=crop&q=80",
          headline: "3-kurs Software Engineering talabasi | Backend Developer",
          interests: "Sun'iy Intellekt, Mikroxizmatlar, Open Source, Algoritmlar",
          experience: "Backend Developer Intern — Uzum Tech (2025–Hozirgi)\nPython Mentor — TIU Coding Club (2024–2025)",
          skills: "Next.js, TypeScript, Python, TensorFlow, Docker, PostgreSQL",
          totalPoints: 195,
        },
      },
    },
  });

  // 4. Talaba 2: Madina Karimova (Top-2)
  const student2 = await prisma.user.create({
    data: {
      email: "madina@student.tiu.uz",
      phone: "+998902345678",
      studentId: "TIU20230205",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Madina",
          lastName: "Karimova",
          fullName: "Madina Karimova",
          dekanat: "Iqtisodiyot va Moliya Dekanati",
          faculty: "Iqtisodiyot",
          specialty: "Bank ishi va moliya",
          groupName: "BF-23-01",
          courseYear: 2,
          gpa: 4.88,
          phone: "+998 90 234 56 78",
          telegram: "@madina_karimova",
          instagram: "@madina_finance",
          bio: "Scopus Q2 ilmiy maqola muallifi. Markaziy Osiyo yosh iqtisodchilari forumi spikeri.",
          avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
          headline: "2-kurs Bank ishi va moliya talabasi | FinTech Analyst",
          interests: "FinTech, Yashil Iqtisodiyot, Ekonometrika, Kapital Bozorlari",
          experience: "Junior Financial Analyst — Kapitalbank Tashkent (2025–Hozirgi)",
          skills: "Financial Modeling, Data Analytics, Python, Econometrics, Stata",
          totalPoints: 160,
        },
      },
    },
  });

  // 5. Talaba 3: Behruz Shodiyev (Top-3)
  const student3 = await prisma.user.create({
    data: {
      email: "behruz@student.tiu.uz",
      phone: "+998903456789",
      studentId: "TIU20230310",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Behruz",
          lastName: "Shodiyev",
          fullName: "Behruz Shodiyev",
          dekanat: "Axborot Texnologiyalari Dekanati",
          faculty: "Axborot Texnologiyalari",
          specialty: "Sun'iy intellekt va Data Science",
          groupName: "SE-22-01", // Guruhim bo'limida Jasur bilan bir guruhda!
          courseYear: 3,
          gpa: 4.81,
          phone: "+998 90 345 67 89",
          telegram: "@behruz_ai",
          instagram: "@behruz_iot",
          bio: "Startap asoschisi va IoT muhandisi. 'Yashil energiya' loyihasi bo'yicha Rektor granti sohibi.",
          avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&auto=format&fit=crop&q=80",
          headline: "3-kurs AI & Data Science talabasi | IoT & Robotics Engineer",
          interests: "Robototexnika, Yashil Energiya, Embedded Systems, Computer Vision",
          experience: null,
          skills: "IoT, Arduino, Robotics, Computer Vision, React Native",
          totalPoints: 145,
        },
      },
    },
  });

  // 6. Talaba 4: Sevara Rasulova (Top-4)
  const student4 = await prisma.user.create({
    data: {
      email: "sevara@student.tiu.uz",
      phone: "+998904567890",
      studentId: "TIU20230412",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Sevara",
          lastName: "Rasulova",
          fullName: "Sevara Rasulova",
          dekanat: "Filologiya va Xalqaro Tillar Fakulteti",
          faculty: "Xorijiy Tillar",
          specialty: "Amaliy tilshunoslik",
          groupName: "FL-21-03",
          courseYear: 4,
          gpa: 4.90,
          phone: "+998 90 456 78 90",
          telegram: "@sevara_debat",
          instagram: "@sevara_lingua",
          bio: "IELTS 8.5 va xalqaro debat chempioni. TEDxTIU tashkilotchisi va yoshlar elchisi.",
          avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80",
          headline: "4-kurs Amaliy tilshunoslik talabasi | IELTS 8.5 & Debate Leader",
          interests: "Xalqaro Debatlar, Akademik Yozuv, Media Kommunikatsiya, TEDx",
          experience: "Academic English Instructor — TIU Language Center (2024–Hozirgi)\nLead Organizer — TEDxTIU Youth (2025)",
          skills: "Debate, Public Speaking, Academic Translation, Content Strategy",
          totalPoints: 130,
        },
      },
    },
  });

  // 7. Talaba 5: Dilshod Usmonov (Top-5)
  const student5 = await prisma.user.create({
    data: {
      email: "dilshod@student.tiu.uz",
      phone: "+998905678901",
      studentId: "TIU20230522",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Dilshod",
          lastName: "Usmonov",
          fullName: "Dilshod Usmonov",
          dekanat: "Menejment va Xalqaro Biznes Dekanati",
          faculty: "Menejment",
          specialty: "Loyiha boshqaruvi",
          groupName: "MN-22-01",
          courseYear: 3,
          gpa: 4.75,
          phone: "+998 90 567 89 01",
          telegram: "@dilshod_pm",
          instagram: "@dilshod_growth",
          bio: "Biznes inkubator rezidenti, bir qator talabalar startaplarining Product Owneri.",
          avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=1200&auto=format&fit=crop&q=80",
          headline: "3-kurs Loyiha boshqaruvi talabasi | Product Owner & Startup Lead",
          interests: "Startap Ekotizimi, Product Management, Venchur Investitsiyalar",
          experience: "Product Manager — EduBridge Startup (2025–Hozirgi)\nProject Coordinator — TIU Business Incubator (2024–2025)",
          skills: "Agile, Scrum, Business Analytics, Product Growth",
          totalPoints: 115,
        },
      },
    },
  });

  // 8. Talaba 6: Nigora Yoqubova (Top-6)
  const student6 = await prisma.user.create({
    data: {
      email: "nigora@student.tiu.uz",
      phone: "+998906789012",
      studentId: "TIU20230635",
      passwordHash: studentPass,
      role: "STUDENT",
      profile: {
        create: {
          firstName: "Nigora",
          lastName: "Yoqubova",
          fullName: "Nigora Yoqubova",
          dekanat: "Axborot Texnologiyalari Dekanati",
          faculty: "Axborot Texnologiyalari",
          specialty: "Kiberxavfsizlik",
          groupName: "SE-22-01", // Guruhim bo'limida SE-22-01 da!
          courseYear: 2,
          gpa: 4.87,
          phone: "+998 90 678 90 12",
          telegram: "@nigora_cyber",
          instagram: "@nigora_sec",
          bio: "CTF (Capture The Flag) kiberxavfsizlik musobaqalarining doimiy sovrindori.",
          avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80",
          headline: "2-kurs Kiberxavfsizlik talabasi | Security Researcher & CTF Player",
          interests: "Kiberxavfsizlik, Tarmoq Himoyasi, Kriptografiya, Bug Bounty",
          experience: null,
          skills: "Ethical Hacking, Penetration Testing, Network Security, Linux",
          totalPoints: 110,
        },
      },
    },
  });

  // Student Portfolio Opportunities (Talabaning portfolioga biriktirilgan tanlovlari)
  await prisma.studentPortfolioOpportunity.createMany({
    data: [
      {
        userId: student1.id,
        title: "TIU Rektor Granti 2025",
        type: "GRANT",
        result: "Grant Sohibi (100% Kontrakt)",
        year: "2025",
      },
      {
        userId: student1.id,
        title: "Tashkent Open AI Hackathon",
        type: "HACKATHON",
        result: "1-o'rin (Bosh Mukofot)",
        year: "2026",
      },
      {
        userId: student2.id,
        title: "Markaziy Osiyo Yosh Iqtisodchilari Tanlovi",
        type: "COMPETITION",
        result: "G'olib (Oltin Medal)",
        year: "2025",
      },
    ],
  });

  // Yutuqlar (Achievements)
  await prisma.achievement.create({
    data: {
      userId: student1.id,
      title: "Respublika Yosh Dasturchilar Hakatonida 1-o'rin",
      category: "IT & Startap",
      description:
        "Toshkent shahrida o'tkazilgan 48 soatlik AI & FinTech hakatonida TIU jamoasi sardori sifatida ishtirok etib, sun'iy intellekt asosidagi aqlli tahlil platformasi bilan 1-o'rinni qo'lga kiritdi.\n\nLoyihada real vaqt rejimidagi kredit skoringi va mikroservis arxitekturasi yuqori baholandi.",
      proofUrl: "https://example.com/certificates/hackathon-winner.pdf",
      imageUrl: "/images/certificates/hackathon-1st.svg",
      dateAchieved: new Date("2026-04-18"),
      status: "APPROVED",
      points: 90,
      adminFeedback: "Ajoyib natija! Universitet sha'nini munosib himoya qilganingiz uchun.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student1.id,
      title: "Google Cloud Certified Associate Cloud Engineer",
      category: "IT & Startap",
      description:
        "Google Cloud Platform (GCP) bo'yicha bulutli infratuzilmani loyihalash, Kubernetes Engine (GKE) klasterlarini boshqarish va IAM xavfsizlik siyosatlarini sozlash yuzasidan xalqaro sertifikat imtihonidan muvaffaqiyatli o'tdi.",
      proofUrl: "https://example.com/certificates/gcp-cert.pdf",
      imageUrl: "/images/certificates/gcp-associate.svg",
      dateAchieved: new Date("2026-02-12"),
      status: "APPROVED",
      points: 85,
      adminFeedback: "Xalqaro sertifikat tasdiqlandi.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student2.id,
      title: "Scopus Q2 jurnalida ilmiy maqola nashri",
      category: "Ilmiy maqola & Tadqiqot",
      description:
        "Markaziy Osiyo mamlakatlarida raqamli iqtisodiyot va moliya texnologiyalarining YaIM o'sishiga ta'sirini ekonometrik modellashtirishga bag'ishlangan ilmiy maqolasi xalqaro Scopus Q2 jurnalida chop etildi.",
      proofUrl: "https://example.com/papers/scopus-article-2025.pdf",
      imageUrl: "/images/certificates/scopus-q2.svg",
      dateAchieved: new Date("2025-11-15"),
      status: "APPROVED",
      points: 90,
      adminFeedback: "Ilmiy salohiyat uchun yuqori ball berildi.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student3.id,
      title: "Toshkent Robosumo Open 2026 — Oltin Medal",
      category: "IT & Startap",
      description:
        "Respublika miqyosidagi avtonom robototexnika musobaqasida STM32 mikrokontrolleri va LiDAR datchiklari asosida yig'ilgan avtonom robot bilan barcha bosqichlarda g'alaba qozonib Oltin medal sohibi bo'ldi.",
      proofUrl: "https://example.com/certificates/robosumo-gold-2026.pdf",
      imageUrl: "/images/certificates/robosumo-gold.svg",
      dateAchieved: new Date("2026-03-05"),
      status: "APPROVED",
      points: 85,
      adminFeedback: "Muhandislik va robototexnikadagi yuqori yutuq tasdiqlandi.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student4.id,
      title: "Central Asia Parliamentary Debate & IELTS 8.5",
      category: "Olimpiada & Tanlov",
      description:
        "Markaziy Osiyo oliygohlari o'rtasidagi ingliz tili parlament debat turnirida Best Speaker mukofotini qo'lga kiritdi hamda xalqaro IELTS imtihonidan 8.5 (C2) natijani qayd etdi.",
      proofUrl: "https://example.com/certificates/ielts-debate-2026.pdf",
      imageUrl: "/images/certificates/ielts-debate.svg",
      dateAchieved: new Date("2026-01-22"),
      status: "APPROVED",
      points: 80,
      adminFeedback: "Xalqaro til sertifikati va debat yutug'i tasdiqlandi.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student5.id,
      title: "TIU Startup Demo Day 2026 — Best Product Pitch",
      category: "IT & Startap",
      description:
        "TIU Biznes Inkubator tomonidan tashkil etilgan Demo Day ko'rgazmasida EduBridge ta'lim startapi MVP mahsuloti va investitsion strategiyasini taqdim etib, eng yaxshi taqdimot nominatsiyasida g'olib chiqdi.",
      proofUrl: "https://example.com/certificates/startup-pitch-2026.pdf",
      imageUrl: "/images/certificates/startup-pitch.svg",
      dateAchieved: new Date("2026-03-14"),
      status: "APPROVED",
      points: 75,
      adminFeedback: "Startap ekotizimidagi faol ishtirok uchun tasdiqlandi.",
      reviewedAt: new Date(),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: student6.id,
      title: "Central Asia CTF Cybersecurity Cup — Top 3",
      category: "Olimpiada & Tanlov",
      description:
        "Mintaqaviy kiberxavfsizlik (Capture The Flag) musobaqasida veb-ilovalar xavfsizligi, kriptografiya va tarmoq trafikini tahlil qilish bo'yicha murakkab masalalarni yechib, kuchli uchlikdan joy oldi.",
      proofUrl: "https://example.com/certificates/ctf-cyber-2026.pdf",
      imageUrl: "/images/certificates/ctf-cyber.svg",
      dateAchieved: new Date("2026-03-28"),
      status: "APPROVED",
      points: 85,
      adminFeedback: "Kiberxavfsizlik yo'nalishidagi yuqori natija tasdiqlandi.",
      reviewedAt: new Date(),
    },
  });

  // Jamoalar (Teams)
  const team1 = await prisma.team.create({
    data: {
      name: "TIU AI & Robotics Lab",
      slug: "tiu-ai-robotics-lab",
      description: "Sun'iy intellekt, kompyuter ko'rishi va avtonom robototexnika sohasida xalqaro hakatonlarda universitet nomidan qatnashuvchi muhandislar jamoasi. Jamoaning asosiy maqsadi — aqlli transport tizimlari, kompyuter ko'rish algoritmlari va avtonom robotlarni sanoatda tatbiq etish.",
      category: "Hakaton jamoasi",
      faculty: "Axborot Texnologiyalari",
      status: "RECRUITING",
      neededRoles: "Mobile Developer (Flutter), UI/UX Designer, Embedded Engineer",
      avatarUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80",
      leaderId: student1.id,
      members: {
        create: [
          {
            userId: student1.id,
            role: "Sardor (Team Lead)",
            orderIndex: 1,
            status: "ACCEPTED",
          },
          {
            userId: student3.id,
            role: "Yordamchi (Vitse-sardor & Hardware Lead)",
            orderIndex: 2,
            status: "ACCEPTED",
            joinNote: "Datchiklar va apparat ta'minoti bo'yicha mas'ul",
          },
          {
            userId: student6.id,
            role: "Kiberxavfsizlik va QA Mutaxassisi",
            orderIndex: 3,
            status: "ACCEPTED",
            joinNote: "Tizim xavfsizligi va audit bo'yicha mas'ul",
          },
        ],
      },
    },
  });

  // 1-Tab: Izohlar va xulosalar (TeamFeedbacks)
  await prisma.teamFeedback.createMany({
    data: [
      {
        teamId: team1.id,
        authorName: "Dr. Alisher Vohidov",
        authorRole: "Ilmiy ishlar bo'yicha prorektor",
        authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
        content: "TIU AI & Robotics jamoasi o'tgan o'quv yilida universitetimiz sha'nini xalqaro miqyosda munosib himoya qildi. Ularning AI algoritmlari amaliyotda yuqori samaradorlik ko'rsatmoqda.",
        rating: 5,
      },
      {
        teamId: team1.id,
        authorName: "Shahzod Normatov",
        authorRole: "Iqtidorli talabalar bo'limi boshlig'i",
        authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
        content: "Jamoa tarkibi juda jips shakllangan. Hardware va Software qismlari sinxron ishlaydi. Yangi a'zolar uchun ajoyib professional maktab bo'la oladi.",
        rating: 5,
      },
    ],
  });

  // Jamoa Yutuqlari (Team Achievements - 3-Tab uchun)
  await prisma.teamAchievement.create({
    data: {
      teamId: team1.id,
      title: "Markaziy Osiyo AI Hakatonida 1-o'rin va Bosh Mukofot",
      rank: "1-o'rin (Gran-pri)",
      dateAchieved: new Date("2026-04-12"),
      imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80",
      description: "Jamoamiz tomonidan ishlab chiqilgan sun'iy intellektga asoslangan aqlli transport tizimi xalqaro hakamlar tomonidan eng yuqori baholandi.",
      viewsCount: 342,
      likesCount: 58,
      comments: {
        create: [
          {
            authorName: "Dr. Alisher Vohidov",
            authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
            content: "Universitetimiz nomidan sizlarni samimiy tabriklayman! Rektorat tomonidan qo'llab-quvvatlash davom etadi.",
          },
          {
            authorName: "Madina Karimova",
            authorAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
            content: "Qoyilmaqom g'alaba! Barcha jamoa a'zolariga omad!",
          },
        ],
      },
    },
  });

  await prisma.teamAchievement.create({
    data: {
      teamId: team1.id,
      title: "Toshkent Robosumo Open 2026 Musobaqasida Oltin Medal",
      rank: "Oltin Medal",
      dateAchieved: new Date("2026-03-05"),
      imageUrl: "https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80",
      description: "Avtonom robotlarning to'siqlarni yengish va muhandislik yechimlari bo'yicha 1-darajali sertifikat.",
      viewsCount: 198,
      likesCount: 42,
    },
  });

  // 2-Jamoa: TIU FinTech & Analytics
  const team2 = await prisma.team.create({
    data: {
      name: "TIU FinTech & Analytics",
      slug: "tiu-fintech-analytics",
      description: "Raqamli iqtisodiyot, ekonometrik modellashtirish va moliyaviy texnologiyalar yo'nalishida ilmiy tadqiqotlar olib boruvchi tahlilchilar jamoasi. Scopus va xalqaro konferensiyalar uchun qo'shma ilmiy maqolalar tayyorlaydi.",
      category: "Ilmiy tadqiqot",
      faculty: "Iqtisodiyot",
      status: "RECRUITING",
      neededRoles: "Data Analyst, Financial Modeler, Python Developer",
      avatarUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80",
      leaderId: student2.id,
      members: {
        create: [
          {
            userId: student2.id,
            role: "Sardor (Team Lead)",
            orderIndex: 1,
            status: "ACCEPTED",
          },
          {
            userId: student5.id,
            role: "Biznes Tahlilchi",
            orderIndex: 2,
            status: "ACCEPTED",
            joinNote: "Moliyaviy strategiya va startap modellarini ishlab chiqish",
          },
          {
            userId: student1.id,
            role: "Backend & Data Muhandis",
            orderIndex: 3,
            status: "ACCEPTED",
            joinNote: "Avtomatlashtirilgan tahlil pipeline'lari",
          },
        ],
      },
    },
  });

  await prisma.teamAchievement.createMany({
    data: [
      {
        teamId: team2.id,
        title: "Markaziy Osiyo FinTech Tadqiqotlar Tanlovi G'olibi",
        rank: "1-o'rin",
        dateAchieved: new Date("2026-03-20"),
        imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80",
        description: "Raqamli to'lov tizimlari va kichik biznes kreditlash algoritmlari bo'yicha taqdim etilgan ilmiy tahliliy ish 1-o'ringa loyiq ko'rildi.",
        viewsCount: 245,
        likesCount: 49,
      },
      {
        teamId: team2.id,
        title: "Scopus Q2 Jurnalida Hammualliflikdagi Ilmiy Maqola",
        rank: "Scopus Q2",
        dateAchieved: new Date("2026-02-10"),
        imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=80",
        description: "Markaziy Osiyo bank sektorida sun'iy intellekt tatbiqi bo'yicha empirik tadqiqot natijalari chop etildi.",
        viewsCount: 310,
        likesCount: 64,
      },
    ],
  });

  // 3-Jamoa: TIU CyberShield Lab
  const team3 = await prisma.team.create({
    data: {
      name: "TIU CyberShield Lab",
      slug: "tiu-cybershield-lab",
      description: "Axborot xavfsizligi, CTF musobaqalari, tarmoq himoyasi va zaifliklarni aniqlash bo'yicha universitetning yetakchi kiberxavfsizlik laboratoriyasi.",
      category: "Kiberxavfsizlik",
      faculty: "Axborot Texnologiyalari",
      status: "RECRUITING",
      neededRoles: "Pentester, SOC Analyst, Reverse Engineer",
      avatarUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80",
      leaderId: student6.id,
      members: {
        create: [
          {
            userId: student6.id,
            role: "Sardor (Team Lead)",
            orderIndex: 1,
            status: "ACCEPTED",
          },
          {
            userId: student3.id,
            role: "IoT Xavfsizlik Muhandisi",
            orderIndex: 2,
            status: "ACCEPTED",
            joinNote: "Qurilmalar va tarmoq protokollarini himoyalash",
          },
        ],
      },
    },
  });

  await prisma.teamAchievement.create({
    data: {
      teamId: team3.id,
      title: "O'zbekiston CTF 2026 Kiberxavfsizlik Chempionati Sovrindori",
      rank: "2-o'rin",
      dateAchieved: new Date("2026-04-02"),
      imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
      description: "Respublika miqyosidagi 40 ta universitet jamoasi o'rtasida Web va Forensics yo'nalishlarida eng yuqori ball to'plandi.",
      viewsCount: 280,
      likesCount: 53,
    },
  });

  // 4-Jamoa: TIU Startap & Innovation Hub
  const team4 = await prisma.team.create({
    data: {
      name: "TIU Startap & Innovation Hub",
      slug: "tiu-startup-hub",
      description: "Talabalarning innovatsion g'oyalarini MVP bosqichigacha olib chiqish, venchur tanlovlariga tayyorlash va grantlarga yo'naltirish bilan shug'ullanuvchi startap inkubator jamoasi.",
      category: "Startap",
      faculty: "Menejment",
      status: "RECRUITING",
      neededRoles: "Product Manager, UI/UX Designer, Marketing Lead",
      avatarUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80",
      leaderId: student5.id,
      members: {
        create: [
          {
            userId: student5.id,
            role: "Sardor (Team Lead)",
            orderIndex: 1,
            status: "ACCEPTED",
          },
          {
            userId: student4.id,
            role: "Kommunikatsiya va Pitch Rahbari",
            orderIndex: 2,
            status: "ACCEPTED",
            joinNote: "Ingliz tilida investorlar taqdimotlarini tayyorlash",
          },
          {
            userId: student2.id,
            role: "Moliyaviy Maslahatchi",
            orderIndex: 3,
            status: "ACCEPTED",
            joinNote: "Unit-iqtisodiyot va byudjet rejalashtirish",
          },
        ],
      },
    },
  });

  await prisma.teamAchievement.create({
    data: {
      teamId: team4.id,
      title: "TIU TechFest 2026 Demo Day — Eng Yaxshi Startap Loyiha",
      rank: "Gran-pri",
      dateAchieved: new Date("2026-04-18"),
      imageUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&auto=format&fit=crop&q=80",
      description: "Talabalar bandligi va amaliyotini avtomatlashtiruvchi EduBridge MVP platformasi bosh mukofot va inkubatsiya grantini qo'lga kiritdi.",
      viewsCount: 412,
      likesCount: 77,
    },
  });

  // Tanlovlar va Grantlar
  const grant1 = await prisma.opportunity.create({
    data: {
      title: "TIU Rektor Granti 2026",
      type: "GRANT",
      description: "O'quv yili davomida eng yuqori ilmiy, akademik va innovatsion yutuqlarga erishgan iqtidorli talabalarning to'lov-kontrakt summasi 100% to'lab beriladi. Tanlov doirasida har bir fakultetdan saralab olingan iqtidor egalari moddiy va ma'naviy rag'batlantiriladi.",
      requirements: "1. GPA ko'rsatkichi kamida 4.5 bo'lishi shart.\n2. Kamida 2 ta tasdiqlangan ilmiy maqola yoki startap loyihasi mavjudligi.\n3. Rektor nomiga yozilgan motivatsion xat va portfolio taqdimoti.",
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      quota: 5,
      award: "100% To'lov-kontrakt qoplami + 5,000,000 UZS bir martalik mukofot",
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000&auto=format&fit=crop&q=80",
      contactInfo: "Mas'ul: Iqtidorli talabalar bilan ishlash bo'limi, 305-xona. Tel: +998 71 200 00 02. Telegram: @tiu_grant_support",
      organizer: "Toshkent Xalqaro Universiteti Rektorati",
      format: "OFFLINE",
      participationType: "INDIVIDUAL",
      directions: "Axborot Texnologiyalari, Iqtisodiyot, Menejment, Xorijiy Tillar",
      regulationUrl: "/files/TIU_Rektor_Granti_2026_Nizomi.pdf",
      regulationName: "TIU_Rektor_Granti_2026_Nizomi.pdf",
      likesCount: 124,
      status: "OPEN",
      comments: {
        create: [
          {
            authorName: "Jasur Aliyev",
            authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
            content: "Ariza topshirish uchun maqolalar Scopus bazasida bo'lishi shartmi yoki OAK nashrlari ham qabul qilinadimi?",
          },
          {
            authorName: "Shahzod Normatov (Bo'lim)",
            authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
            content: "Salom Jasur! OAK va xalqaro konferensiya materiallari ham to'liq qabul qilinadi va baholanadi.",
          },
        ],
      },
    },
  });

  const grant2 = await prisma.opportunity.create({
    data: {
      title: "Universitet 'Yil Iqtidorli Dasturchisi' Tanlovi",
      type: "COMPETITION",
      description: "Axborot texnologiyalari va raqamli innovatsiyalar sohasida eng zo'r dasturiy yechim yaratgan talabalar o'rtasida tanlov.",
      requirements: "1. GitHub repozitoriy havolasi va to'liq arxitektura hujjati.\n2. Ishlayotgan MVP yoki veb/mobil ilova havolasi.\n3. 3 daqiqalik video-taqdimot.",
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      quota: 3,
      award: "1-o'rin: 15,000,000 UZS + Maxsus noutbuk",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80",
      contactInfo: "IT Fakulteti Dekanati. Telegram: @tiu_dev_contest",
      organizer: "TIU IT Fakulteti Dekanati",
      format: "HYBRID",
      participationType: "INDIVIDUAL",
      directions: "Backend, Frontend, Mobile, Sun'iy Intellekt",
      regulationUrl: null,
      regulationName: null,
      likesCount: 88,
      status: "OPEN",
    },
  });

  await prisma.opportunity.create({
    data: {
      title: "TIU AI & FinTech Hackathon 2026",
      type: "HACKATHON",
      description: "48 soatlik marafon davomida talabalar jamoalari sun'iy intellekt va moliyaviy texnologiyalar bo'yicha real biznes muammolarga MVP yechimlar ishlab chiqadilar.",
      requirements: "1. Jamoa tarkibi 2 nafardan 4 nafargacha bo'lishi shart.\n2. Demo taqdimot va ishlaydigan prototip kod bazasi.\n3. Mentorlar sessiyalarida to'liq ishtirok.",
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      quota: 10,
      award: "30,000,000 UZS mukofot jamg'armasi + Startap inkubatsiya yo'llanmasi",
      imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1000&auto=format&fit=crop&q=80",
      contactInfo: "TIU Innovatsiya va Startap Markazi, 2-bino. Telegram: @tiu_hackathon",
      organizer: "TIU Innovatsiya va Startap Markazi",
      format: "OFFLINE",
      participationType: "TEAM",
      directions: "Sun'iy Intellekt, FinTech, EduTech, Kiberxavfsizlik",
      regulationUrl: "/files/TIU_AI_Hackathon_2026_Nizomi.pdf",
      regulationName: "TIU_AI_Hackathon_2026_Nizomi.pdf",
      likesCount: 105,
      status: "OPEN",
    },
  });

  await prisma.opportunity.create({
    data: {
      title: "Yosh Tadqiqotchilar Ilmiy Stipendiyasi",
      type: "SCHOLARSHIP",
      description: "Scopus va Web of Science bazalarida maqolalar chop etishga tayyorlanayotgan hamda ilmiy tadqiqot olib borayotgan talabalarni moddiy qo'llab-quvvatlash dasturi.",
      requirements: "1. Ilmiy rahbar tavsiyanomasi.\n2. Tadqiqot mavzusi va maqola annotatsiyasi.\n3. GPA >= 4.2.",
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      quota: 8,
      award: "6 oy davomida oylik 2,500,000 UZS ilmiy stipendiya",
      imageUrl: null,
      contactInfo: "TIU Ilmiy Tadqiqotlar Bo'limi. Email: science@tiu.uz",
      organizer: "TIU Ilmiy Tadqiqotlar Bo'limi",
      format: "ONLINE",
      participationType: "INDIVIDUAL",
      directions: "Scopus Maqolalar, Iqtisodiy Tahlil, Huquqshunoslik",
      regulationUrl: null,
      regulationName: null,
      likesCount: 64,
      status: "OPEN",
    },
  });

  // Yangiliklar (News & Events with comments & likes)
  const news1 = await prisma.newsEvent.create({
    data: {
      title: "TIU TechFest 2026: Iqtidorli talabalar o'z innovatsion loyihalarini namoyish etdi",
      slug: "tiu-techfest-2026-startap-demo-day",
      summary: "Universitetimizda 50 dan ortiq yosh dasturchilar, muhandislar va startapchilar ishtirokida yirik festival bo'lib o'tdi.",
      content: "Toshkent Xalqaro Universitetida iqtidorli yoshlarni qo'llab-quvvatlash maqsadida tashkil etilgan TIU TechFest 2026 ko'tarinki ruhda yakunlandi. Tadbir davomida talabalar sun'iy intellekt, yashil energetika va fintech yo'nalishlarida o'z loyihalarini rektorat va soha yetakchilariga namoyish etdilar. Hakamlar hay'ati yakuniy natijalarga ko'ra eng yaxshi 3 ta jamoani munosib mukofotladi.",
      type: "NEWS",
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=80",
      eventDate: new Date(),
      authorId: dept.id,
      likesCount: 96,
      comments: {
        create: [
          {
            authorName: "Madina Karimova",
            authorAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
            content: "Juda ajoyib tadbir bo'ldi! Barcha ishtirokchilarga katta rahmat.",
          },
          {
            authorName: "Behruz Shodiyev",
            authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
            content: "Keyingi mavsumda yanada yangi apparat ishlanmalar bilan qatnashamiz!",
          },
        ],
      },
    },
  });

  console.log("Seeding muvaffaqiyatli yakunlandi!");
}

main()
  .catch((e) => {
    console.error("Seedingda xatolik:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });