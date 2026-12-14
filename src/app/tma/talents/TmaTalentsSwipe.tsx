"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Award,
  BadgeCheck,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  GraduationCap,
  Search,
  SlidersHorizontal,
  Trophy,
  X,
} from "lucide-react";
import { getTierForPoints } from "@/lib/gamification";
import { InlineTierMedallion } from "@/components/TierBadgeIcon";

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
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | "TOP_GPA" | "ACHIEVERS" | "COURSE_1" | "COURSE_2" | "COURSE_3" | "COURSE_4"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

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

  // Students scoped by Universitet / Fakultet / Yo'nalish + extra category filter
  const scopedStudents = useMemo(() => {
    let list = students;
    if (scope === "FACULTY" && activeFaculty) {
      list = list.filter(
        (s) => getShortFaculty(s.faculty) === activeFaculty
      );
    } else if (scope === "SPECIALTY" && activeSpecialty) {
      list = list.filter(
        (s) => getCleanSpecialty(s.specialty) === activeSpecialty
      );
    }

    if (selectedCategory === "TOP_GPA") {
      list = list.filter((s) => s.gpa >= 4.7);
    } else if (selectedCategory === "ACHIEVERS") {
      list = list.filter((s) => s.achievementsCount >= 2);
    } else if (selectedCategory === "COURSE_1") {
      list = list.filter((s) => (s.courseYear || 1) === 1);
    } else if (selectedCategory === "COURSE_2") {
      list = list.filter((s) => s.courseYear === 2);
    } else if (selectedCategory === "COURSE_3") {
      list = list.filter((s) => s.courseYear === 3);
    } else if (selectedCategory === "COURSE_4") {
      list = list.filter((s) => s.courseYear === 4);
    }

    return list.map((s, idx) => ({
      ...s,
      displayRank: idx + 1,
    }));
  }, [students, scope, activeFaculty, activeSpecialty, selectedCategory]);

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

  const categoryLabels: Record<typeof selectedCategory, string> = {
    ALL: "Barchasi",
    TOP_GPA: "Top GPA (4.7+)",
    ACHIEVERS: "Yutuqlari ko'p (2+)",
    COURSE_1: "1-kurs",
    COURSE_2: "2-kurs",
    COURSE_3: "3-kurs",
    COURSE_4: "4-kurs",
  };

  const isFiltered = scope !== "UNIVERSITY" || selectedCategory !== "ALL";

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-8 space-y-4">
      {/* 1. Compact Header (no nafar pill, no top stories strip) */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Iqtidorli Talabalar
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Top iqtidorli va faol talabalar reytingi
        </p>
      </div>

      {/* 2. Unified Search Label with Integrated Universitet / Fakultet / Yo'nalish Filter Inside */}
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
                {[
                  scope === "FACULTY"
                    ? activeFaculty
                    : scope === "SPECIALTY"
                    ? activeSpecialty
                    : null,
                  selectedCategory !== "ALL" ? categoryLabels[selectedCategory] : null,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setScope("UNIVERSITY");
                setSelectedCategory("ALL");
              }}
              className="text-[10.5px] font-extrabold text-[#1D4ED8] hover:underline flex-shrink-0 inline-flex items-center space-x-0.5"
            >
              <span>Tozalash</span>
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

            {/* Extra Category Dropdown Chips inside Search Panel */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                Kategoriya bo&apos;yicha saralash
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map((catKey) => {
                  const active = selectedCategory === catKey;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(catKey);
                        if (scope === "UNIVERSITY") setFilterOpen(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                        active
                          ? "tma-royal-btn"
                          : "tma-neu-chip text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {categoryLabels[catKey]}
                    </button>
                  );
                })}
              </div>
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
                  <div className="flex items-center gap-1">
                    <h2 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight truncate">
                      {student.fullName}
                    </h2>
                    <InlineTierMedallion
                      tier={getTierForPoints(student.totalPoints)}
                      size={19}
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
