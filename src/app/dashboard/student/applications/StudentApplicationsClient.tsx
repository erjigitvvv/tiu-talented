"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Link2,
  Users,
  XCircle,
} from "lucide-react";
import { resolveTeamRoleDisplay } from "@/lib/team-roles";

export interface TeamApplicationItem {
  id: string;
  teamId: string;
  teamName: string;
  teamCategory: string;
  leaderName: string;
  role: string;
  status: string; // PENDING | ACCEPTED | REJECTED
  motivation: string | null;
  portfolioUrl: string | null;
  rejectReason: string | null;
  joinedAt: string;
}

export interface OpportunityApplicationItem {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  opportunityType: string;
  status: string; // SUBMITTED | UNDER_REVIEW | ACCEPTED | REJECTED
  coverLetter: string;
  portfolioUrl: string | null;
  adminNotes: string | null;
  appliedAt: string;
}

type CategoryTab = "ALL" | "TEAMS" | "OPPORTUNITIES";
type StatusFilter = "ALL" | "PENDING" | "ACCEPTED" | "REJECTED";

function normalizeStatus(status: string): "PENDING" | "ACCEPTED" | "REJECTED" {
  if (status === "ACCEPTED") return "ACCEPTED";
  if (status === "REJECTED") return "REJECTED";
  return "PENDING";
}

export default function StudentApplicationsClient({
  teamApplications,
  opportunityApplications,
}: {
  teamApplications: TeamApplicationItem[];
  opportunityApplications: OpportunityApplicationItem[];
}) {
  const [categoryTab, setCategoryTab] = useState<CategoryTab>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const filteredTeams = useMemo(() => {
    if (categoryTab === "OPPORTUNITIES") return [];
    if (statusFilter === "ALL") return teamApplications;
    return teamApplications.filter(
      (t) => normalizeStatus(t.status) === statusFilter
    );
  }, [teamApplications, categoryTab, statusFilter]);

  const filteredOpportunities = useMemo(() => {
    if (categoryTab === "TEAMS") return [];
    if (statusFilter === "ALL") return opportunityApplications;
    return opportunityApplications.filter(
      (o) => normalizeStatus(o.status) === statusFilter
    );
  }, [opportunityApplications, categoryTab, statusFilter]);

  const totalCount = teamApplications.length + opportunityApplications.length;
  const visibleCount = filteredTeams.length + filteredOpportunities.length;

  const categoryTabs: { key: CategoryTab; label: string; count: number }[] = [
    { key: "ALL", label: "Barchasi", count: totalCount },
    { key: "TEAMS", label: "Jamoa so'rovlari", count: teamApplications.length },
    {
      key: "OPPORTUNITIES",
      label: "Tanlov arizalari",
      count: opportunityApplications.length,
    },
  ];

  const statusPills: { key: StatusFilter; label: string }[] = [
    { key: "ALL", label: "Barcha holatlar" },
    { key: "PENDING", label: "Jarayonda" },
    { key: "ACCEPTED", label: "Tasdiqlangan" },
    { key: "REJECTED", label: "Rad etilgan" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-panel p-5 sm:p-7 rounded-3xl space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <FileText className="w-6 h-6 text-[#2563EB]" />
            <span>So&apos;rovlar va Arizalar</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Jamoalarga qo&apos;shilish so&apos;rovlari hamda tanlov va grant
            arizalari kategoriyalar bo&apos;yicha
          </p>
        </div>

        {/* Category Tabs (Design #1 Minimal Underline) */}
        <div
          role="tablist"
          className="grid grid-cols-3 border-b border-slate-200/90"
        >
          {categoryTabs.map((tab) => {
            const active = categoryTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryTab(tab.key)}
                className={`py-2.5 text-center text-[11.5px] sm:text-xs transition-colors whitespace-nowrap -mb-px border-b-2 ${
                  active
                    ? "border-slate-900 text-slate-900 font-extrabold"
                    : "border-transparent text-slate-400 font-semibold hover:text-slate-600"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {statusPills.map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-all ${
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty state */}
      {visibleCount === 0 ? (
        <div className="glass-panel p-10 rounded-3xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">
            Ushbu kategoriya bo&apos;yicha ma&apos;lumot topilmadi
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Universitet jamoalariga qo&apos;shiling yoki faol grant va
            tanlovlarga ariza topshiring!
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
          {/* 1. Jamoa so'rovlari */}
          {filteredTeams.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-2 px-1">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <span>Jamoa so&apos;rovlari ({filteredTeams.length})</span>
              </h2>

              <div className="space-y-3">
                {filteredTeams.map((tm) => {
                  const roleInfo = resolveTeamRoleDisplay(tm.role, false);
                  return (
                    <div
                      key={tm.id}
                      className="glass-neu-card p-5 rounded-2xl space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200/60 pb-3">
                        <div className="min-w-0">
                          <div className="flex items-center flex-wrap gap-1.5">
                            <span className="neu-pill px-2.5 py-0.5 rounded-md text-[10.5px] font-extrabold text-blue-800 uppercase">
                              {tm.teamCategory}
                            </span>
                            <span
                              title={roleInfo.fullTitle}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${roleInfo.pillClassName}`}
                            >
                              {roleInfo.shortBadge}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 text-base mt-1.5 truncate">
                            {tm.teamName}
                          </h3>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Sana:{" "}
                            {new Date(tm.joinedAt).toLocaleDateString("uz-UZ")}
                          </div>
                        </div>

                        <div className="flex-shrink-0">
                          {tm.status === "PENDING" && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center space-x-1.5">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Jarayonda</span>
                            </span>
                          )}
                          {tm.status === "ACCEPTED" && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Qabul qilindi</span>
                            </span>
                          )}
                          {tm.status === "REJECTED" && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 inline-flex items-center space-x-1.5">
                              <XCircle className="w-3.5 h-3.5 text-red-600" />
                              <span>Rad etildi</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {tm.motivation && (
                        <div className="text-xs">
                          <strong className="text-slate-700 block mb-1">
                            Yuborilgan javob:
                          </strong>
                          <p className="neu-sunken text-slate-600 p-3 rounded-xl leading-relaxed whitespace-pre-line">
                            {tm.motivation}
                          </p>
                        </div>
                      )}

                      {tm.portfolioUrl && (
                        <a
                          href={tm.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Portfolio / GitHub havola</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      {tm.status === "REJECTED" && tm.rejectReason && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-700">
                          <strong>Rad etish sababi:</strong> {tm.rejectReason}
                        </div>
                      )}

                      <div className="pt-1 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-semibold">
                          Sardor: {tm.leaderName}
                        </span>
                        <Link
                          href={`/tma/teams/${tm.teamId}`}
                          className="font-bold text-[#1D4ED8] hover:underline flex items-center space-x-1"
                        >
                          <span>Jamoa sahifasi</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Tanlov va Grant arizalari */}
          {filteredOpportunities.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-2 px-1">
                <Award className="w-4 h-4 text-[#2563EB]" />
                <span>
                  Tanlov va Grant arizalari ({filteredOpportunities.length})
                </span>
              </h2>

              <div className="space-y-3">
                {filteredOpportunities.map((app) => (
                  <div
                    key={app.id}
                    className="glass-neu-card p-5 rounded-2xl space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200/60 pb-3">
                      <div className="min-w-0">
                        <span className="neu-pill px-2.5 py-0.5 rounded-md text-[10.5px] font-extrabold text-blue-800 uppercase">
                          {app.opportunityType}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base mt-1.5">
                          {app.opportunityTitle}
                        </h3>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Topshirilgan sana:{" "}
                          {new Date(app.appliedAt).toLocaleDateString("uz-UZ")}
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {(app.status === "SUBMITTED" ||
                          app.status === "UNDER_REVIEW") && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center space-x-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Jarayonda</span>
                          </span>
                        )}
                        {app.status === "ACCEPTED" && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center space-x-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Qabul qilindi</span>
                          </span>
                        )}
                        {app.status === "REJECTED" && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 inline-flex items-center space-x-1.5">
                            <XCircle className="w-3.5 h-3.5 text-red-600" />
                            <span>Rad etildi</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {app.coverLetter && (
                      <div className="text-xs">
                        <strong className="text-slate-700 block mb-1">
                          So&apos;rovnoma javobi:
                        </strong>
                        <p className="neu-sunken text-slate-600 p-3 rounded-xl leading-relaxed whitespace-pre-line">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}

                    {app.adminNotes && (
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900">
                        <strong>Komissiya izohi:</strong> {app.adminNotes}
                      </div>
                    )}

                    <div className="pt-1 flex justify-end text-xs">
                      <Link
                        href={`/tma/opportunities/${app.opportunityId}`}
                        className="font-bold text-[#1D4ED8] hover:underline flex items-center space-x-1"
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
