"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  Heart,
  MessageSquareQuote,
  Settings,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react";

export interface TmaTeamMemberItem {
  id: string;
  userId: string;
  isLeader: boolean;
  role: string;
  fullName: string;
  groupName: string;
  avatarUrl: string | null;
  faculty: string;
  totalPoints: number;
}

export interface TmaTeamAchievementItem {
  id: string;
  title: string;
  rank: string;
  dateAchieved: string;
  imageUrl: string | null;
  description: string;
  viewsCount: number;
  likesCount: number;
}

export interface TmaTeamFeedbackItem {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string | null;
  content: string;
  rating: number;
  createdAt: string;
}

interface TmaTeamDetailClientProps {
  team: {
    id: string;
    name: string;
    description: string;
    category: string;
    faculty: string;
    status: string;
    neededRoles: string | null;
    avatarUrl: string | null;
    projectUrl: string | null;
    createdAt: string;
    rank: number;
    totalTeams: number;
    totalTeamPoints: number;
    leader: {
      id: string;
      fullName: string;
    };
    members: TmaTeamMemberItem[];
    achievements: TmaTeamAchievementItem[];
    feedbacks: TmaTeamFeedbackItem[];
  };
  isLoggedIn: boolean;
  isStudent: boolean;
  isLeader: boolean;
  isAlreadyMember: boolean;
  isPending: boolean;
}

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

function formatRoleLabel(role: string): string {
  const map: Record<string, string> = {
    LEADER: "Sardor",
    VICE_LEADER: "Yordamchi",
    DEVELOPER: "Dasturchi",
    DESIGNER: "Dizayner",
    ANALYST: "Tahlilchi",
    SPEAKER: "Spiker",
    MEMBER: "Jamoa a'zosi",
  };
  return map[role] || role;
}

const DEFAULT_JOIN_ROLES = [
  "Developer",
  "UI/UX Designer",
  "AI / Data Engineer",
  "Ilmiy Tadqiqotchi",
  "Marketing & Pitch",
];

export default function TmaTeamDetailClient({
  team,
  isLoggedIn,
  isStudent,
  isLeader,
  isAlreadyMember,
  isPending: initialPending,
}: TmaTeamDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "members" | "achievements" | "feedbacks"
  >("members");
  const [descExpanded, setDescExpanded] = useState(false);

  // Achievement likes state
  const [likesMap, setLikesMap] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    team.achievements.forEach((a) => {
      m[a.id] = a.likesCount;
    });
    return m;
  });
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Join modal state
  const [isPending, setIsPending] = useState(initialPending);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinStep, setJoinStep] = useState<"form" | "confirmed">("form");
  const [joinRole, setJoinRole] = useState(DEFAULT_JOIN_ROLES[0]);
  const [joinNote, setJoinNote] = useState("");
  const [joinSubmitting, setJoinSubmitting] = useState(false);
  const [joinError, setJoinError] = useState("");

  const roleChips = (team.neededRoles || "")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);

  const modalRoleOptions =
    roleChips.length > 0 ? roleChips : DEFAULT_JOIN_ROLES;

  const openJoinModal = (presetRole?: string) => {
    if (!isLoggedIn) {
      router.push("/tma");
      return;
    }
    setJoinError("");
    setJoinRole(presetRole || modalRoleOptions[0]);
    setJoinNote("");
    setJoinStep(isPending ? "confirmed" : "form");
    setJoinModalOpen(true);
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError("");
    setJoinSubmitting(true);
    try {
      const res = await fetch(`/api/teams/${team.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: joinRole,
          joinNote: joinNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJoinError(data.error || "So'rov yuborishda xatolik yuz berdi");
        setJoinSubmitting(false);
        return;
      }
      setIsPending(true);
      setJoinStep("confirmed");
      router.refresh();
    } catch {
      setJoinError("Server bilan aloqa uzildi");
    } finally {
      setJoinSubmitting(false);
    }
  };

  const handleLikeAchievement = async (achId: string) => {
    if (likedIds[achId]) return;
    setLikedIds((prev) => ({ ...prev, [achId]: true }));
    setLikesMap((prev) => ({ ...prev, [achId]: (prev[achId] ?? 0) + 1 }));
    try {
      await fetch(`/api/teams/achievements/${achId}/like`, { method: "POST" });
    } catch {
      // Optimistic UI kept
    }
  };

  const isRecruiting = team.status === "RECRUITING";
  const canJoin = isStudent && !isAlreadyMember && team.status !== "CLOSED";

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-24 space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/teams"
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Jamoalar</span>
        </Link>

        {team.projectUrl && (
          <a
            href={team.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tma-neu-chip inline-flex items-center space-x-1.5 px-3 py-2 rounded-2xl text-[11px] font-extrabold text-slate-700 hover:text-[#1D4ED8]"
          >
            <span>Loyiha</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#2563EB]" />
          </a>
        )}
      </div>

      {/* 1. Hero Card with Banner + Glassmorphism Badge + 3-Column Lively Stats */}
      <section className="tma-glass-card rounded-[30px] overflow-hidden">
        <div className="h-40 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
          {team.avatarUrl ? (
            <img
              src={team.avatarUrl}
              alt={team.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 right-4 w-40 h-40 rounded-full bg-blue-300/20 blur-2xl" />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />

          {/* Top-Left Live Status Pill */}
          <div className="absolute top-3 left-3 flex items-center space-x-1.5">
            {isRecruiting ? (
              <span className="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-emerald-500/95 text-white inline-flex items-center space-x-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>Qabul ochiq</span>
              </span>
            ) : (
              <span className="tma-chip-dark px-2.5 py-1 rounded-full text-[10.5px] font-extrabold">
                {team.status === "CLOSED" ? "Qabul yopilgan" : "Faol jamoa"}
              </span>
            )}
          </div>

          {/* Bottom-Right Glassmorphism Category / Faculty Badge */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
            className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl border border-white/25 text-[10.5px] font-bold text-white max-w-[72%] truncate shadow-sm"
          >
            {team.category} • {team.faculty}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Team Name & Leader */}
          <div className="space-y-1">
            <h1 className="font-sans text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {team.name}
            </h1>
            <p className="text-xs font-semibold text-slate-500 inline-flex items-center space-x-1.5">
              <Crown className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>
                Sardor:{" "}
                <strong className="text-slate-700">
                  {team.leader.fullName}
                </strong>
              </span>
            </p>
          </div>

          {/* 3-Column Lively Stats: Reyting (Spotlight) | Jamoa balli | Yutuqlar */}
          <div className="grid grid-cols-3 gap-2.5">
            <div
              className="rounded-2xl p-3 text-center shadow-[0_4px_14px_rgba(37,99,235,0.12)]"
              style={{
                background:
                  team.rank === 1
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
                #{team.rank}{" "}
                <span className="text-[10px] font-bold text-[#2563EB]/70">
                  / {team.totalTeams}
                </span>
              </div>
            </div>

            <div className="tma-neu-chip rounded-2xl p-3 text-center">
              <div className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-center space-x-1">
                <Trophy className="w-3 h-3 text-amber-500" />
                <span>Jamoa balli</span>
              </div>
              <div className="font-sans text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {team.totalTeamPoints}
              </div>
            </div>

            <div className="tma-neu-chip rounded-2xl p-3 text-center">
              <div className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-center space-x-1">
                <Users className="w-3 h-3 text-[#2563EB]" />
                <span>A&apos;zolar</span>
              </div>
              <div className="font-sans text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {team.members.length}{" "}
                <span className="text-[10px] font-semibold text-slate-400">
                  nafar
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Compact Expandable "Jamoa haqida" + Clickable Needed Roles */}
      <section className="tma-glass-card rounded-[26px] p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Jamoa haqida
            </h2>
            {team.description.length > 95 && (
              <button
                type="button"
                onClick={() => setDescExpanded((v) => !v)}
                className="inline-flex items-center space-x-1 text-[11px] font-extrabold text-[#1D4ED8] hover:underline"
              >
                <span>{descExpanded ? "Yopish" : "Ko'proq"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    descExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>
          <p
            className={`text-xs sm:text-sm text-slate-600 leading-relaxed ${
              descExpanded ? "" : "line-clamp-2"
            }`}
          >
            {team.description}
          </p>
        </div>

        {roleChips.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="font-sans text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Qidirilayotgan rollar</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {roleChips.map((role, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (canJoin && !isPending) openJoinModal(role);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-all ${
                    canJoin && !isPending
                      ? "bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] border border-blue-200/80 cursor-pointer"
                      : "tma-chip-dark cursor-default"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. 3-Tab Switcher: A'zolar | Yutuqlar | Fikrlar */}
      <div className="tma-glass-card p-1.5 rounded-2xl grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("members")}
          className={`py-2 px-2 rounded-xl text-[11.5px] font-extrabold flex items-center justify-center space-x-1 transition-all ${
            activeTab === "members"
              ? "tma-royal-btn"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>A&apos;zolar ({team.members.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("achievements")}
          className={`py-2 px-2 rounded-xl text-[11.5px] font-extrabold flex items-center justify-center space-x-1 transition-all ${
            activeTab === "achievements"
              ? "tma-royal-btn"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Yutuqlar ({team.achievements.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("feedbacks")}
          className={`py-2 px-2 rounded-xl text-[11.5px] font-extrabold flex items-center justify-center space-x-1 transition-all ${
            activeTab === "feedbacks"
              ? "tma-royal-btn"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <MessageSquareQuote className="w-3.5 h-3.5" />
          <span>Fikrlar ({team.feedbacks.length})</span>
        </button>
      </div>

      {/* TAB 1: A'zolar */}
      {activeTab === "members" && (
        <section className="tma-glass-card rounded-[26px] p-4 space-y-2.5 animate-tma-fade-up">
          {team.members.map((member) => (
            <Link
              key={member.id}
              href={`/tma/talents/${member.userId}`}
              className="tma-neu-chip rounded-2xl p-3 flex items-center justify-between gap-2.5 group"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white shadow-sm bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-sm flex-shrink-0">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    member.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate group-hover:text-[#1D4ED8] flex items-center space-x-1">
                    <span className="truncate">{member.fullName}</span>
                    {member.isLeader && (
                      <Crown className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {member.groupName} • {member.totalPoints} ball
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 flex-shrink-0">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    member.isLeader
                      ? "tma-royal-btn"
                      : "tma-chip-dark"
                  }`}
                >
                  {member.isLeader ? "Sardor" : formatRoleLabel(member.role)}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* TAB 2: Yutuqlar (Post Feed with Interactive Like) */}
      {activeTab === "achievements" && (
        <section className="space-y-3.5 animate-tma-fade-up">
          {team.achievements.length === 0 ? (
            <div className="tma-glass-card rounded-[26px] p-8 text-center text-xs text-slate-500">
              Hozircha jamoa yutuqlari kiritilmagan.
            </div>
          ) : (
            team.achievements.map((ach) => {
              const liked = Boolean(likedIds[ach.id]);
              const count = likesMap[ach.id] ?? ach.likesCount;
              return (
                <article
                  key={ach.id}
                  className="tma-glass-card rounded-[26px] overflow-hidden"
                >
                  {ach.imageUrl && (
                    <div className="w-full max-h-60 overflow-hidden bg-slate-100">
                      <img
                        src={ach.imageUrl}
                        alt={ach.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center space-x-1">
                          <Trophy className="w-3 h-3 text-amber-300" />
                          <span>{ach.rank}</span>
                        </span>
                        <span className="text-[10.5px] font-semibold text-slate-400 inline-flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDateDDMMYYYY(ach.dateAchieved)}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleLikeAchievement(ach.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold inline-flex items-center space-x-1 transition-all ${
                          liked
                            ? "bg-rose-50 text-rose-600 border border-rose-200"
                            : "tma-neu-chip text-slate-600 hover:text-rose-600"
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            liked ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                        <span>{count}</span>
                      </button>
                    </div>

                    <h3 className="font-sans text-sm font-extrabold text-slate-900">
                      {ach.title}
                    </h3>

                    {ach.description && (
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                        {ach.description}
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* TAB 3: Fikrlar / Mentor baholari */}
      {activeTab === "feedbacks" && (
        <section className="space-y-3 animate-tma-fade-up">
          {team.feedbacks.length === 0 ? (
            <div className="tma-glass-card rounded-[26px] p-8 text-center text-xs text-slate-500">
              Hozircha mentorlar va bo&apos;lim tomonidan fikrlar qoldirilmagan.
            </div>
          ) : (
            team.feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="tma-glass-card rounded-[24px] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      {fb.authorName}
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#1D4ED8]">
                      {fb.authorRole}
                    </div>
                  </div>
                  <div className="flex items-center space-x-0.5 text-amber-500">
                    {Array.from({ length: Math.min(5, Math.max(1, fb.rating)) }).map(
                      (_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                        />
                      )
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  &ldquo;{fb.content}&rdquo;
                </p>
                <div className="text-[10px] text-slate-400 font-semibold">
                  {formatDateDDMMYYYY(fb.createdAt)}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* 4. Sticky Bottom CTA Bar (Above TMA Bottom Nav) */}
      <div className="fixed left-0 right-0 bottom-[86px] z-40 px-4 pointer-events-none">
        <div className="max-w-xl mx-auto pointer-events-auto">
          {isLeader ? (
            <Link
              href="/tma/settings"
              className="tma-royal-btn w-full py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2 shadow-lg"
            >
              <Settings className="w-4 h-4" />
              <span>Guruhimda boshqarish (Sardor)</span>
            </Link>
          ) : isAlreadyMember ? (
            <div className="w-full py-3 px-4 rounded-2xl bg-emerald-50/95 backdrop-blur-md border border-emerald-200 text-emerald-700 text-xs font-extrabold flex items-center justify-center space-x-2 shadow-md">
              <CheckCircle2 className="w-4 h-4" />
              <span>Siz ushbu jamoa a&apos;zosisiz</span>
            </div>
          ) : isPending ? (
            <button
              type="button"
              onClick={() => openJoinModal()}
              className="w-full py-3.5 px-4 rounded-2xl bg-amber-50/95 backdrop-blur-md border border-amber-200 text-amber-800 text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2 shadow-md"
            >
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Ariza yuborilgan (Jarayonda)</span>
            </button>
          ) : canJoin ? (
            <button
              type="button"
              onClick={() => openJoinModal()}
              className="tma-royal-btn w-full py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2 shadow-lg"
            >
              <UserPlus className="w-4 h-4" />
              <span>Jamoaga qo&apos;shilish</span>
            </button>
          ) : !isLoggedIn ? (
            <Link
              href="/tma"
              className="tma-royal-btn w-full py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2 shadow-lg"
            >
              <UserPlus className="w-4 h-4" />
              <span>Qo&apos;shilish uchun tizimga kiring</span>
            </Link>
          ) : null}
        </div>
      </div>

      {/* 5. Join Modal with "Jarayonda" Confirmation & "Yopish" Button */}
      {joinModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-white rounded-[28px] p-5 space-y-4 shadow-2xl animate-tma-fade-up">
            {joinStep === "confirmed" ? (
              /* Confirmation State: Jarayonda + Yopish button */
              <div className="text-center space-y-4 py-2">
                <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center shadow-sm">
                  <Clock className="w-8 h-8" />
                </div>

                <div className="space-y-1.5">
                  <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Jarayonda</span>
                  </span>
                  <h3 className="font-sans text-lg font-black text-slate-900">
                    Arizangiz qabul qilindi!
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed px-2">
                    <strong>{team.name}</strong> jamoasiga qo&apos;shilish
                    so&apos;rovingiz yuborildi va hozirda sardor ko&apos;rib
                    chiqish jarayonida. Holatini{" "}
                    <strong>&laquo;Mening arizalarim&raquo;</strong> bo&apos;limida
                    kuzatishingiz mumkin.
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <Link
                    href="/dashboard/student/applications"
                    onClick={() => setJoinModalOpen(false)}
                    className="tma-neu-chip w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-1.5"
                  >
                    <span>Mening arizalarimni ko&apos;rish</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(false)}
                    className="tma-royal-btn w-full py-3 px-4 rounded-2xl text-xs font-extrabold"
                  >
                    Yopish
                  </button>
                </div>
              </div>
            ) : (
              /* Form State */
              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans text-base font-black text-slate-900">
                      Jamoaga qo&apos;shilish
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {team.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(false)}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {joinError && (
                  <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{joinError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Qaysi rolda qatnashmoqchisiz?
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {modalRoleOptions.map((r) => {
                      const active = joinRole === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setJoinRole(r)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                            active
                              ? "tma-royal-btn"
                              : "tma-neu-chip text-slate-700"
                          }`}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Qisqacha o&apos;zingiz haqingizda (ixtiyoriy)
                  </label>
                  <textarea
                    rows={3}
                    value={joinNote}
                    onChange={(e) => setJoinNote(e.target.value)}
                    placeholder="Ko'nikmalaringiz va jamoaga qanday hissa qo'sha olishingiz haqida yozing..."
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(false)}
                    className="tma-neu-chip py-3 px-4 rounded-2xl text-xs font-extrabold text-slate-700"
                  >
                    Yopish
                  </button>
                  <button
                    type="submit"
                    disabled={joinSubmitting}
                    className="tma-royal-btn py-3 px-4 rounded-2xl text-xs font-extrabold disabled:opacity-60"
                  >
                    {joinSubmitting ? "Yuborilmoqda..." : "Ariza yuborish"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
