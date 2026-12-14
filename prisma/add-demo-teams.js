const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: { profile: true },
    orderBy: { createdAt: "asc" },
  });

  if (students.length === 0) {
    console.log("Talabalar topilmadi.");
    return;
  }

  const demoTeams = [
    {
      name: "TIU FinTech Lab",
      slug: "tiu-fintech-lab",
      category: "Startap",
      faculty: "Iqtisodiyot va Moliya Dekanati",
      description:
        "Talabalar uchun raqamli to'lov tizimlari, mikromoliyaviy algoritmlar va blockchain asosidagi xavfsiz tranzaksiyalarni ishlab chiquvchi startap jamoasi.",
      neededRoles: "Backend Developer, FinTech Analyst, Product Manager",
      avatarUrl:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://github.com/tiu-talented/fintech-lab",
      achievement: {
        title: "Central Asia FinTech Challenge 2026 — 1-o'rin",
        rank: "1-o'rin",
        description: "Ochiq banking API prototipi uchun eng yaxshi innovatsion yechim.",
        imageUrl:
          "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900&auto=format&fit=crop&q=80",
      },
    },
    {
      name: "CyberShield TIU",
      slug: "cybershield-tiu",
      category: "Hakaton jamoasi",
      faculty: "Axborot Texnologiyalari Dekanati",
      description:
        "Xalqaro CTF musobaqalari, veb-xavfsizlik auditi, kriptografiya va tarmoq himoyasi yo'nalishida faoliyat yurituvchi kiberxavfsizlik jamoasi.",
      neededRoles: "Pentester, Reverse Engineer, Security Researcher",
      avatarUrl:
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://github.com/tiu-talented/cybershield",
      achievement: {
        title: "Uzbekistan National CTF Finals 2026 — Gran-Pri",
        rank: "Gran-Pri",
        description: "Respublika kiberxavfsizlik turnirida mutlaq g'oliblik.",
        imageUrl:
          "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&auto=format&fit=crop&q=80",
      },
    },
    {
      name: "EcoFuture GreenTech",
      slug: "ecofuture-greentech",
      category: "Ilmiy tadqiqot",
      faculty: "Muhandislik va Ekologiya Dekanati",
      description:
        "Quyosh energiyasi monitoringi, aqlli sug'orish sensorlari va shahar ekologiyasini tahlil qiluvchi IoT yechimlari ustida ishlovchi ilmiy jamoa.",
      neededRoles: "IoT Engineer, Data Analyst, Hardware Designer",
      avatarUrl:
        "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://github.com/tiu-talented/ecofuture",
      achievement: {
        title: "Green Innovation Summit Tashkent — 2-o'rin",
        rank: "2-o'rin",
        description: "Aqlli kampus energiya tejash tizimi loyihasi uchun mukofot.",
        imageUrl:
          "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&auto=format&fit=crop&q=80",
      },
    },
    {
      name: "Quantum Data Guild",
      slug: "quantum-data-guild",
      category: "Ilmiy tadqiqot",
      faculty: "Axborot Texnologiyalari Dekanati",
      description:
        "Kompyuter ko'rishi (Computer Vision), tabiiy tilni qayta ishlash (Uzbek NLP) va katta ma'lumotlar tahlili bo'yicha tadqiqotlar olib boruvchi jamoa.",
      neededRoles: "ML Engineer, NLP Researcher, Python Developer",
      avatarUrl:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://github.com/tiu-talented/quantum-data",
      achievement: {
        title: "AI4Uzbekistan Hackathon — Eng yaxshi NLP model",
        rank: "1-o'rin",
        description: "O'zbek tilidagi akademik hujjatlarni tahlil qiluvchi AI tizimi.",
        imageUrl:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&auto=format&fit=crop&q=80",
      },
    },
    {
      name: "TIU Diplomacy & Debate",
      slug: "tiu-diplomacy-debate",
      category: "Debat klubi",
      faculty: "Xalqaro Munosabatlar va Huquq Dekanati",
      description:
        "Model UN (MUN), ingliz va o'zbek tillaridagi parlament debatlari hamda xalqaro diplomatiya simulyatsiyalarida qatnashuvchi yetakchi klub.",
      neededRoles: "Spiker, Tadqiqotchi, Xalqaro koordinator",
      avatarUrl:
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://tiu.uz/debate",
      achievement: {
        title: "Tashkent International MUN 2026 — Best Delegation",
        rank: "Best Delegation",
        description: "30 dan ortiq universitet jamoalari orasida eng yaxshi delegatsiya.",
        imageUrl:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&auto=format&fit=crop&q=80",
      },
    },
    {
      name: "Nexa UX & Media Studio",
      slug: "nexa-ux-media-studio",
      category: "Startap",
      faculty: "Dizayn va Raqamli Media Dekanati",
      description:
        "Zamonaviy mobil ilovalar dizayni, 3D vizuallashtirish, brending va universitet media loyihalarini yaratuvchi kreativ jamoa.",
      neededRoles: "UI/UX Designer, Motion Designer, 3D Artist",
      avatarUrl:
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=900&auto=format&fit=crop&q=80",
      projectUrl: "https://behance.net/tiu-nexa",
      achievement: {
        title: "Digital Design Awards Uzbekistan — 1-o'rin",
        rank: "1-o'rin",
        description: "Spatial UI va talabalar ekotizimi dizayn konsepsiyasi uchun.",
        imageUrl:
          "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=900&auto=format&fit=crop&q=80",
      },
    },
  ];

  let createdCount = 0;

  for (let i = 0; i < demoTeams.length; i++) {
    const t = demoTeams[i];
    const exists = await prisma.team.findUnique({ where: { slug: t.slug } });
    if (exists) continue;

    const leader = students[i % students.length];
    const member2 = students[(i + 1) % students.length];
    const member3 = students[(i + 2) % students.length];
    const member4 = students[(i + 3) % students.length];

    const uniqueMembers = [
      { userId: leader.id, role: "LEADER", orderIndex: 1 },
      ...(member2 && member2.id !== leader.id
        ? [{ userId: member2.id, role: "VICE_LEADER", orderIndex: 2 }]
        : []),
      ...(member3 && member3.id !== leader.id && member3.id !== member2?.id
        ? [{ userId: member3.id, role: "DEVELOPER", orderIndex: 3 }]
        : []),
      ...(member4 &&
      member4.id !== leader.id &&
      member4.id !== member2?.id &&
      member4.id !== member3?.id
        ? [{ userId: member4.id, role: "DESIGNER", orderIndex: 4 }]
        : []),
    ];

    await prisma.team.create({
      data: {
        name: t.name,
        slug: t.slug,
        category: t.category,
        faculty: t.faculty,
        description: t.description,
        neededRoles: t.neededRoles,
        avatarUrl: t.avatarUrl,
        projectUrl: t.projectUrl,
        status: "RECRUITING",
        leaderId: leader.id,
        members: {
          create: uniqueMembers.map((m) => ({
            userId: m.userId,
            role: m.role,
            orderIndex: m.orderIndex,
            status: "ACCEPTED",
          })),
        },
        achievements: {
          create: [
            {
              title: t.achievement.title,
              rank: t.achievement.rank,
              description: t.achievement.description,
              imageUrl: t.achievement.imageUrl,
              viewsCount: 45 + i * 19,
              likesCount: 12 + i * 7,
            },
          ],
        },
      },
    });
    createdCount++;
  }

  const totalTeams = await prisma.team.count();
  console.log(`Qo'shilgan yangi demo jamoalar: ${createdCount} | Jami jamoalar: ${totalTeams}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
