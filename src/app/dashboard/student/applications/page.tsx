import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Award,
  ExternalLink,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentApplicationsPage() {
  const user = await getCurrentUser();

  const [applications, teamApplications] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user!.id },
      include: { opportunity: true },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.teamMember.findMany({
      where: { userId: user!.id },
      include: {
        team: {
          include: {
            leader: {
              select: {
                profile: { select: { fullName: true } },
              },
            },
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    }),
  ]);

  const hasAny = applications.length > 0 || teamApplications.length > 0;

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
          <FileText className="w-6 h-6 text-tiu-700" />
          <span>Mening Arizalarim</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Jamoalarga qo&apos;shilish so&apos;rovlaringiz hamda grant va
          tanlovlarga topshirgan arizalaringiz holati
        </p>
      </div>

      {!hasAny ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto shadow-xs">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">
            Hozircha arizalar yo&apos;q
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Universitet jamoalariga qo&apos;shiling yoki faol grant va stipendiya
            tanlovlariga ariza topshiring!
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/tma/teams"
              className="neu-btn-primary px-5 py-2.5 rounded-xl text-white font-bold text-xs inline-block"
            >
              Jamoalarni ko&apos;rish &rarr;
            </Link>
            <Link
              href="/tma/opportunities"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-block"
            >
              Tanlovlarni ko&apos;rish &rarr;
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Jamoalarga qo'shilish arizalari */}
          {teamApplications.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-2 px-1">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <span>
                  Jamoaga qo&apos;shilish arizalari ({teamApplications.length})
                </span>
              </h2>

              <div className="space-y-3">
                {teamApplications.map((tm) => (
                  <div
                    key={tm.id}
                    className="glass-neu-card p-5 rounded-2xl space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-3">
                      <div className="min-w-0">
                        <span className="neu-pill px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-blue-800 uppercase">
                          {tm.team.category}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base mt-1 truncate">
                          {tm.team.name}
                        </h3>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Rol: <strong className="text-slate-600">{tm.role}</strong>{" "}
                          • Sana:{" "}
                          {new Date(tm.joinedAt).toLocaleDateString("uz-UZ")}
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {tm.status === "PENDING" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center space-x-1.5 shadow-xs">
                            <Clock className="w-4 h-4 text-amber-600" />
                            <span>Jarayonda</span>
                          </span>
                        )}
                        {tm.status === "ACCEPTED" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center space-x-1.5 shadow-xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Qabul qilindi (A&apos;zo)</span>
                          </span>
                        )}
                        {tm.status === "REJECTED" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 inline-flex items-center space-x-1.5 shadow-xs">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span>Rad etildi</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {tm.joinNote && (
                      <div className="text-xs">
                        <strong className="text-slate-700 block mb-1">
                          Yuborilgan izoh:
                        </strong>
                        <p className="neu-sunken text-slate-600 p-3 rounded-xl leading-relaxed whitespace-pre-line">
                          {tm.joinNote}
                        </p>
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">
                        Sardor: {tm.team.leader.profile?.fullName || "Sardor"}
                      </span>
                      <Link
                        href={`/tma/teams/${tm.team.id}`}
                        className="font-bold text-tiu-800 hover:underline flex items-center space-x-1"
                      >
                        <span>Jamoa sahifasi</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. Grant va tanlov arizalari */}
          {applications.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-2 px-1">
                <Award className="w-4 h-4 text-amber-600" />
                <span>Grant va tanlov arizalari ({applications.length})</span>
              </h2>

              <div className="space-y-4">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="glass-neu-card p-6 rounded-2xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
                      <div>
                        <span className="neu-pill px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-amber-800 uppercase">
                          {app.opportunity.type}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base mt-1">
                          {app.opportunity.title}
                        </h3>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Topshirilgan sana:{" "}
                          {new Date(app.appliedAt).toLocaleDateString("uz-UZ")}
                        </div>
                      </div>

                      <div>
                        {app.status === "ACCEPTED" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center space-x-1.5 shadow-xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>G&apos;olib / Qabul qilindi</span>
                          </span>
                        )}
                        {app.status === "UNDER_REVIEW" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center space-x-1.5 shadow-xs">
                            <Clock className="w-4 h-4 text-blue-600" />
                            <span>Ko&apos;rib chiqilmoqda</span>
                          </span>
                        )}
                        {app.status === "SUBMITTED" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center space-x-1.5 shadow-xs">
                            <Clock className="w-4 h-4 text-amber-600" />
                            <span>Yuborildi</span>
                          </span>
                        )}
                        {app.status === "REJECTED" && (
                          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 flex items-center space-x-1.5 shadow-xs">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span>Rad etildi</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <strong className="text-slate-700 block mb-1">
                          Yuborilgan Motivatsion xat:
                        </strong>
                        <p className="neu-sunken text-slate-600 p-3.5 rounded-xl leading-relaxed whitespace-pre-line">
                          {app.coverLetter}
                        </p>
                      </div>

                      {app.adminNotes && (
                        <div className="p-3.5 bg-tiu-50/70 border border-tiu-200/60 rounded-xl text-tiu-950 font-medium flex items-start space-x-2 shadow-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>
                            Bo&apos;lim xulosasi va fikri: {app.adminNotes}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">
                        Mukofot: {app.opportunity.award || "Ko'rik-tanlov sovrini"}
                      </span>
                      <Link
                        href={`/tma/opportunities/${app.opportunity.id}`}
                        className="font-bold text-tiu-800 hover:underline flex items-center space-x-1"
                      >
                        <span>Tanlov sahifasi</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
