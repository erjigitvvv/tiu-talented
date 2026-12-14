"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { evaluateGamification } from "@/lib/gamification";
import TierBadgeIcon, { InlineTierMedallion } from "@/components/TierBadgeIcon";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Heart,
  ImagePlus,
  Medal,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";

interface TmaStudentProfileProps {
  student: {
    id: string;
    studentId: string | null;
    fullName: string;
    headline: string;
    faculty: string;
    specialty: string | null;
    groupName: string;
    courseYear: number;
    gpa: number;
    totalPoints: number;
    rank: number;
    totalStudents: number;
    avatarUrl: string | null;
    bannerUrl: string | null;
    phone: string | null;
    bio: string | null;
    interests: string | null;
    skills: string | null;
    experience: string | null;
    teams: {
      id: string;
      name: string;
      role: string;
      category: string;
      avatarUrl: string | null;
    }[];
    achievements: {
      id: string;
      title: string;
      category: string;
      description: string;
      points: number;
      dateAchieved: string;
      createdAt: string;
      proofUrl: string;
      imageUrl: string | null;
    }[];
  };
  isOwner: boolean;
  isAdmin: boolean;
}

type StudentAchievementItem = TmaStudentProfileProps["student"]["achievements"][number];

function resolveAchievementImage(ach: {
  imageUrl: string | null;
  proofUrl: string;
}): string | null {
  if (ach.imageUrl && ach.imageUrl.trim()) {
    return ach.imageUrl.trim();
  }
  const proof = (ach.proofUrl || "").trim();
  if (
    proof.startsWith("data:image/") ||
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(proof)
  ) {
    return proof;
  }
  return null;
}

const BANNER_PRESETS = [
  {
    name: "Royal Blue",
    url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&auto=format&fit=crop&q=80",
  },
  {
    name: "Soft Glass",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
  },
  {
    name: "Tech Indigo",
    url: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&auto=format&fit=crop&q=80",
  },
  {
    name: "Academic Sky",
    url: "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=1200&auto=format&fit=crop&q=80",
  },
];

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

export default function TmaStudentProfileClient({
  student,
  isOwner,
  isAdmin,
}: TmaStudentProfileProps) {
  const router = useRouter();
  const [bannerUrl, setBannerUrl] = useState<string | null>(student.bannerUrl);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [customBannerUrl, setCustomBannerUrl] = useState(
    student.bannerUrl || ""
  );
  const [bannerError, setBannerError] = useState("");
  const [bannerSaving, setBannerSaving] = useState(false);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [selectedAch, setSelectedAch] = useState<StudentAchievementItem | null>(
    null
  );
  const [showAllAch, setShowAllAch] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);

  const visibleAchievements = showAllAch
    ? student.achievements
    : student.achievements.slice(0, 3);

  const interestTags = (student.interests || "")
    .split(/[,·•]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const skillTags = (student.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const experienceEntries = (student.experience || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const studentGamification = evaluateGamification({
    totalPoints: student.totalPoints,
    gpa: student.gpa,
    approvedAchievementsCount: student.achievements.length,
    applicationsCount: 0,
    acceptedApplicationsCount: 0,
    activeTeamsCount: student.teams.length,
    hasAvatar: Boolean(student.avatarUrl),
    hasBioOrHeadline: Boolean(student.bio || student.headline),
    hasSkillsOrInterests: Boolean(student.skills || student.interests),
    hasTelegram: Boolean(student.phone),
  });
  const unlockedMedals = studentGamification.medals.filter((m) => m.unlocked);

  const saveBanner = async (nextUrl: string | null) => {
    setBannerError("");
    setBannerSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bannerUrl: nextUrl || "" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerError(data.error || "Bannerni saqlashda xatolik");
        setBannerSaving(false);
        return;
      }
      setBannerUrl(nextUrl);
      setCustomBannerUrl(nextUrl || "");
      setBannerModalOpen(false);
      router.refresh();
    } catch {
      setBannerError("Server bilan aloqa uzildi");
    } finally {
      setBannerSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBannerError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setBannerError("Faqat rasm faylini tanlang (JPG, PNG, WebP)");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setBannerError("Rasm hajmi 1.5 MB dan oshmasligi kerak");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomBannerUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const hasContacts = Boolean(isAdmin && student.phone);

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-8 space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/talents"
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Iqtidorlilar</span>
        </Link>

        {isOwner && (
          <Link
            href="/dashboard/student/profile"
            className="tma-neu-chip px-3.5 py-2 rounded-2xl text-xs font-extrabold text-slate-700 hover:text-[#1D4ED8]"
          >
            Tahrirlash
          </Link>
        )}
      </div>

      {/* 1. Mobile LinkedIn-Style Profile Header Glass Card */}
      <section className="tma-glass-card rounded-[30px] overflow-hidden">
        {/* Top Full-Width Banner */}
        <div className="h-32 sm:h-40 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt={`${student.fullName} banneri`}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 right-4 w-40 h-40 rounded-full bg-blue-300/20 blur-2xl" />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

          {/* Circular Frosted Pencil Edit Button (Top-Right) */}
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                setBannerError("");
                setCustomBannerUrl(bannerUrl || "");
                setBannerModalOpen(true);
              }}
              aria-label="Bannerni tahrirlash"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-[#1D4ED8] flex items-center justify-center shadow-md transition-all"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Overlapping Avatar Left + Optional Edit Pencil Right */}
        <div className="px-5 pb-5">
          <div className="flex items-end justify-between gap-2">
            {/* Left-Aligned Overlapping Circular Avatar with Soft Shadow Ring */}
            <div className="w-24 h-24 rounded-full ring-4 ring-white shadow-[0_8px_22px_rgba(15,23,42,0.14)] -mt-12 relative z-10 overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white text-3xl font-black flex-shrink-0">
              {student.avatarUrl ? (
                <img
                  src={student.avatarUrl}
                  alt={student.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                student.fullName.charAt(0).toUpperCase()
              )}
            </div>

            {isOwner && (
              <div className="pt-2.5">
                <Link
                  href="/dashboard/student/profile"
                  aria-label="Profilni tahrirlash"
                  className="tma-neu-chip w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:text-[#1D4ED8] flex-shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Left-Aligned LinkedIn-Style Identity Stack */}
          <div className="mt-3.5 space-y-1.5 text-left">
            {/* Line 1: Full Name + Font-Sized 3D Tier Medallion + Group Badge */}
            <div className="flex flex-wrap items-center gap-1.5">
              <h1 className="font-sans text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {student.fullName}
              </h1>
              <Link
                href="/tma/ranks"
                title={`${studentGamification.tier.name} — Unvonlar haqida batafsil`}
                className="inline-flex items-center"
              >
                <InlineTierMedallion tier={studentGamification.tier} size={27} />
              </Link>
              <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold">
                {student.groupName}
              </span>
            </div>

            {/* Line 2: Short Position (Headline) */}
            <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
              {student.headline}
            </p>

            {/* Line 3: Muted Faculty • Course + Royal Blue "Aloqa ma'lumotlari" toggle */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500 pt-0.5">
              <span>
                {student.faculty} • {student.courseYear}-kurs
              </span>
              {hasContacts && (
                <>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setShowContactInfo((v) => !v)}
                    className="font-extrabold text-[#1D4ED8] hover:underline"
                  >
                    Aloqa ma&apos;lumotlari
                  </button>
                </>
              )}
            </div>

            {/* Line 4: Royal Blue Stat Link Line */}
            <p className="text-xs font-extrabold text-[#1D4ED8] pt-0.5">
              {student.totalPoints} ball • GPA{" "}
              {student.gpa > 0 ? student.gpa.toFixed(2) : "—"} • #{student.rank}{" "}
              reyting
            </p>
          </div>

          {/* Toggleable Contact Info Box (Phone visible ONLY to Admins) */}
          {showContactInfo && hasContacts && (
            <div className="mt-3 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70 flex flex-wrap gap-2 text-xs">
              {isAdmin && student.phone && (
                <span className="tma-chip-dark px-3 py-1.5 rounded-full font-bold inline-flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-300" />
                  <span>{student.phone}</span>
                  <span className="text-[9.5px] text-slate-300 font-semibold">
                    (Boshqaruvchi)
                  </span>
                </span>
              )}
            </div>
          )}

          {/* Lively 3-Column GPA / Reyting (Spotlight) / Ball Strip */}
          <div className="grid grid-cols-3 gap-2.5 mt-4">
            <div className="tma-neu-chip rounded-2xl p-3 text-center transition-transform hover:-translate-y-0.5">
              <div className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-center space-x-1">
                <Star className="w-3 h-3 text-amber-500" />
                <span>GPA</span>
              </div>
              <div className="font-sans text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {student.gpa > 0 ? student.gpa.toFixed(2) : "—"}{" "}
                <span className="text-[10px] font-semibold text-slate-400">
                  / 5.0
                </span>
              </div>
            </div>

            <div
              className="rounded-2xl p-3 text-center transition-transform hover:-translate-y-0.5 shadow-[0_4px_14px_rgba(37,99,235,0.12)]"
              style={{
                background:
                  student.rank === 1
                    ? "linear-gradient(135deg, #FEF9C3 0%, #EFF6FF 55%, #DBEAFE 100%)"
                    : "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 55%, #DBEAFE 100%)",
                border: "1px solid #93C5FD",
              }}
            >
              <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider text-[#1D4ED8] flex items-center justify-center space-x-1">
                <Award className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Reyting</span>
              </div>
              <div className="font-sans text-sm sm:text-base font-black text-[#1D4ED8] mt-1">
                #{student.rank}{" "}
                <span className="text-[10px] font-bold text-[#2563EB]/70">
                  / {student.totalStudents}
                </span>
              </div>
            </div>

            <div className="tma-neu-chip rounded-2xl p-3 text-center transition-transform hover:-translate-y-0.5">
              <div className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-center space-x-1">
                <Trophy className="w-3 h-3 text-[#2563EB]" />
                <span>Ball</span>
              </div>
              <div className="font-sans text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {student.totalPoints}{" "}
                <span className="text-[10px] font-semibold text-slate-400">
                  ball
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Talaba haqida (Compact & Expandable with Down Arrow) */}
      {student.bio && (
        <section className="tma-glass-card rounded-[24px] px-4 py-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Talaba haqida
            </h2>
            {student.bio.length > 90 && (
              <button
                type="button"
                onClick={() => setBioExpanded((v) => !v)}
                className="inline-flex items-center space-x-1 text-[11px] font-extrabold text-[#1D4ED8] hover:underline"
              >
                <span>{bioExpanded ? "Yopish" : "Ko'proq"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    bioExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>
          <p
            className={`text-xs sm:text-sm text-slate-600 leading-relaxed transition-all ${
              bioExpanded ? "" : "line-clamp-2"
            }`}
          >
            {student.bio}
          </p>
        </section>
      )}

      {/* 2.5. Unvon & Raqamli Medallar */}
      <section className="tma-glass-card rounded-[26px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TierBadgeIcon tier={studentGamification.tier} size={54} />
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Talaba unvoni
              </div>
              <div className="text-sm font-black text-slate-900 truncate">
                {studentGamification.tier.name}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold flex-shrink-0 ${studentGamification.tier.badgeClass}`}
          >
            {unlockedMedals.length}/{studentGamification.medals.length} medal
          </span>
        </div>

        {unlockedMedals.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
            {unlockedMedals.map((m) => (
              <span
                key={m.id}
                title={m.shortDesc}
                className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200 text-[11px] font-extrabold inline-flex items-center gap-1"
              >
                <Award className="w-3 h-3" />
                <span>{m.title}</span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 3. Unified Qiziqishlar & Skillar Card (Merged to Reduce Scroll & Whitespace) */}
      {(interestTags.length > 0 || skillTags.length > 0) && (
        <section className="tma-glass-card rounded-[26px] p-4 sm:p-5 space-y-3.5">
          {interestTags.length > 0 && (
            <div className="space-y-1.5">
              <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                <Heart className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Qiziqishlar</span>
              </h2>
              <p className="text-xs sm:text-[13px] font-bold text-slate-800 leading-relaxed line-clamp-2">
                {interestTags.join(" · ")}
              </p>
            </div>
          )}

          {skillTags.length > 0 && (
            <div
              className={
                interestTags.length > 0
                  ? "pt-3.5 border-t border-slate-100 space-y-2.5"
                  : "space-y-2.5"
              }
            >
              <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Skillar va Ko&apos;nikmalar</span>
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {skillTags.map((skill, i) => (
                  <span
                    key={i}
                    className="tma-chip-dark px-3 py-1 rounded-full text-[11.5px] font-extrabold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Tajriba (Ixtiyoriy — Optional Experience) */}
      {experienceEntries.length > 0 ? (
        <section className="tma-glass-card rounded-[26px] p-5 space-y-3.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Tajriba</span>
          </h2>
          <div className="space-y-3 relative pl-4 border-l-2 border-blue-100">
            {experienceEntries.map((entry, idx) => (
              <div key={idx} className="relative">
                <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] ring-4 ring-white" />
                <div className="tma-neu-chip rounded-2xl p-3 text-xs font-bold text-slate-800 leading-relaxed">
                  {entry}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : isOwner ? (
        <Link
          href="/dashboard/student/profile"
          className="tma-glass-card rounded-[22px] p-4 flex items-center justify-between text-xs font-extrabold text-[#1D4ED8] hover:border-blue-300 transition-colors"
        >
          <span className="inline-flex items-center space-x-2">
            <Briefcase className="w-4 h-4" />
            <span>+ Tajriba qo&apos;shish (ixtiyoriy)</span>
          </span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : null}

      {/* 5. Jamoalar */}
      {student.teams.length > 0 && (
        <section className="tma-glass-card rounded-[26px] p-5 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
            <Users className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>A&apos;zo bo&apos;lgan jamoalar</span>
          </h2>
          <div className="space-y-2">
            {student.teams.map((team) => (
              <Link
                key={team.id}
                href={`/tma/teams/${team.id}`}
                className="tma-neu-chip rounded-2xl p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 overflow-hidden flex-shrink-0 border border-white">
                    {team.avatarUrl ? (
                      <img
                        src={team.avatarUrl}
                        alt={team.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#2563EB]">
                        <Users className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {team.name}
                    </div>
                    <div className="text-[11px] font-semibold text-[#1D4ED8] truncate">
                      {team.role}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 7. Yutuqlar va Sertifikatlar (More Articles Reference Editorial List) */}
      <section className="tma-glass-card rounded-[26px] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Trophy className="w-4 h-4 text-[#2563EB]" />
            <span>Yutuqlar va Sertifikatlar</span>
          </h2>

          {student.achievements.length > 3 ? (
            <button
              type="button"
              onClick={() => setShowAllAch((prev) => !prev)}
              className="text-xs font-extrabold text-[#1D4ED8] hover:underline"
            >
              {showAllAch ? "Yopish" : "Barchasi"}
            </button>
          ) : (
            <span className="text-xs font-bold text-slate-400">
              {student.achievements.length} ta
            </span>
          )}
        </div>

        {student.achievements.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            Hozircha tasdiqlangan yutuqlar kiritilmagan.
          </p>
        ) : (
          <div className="divide-y divide-slate-100/90">
            {visibleAchievements.map((ach) => {
              const thumbUrl = resolveAchievementImage(ach);
              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedAch(ach)}
                  className="w-full text-left flex items-center gap-3.5 py-3 px-2 -mx-2 rounded-2xl hover:bg-blue-50/60 active:scale-[0.99] transition-all"
                >
                  {/* Left Rounded Thumbnail */}
                  <div className="w-[86px] h-[60px] sm:w-24 sm:h-16 rounded-2xl overflow-hidden flex-shrink-0 border border-white shadow-sm bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={ach.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white">
                        <Award className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {/* Center Title & Date / Category */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {ach.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-400 mt-1 truncate">
                      {formatDateDDMMYYYY(ach.dateAchieved)} • {ach.category}
                    </p>
                  </div>

                  {/* Right Compact Action / Points Pill */}
                  <span className="tma-neu-chip px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold text-slate-700 inline-flex items-center space-x-1 flex-shrink-0">
                    <span>+{ach.points}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#1D4ED8]" />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Achievement / Certificate Detail Modal */}
      {selectedAch && (
        <div
          onClick={() => setSelectedAch(null)}
          className="fixed inset-0 z-[60] bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tma-glass-card w-full max-w-md rounded-[28px] overflow-hidden max-h-[88vh] flex flex-col"
          >
            {/* Top Certificate Image Stage */}
            <div className="relative w-full bg-gradient-to-br from-blue-50 to-slate-100 flex-shrink-0">
              {(() => {
                const modalImg = resolveAchievementImage(selectedAch);
                if (modalImg) {
                  return (
                    <img
                      src={modalImg}
                      alt={selectedAch.title}
                      className="w-full max-h-64 object-contain"
                    />
                  );
                }
                return (
                  <div className="h-48 w-full bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex flex-col items-center justify-center text-white space-y-2">
                    <Award className="w-12 h-12 text-amber-300" />
                    <span className="text-[11px] font-extrabold uppercase tracking-widest text-blue-100">
                      Rasmiy Yutuq Sertifikati
                    </span>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={() => setSelectedAch(null)}
                aria-label="Yopish"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white backdrop-blur-md text-slate-700 hover:text-slate-950 flex items-center justify-center shadow-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Certificate Post & Small Date */}
            <div className="p-5 space-y-3 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="tma-chip-dark px-3 py-1 rounded-full text-[10.5px] font-extrabold">
                  {selectedAch.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black">
                  +{selectedAch.points} ball
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {selectedAch.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedAch.description}
              </p>

              <div className="flex items-center space-x-1.5 pt-1 text-[11px] font-semibold text-slate-400">
                <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>
                  Joylashtirilgan sana:{" "}
                  {formatDateDDMMYYYY(selectedAch.dateAchieved)}
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                {selectedAch.proofUrl &&
                  !selectedAch.proofUrl.includes("example.com") && (
                    <a
                      href={selectedAch.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tma-neu-chip w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-[#1D4ED8] inline-flex items-center justify-center space-x-1.5"
                    >
                      <span>Asl hujjatni ochish</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                <button
                  type="button"
                  onClick={() => setSelectedAch(null)}
                  className="tma-royal-btn w-full py-3 rounded-2xl text-xs sm:text-sm font-extrabold"
                >
                  Yopish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Banner Picker Modal (Owner Only) */}
      {bannerModalOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="tma-glass-card w-full max-w-md rounded-[28px] p-6 space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-blue-100/80 pb-3">
              <div className="flex items-center space-x-2">
                <ImagePlus className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-black text-slate-900">
                  Profil Bannerini Tanlash
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBannerModalOpen(false)}
                aria-label="Yopish"
                className="tma-neu-chip w-8 h-8 rounded-xl flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bannerError && (
              <div className="p-3 bg-red-50/90 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{bannerError}</span>
              </div>
            )}

            {/* Preview */}
            <div className="h-28 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] border border-white shadow-inner">
              {customBannerUrl && (
                <img
                  src={customBannerUrl}
                  alt="Banner ko'rinishi"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* 4 Presets */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tayyor Bannerlar
              </p>
              <div className="grid grid-cols-2 gap-2">
                {BANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setCustomBannerUrl(preset.url)}
                    className={`rounded-2xl overflow-hidden border-2 transition-all text-left ${
                      customBannerUrl === preset.url
                        ? "border-[#2563EB] shadow-md"
                        : "border-white"
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.name}
                      className="h-14 w-full object-cover"
                    />
                    <div className="bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-slate-800">
                      {preset.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Local File Upload */}
            <div>
              <label className="tma-neu-chip w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Qurilmadan rasm yuklash (max 1.5 MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={bannerSaving}
                onClick={() => saveBanner(null)}
                className="tma-neu-chip px-4 py-3 rounded-2xl text-xs font-extrabold text-slate-600"
              >
                Tozalash
              </button>
              <button
                type="button"
                disabled={bannerSaving}
                onClick={() => saveBanner(customBannerUrl.trim() || null)}
                className="tma-royal-btn flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold disabled:opacity-50"
              >
                {bannerSaving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
