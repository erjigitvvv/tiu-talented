import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import TmaStudentProfileClient from "./TmaStudentProfileClient";

export const dynamic = "force-dynamic";

interface TmaStudentProfilePageProps {
  params: {
    id: string;
  };
}

export default async function TmaStudentProfilePage({
  params,
}: TmaStudentProfilePageProps) {
  const [student, allRankedStudents, currentUser] = await Promise.all([
    prisma.user.findUnique({
      where: { id: params.id, role: "STUDENT" },
      include: {
        profile: true,
        achievements: {
          where: { status: "APPROVED" },
          orderBy: { dateAchieved: "desc" },
        },
        teamMembers: {
          where: { status: "ACCEPTED" },
          include: {
            team: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      where: { role: "STUDENT" },
      select: {
        id: true,
        profile: {
          select: { totalPoints: true },
        },
      },
      orderBy: {
        profile: {
          totalPoints: "desc",
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!student || !student.profile) {
    notFound();
  }

  const p = student.profile;
  const totalStudents = allRankedStudents.length;
  const rankIdx = allRankedStudents.findIndex((u) => u.id === student.id);
  const rank = rankIdx >= 0 ? rankIdx + 1 : 1;
  const isOwner = currentUser?.id === student.id;
  const isAdmin =
    currentUser?.role === "DEPT_ADMIN" || currentUser?.role === "SUPER_ADMIN";

  const fallbackHeadline = `${p.courseYear || 1}-kurs ${
    p.specialty && p.specialty !== "Yo'nalish tanlanmagan"
      ? p.specialty
      : p.faculty
  } talabasi`;

  return (
    <TmaStudentProfileClient
      student={{
        id: student.id,
        studentId: student.studentId || null,
        fullName: p.fullName,
        headline: p.headline || fallbackHeadline,
        faculty: p.dekanat || p.faculty,
        specialty: p.specialty || null,
        groupName: p.groupName,
        courseYear: p.courseYear,
        gpa: p.gpa,
        totalPoints: p.totalPoints,
        rank,
        totalStudents,
        avatarUrl: p.avatarUrl || null,
        bannerUrl: p.bannerUrl || null,
        phone: isAdmin ? p.phone || student.phone || null : null,
        bio: p.bio || null,
        interests: p.interests || null,
        skills: p.skills || null,
        experience: p.experience || null,
        teams: student.teamMembers.map((tm) => ({
          id: tm.team.id,
          name: tm.team.name,
          role: tm.role,
          category: tm.team.category,
          avatarUrl: tm.team.avatarUrl || null,
        })),
        achievements: student.achievements.map((ach) => ({
          id: ach.id,
          title: ach.title,
          category: ach.category,
          description: ach.description,
          points: ach.points,
          dateAchieved: ach.dateAchieved.toISOString(),
          createdAt: ach.createdAt.toISOString(),
          proofUrl: ach.proofUrl,
          imageUrl: ach.imageUrl || null,
        })),
      }}
      isOwner={isOwner}
      isAdmin={isAdmin}
    />
  );
}
