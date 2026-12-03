"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";

export interface TmaCarouselTeam {
  rank: number;
  id: string;
  name: string;
  description: string;
  category: string;
  faculty: string;
  status: string;
  neededRoles: string | null;
  avatarUrl: string | null;
  leaderId: string;
  leaderName: string;
  leaderAvatar: string | null;
  memberCount: number;
  memberAvatars: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  }[];
  achievementCount: number;
  totalPoints: number;
  createdAt: string;
}

export default function TmaTeamsCarousel({
  teams,
}: {
  teams: TmaCarouselTeam[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Barchasi");
  const [onlyRecruiting, setOnlyRecruiting] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // Instagram Stories-style drag-to-scroll for Top Teams strip
  const storiesRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const dragMovedRef = useRef(false);

  const handleStoriesMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = storiesRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.pageX - el.offsetLeft;
    dragStartScrollLeftRef.current = el.scrollLeft;
  };

  const handleStoriesMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = storiesRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragStartXRef.current;
    if (Math.abs(walk) > 5) dragMovedRef.current = true;
    el.scrollLeft = dragStartScrollLeftRef.current - walk * 1.25;
  };

  const handleStoriesDragEnd = () => {
    isDraggingRef.current = false;
  };

  const handleStoriesClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragMovedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      dragMovedRef.current = false;
    }
  };

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(teams.map((t) => t.category).filter(Boolean))
    );
    return ["Barchasi", ...unique];
  }, [teams]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teams.filter((team) => {
      if (selectedCategory !== "Barchasi" && team.category !== selectedCategory) {
        return false;
      }
      if (onlyRecruiting && team.status !== "RECRUITING") {
        return false;
      }
      if (!q) return true;
      const hay = [
        team.name,
        team.description,
        team.category,
        team.faculty,
        team.neededRoles || "",
        team.leaderName,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [teams, searchQuery, selectedCategory, onlyRecruiting]);

  const topTeams = teams.slice(0, 10);
  const isFiltered = selectedCategory !== "Barchasi" || onlyRecruiting;

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-8 space-y-4">
      {/* 1. Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-sans text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Jamoalar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Universitetning faol jamoalari va startap guruhlari
          </p>
        </div>

        <span className="tma-chip-dark px-3 py-1 rounded-full text-[11px] font-extrabold flex-shrink-0">
          {filteredTeams.length} ta
        </span>
      </div>

      {/* 2. Top Jamoalar Horizontal Swipe Strip (Instagram Stories style) */}
      {topTeams.length > 0 && (
        <section className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="font-sans text-[11px] font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center space-x-1.5">
              <Crown className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Top Jamoalar</span>
            </span>
            <span className="text-[10.5px] font-semibold text-slate-400">
              Surib ko&apos;ring &rarr;
            </span>
          </div>

          <div
            ref={storiesRef}
            onMouseDown={handleStoriesMouseDown}
            onMouseMove={handleStoriesMouseMove}
            onMouseUp={handleStoriesDragEnd}
            onMouseLeave={handleStoriesDragEnd}
            onClickCapture={handleStoriesClickCapture}
            className="-mx-4 px-4 flex items-start gap-3.5 overflow-x-auto no-scrollbar pb-1.5 snap-x snap-proximity touch-pan-x overscroll-x-contain select-none cursor-grab active:cursor-grabbing"
          >
            {topTeams.map((team, idx) => {
              const isFirst = team.rank === 1;
              return (
                <Link
                  key={team.id}
                  href={`/tma/teams/${team.id}`}
                  draggable={false}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="snap-start flex flex-col items-center w-[72px] flex-shrink-0 group animate-tma-fade-up rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                >
                  <div className="relative">
                    <div
                      className={`p-[2.5px] rounded-2xl shadow-sm transition-transform group-active:scale-95 ${
                        isFirst
                          ? "bg-gradient-to-tr from-[#1D4ED8] via-[#2563EB] to-[#60A5FA]"
                          : "bg-gradient-to-tr from-[#2563EB] via-[#3B82F6] to-[#93C5FD]"
                      }`}
                    >
                      <div className="w-14 h-14 rounded-[14px] p-[2px] bg-white overflow-hidden">
                        {team.avatarUrl ? (
                          <img
                            src={team.avatarUrl}
                            alt={team.name}
                            draggable={false}
                            className="w-full h-full rounded-[12px] object-cover pointer-events-none"
                          />
                        ) : (
                          <div className="w-full h-full rounded-[12px] bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-lg">
                            {team.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ring-2 ring-white ${
                        isFirst
                          ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white"
                          : "bg-[#0F172A] text-white"
                      }`}
                    >
                      #{team.rank}
                    </span>
                  </div>

                  <span className="mt-2 text-[11px] font-bold text-slate-800 truncate w-full text-center group-hover:text-[#1D4ED8] transition-colors">
                    {team.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Unified Search Bar with Integrated Filter Inside */}
      <div className="tma-glass-card rounded-[24px] p-1.5 space-y-2">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jamoa, yo'nalish yoki rol qidirish..."
              className="w-full bg-transparent pl-9 pr-7 py-2 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Tozalash"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((v) => !v)}
            aria-expanded={filterOpen}
            className={`px-3 py-2 rounded-2xl text-[11px] font-extrabold inline-flex items-center space-x-1.5 flex-shrink-0 transition-all ${
              filterOpen || isFiltered
                ? "tma-royal-btn"
                : "tma-neu-chip text-slate-700 hover:text-[#1D4ED8]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtr</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                filterOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Active filter summary when collapsed */}
        {!filterOpen && isFiltered && (
          <div className="px-2 pb-1 flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center space-x-1.5 text-slate-600 font-bold truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] flex-shrink-0" />
              <span className="truncate">
                {[
                  selectedCategory !== "Barchasi" ? selectedCategory : null,
                  onlyRecruiting ? "Qabul ochiq" : null,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Barchasi");
                setOnlyRecruiting(false);
              }}
              className="text-[10.5px] font-extrabold text-[#1D4ED8] hover:underline flex-shrink-0 inline-flex items-center space-x-0.5"
            >
              <span>Tozalash</span>
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Expandable Filter Panel inside Search Bar */}
        {filterOpen && (
          <div className="pt-2 px-1 pb-1 border-t border-slate-200/70 space-y-2.5 animate-tma-fade-up">
            {/* Recruiting toggle */}
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold text-slate-600">
                Faqat a&apos;zo qabul qilayotganlar
              </span>
              <button
                type="button"
                onClick={() => setOnlyRecruiting((v) => !v)}
                className={`px-3 py-1 rounded-full text-[10.5px] font-extrabold transition-all ${
                  onlyRecruiting
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "tma-neu-chip text-slate-600"
                }`}
              >
                {onlyRecruiting ? "Yoqilgan" : "Barchasi"}
              </button>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setFilterOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                      active
                        ? "tma-chip-dark"
                        : "tma-neu-chip text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Modern Vertical Team Cards Feed */}
      {filteredTeams.length === 0 ? (
        <div className="tma-glass-card rounded-[28px] p-10 text-center text-xs text-slate-500">
          Tanlangan filtr bo&apos;yicha jamoa topilmadi.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTeams.map((team, idx) => {
            const roleChips = (team.neededRoles || "")
              .split(",")
              .map((r) => r.trim())
              .filter(Boolean);
            const isRecruiting = team.status === "RECRUITING";

            return (
              <Link
                key={team.id}
                href={`/tma/teams/${team.id}`}
                style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
                className="block tma-glass-card rounded-[28px] overflow-hidden group animate-tma-fade-up focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              >
                {/* Card Hero Banner */}
                <div className="h-32 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
                  {team.avatarUrl ? (
                    <img
                      src={team.avatarUrl}
                      alt={team.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <>
                      <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
                      <div className="pointer-events-none absolute -bottom-10 right-4 w-40 h-40 rounded-full bg-blue-300/20 blur-2xl" />
                    </>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />

                  {/* Top-Left Status + Rank */}
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                    <span className="tma-chip-glass px-2 py-0.5 rounded-full text-[10px] font-black">
                      #{team.rank}
                    </span>
                    {isRecruiting ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/95 text-white inline-flex items-center space-x-1 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        <span>Qabul ochiq</span>
                      </span>
                    ) : (
                      <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-extrabold">
                        Faol jamoa
                      </span>
                    )}
                  </div>

                  {/* Bottom-Right Glassmorphism Category Pill */}
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.2)",
                      backdropFilter: "blur(10px)",
                      WebkitBackdropFilter: "blur(10px)",
                    }}
                    className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-xl border border-white/25 text-[10.5px] font-bold text-white max-w-[65%] truncate"
                  >
                    {team.category}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-4 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-sans text-base font-extrabold text-slate-900 tracking-tight truncate group-hover:text-[#1D4ED8] transition-colors">
                        {team.name}
                      </h2>
                      <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold inline-flex items-center space-x-1 flex-shrink-0">
                        <Trophy className="w-3 h-3 text-amber-300" />
                        <span>{team.totalPoints}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {team.description}
                    </p>
                  </div>

                  {/* Needed Roles Chips */}
                  {roleChips.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 inline-flex items-center space-x-1 mr-0.5">
                        <Sparkles className="w-3 h-3 text-[#2563EB]" />
                        <span>Kerak:</span>
                      </span>
                      {roleChips.slice(0, 3).map((role, rIdx) => (
                        <span
                          key={rIdx}
                          className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-100 text-[10.5px] font-extrabold"
                        >
                          {role}
                        </span>
                      ))}
                      {roleChips.length > 3 && (
                        <span className="text-[10px] font-bold text-slate-400">
                          +{roleChips.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer: Overlapping Avatar Facepile + Stats + CTA */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {/* Facepile */}
                      <div className="flex -space-x-2">
                        {team.memberAvatars.map((m) => (
                          <div
                            key={m.id}
                            className="w-7 h-7 rounded-full ring-2 ring-white overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0"
                          >
                            {m.avatarUrl ? (
                              <img
                                src={m.avatarUrl}
                                alt={m.fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              m.fullName.charAt(0).toUpperCase()
                            )}
                          </div>
                        ))}
                        {team.memberCount > team.memberAvatars.length && (
                          <div className="w-7 h-7 rounded-full ring-2 ring-white bg-slate-900 text-white text-[9.5px] font-black flex items-center justify-center">
                            +{team.memberCount - team.memberAvatars.length}
                          </div>
                        )}
                      </div>

                      <div className="text-[11px] font-bold text-slate-500 truncate">
                        <span className="inline-flex items-center space-x-1">
                          <Users className="w-3 h-3 text-[#2563EB]" />
                          <span>{team.memberCount} a&apos;zo</span>
                        </span>
                        <span className="mx-1.5 text-slate-300">•</span>
                        <span>{team.achievementCount} yutuq</span>
                      </div>
                    </div>

                    <span className="inline-flex items-center text-xs font-extrabold text-[#1D4ED8] flex-shrink-0">
                      <span>Ko&apos;rish</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
