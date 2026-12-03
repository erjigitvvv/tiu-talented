"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  GraduationCap,
  Search,
  SlidersHorizontal,
  Trophy,
  X,
} from "lucide-react";

export interface TmaSwipeTalent {
  rank: number;
  id: string;
  studentId?: string | null;
  fullName: string;
  headline: string;
  faculty: string;
  specialty?: string | null;
  groupName: string;
  courseYear?: number;
  gpa: number;
  totalPoints: number;
  achievementsCount: number;
  avatarUrl: string | null;
}

type TopScope = "UNIVERSITY" | "FACULTY" | "SPECIALTY";

function getShortFaculty(faculty: string): string {
  return faculty
    .replace(/\s*Dekanati$/i, "")
    .replace(/\s*Fakulteti$/i, "")
    .trim();
}

function getCleanSpecialty(specialty?: string | null): string | null {
  if (!specialty) return null;
  const trimmed = specialty.trim();
  if (!trimmed || trimmed === "Yo'nalish tanlanmagan") return null;
  return trimmed;
}

export default function TmaTalentsSwipe({
  students,
}: {
  students: TmaSwipeTalent[];
}) {
  const [scope, setScope] = useState<TopScope>("UNIVERSITY");
  const [selectedFaculty, setSelectedFaculty] = useState<string>("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  // Instagram Stories-style horizontal drag-to-scroll (desktop + touch swipe)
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
    if (Math.abs(walk) > 5) {
      dragMovedRef.current = true;
    }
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

  const facultyOptions = useMemo(() => {
    return Array.from(
      new Set(students.map((s) => getShortFaculty(s.faculty)).filter(Boolean))
    );
  }, [students]);

  const specialtyOptions = useMemo(() => {
    return Array.from(
      new Set(
        students
          .map((s) => getCleanSpecialty(s.specialty))
          .filter((v): v is string => Boolean(v))
      )
    );
  }, [students]);

  const activeFaculty =
    selectedFaculty && facultyOptions.includes(selectedFaculty)
      ? selectedFaculty
      : facultyOptions[0] || "";

  const activeSpecialty =
    selectedSpecialty && specialtyOptions.includes(selectedSpecialty)
      ? selectedSpecialty
      : specialtyOptions[0] || "";

  // Students scoped by Universitet / Fakultet / Yo'nalish with dynamic local rank (#1, #2, ...)
  const scopedStudents = useMemo(() => {
    let list = students;
    if (scope === "FACULTY" && activeFaculty) {
      list = students.filter(
        (s) => getShortFaculty(s.faculty) === activeFaculty
      );
    } else if (scope === "SPECIALTY" && activeSpecialty) {
      list = students.filter(
        (s) => getCleanSpecialty(s.specialty) === activeSpecialty
      );
    }
    return list.map((s, idx) => ({
      ...s,
      displayRank: idx + 1,
    }));
  }, [students, scope, activeFaculty, activeSpecialty]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return scopedStudents;
    return scopedStudents.filter((s) => {
      const haystack = [
        s.fullName,
        s.headline,
        s.faculty,
        s.specialty || "",
        s.groupName,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [scopedStudents, searchQuery]);

  const topStories = scopedStudents.slice(0, 12);

  const scopeSubtitle =
    scope === "UNIVERSITY"
      ? "Universitet bo'yicha Top"
      : scope === "FACULTY"
      ? `${activeFaculty} bo'yicha Top`
      : `${activeSpecialty} bo'yicha Top`;

  const scopeBadgeLabel =
    scope === "UNIVERSITY"
      ? "Universitet"
      : scope === "FACULTY"
      ? "Fakultet"
      : "Yo'nalish";

  const scopeTabs: {
    key: TopScope;
    label: string;
    icon: typeof GraduationCap;
  }[] = [
    { key: "UNIVERSITY", label: "Universitet", icon: GraduationCap },
    { key: "FACULTY", label: "Fakultet", icon: Building2 },
    { key: "SPECIALTY", label: "Yo'nalish", icon: Compass },
  ];

  const isFiltered = scope !== "UNIVERSITY";

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-8 space-y-4">
      {/* 1. Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Iqtidorli Talabalar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Top iqtidorli va faol talabalar reytingi
          </p>
        </div>

        <span className="tma-chip-dark px-3 py-1 rounded-full text-[11px] font-extrabold flex-shrink-0">
          {filteredStudents.length} nafar
        </span>
      </div>

      {/* 2. Instagram Stories-style Horizontal Swipeable Top-Iqtidorlar Row */}
      {topStories.length > 0 && (
        <section className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center space-x-1.5 min-w-0">
              <Crown className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
              <span className="truncate">{scopeSubtitle}</span>
            </span>
            <span className="text-[10.5px] font-semibold text-slate-400 flex-shrink-0">
              Surib ko&apos;ring &rarr;
            </span>
          </div>

          <div
            ref={storiesRef}
            key={`${scope}-${activeFaculty}-${activeSpecialty}`}
            onMouseDown={handleStoriesMouseDown}
            onMouseMove={handleStoriesMouseMove}
            onMouseUp={handleStoriesDragEnd}
            onMouseLeave={handleStoriesDragEnd}
            onClickCapture={handleStoriesClickCapture}
            className="-mx-4 px-4 flex items-start gap-3.5 overflow-x-auto no-scrollbar pb-1.5 snap-x snap-proximity touch-pan-x overscroll-x-contain select-none cursor-grab active:cursor-grabbing"
          >
            {topStories.map((student, idx) => {
              const firstName =
                student.fullName.split(/\s+/)[0] || student.fullName;
              const isFirst = student.displayRank === 1;
              return (
                <Link
                  key={student.id}
                  href={`/tma/talents/${student.id}`}
                  draggable={false}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="snap-start flex flex-col items-center w-[68px] flex-shrink-0 group animate-tma-fade-up rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                >
                  <div className="relative">
                    <div
                      className={`p-[2.5px] rounded-full shadow-sm transition-transform group-active:scale-95 ${
                        isFirst
                          ? "bg-gradient-to-tr from-[#1D4ED8] via-[#2563EB] to-[#60A5FA]"
                          : "bg-gradient-to-tr from-[#2563EB] via-[#3B82F6] to-[#93C5FD]"
                      }`}
                    >
                      <div className="w-14 h-14 rounded-full p-[2px] bg-white overflow-hidden">
                        {student.avatarUrl ? (
                          <img
                            src={student.avatarUrl}
                            alt={student.fullName}
                            draggable={false}
                            className="w-full h-full rounded-full object-cover object-top pointer-events-none"
                          />
                        ) : (
                          <div className="w-full h-full rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-lg">
                            {firstName.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`absolute -bottom-1 right-0 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ring-2 ring-white ${
                        isFirst
                          ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white"
                          : "bg-[#0F172A] text-white"
                      }`}
                    >
                      #{student.displayRank}
                    </span>
                  </div>

                  <span className="mt-2 text-[11px] font-bold text-slate-800 truncate w-full text-center group-hover:text-[#1D4ED8] transition-colors">
                    {firstName}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Unified Search Label with Integrated Universitet / Fakultet / Yo'nalish Filter Inside */}
      <div className="tma-glass-card rounded-[24px] p-1.5 space-y-2">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Talaba, yo'nalish yoki guruh..."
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

          {/* Integrated Filter Trigger inside Search Label */}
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
            <span>{scopeBadgeLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                filterOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Active Sub-Category Summary Bar (when collapsed & filtered) */}
        {!filterOpen && isFiltered && (
          <div className="px-2 pb-1 flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center space-x-1.5 text-slate-600 font-bold truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] flex-shrink-0" />
              <span className="truncate">
                {scope === "FACULTY" ? activeFaculty : activeSpecialty}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setScope("UNIVERSITY")}
              className="text-[10.5px] font-extrabold text-[#1D4ED8] hover:underline flex-shrink-0 inline-flex items-center space-x-0.5"
            >
              <span>Barchasi</span>
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Expandable Filter Panel INSIDE Search Container */}
        {filterOpen && (
          <div className="pt-2 px-1 pb-1 border-t border-slate-200/70 space-y-2.5 animate-tma-fade-up">
            {/* 3-way Scope Selector: Universitet | Fakultet | Yo'nalish */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100/80 p-1 rounded-xl">
              {scopeTabs.map((tab) => {
                const Icon = tab.icon;
                const active = scope === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setScope(tab.key)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold flex items-center justify-center space-x-1 transition-all ${
                      active
                        ? "tma-royal-btn"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sub-category Pills for Fakultet */}
            {scope === "FACULTY" && facultyOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {facultyOptions.map((fac) => {
                  const active = activeFaculty === fac;
                  return (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => {
                        setSelectedFaculty(fac);
                        setFilterOpen(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                        active
                          ? "tma-chip-dark"
                          : "tma-neu-chip text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {fac}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sub-category Pills for Yo'nalish */}
            {scope === "SPECIALTY" && specialtyOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {specialtyOptions.map((spec) => {
                  const active = activeSpecialty === spec;
                  return (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => {
                        setSelectedSpecialty(spec);
                        setFilterOpen(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                        active
                          ? "tma-chip-dark"
                          : "tma-neu-chip text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. 2-Column Modern Pinterest Grid */}
      {filteredStudents.length === 0 ? (
        <div className="tma-glass-card rounded-[28px] p-10 text-center text-xs text-slate-500">
          Ushbu kategoriya bo&apos;yicha iqtidorli talaba topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5">
          {filteredStudents.map((student, idx) => (
            <Link
              key={student.id}
              href={`/tma/talents/${student.id}`}
              style={{ animationDelay: `${Math.min(idx, 7) * 45}ms` }}
              className="tma-glass-card rounded-[24px] p-2.5 flex flex-col justify-between group animate-tma-fade-up focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
            >
              {/* Portrait Image Box */}
              <div className="relative aspect-[4/4.3] w-full rounded-[18px] overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
                {student.avatarUrl ? (
                  <img
                    src={student.avatarUrl}
                    alt={student.fullName}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-4xl font-black">
                    {student.fullName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent" />

                {/* Top-Left Scoped Rank Frosted Pill */}
                <span className="tma-chip-glass absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black">
                  #{student.displayRank}
                </span>

                {/* Bottom-Right Points Dark Contrast Pill */}
                <span className="tma-chip-dark absolute bottom-2 right-2 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold inline-flex items-center space-x-1">
                  <Trophy className="w-3 h-3 text-amber-300" />
                  <span>{student.totalPoints}</span>
                </span>
              </div>

              {/* Minimal Card Body */}
              <div className="pt-2.5 px-1 pb-0.5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-1">
                    <h2 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight truncate">
                      {student.fullName}
                    </h2>
                    <BadgeCheck
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 flex-shrink-0"
                      aria-label="Tasdiqlangan"
                    />
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-500 line-clamp-2 leading-snug">
                    {student.headline || student.specialty || student.faculty}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                  <span className="inline-flex items-center space-x-1">
                    <Award className="w-3 h-3 text-[#2563EB]" />
                    <span>{student.achievementsCount} yutuq</span>
                  </span>
                  <span className="inline-flex items-center text-[#1D4ED8] font-extrabold">
                    <span>Profil</span>
                    <ChevronRight className="w-3 h-3" />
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
