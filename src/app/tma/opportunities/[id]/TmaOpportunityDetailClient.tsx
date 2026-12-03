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
  MessageCircle,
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
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");

  // Comments state
  const [comments, setComments] =
    useState<TmaOpportunityCommentItem[]>(initialComments);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError("");
    if (!commentText.trim()) {
      setCommentError("Izoh yoki savol matnini kiriting");
      return;
    }

    setCommentSubmitting(true);
    try {
      const res = await fetch(`/api/opportunities/${opp.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.comment) {
        setCommentError(data.error || "Izoh jo'natishda xatolik");
        setCommentSubmitting(false);
        return;
      }
      setComments((prev) => [
        {
          id: data.comment.id,
          authorName: data.comment.authorName,
          authorAvatar: data.comment.authorAvatar || null,
          content: data.comment.content,
          createdAt: data.comment.createdAt,
        },
        ...prev,
      ]);
      setCommentText("");
    } catch {
      setCommentError("Server bilan aloqa uzildi");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const directionTags = (opp.directions || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const isOpen = opp.status === "OPEN";
  const hasRegulation = Boolean(opp.regulationUrl && opp.regulationUrl.trim());
  const regFileName = opp.regulationName?.trim() || "Tanlov_nizomi.pdf";

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");

    if (coverLetter.trim().length < 20) {
      setApplyError("Motivatsion xatingiz kamida 20 ta belgidan iborat bo'lishi kerak");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/opportunities/${opp.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coverLetter: coverLetter.trim(),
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

      {/* Bog'lanish (Telegram @account / Telefon / Link) */}
      {opp.contactInfo && opp.contactInfo.trim() && (
        <section className="tma-glass-card rounded-[24px] p-4 sm:p-5 space-y-2.5">
          <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Bog&apos;lanish uchun</span>
          </h2>
          <SmartContactChips contactInfo={opp.contactInfo} />
        </section>
      )}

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

      {/* Bottom Full-Width Royal Blue CTA */}
      <div className="pt-1">
        {!isLoggedIn ? (
          <div className="tma-glass-card rounded-2xl p-4 text-center space-y-2.5">
            <p className="text-xs font-semibold text-slate-600">
              Ariza topshirish uchun tizimga kiring
            </p>
            <Link
              href="/tma"
              className="tma-royal-btn inline-flex items-center justify-center px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold w-full"
            >
              Tizimga kirish
            </Link>
          </div>
        ) : !isStudent ? null : appStatus ? (
          <div className="tma-glass-card rounded-2xl p-4 bg-emerald-50/85 border-emerald-200 text-emerald-800 text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Ariza topshirilgan</span>
          </div>
        ) : !isOpen ? (
          <div className="tma-glass-card rounded-2xl p-4 text-center text-xs font-bold text-slate-500">
            Ushbu tanlovga arizalar qabuli yopilgan
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setApplyOpen(true)}
            className="tma-royal-btn w-full py-3.5 px-5 rounded-2xl text-sm font-extrabold flex items-center justify-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Ariza topshirish</span>
          </button>
        )}
      </div>

      {/* Izohlar va savollar (Interactive Comments Section) */}
      <section className="tma-glass-card rounded-[26px] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <MessageCircle className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Izohlar va savollar</span>
          </h2>
          <span className="tma-neu-chip px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-[#1D4ED8]">
            {comments.length} ta
          </span>
        </div>

        <form onSubmit={handleCommentSubmit} className="space-y-2.5">
          {commentError && (
            <div className="p-2.5 bg-red-50/90 border border-red-200 rounded-xl text-[11px] text-red-700 flex items-center space-x-1.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-500" />
              <span>{commentError}</span>
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Tanlov haqida savolingiz yoki izohingizni yozing..."
              className="tma-neu-input flex-1 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
            />
            <button
              type="submit"
              disabled={commentSubmitting}
              aria-label="Izoh yuborish"
              className="tma-royal-btn h-11 px-4 rounded-2xl text-xs font-extrabold inline-flex items-center justify-center space-x-1.5 flex-shrink-0 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{commentSubmitting ? "..." : "Yuborish"}</span>
            </button>
          </div>
        </form>

        {comments.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">
            Hozircha izohlar yo&apos;q. Birinchi bo&apos;lib savol yoki fikr qoldiring.
          </p>
        ) : (
          <div className="space-y-2.5">
            {comments.map((c) => (
              <div
                key={c.id}
                className="tma-neu-chip rounded-2xl p-3 flex items-start space-x-3"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center text-xs font-black overflow-hidden flex-shrink-0">
                  {c.authorAvatar ? (
                    <img
                      src={c.authorAvatar}
                      alt={c.authorName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    c.authorName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      {c.authorName}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 flex-shrink-0">
                      {formatDateDDMMYYYY(c.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {c.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Apply Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="tma-glass-card w-full max-w-md rounded-[28px] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-blue-100/80 pb-3">
              <h3 className="text-base font-black text-slate-900">
                Tanlovga ariza topshirish
              </h3>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                aria-label="Yopish"
                className="tma-neu-chip w-8 h-8 rounded-xl flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {applyError && (
              <div className="p-3 bg-red-50/90 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{applyError}</span>
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Motivatsion xat * (kamida 20 ta belgi)
                </label>
                <textarea
                  rows={4}
                  required
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Nima uchun ushbu tanlovda qatnashmoqchisiz va loyihalaringiz haqida..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Portfolio havolasi (ixtiyoriy)
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/... yoki Google Drive linki"
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="tma-royal-btn w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold disabled:opacity-50"
              >
                {submitting ? "Yuborilmoqda..." : "Arizani yuborish"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
