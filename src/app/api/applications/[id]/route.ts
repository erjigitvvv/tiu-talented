import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendUserPushNotification } from "@/lib/notifications";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "DEPT_ADMIN" && user.role !== "SUPER_ADMIN")) {
      return NextResponse.json(
        { error: "Ruxsat etilmagan amal" },
        { status: 403 }
      );
    }

    const { status, adminNotes } = await request.json();

    const application = await prisma.application.update({
      where: { id: params.id },
      data: {
        status, // "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED"
        adminNotes: adminNotes ? adminNotes.trim() : null,
      },
      include: {
        opportunity: { select: { id: true, title: true } },
      },
    });

    const noteSuffix = application.adminNotes
      ? ` Izoh: «${application.adminNotes}».`
      : "";

    if (status === "ACCEPTED") {
      await sendUserPushNotification({
        userId: application.userId,
        type: "APPLICATION_ACCEPTED",
        title: "Tabriklaymiz! Arizangiz tasdiqlandi!",
        message: `«${application.opportunity.title}» bo'yicha arizangiz tasdiqlandi.${noteSuffix}`,
        link: "/dashboard/student/applications",
      });
    } else if (status === "REJECTED") {
      await sendUserPushNotification({
        userId: application.userId,
        type: "APPLICATION_REJECTED",
        title: "Arizangiz rad etildi",
        message: `«${application.opportunity.title}» bo'yicha arizangiz qabul qilinmadi.${noteSuffix}`,
        link: "/dashboard/student/applications",
      });
    }

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error("Application evaluation error:", error);
    return NextResponse.json(
      { error: "Arizani baholashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
