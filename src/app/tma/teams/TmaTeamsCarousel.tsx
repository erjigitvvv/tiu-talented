"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  Search,
  SlidersHorizontal,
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
  const [selectedFaculty, setSelectedFaculty] = useState("Barchasi");
  const [filterOpen, setFilterOpen] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(teams.map((t) => t.category).filter(Boolean))
    );
    return ["Barchasi", ...unique];
  }, [teams]);

  const faculties = useMemo(() => {
    const unique = Array.from(
      new Set(teams.map((t) => t.faculty).filter(Boolean))
    );
    return ["Barchasi", ...unique];
  }, [teams]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teams.filter((team) => {
      if (selectedCategory !== "Barchasi" && team.category !== selectedCategory) {
        return false;
      }
      if (selectedFaculty !== "Barchasi" && team.faculty !== selectedFaculty) {
        return false;
      }
      if (!q) return true;
      const hay = [
        team.name,
        team.description,
        team.category,
        team.faculty,
        team.leaderName,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [teams, searchQuery, selectedCategory, selectedFaculty]);

  const isFiltered =
    selectedCategory !== "Barchasi" || selectedFaculty !== "Barchasi";

  const getTeamDirections = (team: TmaCarouselTeam): string[] => {
    const rawParts = [
      ...(team.category ? team.category.split(/[,•|/]/) : []),
      ...(team.neededRoles ? team.neededRoles.split(/[,•|/]/) : []),
      ...(team.faculty ? [team.faculty] : []),
    ]
      .map((s) => s.trim())
      .filter(Boolean);

    const unique: string[] = [];
    for (const part of rawParts) {
      if (!unique.some((u) => u.toLowerCase() === part.toLowerCase())) {
        unique.push(part);
      }
      if (unique.length >= 4) break;
    }
    return unique.length > 0 ? unique : ["TIU Jamoasi"];
  };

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

      {/* 2. Unified Search Label with Integrated Filter Dropdown Inside */}
      <div className="tma-glass-card rounded-[24px] p-1.5 space-y-2">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jamoa yoki yo'nalish qidirish..."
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
                  selectedFaculty !== "Barchasi" ? selectedFaculty : null,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Barchasi");
                setSelectedFaculty("Barchasi");
              }}
              className="text-[10.5px] font-extrabold text-[#1D4ED8] hover:underline flex-shrink-0 inline-flex items-center space-x-0.5"
            >
              <span>Tozalash</span>
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Dropdown Filter Panel Inside Search Label */}
        {filterOpen && (
          <div className="pt-2.5 px-1.5 pb-1.5 border-t border-slate-200/70 space-y-3 animate-tma-fade-up">
            {/* Yo'nalish / Kategoriya */}
            <div className="space-y-1.5">
              <span className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Kategoriya
              </span>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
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

            {/* Fakultet */}
            {faculties.length > 2 && (
              <div className="space-y-1.5">
                <span className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Fakultet
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {faculties.map((fac) => {
                    const active = selectedFaculty === fac;
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => setSelectedFaculty(fac)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                          active
                            ? "tma-royal-btn"
                            : "tma-neu-chip text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              {isFiltered ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Barchasi");
                    setSelectedFaculty("Barchasi");
                  }}
                  className="text-[11px] font-extrabold text-slate-500 hover:text-slate-800 px-2 py-1"
                >
                  Filtrlarni tozalash
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="tma-royal-btn px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold"
              >
                Tayyor ({filteredTeams.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Clean Clickable Team Cards Feed */}
      {filteredTeams.length === 0 ? (
        <div className="tma-glass-card rounded-[28px] p-10 text-center text-xs text-slate-500">
          Tanlangan filtr bo&apos;yicha jamoa topilmadi.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTeams.map((team, idx) => (
            <Link
              key={team.id}
              href={`/tma/teams/${team.id}`}
              style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
              className="block tma-glass-card rounded-[28px] overflow-hidden group animate-tma-fade-up focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 active:scale-[0.985] transition-transform"
            >
              {/* Card Header: Team Name in Title */}
              <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-sans text-base sm:text-[17px] font-black text-slate-900 tracking-tight truncate group-hover:text-[#1D4ED8] transition-colors">
                    {team.name}
                  </h2>
                  <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                    {team.faculty}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-100/90 text-[10.5px] font-extrabold flex-shrink-0 max-w-[44%] truncate">
                  {team.category}
                </span>
              </div>

              {/* Card Banner (16:9 Aspect Ratio) */}
              <div className="mx-3 aspect-[16/9] rounded-[20px] relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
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
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
              </div>

              {/* Card Body: Yo'nalishi (1-4, middle dot) & Jamoa haqida alohida */}
              <div className="p-4 pt-3 space-y-2.5">
                {/* Yo'nalishi */}
                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1D4ED8] block">
                    Yo&apos;nalishi
                  </span>
                  <p className="text-[11.5px] font-bold text-slate-800 leading-snug">
                    {getTeamDirections(team).join(" · ")}
                  </p>
                </div>

                {/* Jamoa haqida */}
                <div className="space-y-0.5 pt-2 border-t border-slate-100/90">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Jamoa haqida
                  </span>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {team.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100/90 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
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

                    <span className="text-[11px] font-bold text-slate-500 inline-flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{team.memberCount} a&apos;zo</span>
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-500 inline-flex items-center space-x-1 flex-shrink-0">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span>{team.achievementCount} yutuq</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
