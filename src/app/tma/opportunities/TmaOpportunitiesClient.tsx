"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  ChevronRight,
  FileText,
  Search,
} from "lucide-react";

export interface TmaOpportunityItem {
  id: string;
  title: string;
  type: string;
  description: string;
  requirements: string | null;
  award: string | null;
  imageUrl: string | null;
  organizer: string | null;
  format: string | null;
  participationType: string | null;
  directions: string | null;
  regulationUrl: string | null;
  regulationName: string | null;
  deadline: string;
  quota: number;
  applicationsCount: number;
}

const TYPE_FILTERS = [
  { key: "ALL", label: "Barchasi" },
  { key: "GRANT", label: "Grant" },
  { key: "COMPETITION", label: "Tanlov" },
  { key: "HACKATHON", label: "Hakaton" },
  { key: "SCHOLARSHIP", label: "Stipendiya" },
];

const MODE_FILTERS = [
  { key: "ALL", label: "Barchasi" },
  { key: "ONLINE", label: "Online" },
  { key: "OFFLINE", label: "Offline" },
  { key: "INDIVIDUAL", label: "Yakka" },
  { key: "TEAM", label: "Jamoaviy" },
];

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

function getFormatLabel(format: string | null): string | null {
  switch (format) {
    case "ONLINE":
      return "Online";
    case "OFFLINE":
      return "Offline";
    case "HYBRID":
      return "Online & Offline";
    default:
      return null;
  }
}

function getParticipationLabel(pt: string | null): string | null {
  switch (pt) {
    case "INDIVIDUAL":
      return "Yakka";
    case "TEAM":
      return "Jamoaviy";
    case "BOTH":
      return "Yakka & Jamoaviy";
    default:
      return null;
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

export default function TmaOpportunitiesClient({
  opportunities,
}: {
  opportunities: TmaOpportunityItem[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedMode, setSelectedMode] = useState("ALL");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (selectedType !== "ALL" && opp.type !== selectedType) {
        return false;
      }

      if (selectedMode === "ONLINE") {
        if (opp.format !== "ONLINE" && opp.format !== "HYBRID") return false;
      } else if (selectedMode === "OFFLINE") {
        if (opp.format !== "OFFLINE" && opp.format !== "HYBRID") return false;
      } else if (selectedMode === "INDIVIDUAL") {
        if (
          opp.participationType !== "INDIVIDUAL" &&
          opp.participationType !== "BOTH"
        ) {
          return false;
        }
      } else if (selectedMode === "TEAM") {
        if (
          opp.participationType !== "TEAM" &&
          opp.participationType !== "BOTH"
        ) {
          return false;
        }
      }

      if (q) {
        const hay = [
          opp.title,
          opp.description,
          opp.organizer || "",
          opp.directions || "",
          opp.award || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [opportunities, searchQuery, selectedType, selectedMode]);

  const featured = filtered.length > 0;

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-8 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Tanlovlar va Grantlar
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Universitet grantlari, hakatonlar va stipendiyalar
        </p>
      </div>

      {/* Top Search Row (Image 2 style) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tanlov qidirish..."
            className="tma-neu-input w-full pl-4 pr-4 py-3 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <button
          type="button"
          aria-label="Qidirish"
          className="tma-royal-btn w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Rows */}
      <div className="space-y-2">
        {/* Row 1: Toifa */}
        <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {TYPE_FILTERS.map((f) => {
            const active = selectedType === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setSelectedType(f.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  active
                    ? "tma-royal-btn"
                    : "tma-neu-chip text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Row 2: Format & Ishtirok */}
        <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {MODE_FILTERS.map((m) => {
            const active = selectedMode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedMode(m.key)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  active
                    ? "bg-blue-100 text-[#1D4ED8] border border-blue-200 shadow-xs"
                    : "tma-neu-chip text-slate-500 hover:text-slate-800"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {!featured ? (
        <div className="tma-glass-card rounded-[28px] p-10 text-center text-xs text-slate-500">
          Tanlangan filtrlar bo&apos;yicha tanlovlar topilmadi.
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-black text-slate-900">
              Barcha tanlovlar
            </h2>
            <span className="text-[11px] font-bold text-[#1D4ED8]">
              {filtered.length} ta
            </span>
          </div>

          <div className="space-y-4">
            {filtered.map((opp) => (
              <Link
                key={opp.id}
                href={`/tma/opportunities/${opp.id}`}
                className="tma-glass-card rounded-[28px] p-4 block space-y-3.5 transition-transform active:scale-[0.99]"
              >
                {/* Optional Banner Image */}
                {opp.imageUrl && (
                  <div className="h-44 w-full rounded-2xl overflow-hidden bg-blue-50">
                    <img
                      src={opp.imageUrl}
                      alt={opp.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Badges (High-contrast dark chips on light card) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-[10px] font-extrabold">
                    {getTypeLabel(opp.type)}
                  </span>
                  {getFormatLabel(opp.format) && (
                    <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      {getFormatLabel(opp.format)}
                    </span>
                  )}
                  {getParticipationLabel(opp.participationType) && (
                    <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      {getParticipationLabel(opp.participationType)}
                    </span>
                  )}
                  {opp.regulationUrl && (
                    <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center space-x-1">
                      <FileText className="w-3 h-3 text-blue-300" />
                      <span>Nizom PDF</span>
                    </span>
                  )}
                </div>

                {/* Title & Short Description */}
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {opp.description}
                  </p>
                </div>

                {/* Bottom Organizer, Deadline & Batafsil Link */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold pt-2 border-t border-blue-100/70 gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="inline-flex items-center space-x-1 truncate">
                      <Building2 className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                      <span className="truncate">
                        {opp.organizer || "TIU Iqtidorli talabalar bo'limi"}
                      </span>
                    </span>
                    <span className="inline-flex items-center space-x-1 flex-shrink-0 text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{formatDateDDMMYYYY(opp.deadline)}</span>
                    </span>
                  </div>

                  <span className="inline-flex items-center space-x-0.5 text-[#1D4ED8] font-extrabold flex-shrink-0">
                    <span>Batafsil</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
