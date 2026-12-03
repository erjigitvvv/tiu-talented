import { prisma } from "@/lib/prisma";
import TmaTalentsSwipe, { TmaSwipeTalent } from "./TmaTalentsSwipe";

export const dynamic = "force-dynamic";

export default async function TmaTalentsPage() {
  const students = await prisma.user.findMany({
    where: {
      role: "STUDENT",
    },
    include: {
      profile: true,
      achievements: {
        where: { status: "APPROVED" },
        select: { id: true },
      },
    },
    orderBy: {
      profile: {
        totalPoints: "desc",
      },
    },
  });

  const formattedStudents: TmaSwipeTalent[] = students
    .filter((u) => Boolean(u.profile))
    .map((user, idx) => {
      const p = user.profile!;
      const fallbackHeadline = `${p.courseYear || 1}-kurs ${
        p.specialty && p.specialty !== "Yo'nalish tanlanmagan"
          ? p.specialty
          : p.faculty
      } talabasi`;

      return {
        rank: idx + 1,
        id: user.id,
        studentId: user.studentId || null,
        fullName: p.fullName,
        headline: p.headline || fallbackHeadline,
        faculty: p.dekanat || p.faculty,
        specialty: p.specialty || null,
        groupName: p.groupName,
        courseYear: p.courseYear,
        gpa: p.gpa,
        totalPoints: p.totalPoints,
        achievementsCount: user.achievements.length,
        avatarUrl: p.avatarUrl || null,
      };
    });

  return <TmaTalentsSwipe students={formattedStudents} />;
}
