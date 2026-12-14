import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'tilmagan" }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      fullName,
      dekanat,
      faculty,
      specialty,
      groupName,
      courseYear,
      gpa,
      phone,
      bio,
      avatarUrl,
      bannerUrl,
      headline,
      interests,
      experience,
      skills,
      telegram,
      instagram,
    } = body;

    const computedFullName =
      fullName || (firstName && lastName ? `${firstName.trim()} ${lastName.trim()}` : undefined);

    const isAdmin = user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN";
    const parsedCourseYear =
      courseYear !== undefined ? parseInt(String(courseYear), 10) : NaN;
    const validCourseYear =
      !Number.isNaN(parsedCourseYear) &&
      parsedCourseYear >= 1 &&
      parsedCourseYear <= 6
        ? parsedCourseYear
        : undefined;

    const parsedGpa = gpa !== undefined ? parseFloat(String(gpa)) : NaN;
    const validGpa =
      isAdmin && !Number.isNaN(parsedGpa) && parsedGpa >= 0 && parsedGpa <= 5.0
        ? Math.round(parsedGpa * 100) / 100
        : undefined;

    const updatedProfile = await prisma.profile.update({
      where: { userId: user.id },
      data: {
        ...(firstName ? { firstName: firstName.trim() } : {}),
        ...(lastName ? { lastName: lastName.trim() } : {}),
        ...(computedFullName ? { fullName: computedFullName.trim() } : {}),
        ...(dekanat ? { dekanat: dekanat.trim(), faculty: dekanat.trim() } : {}),
        ...(faculty && !dekanat ? { faculty: faculty.trim(), dekanat: faculty.trim() } : {}),
        ...(specialty ? { specialty: specialty.trim() } : {}),
        ...(groupName ? { groupName: groupName.trim() } : {}),
        ...(validCourseYear !== undefined ? { courseYear: validCourseYear } : {}),
        ...(validGpa !== undefined ? { gpa: validGpa } : {}),
        ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
        ...(bio !== undefined ? { bio: bio ? bio.trim() : null } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl ? avatarUrl.trim() : null } : {}),
        ...(bannerUrl !== undefined ? { bannerUrl: bannerUrl ? bannerUrl.trim() : null } : {}),
        ...(headline !== undefined ? { headline: headline ? headline.trim() : null } : {}),
        ...(interests !== undefined ? { interests: interests ? interests.trim() : null } : {}),
        ...(experience !== undefined ? { experience: experience ? experience.trim() : null } : {}),
        ...(skills !== undefined ? { skills: skills ? skills.trim() : null } : {}),
        ...(telegram !== undefined ? { telegram: telegram ? telegram.trim() : null } : {}),
        ...(instagram !== undefined ? { instagram: instagram ? instagram.trim() : null } : {}),
      },
    });

    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Profilni yangilashda xatolik yuz berdi" }, { status: 500 });
  }
}
