import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();

    const [announcements, ledTeams, myMemberships] = await Promise.all([
      prisma.teamAnnouncement.findMany({
        where: { isActive: true },
        include: {
          team: {
            select: {
              id: true,
              name: true,
              category: true,
              faculty: true,
              avatarUrl: true,
              leaderId: true,
              status: true,
              _count: { select: { members: { where: { status: "ACCEPTED" } } } },
            },
          },
          author: {
            select: {
              id: true,
              profile: {
                select: {
                  fullName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      user
        ? prisma.team.findMany({
            where:
              user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN"
                ? undefined
                : { leaderId: user.id },
            select: {
              id: true,
              name: true,
              category: true,
              avatarUrl: true,
            },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      user
        ? prisma.teamMember.findMany({
            where: { userId: user.id },
            select: { teamId: true, status: true },
          })
        : Promise.resolve([]),
    ]);

    const membershipMap = new Map<string, string>();
    myMemberships.forEach((m) => membershipMap.set(m.teamId, m.status));

    const formatted = announcements.map((a) => {
      const isLeader = Boolean(user && a.team.leaderId === user.id);
      const isAdmin = Boolean(
        user && (user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN")
      );
      const memberStatus = isLeader
        ? "LEADER"
        : membershipMap.get(a.teamId) || "NONE";

      return {
        id: a.id,
        teamId: a.teamId,
        teamName: a.team.name,
        teamCategory: a.team.category,
        teamFaculty: a.team.faculty || "TIU",
        teamAvatar: a.team.avatarUrl || null,
        teamMembersCount: a.team._count.members,
        authorId: a.authorId,
        authorName: a.author.profile?.fullName || "Sardor",
        authorAvatar: a.author.profile?.avatarUrl || null,
        title: a.title,
        content: a.content,
        requirements: a.requirements || null,
        offers: a.offers || null,
        bannerUrl: a.bannerUrl || null,
        linkUrl: a.linkUrl || null,
        createdAt: a.createdAt.toISOString(),
        myStatus: memberStatus, // "NONE" | "PENDING" | "ACCEPTED" | "REJECTED" | "LEADER"
        canDelete: isLeader || isAdmin,
      };
    });

    return NextResponse.json({
      announcements: formatted,
      ledTeams,
      canCreate: ledTeams.length > 0,
    });
  } catch (error) {
    console.error("GET /api/teams/announcements error:", error);
    return NextResponse.json(
      { error: "E'lonlarni yuklashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'ting" }, { status: 401 });
    }

    const { teamId, title, content, requirements, offers, bannerUrl, linkUrl } =
      await request.json();

    if (!teamId || typeof teamId !== "string") {
      return NextResponse.json({ error: "Jamoani tanlang" }, { status: 400 });
    }
    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "E'lon sarlavhasini kiriting" },
        { status: 400 }
      );
    }
    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "E'lon matnini kiriting" },
        { status: 400 }
      );
    }

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true, leaderId: true },
    });

    if (!team) {
      return NextResponse.json({ error: "Jamoa topilmadi" }, { status: 404 });
    }

    const isAdmin = user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN";
    const isLeader = team.leaderId === user.id;

    if (!isLeader && !isAdmin) {
      return NextResponse.json(
        { error: "Faqat jamoa sardori jamoaga taklif e'lonini bera oladi" },
        { status: 403 }
      );
    }

    const created = await prisma.teamAnnouncement.create({
      data: {
        teamId: team.id,
        authorId: user.id,
        title: title.trim(),
        content: content.trim(),
        requirements:
          typeof requirements === "string" && requirements.trim()
            ? requirements.trim()
            : null,
        offers:
          typeof offers === "string" && offers.trim() ? offers.trim() : null,
        bannerUrl:
          typeof bannerUrl === "string" && bannerUrl.trim()
            ? bannerUrl.trim()
            : null,
        linkUrl:
          typeof linkUrl === "string" && linkUrl.trim() ? linkUrl.trim() : null,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, announcement: created });
  } catch (error) {
    console.error("POST /api/teams/announcements error:", error);
    return NextResponse.json(
      { error: "E'lon joylashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
