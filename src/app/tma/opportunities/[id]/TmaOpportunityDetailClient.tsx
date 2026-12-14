"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Download,
  FileCheck2,
  FileText,
  Gift,
  Globe,
  Phone,
  Send,
  Users,
  X,
} from "lucide-react";
import {
  SmartContactChips,
  SmartLinkText,
} from "@/components/telegram/SmartLinkText";

export interface TmaOpportunityCommentItem {
  id: string;
  authorName: string;
  authorAvatar: string | null;
  content: string;
  createdAt: string;
}

interface TmaOpportunityDetailClientProps {
  opportunity: {
    id: string;
    title: string;
    type: string;
    description: string;
    requirements: string | null;
    award: string | null;
    imageUrl: string | null;
    contactInfo: string | null;
    organizer: string | null;
    format: string | null;
    participationType: string | null;
    directions: string | null;
    regulationUrl: string | null;
    regulationName: string | null;
    deadline: string;
    quota: number;
    status: string;
  };
  isLoggedIn: boolean;
  isStudent: boolean;
  applicationStatus: string | null;
  initialComments: TmaOpportunityCommentItem[];
}

function getTypeLabel(type: string): string {
  switch (type) {
    case "GRANT":
      return "Grant";
    case "COMPETITION":
      return "Tanlov";
    case "HACKATHON":
      return "Hakaton";
    case "SCHOLARSHIP":
      return "Stipendiya";
    default:
      return type;
  }
}

function getFormatLabel(format: string | null): string {
  switch (format) {
    case "ONLINE":
      return "Online";
    case "OFFLINE":
      return "Offline";
    case "HYBRID":
      return "Online & Offline";
    default:
      return "Belgilanmagan";
  }
}

function getParticipationLabel(pt: string | null): string {
  switch (pt) {
    case "INDIVIDUAL":
      return "Yakka";
    case "TEAM":
      return "Jamoaviy";
    case "BOTH":
      return "Yakka & Jamoaviy";
    default:
      return "Yakka";
  }
}

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

export default function TmaOpportunityDetailClient({
  opportunity: opp,
  isLoggedIn,
  isStudent,
  applicationStatus: initialAppStatus,
  initialComments,
}: TmaOpportunityDetailClientProps) {
  const router = useRouter();
  const [appStatus, setAppStatus] = useState<string | null>(initialAppStatus);
  const [applyOpen, setApplyOpen] = useState(false);

  // Google Form-style questionnaire state
  const [participationChoice, setParticipationChoice] = useState<"Yakka tartibda" | "Jamoaviy">(
    opp.participationType === "TEAM" ? "Jamoaviy" : "Yakka tartibda"
  );
  const [teamName, setTeamName] = useState("");
  const [projectTopic, setProjectTopic] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");

  const directionTags = (opp.directions || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const isOpen = opp.status === "OPEN";
  const hasRegulation = Boolean(opp.regulationUrl && opp.regulationUrl.trim());
  const regFileName = opp.regulationName?.trim() || "Tanlov_nizomi.pdf";

  const handleResetForm = () => {
    setParticipationChoice(opp.participationType === "TEAM" ? "Jamoaviy" : "Yakka tartibda");
    setTeamName("");
    setProjectTopic("");
    setCoverLetter("");
    setPortfolioUrl("");
    setAgreedTerms(false);
    setApplyError("");
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");

    if (!projectTopic.trim()) {
      setApplyError("Loyiha yoki tadqiqot mavzusini kiriting");
      return;
    }

    if (coverLetter.trim().length < 20) {
      setApplyError("Motivatsion javobingiz kamida 20 ta belgidan iborat bo'lishi kerak");
      return;
    }

    if (!agreedTerms) {
      setApplyError("Davom etish uchun tanlov shartlari va nizomiga rozilik bildiring");
      return;
    }

    const compiledAnswer = [
      `Ishtirok shakli: ${participationChoice}${
        participationChoice === "Jamoaviy" && teamName.trim()
          ? ` (Jamoa: ${teamName.trim()})`
          : ""
      }`,
      `Mavzu / Loyiha: ${projectTopic.trim()}`,
      `Motivatsiya:\n${coverLetter.trim()}`,
    ].join("\n\n");

    setSubmitting(true);
    try {
      const res = await fetch(`/api/opportunities/${opp.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coverLetter: compiledAnswer,
          portfolioUrl: portfolioUrl.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApplyError(data.error || "Ariza yuborishda xatolik yuz berdi");
        setSubmitting(false);
        return;
      }
      setAppStatus("SUBMITTED");
      setApplyOpen(false);
      router.refresh();
    } catch {
      setApplyError("Server bilan aloqa uzildi. Qaytadan urinib ko'ring.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-8 space-y-4">
      {/* Top Bar: Back Button + Status Pill */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/opportunities"
          aria-label="Tanlovlarga qaytish"
          className="tma-neu-chip w-10 h-10 rounded-full flex items-center justify-center text-[#1D4ED8]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <span
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border shadow-xs ${
            isOpen
              ? "bg-emerald-50/90 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
        >
          {isOpen ? "Qabul ochiq" : "Yopilgan"}
        </span>
      </div>

      {/* Main Content Frosted Glass Card */}
      <article className="tma-glass-card rounded-[28px] p-5 space-y-4">
        {/* Optional Banner / Rasm (ONLY rendered when opp.imageUrl is non-empty) */}
        {opp.imageUrl && (
          <div className="h-52 w-full rounded-[22px] overflow-hidden bg-blue-50 shadow-sm">
            <img
              src={opp.imageUrl}
              alt={opp.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Meta Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-semibold">
          <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-[10.5px] font-extrabold">
            {getTypeLabel(opp.type)}
          </span>
          <span>•</span>
          <span>Muddat: {formatDateDDMMYYYY(opp.deadline)}</span>
          <span>•</span>
          <span>Kvota: {opp.quota} o&apos;rin</span>
        </div>

        {/* Sarlavha */}
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug tracking-tight">
          {opp.title}
        </h1>

        {/* Tanlov haqida izoh */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
            Tanlov haqida izoh
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            <SmartLinkText text={opp.description} />
          </p>
        </div>

        {/* 4-Tile Structured Info Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="tma-neu-chip rounded-2xl p-3 space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Building2 className="w-3 h-3 text-[#2563EB]" />
              <span>Tashkilotchi</span>
            </div>
            <div className="text-xs font-extrabold text-slate-800 line-clamp-2">
              {opp.organizer || "TIU Iqtidorli talabalar bo'limi"}
            </div>
          </div>

          <div className="tma-neu-chip rounded-2xl p-3 space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Globe className="w-3 h-3 text-[#2563EB]" />
              <span>Formati</span>
            </div>
            <div className="text-xs font-extrabold text-slate-800">
              {getFormatLabel(opp.format)}
            </div>
          </div>

          <div className="tma-neu-chip rounded-2xl p-3 space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Users className="w-3 h-3 text-[#2563EB]" />
              <span>Ishtirok</span>
            </div>
            <div className="text-xs font-extrabold text-[#1D4ED8]">
              {getParticipationLabel(opp.participationType)}
            </div>
          </div>

          <div className="tma-neu-chip rounded-2xl p-3 space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-[#2563EB]" />
              <span>Muddati</span>
            </div>
            <div className="text-xs font-extrabold text-slate-800">
              {formatDateDDMMYYYY(opp.deadline)}
            </div>
          </div>
        </div>
      </article>

      {/* Yo'nalishlar */}
      {directionTags.length > 0 && (
        <section className="tma-glass-card rounded-[24px] p-5 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <Compass className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Yo&apos;nalishlar</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {directionTags.map((dir, i) => (
              <span
                key={i}
                className="tma-chip-dark px-3 py-1.5 rounded-full text-xs font-extrabold"
              >
                {dir}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Talablar */}
      {opp.requirements && (
        <section className="tma-glass-card rounded-[24px] p-5 space-y-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Talablar</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {opp.requirements}
          </p>
        </section>
      )}

      {/* Mukofotlar */}
      {opp.award && (
        <section className="tma-glass-card rounded-[24px] p-5 space-y-2 border border-emerald-200/70 bg-emerald-50/45">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center space-x-1.5">
            <Gift className="w-4 h-4 text-emerald-600" />
            <span>Mukofotlar</span>
          </h2>
          <p className="text-xs sm:text-sm font-extrabold text-emerald-900 leading-relaxed">
            {opp.award}
          </p>
        </section>
      )}

      {/* Nizom bo'limi — STRICT CONDITIONAL: ONLY rendered if regulationUrl exists */}
      {hasRegulation && opp.regulationUrl && (
        <section className="tma-glass-card rounded-[24px] p-5 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Tanlov Nizomi</span>
          </h2>

          <div className="tma-neu-chip rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {regFileName}
                </div>
                <div className="text-[10.5px] text-slate-500 font-medium">
                  Rasmiy nizom hujjati
                </div>
              </div>
            </div>

            <a
              href={opp.regulationUrl}
              download={regFileName}
              className="tma-royal-btn px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center space-x-1.5 flex-shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Nizomni yuklab olish</span>
            </a>
          </div>
        </section>
      )}

      {/* Compact Centered Royal Blue CTA: Topshirish */}
      <div className="pt-1 flex justify-center">
        {!isLoggedIn ? (
          <div className="tma-glass-card rounded-2xl p-4 text-center space-y-2.5 w-full">
            <p className="text-xs font-semibold text-slate-600">
              Topshirish uchun tizimga kiring
            </p>
            <Link
              href="/tma"
              className="tma-royal-btn inline-flex items-center justify-center px-7 py-2.5 rounded-full text-xs sm:text-sm font-extrabold"
            >
              Tizimga kirish
            </Link>
          </div>
        ) : !isStudent ? null : appStatus ? (
          <div className="tma-glass-card rounded-full px-5 py-2.5 bg-emerald-50/85 border-emerald-200 text-emerald-800 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>So&apos;rovnoma topshirilgan</span>
          </div>
        ) : !isOpen ? (
          <div className="tma-glass-card rounded-full px-5 py-2.5 text-center text-xs font-bold text-slate-500">
            Ushbu tanlovga qabul yopilgan
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setApplyOpen(true)}
            className="tma-royal-btn py-2.5 px-8 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center justify-center space-x-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Topshirish</span>
          </button>
        )}
      </div>

      {/* Bog'lanish uchun — Eng pastda */}
      {opp.contactInfo && opp.contactInfo.trim() && (
        <section className="tma-glass-card rounded-[24px] p-4 sm:p-5 space-y-2.5">
          <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Bog&apos;lanish uchun</span>
          </h2>
          <SmartContactChips contactInfo={opp.contactInfo} />
        </section>
      )}

      {/* Google Form-style Structured Questionnaire Panel */}
      {applyOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-tma-backdrop">
          <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#eef3fb] rounded-t-[32px] sm:rounded-[32px] p-4 sm:p-5 space-y-3.5 shadow-2xl border border-white/80 animate-tma-fade-up">
            {/* Google Form Top Accent Header Card */}
            <div className="tma-glass-card rounded-[24px] overflow-hidden">
              <div className="h-2.5 w-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#1D4ED8]" />
              <div className="p-5 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] text-[10px] font-extrabold uppercase tracking-wider border border-blue-100">
                    Ishtirok so&apos;rovnomasi
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-red-500">
                    * Majburiy savollar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  aria-label="Yopish"
                  className="tma-neu-chip w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {applyError && (
              <div className="p-3.5 bg-red-50/95 border border-red-200 rounded-2xl text-xs text-red-700 font-semibold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{applyError}</span>
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="space-y-3.5">
              {/* Savol 1: Ishtirok shakli */}
              <div className="tma-glass-card rounded-[22px] p-4 sm:p-5 space-y-3">
                <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                  1. Ishtirok etish shaklingizni tanlang <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["Yakka tartibda", "Jamoaviy"] as const).map((option) => {
                    const checked = participationChoice === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setParticipationChoice(option)}
                        className={`p-3 rounded-2xl text-xs font-extrabold flex items-center space-x-2 transition-all text-left ${
                          checked
                            ? "tma-royal-btn"
                            : "tma-neu-chip text-slate-700"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            checked ? "border-white" : "border-slate-400"
                          }`}
                        >
                          {checked && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {participationChoice === "Jamoaviy" && (
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Jamoangiz nomi (masalan: Quantum Data Guild)"
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                )}
              </div>

              {/* Savol 2: Loyiha / Tadqiqot mavzusi */}
              <div className="tma-glass-card rounded-[22px] p-4 sm:p-5 space-y-2.5">
                <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                  2. Loyiha, g&apos;oya yoki tadqiqot mavzusi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={projectTopic}
                  onChange={(e) => setProjectTopic(e.target.value)}
                  placeholder="Qisqa javobingizni yozing..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Savol 3: Motivatsion javob */}
              <div className="tma-glass-card rounded-[22px] p-4 sm:p-5 space-y-2.5">
                <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                  3. Nega aynan siz g&apos;olib bo&apos;lishingiz kerak?{" "}
                  <span className="text-red-500">*</span>
                </label>
                <p className="text-[11px] text-slate-500">
                  Maqsadingiz, yutuqlaringiz va kutilayotgan natija haqida kamida 20 ta belgi yozing.
                </p>
                <textarea
                  rows={4}
                  required
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Batafsil javobingiz..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
                />
              </div>

              {/* Savol 4: Portfolio / Hujjat havolasi */}
              <div className="tma-glass-card rounded-[22px] p-4 sm:p-5 space-y-2.5">
                <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                  4. Portfolio, GitHub yoki taqdimot havolasi (ixtiyoriy)
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/... yoki Google Drive linki"
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Savol 5: Rozilik */}
              <label className="tma-glass-card rounded-[22px] p-4 flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#2563EB] flex-shrink-0"
                />
                <span className="text-xs font-semibold text-slate-700 leading-relaxed">
                  Kiritilgan barcha ma&apos;lumotlar to&apos;g&apos;riligini tasdiqlayman va tanlov nizomi shartlariga roziman.{" "}
                  <span className="text-red-500">*</span>
                </span>
              </label>

              {/* Form Footer Actions */}
              <div className="flex items-center justify-between gap-3 pt-1 pb-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="tma-royal-btn flex-1 py-3.5 px-5 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Yuborilmoqda..." : "Topshirish"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="tma-neu-chip px-4 py-3.5 rounded-2xl text-xs font-extrabold text-slate-600 hover:text-red-600"
                >
                  Tozalash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
