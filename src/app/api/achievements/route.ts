import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/constants";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'tilmagan" }, { status: 401 });
    }

    const achievements = await prisma.achievement.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ achievements });
  } catch (error) {
    return NextResponse.json({ error: "Yutuqlarni yuklashda xatolik" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "STUDENT") {
      return NextResponse.json(
        { error: "Faqat talabalar yutuq topshirishi mumkin" },
        { status: 403 }
      );
    }

    const { title, category, description, proofUrl, imageUrl, dateAchieved } =
      await request.json();

    const trimmedTitle = typeof title === "string" ? title.trim() : "";
    const normalizedCategory =
      typeof category === "string" && category.trim()
        ? category.trim()
        : ACHIEVEMENT_CATEGORIES[0];
    const normalizedDescription =
      typeof description === "string" ? description.trim() : "";
    const normalizedImageUrl =
      typeof imageUrl === "string" && imageUrl.trim() ? imageUrl.trim() : null;
    const normalizedProofUrl =
      typeof proofUrl === "string" && proofUrl.trim() ? proofUrl.trim() : "";

    if (!trimmedTitle || (!normalizedImageUrl && !normalizedProofUrl)) {
      return NextResponse.json(
        { error: "Yutuq sarlavhasi va rasm yoki dalil havolasini kiriting" },
        { status: 400 }
      );
    }

    const achievement = await prisma.achievement.create({
      data: {
        userId: user.id,
        title: trimmedTitle,
        category: normalizedCategory,
        description: normalizedDescription,
        proofUrl: normalizedProofUrl || normalizedImageUrl || "",
        imageUrl: normalizedImageUrl,
        dateAchieved: dateAchieved ? new Date(dateAchieved) : new Date(),
        status: "PENDING",
        points: 0,
      },
    });

    return NextResponse.json({ success: true, achievement });
  } catch (error) {
    console.error("Create achievement error:", error);
    return NextResponse.json(
      { error: "Yutuqni yuklashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
