import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { broadcastNewOpportunityNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "DEPT_ADMIN" && user.role !== "SUPER_ADMIN")) {
      return NextResponse.json(
        { error: "Faqat bo'lim xodimlari tanlov yaratishi mumkin" },
        { status: 403 }
      );
    }

    const {
      title,
      type,
      description,
      requirements,
      deadline,
      quota,
      award,
      imageUrl,
      organizer,
      format,
      participationType,
      directions,
      regulationUrl,
      regulationName,
    } = await request.json();

    if (!title || !type || !description || !deadline) {
      return NextResponse.json(
        { error: "Nomi, toifasi, tavsifi va muddati kiritilishi shart" },
        { status: 400 }
      );
    }

    const clean = (val: unknown) =>
      typeof val === "string" && val.trim().length > 0 ? val.trim() : null;

    const opportunity = await prisma.opportunity.create({
      data: {
        title: title.trim(),
        type,
        description: description.trim(),
        requirements: clean(requirements),
        deadline: new Date(deadline),
        quota: parseInt(quota, 10) || 1,
        award: clean(award),
        imageUrl: clean(imageUrl),
        organizer: clean(organizer),
        format: clean(format),
        participationType: clean(participationType),
        directions: clean(directions),
        regulationUrl: clean(regulationUrl),
        regulationName: clean(regulationName),
        status: "OPEN",
      },
    });

    // Notify students via in-app 3s push + Telegram Bot (non-blocking)
    broadcastNewOpportunityNotification({
      opportunityId: opportunity.id,
      title: opportunity.title,
      type: opportunity.type,
      award: opportunity.award,
    }).catch(() => {});

    return NextResponse.json({ success: true, opportunity });
  } catch (error) {
    console.error("Create opportunity error:", error);
    return NextResponse.json(
      { error: "Tanlov yaratishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
