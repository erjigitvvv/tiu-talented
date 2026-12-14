"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Heart,
  Link2,
  Mail,
  MessageSquareQuote,
  Pencil,
  Phone,
  Plus,
  Send,
  Settings,
  Star,
  Trophy,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  MAX_CUSTOM_ROLE_CHARS,
  PRESET_TEAM_ROLES,
  resolveTeamRoleDisplay,
  truncateRoleBadge,
} from "@/lib/team-roles";
import {
  buildDefaultTeamProjects,
  buildTeamContacts,
  PROJECT_STATUS_META,
  TeamProjectItem,
  TeamProjectStatus,
} from "@/lib/team-projects";
import {
  MAX_ACTIVE_TEAMS_PER_STUDENT,
  REJECTION_COOLDOWN_DAYS,
} from "@/lib/team-join-utils";

export interface TmaTeamMemberItem {
  id: string;
  userId: string;
  isLeader: boolean;
  role: string;
  fullName: string;
  groupName: string;
  avatarUrl: string | null;
  faculty: string;
  gpa: number;
  achievementsCount: number;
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
    slug?: string;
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
      telegram?: string | null;
      phone?: string | null;
      email?: string | null;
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
  cooldownDaysLeft?: number;
  lastRejectReason?: string | null;
  activeTeamsCount?: number;
}

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

function normalizeTelegramUrl(raw: string): string {
  const cleaned = raw.trim();
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned;
  }
  const handle = cleaned.replace(/^@/, "");
  return `https://t.me/${handle}`;
}

const DEFAULT_JOIN_ROLES = [
  "Dasturchi",
  "UI/UX Dizayner",
  "AI / Data Muhandis",
  "Ilmiy tadqiqotchi",
  "Spiker",
];

type TeamTabKey = "members" | "projects" | "achievements" | "contacts";

export default function TmaTeamDetailClient({
  team,
  isLoggedIn,
  isStudent,
  isLeader,
  isAlreadyMember,
  isPending: initialPending,
  cooldownDaysLeft = 0,
  lastRejectReason = null,
  activeTeamsCount = 0,
}: TmaTeamDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TeamTabKey>("members");
  const [descExpanded, setDescExpanded] = useState(false);

  // Members list for instant hybrid role updates
  const [membersList, setMembersList] = useState<TmaTeamMemberItem[]>(
    team.members
  );
  const [expandedRoleMemberId, setExpandedRoleMemberId] = useState<
    string | null
  >(null);

  // Projects state (seeded from team info + leader can add new projects)
  const [projects, setProjects] = useState<TeamProjectItem[]>(() =>
    buildDefaultTeamProjects({
      id: team.id,
      name: team.name,
      category: team.category,
      projectUrl: team.projectUrl,
      createdAt: team.createdAt,
    })
  );
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [newProjStatus, setNewProjStatus] =
    useState<TeamProjectStatus>("PROTOTIP");
  const [newProjDate, setNewProjDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [newProjLink, setNewProjLink] = useState("");
  const [newProjImage, setNewProjImage] = useState<string | null>(null);

  const handleProjectImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewProjImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Contacts derived from team slug & leader profile
  const contacts = useMemo(
    () =>
      buildTeamContacts({
        slug: team.slug || team.name,
        name: team.name,
        leaderTelegram: team.leader.telegram,
        leaderPhone: team.leader.phone,
        leaderEmail: team.leader.email,
      }),
    [team.slug, team.name, team.leader]
  );

  // Hybrid Role Editor modal (for team leader)
  const [editingMember, setEditingMember] = useState<TmaTeamMemberItem | null>(
    null
  );
  const [roleMode, setRoleMode] = useState<"preset" | "custom">("preset");
  const [selectedPresetRole, setSelectedPresetRole] = useState("DEVELOPER");
  const [customRoleText, setCustomRoleText] = useState("");
  const [roleSaving, setRoleSaving] = useState(false);
  const [roleError, setRoleError] = useState("");

  // Achievement likes state
  const [likesMap, setLikesMap] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    team.achievements.forEach((a) => {
      m[a.id] = a.likesCount;
    });
    return m;
  });
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Roles entered by team leader (fallback to preset roles if empty)
  const leaderRoleOptions = useMemo(() => {
    const parsed = (team.neededRoles || "")
      .split(/[,;·•|]/)
      .map((r) => r.trim())
      .filter(Boolean);
    if (parsed.length > 0) {
      return parsed.map((label) => ({ key: label, label }));
    }
    return PRESET_TEAM_ROLES.filter((r) => r.key !== "LEADER").map((r) => ({
      key: r.key,
      label: r.fullTitle,
    }));
  }, [team.neededRoles]);

  // Join modal state (Leader Roles / Custom Role + Mandatory Motivation + Optional Portfolio Link)
  const [isPending, setIsPending] = useState(initialPending);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinStep, setJoinStep] = useState<"form" | "confirmed">("form");
  const [joinRoleMode, setJoinRoleMode] = useState<"preset" | "custom">("preset");
  const [joinPresetRole, setJoinPresetRole] = useState(
    () => leaderRoleOptions[0]?.key || "MEMBER"
  );
  const [joinCustomRole, setJoinCustomRole] = useState("");
  const [joinNote, setJoinNote] = useState("");
  const [joinPortfolioUrl, setJoinPortfolioUrl] = useState("");
  const [joinSubmitting, setJoinSubmitting] = useState(false);
  const [joinError, setJoinError] = useState("");

  const openJoinModal = () => {
    if (!isLoggedIn) {
      router.push("/tma");
      return;
    }
    setJoinError("");
    setJoinRoleMode("preset");
    setJoinPresetRole(leaderRoleOptions[0]?.key || "MEMBER");
    setJoinCustomRole("");
    setJoinNote("");
    setJoinPortfolioUrl("");
    setJoinStep(isPending ? "confirmed" : "form");
    setJoinModalOpen(true);
  };

  const openRoleEditor = (member: TmaTeamMemberItem) => {
    const isKnownPreset = PRESET_TEAM_ROLES.some(
      (p) => p.key === member.role.toUpperCase() && p.key !== "LEADER"
    );
    setEditingMember(member);
    setRoleError("");
    if (isKnownPreset) {
      setRoleMode("preset");
      setSelectedPresetRole(member.role.toUpperCase());
      setCustomRoleText("");
    } else {
      setRoleMode("custom");
      setSelectedPresetRole("MEMBER");
      setCustomRoleText(member.role);
    }
  };

  const handleSaveHybridRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const finalRole =
      roleMode === "preset" ? selectedPresetRole : customRoleText.trim();
    if (finalRole.length < 2) {
      setRoleError("Rol nomi kamida 2 ta belgidan iborat bo'lishi kerak");
      return;
    }

    setRoleSaving(true);
    setRoleError("");
    try {
      const res = await fetch(`/api/teams/${team.id}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: editingMember.id,
          role: finalRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRoleError(data.error || "Rolni saqlashda xatolik yuz berdi");
        setRoleSaving(false);
        return;
      }

      setMembersList((prev) =>
        prev.map((m) =>
          m.id === editingMember.id ? { ...m, role: finalRole } : m
        )
      );
      setEditingMember(null);
      window.dispatchEvent(
        new CustomEvent("tma:push-notification", {
          detail: {
            title: "Rol yangilandi",
            message: `${editingMember.fullName} uchun yangi rol biriktirildi.`,
          },
        })
      );
      router.refresh();
    } catch {
      setRoleError("Server bilan aloqa uzildi");
    } finally {
      setRoleSaving(false);
    }
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim() || !newProjDesc.trim()) return;
    const created: TeamProjectItem = {
      id: `custom-${Date.now()}`,
      name: newProjName.trim(),
      description: newProjDesc.trim(),
      status: newProjStatus,
      startedAt: newProjDate
        ? new Date(newProjDate).toISOString()
        : new Date().toISOString(),
      imageUrl: newProjImage || null,
      links: newProjLink.trim()
        ? [{ label: "Havola", url: newProjLink.trim() }]
        : [],
    };
    setProjects((prev) => [created, ...prev]);
    setNewProjName("");
    setNewProjDesc("");
    setNewProjLink("");
    setNewProjImage(null);
    setAddProjectOpen(false);
    window.dispatchEvent(
      new CustomEvent("tma:push-notification", {
        detail: {
          title: "Yangi loyiha qo'shildi",
          message: `«${created.name}» jamoa loyihalari ro'yxatiga kiritildi.`,
        },
      })
    );
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError("");

    const resolvedRole =
      joinRoleMode === "preset" ? joinPresetRole : joinCustomRole.trim();
    if (resolvedRole.length < 2) {
      setJoinError("Iltimos, rolni tanlang yoki kamida 2 ta belgili custom rol kiriting.");
      return;
    }
    if (joinNote.trim().length < 5) {
      setJoinError("Iltimos, «Jamoaga qanday amaliy foyda bera olasiz?» savoliga javob yozing.");
      return;
    }

    setJoinSubmitting(true);
    try {
      const res = await fetch(`/api/teams/${team.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: resolvedRole,
          joinNote: joinNote.trim(),
          portfolioUrl: joinPortfolioUrl.trim() || null,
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
      window.dispatchEvent(
        new CustomEvent("tma:push-notification", {
          detail: {
            title: "So'rov yuborildi!",
            message: `«${team.name}» jamoasi sardoriga arizangiz yetkazildi.`,
          },
        })
      );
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

  const canJoin = isStudent && !isAlreadyMember && team.status !== "CLOSED";
  const previewRole = resolveTeamRoleDisplay(
    roleMode === "preset" ? selectedPresetRole : customRoleText || "Jamoa a'zosi",
    false
  );

  const tabs: { key: TeamTabKey; label: string }[] = [
    { key: "members", label: "A'zolar" },
    { key: "projects", label: "Loyihalar" },
    { key: "achievements", label: "Yutuqlar" },
    { key: "contacts", label: "Aloqalar" },
  ];

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-10 space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/teams"
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Jamoalar</span>
        </Link>
      </div>

      {/* 1. Hero Card: 16:9 Banner + Logo + Name + Separated Yo'nalishi & Jamoa haqida */}
      <section className="tma-glass-card rounded-[30px] overflow-hidden">
        <div className="aspect-[16/9] w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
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
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/15 to-transparent" />
        </div>

        <div className="p-5 space-y-4">
          {/* Team Logo (48x48) on the left of Team Name + Leader */}
          <div className="flex items-center gap-3">
            <div
              style={{ width: 48, height: 48 }}
              className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-lg flex-shrink-0 shadow-sm"
            >
              {team.avatarUrl ? (
                <img
                  src={team.avatarUrl}
                  alt={`${team.name} logosi`}
                  className="w-12 h-12 object-cover"
                />
              ) : (
                team.name.charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <h1 className="font-sans text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight truncate">
                {team.name}
              </h1>
              <p className="text-xs font-semibold text-slate-500 inline-flex items-center space-x-1.5 truncate">
                <Crown className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                <span className="truncate">
                  Sardor:{" "}
                  <strong className="text-slate-700">
                    {team.leader.fullName}
                  </strong>
                </span>
              </p>
            </div>
          </div>

          {/* Jamoa haqida (jamoa nomidan so'ng, 2 qatorda, bosish orqali ko'proq o'qish) */}
          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                Jamoa haqida
              </h2>
              {team.description.length > 85 && (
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
              onClick={() => {
                if (team.description.length > 85) setDescExpanded((v) => !v);
              }}
              className={`text-xs sm:text-sm text-slate-600 leading-relaxed ${
                team.description.length > 85 ? "cursor-pointer" : ""
              } ${descExpanded ? "" : "line-clamp-2"}`}
            >
              {team.description}
            </p>
          </div>

          {/* Yo'nalishi (alohida blok: max 1-4 ta, o'rta nuqta bilan) */}
          <div className="pt-3 border-t border-slate-100 space-y-1">
            <h2 className="font-sans text-[10.5px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Yo&apos;nalishi
            </h2>
            <p className="text-xs sm:text-[13px] font-bold text-slate-800 leading-relaxed">
              {Array.from(
                new Set(
                  [
                    ...(team.category ? team.category.split(/[,•|/]/) : []),
                    ...(team.neededRoles ? team.neededRoles.split(/[,•|/]/) : []),
                    ...(team.faculty ? [team.faculty] : []),
                  ]
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              )
                .slice(0, 4)
                .join(" · ") || "TIU Jamoasi"}
            </p>
          </div>

          {/* Jamoa Info Meta Strip: Tashkiliy sanasi | A'zolar | Yutuqlar soni */}
          <div className="grid grid-cols-3 gap-2">
            <div className="tma-neu-chip rounded-2xl p-2.5 text-center">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <Calendar className="w-3 h-3 text-[#2563EB]" />
                <span>Tashkil topgan</span>
              </div>
              <div className="text-xs sm:text-[13px] font-black text-slate-900 mt-1">
                {formatDateDDMMYYYY(team.createdAt)}
              </div>
            </div>

            <div className="tma-neu-chip rounded-2xl p-2.5 text-center">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <Users className="w-3 h-3 text-[#2563EB]" />
                <span>A&apos;zolar</span>
              </div>
              <div className="text-xs sm:text-[13px] font-black text-slate-900 mt-1">
                {membersList.length} nafar
              </div>
            </div>

            <div className="tma-neu-chip rounded-2xl p-2.5 text-center">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-amber-500" />
                <span>Yutuqlar</span>
              </div>
              <div className="text-xs sm:text-[13px] font-black text-slate-900 mt-1">
                {team.achievements.length} ta
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Minimal Underline Tab Bar (Design #1): A'zolar | Loyihalar | Yutuqlar | Aloqalar */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl px-3 pt-1 pb-2.5 border border-white">
        <div
          role="tablist"
          className="grid grid-cols-4 border-b border-slate-200/90"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`relative py-2.5 text-center text-xs sm:text-[13px] transition-colors whitespace-nowrap -mb-px border-b-2 ${
                  active
                    ? "border-slate-900 text-slate-900 font-bold"
                    : "border-transparent text-slate-400 font-medium hover:text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: 2-Column Full-Bleed Portrait Member Cards (Matching Uploaded Reference Image) */}
      {activeTab === "members" && (
        <section className="grid grid-cols-2 gap-3 animate-tma-fade-up">
          {membersList.map((member) => {
            const roleInfo = resolveTeamRoleDisplay(
              member.role,
              member.isLeader
            );
            const showFullRole =
              roleInfo.isTruncated && expandedRoleMemberId === member.id;

            return (
              <article
                key={member.id}
                className="rounded-[28px] p-2 bg-[#eef3fb] border border-white/85 shadow-[10px_10px_22px_rgba(148,163,184,0.42),-9px_-9px_20px_rgba(255,255,255,0.98),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-transform duration-200 hover:-translate-y-0.5 group"
              >
                <div className="relative aspect-[3/4.35] rounded-[21px] overflow-hidden bg-[#1E3A8A] shadow-[inset_3px_3px_8px_rgba(15,23,42,0.22),inset_-2px_-2px_6px_rgba(255,255,255,0.4)] flex flex-col justify-end">
                  {/* Full-Bleed Portrait Background Image */}
                  <Link
                    href={`/tma/talents/${member.userId}`}
                    aria-label={member.fullName}
                    className="absolute inset-0 z-0 block"
                  >
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.fullName}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#1E3A8A] text-white flex items-start justify-center pt-10 text-4xl font-black">
                        {member.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Link>

                  {/* Royal Blue Frosted Shadow Fade over Lower Half of Portrait */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] z-10 bg-gradient-to-t from-[#1E3A8A] via-[#1D4ED8]/88 via-48% to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] z-10 backdrop-blur-[4px]"
                    style={{
                      maskImage:
                        "linear-gradient(to top, black 58%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to top, black 58%, transparent 100%)",
                    }}
                  />

                  {/* Foreground Content Overlay */}
                  <div className="relative z-20 p-2.5 pt-6 space-y-1.5">
                    {/* Name + Green Verified Check */}
                    <Link
                      href={`/tma/talents/${member.userId}`}
                      className="flex items-center gap-1 min-w-0"
                    >
                      <h3 className="text-[13.5px] sm:text-[14.5px] font-black text-white tracking-tight truncate drop-shadow-xs group-hover:text-blue-100 transition-colors">
                        {member.fullName}
                      </h3>
                      <BadgeCheck className="w-4 h-4 flex-shrink-0 text-emerald-400 fill-emerald-400/20" />
                    </Link>

                    {/* Soft Tinted Role Pill directly under name (max 14-16 chars + Full Title on tap) */}
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        title={roleInfo.fullTitle}
                        onClick={() => {
                          if (roleInfo.isTruncated) {
                            setExpandedRoleMemberId((prev) =>
                              prev === member.id ? null : member.id
                            );
                          }
                        }}
                        className={`inline-flex items-center max-w-full px-2.5 py-0.5 rounded-full text-[10px] font-extrabold leading-snug backdrop-blur-md bg-white/18 text-white border border-white/30 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.28)] ${
                          roleInfo.isTruncated ? "cursor-pointer" : "cursor-default"
                        }`}
                      >
                        <span className="truncate">{roleInfo.shortBadge}</span>
                      </button>

                      {isLeader && !member.isLeader && (
                        <button
                          type="button"
                          onClick={() => openRoleEditor(member)}
                          aria-label="Rolni tahrirlash"
                          title="Rolni o'zgartirish"
                          className="w-5 h-5 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center flex-shrink-0 transition-colors"
                        >
                          <Pencil className="w-2.5 h-2.5" />
                        </button>
                      )}

                      {showFullRole && (
                        <div className="w-full mt-1 px-2.5 py-1.5 rounded-xl bg-slate-950/90 text-white text-[10px] font-semibold leading-snug animate-tma-fade-up">
                          {roleInfo.fullTitle}
                        </div>
                      )}
                    </div>

                    {/* Yo'nalishi */}
                    <p className="text-[10.5px] text-blue-100/90 leading-snug line-clamp-2 font-medium">
                      {member.faculty}
                      {member.groupName && member.groupName !== "Biriktirilmagan"
                        ? ` • ${member.groupName}`
                        : ""}
                    </p>

                    {/* Bottom Stats + Neumorphic `>` Profile Link Button */}
                    <div className="pt-1 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2 text-[10.5px] font-bold text-blue-100 min-w-0">
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5 text-blue-200" />
                          <span>{member.gpa > 0 ? member.gpa.toFixed(1) : "—"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-amber-300" />
                          <span>{member.achievementsCount}</span>
                        </span>
                      </div>

                      <Link
                        href={`/tma/talents/${member.userId}`}
                        aria-label={`${member.fullName} profilini ko'rish`}
                        className="w-8 h-7 rounded-full bg-[#eef3fb] hover:bg-white text-[#1D4ED8] shadow-[4px_4px_10px_rgba(15,23,42,0.32),-2px_-2px_6px_rgba(255,255,255,0.45),inset_1px_1px_2px_rgba(255,255,255,0.95)] flex items-center justify-center flex-shrink-0 transition-all active:scale-95"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 2: Loyihalar (Projects) */}
      {activeTab === "projects" && (
        <section className="space-y-3 animate-tma-fade-up">
          {isLeader && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAddProjectOpen(true)}
                className="tma-royal-btn px-3.5 py-2 rounded-2xl text-[11.5px] font-extrabold inline-flex items-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Loyiha qo&apos;shish</span>
              </button>
            </div>
          )}

          {projects.length === 0 ? (
            <div className="tma-glass-card rounded-[26px] p-8 text-center text-xs text-slate-500">
              Hozircha yaratilgan loyihalar kiritilmagan.
            </div>
          ) : (
            projects.map((proj) => {
              const statusMeta = PROJECT_STATUS_META[proj.status];
              return (
                <article
                  key={proj.id}
                  className="tma-glass-card rounded-[26px] overflow-hidden"
                >
                  {/* Optional 16:9 Project Cover Image */}
                  {proj.imageUrl && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                      <img
                        src={proj.imageUrl}
                        alt={proj.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold backdrop-blur-md bg-white/90 ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  )}

                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center flex-shrink-0">
                          <FolderGit2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-[15px] font-black text-slate-900 leading-snug truncate">
                            {proj.name}
                          </h3>
                          <p className="text-[10.5px] font-semibold text-slate-400 inline-flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            <span>
                              Boshlangan: {formatDateDDMMYYYY(proj.startedAt)}
                            </span>
                          </p>
                        </div>
                      </div>

                      {!proj.imageUrl && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold whitespace-nowrap flex-shrink-0 ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {proj.description}
                    </p>

                    {proj.links.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                        {proj.links.map((lnk, idx) => (
                          <a
                            key={idx}
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tma-neu-chip px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-[#1D4ED8] inline-flex items-center space-x-1.5"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>{lnk.label}</span>
                            <ExternalLink className="w-3 h-3 opacity-75" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* TAB 3: Yutuqlar */}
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

      {/* TAB 4: Aloqalar (Telegram Kanal & Guruh yonma-yon + Sardor bilan aloqa) */}
      {activeTab === "contacts" && (
        <section className="space-y-3 animate-tma-fade-up">
          {/* Telegram Kanal va Guruh — 2 ustunda yonma-yon */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={contacts.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tma-glass-card rounded-[22px] p-3.5 flex flex-col justify-between gap-2.5 group min-w-0"
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2AABEE] to-[#229ED9] text-white flex items-center justify-center flex-shrink-0">
                  <Send className="w-4 h-4" />
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-sky-600 block">
                  Telegram Kanal
                </span>
                <div className="text-xs font-black text-slate-900 truncate group-hover:text-[#1D4ED8] mt-0.5">
                  Rasmiy kanal
                </div>
                <div className="text-[10.5px] font-semibold text-slate-500 truncate">
                  {contacts.telegramChannelHandle}
                </div>
              </div>
            </a>

            <a
              href={contacts.telegramGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tma-glass-card rounded-[22px] p-3.5 flex flex-col justify-between gap-2.5 group min-w-0"
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#1D4ED8] block">
                  Telegram Guruh
                </span>
                <div className="text-xs font-black text-slate-900 truncate group-hover:text-[#1D4ED8] mt-0.5">
                  Hamjamiyat
                </div>
                <div className="text-[10.5px] font-semibold text-slate-500 truncate">
                  {contacts.telegramGroupHandle}
                </div>
              </div>
            </a>
          </div>

          {/* Jamoa sardori bilan bog'lanish */}
          <div className="tma-glass-card rounded-[24px] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Jamoa sardori bilan aloqa
              </span>
              <Link
                href={`/tma/talents/${team.leader.id}`}
                className="text-[11px] font-extrabold text-[#1D4ED8] inline-flex items-center gap-0.5 hover:underline"
              >
                <span>Profili</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {contacts.leaderTelegram && (
                <a
                  href={normalizeTelegramUrl(contacts.leaderTelegram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tma-neu-chip rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <Send className="w-4 h-4 text-sky-500" />
                    <span>{contacts.leaderTelegram}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              )}

              {contacts.leaderPhone && (
                <a
                  href={`tel:${contacts.leaderPhone}`}
                  className="tma-neu-chip rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-600" />
                    <span>{contacts.leaderPhone}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </a>
              )}

              {contacts.leaderEmail && (
                <a
                  href={`mailto:${contacts.leaderEmail}`}
                  className="tma-neu-chip rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Mail className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
                    <span className="truncate">{contacts.leaderEmail}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </a>
              )}

              {team.projectUrl && (
                <a
                  href={team.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tma-neu-chip rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Globe className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span className="truncate">{team.projectUrl}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Page Bottom Compact "Qo'shilish" Action */}
      <div className="pt-3 flex flex-col items-center gap-2">
        {isLeader ? (
          <Link
            href="/tma/settings?view=team"
            className="tma-royal-btn px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center space-x-1.5"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Boshqarish (Sardor)</span>
          </Link>
        ) : isAlreadyMember ? (
          <span className="px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold inline-flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Siz ushbu jamoa a&apos;zosisiz</span>
          </span>
        ) : isPending ? (
          <button
            type="button"
            onClick={() => openJoinModal()}
            className="px-5 py-2.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold inline-flex items-center space-x-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>So&apos;rov kutilmoqda</span>
          </button>
        ) : cooldownDaysLeft > 0 ? (
          <div className="text-center space-y-1">
            <span className="px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-extrabold inline-flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Qayta topshirish: {cooldownDaysLeft} kundan so&apos;ng</span>
            </span>
            {lastRejectReason && (
              <p className="text-[10.5px] text-slate-500">
                Sabab: &laquo;{lastRejectReason}&raquo; ({REJECTION_COOLDOWN_DAYS} kunlik tanaffus)
              </p>
            )}
          </div>
        ) : isStudent && activeTeamsCount >= MAX_ACTIVE_TEAMS_PER_STUDENT ? (
          <span className="px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold inline-flex items-center space-x-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>
              Limit: ko&apos;pi bilan {MAX_ACTIVE_TEAMS_PER_STUDENT} ta faol jamoa
            </span>
          </span>
        ) : canJoin ? (
          <button
            type="button"
            onClick={() => openJoinModal()}
            className="tma-royal-btn px-6 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center space-x-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Qo&apos;shilish</span>
          </button>
        ) : !isLoggedIn ? (
          <Link
            href="/tma"
            className="tma-royal-btn px-6 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center space-x-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Qo&apos;shilish</span>
          </Link>
        ) : null}
      </div>

      {/* Add Project Modal (Leader) */}
      {addProjectOpen && (
        <div
          onClick={() => setAddProjectOpen(false)}
          className="fixed inset-0 z-[105] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
        >
          <form
            onSubmit={handleAddProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[28px] p-5 space-y-3.5 animate-tma-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Yangi loyiha qo&apos;shish
              </h3>
              <button
                type="button"
                onClick={() => setAddProjectOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Loyiha nomi *
              </label>
              <input
                type="text"
                required
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="Masalan: TIU Smart Library"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Holati
                </label>
                <select
                  value={newProjStatus}
                  onChange={(e) =>
                    setNewProjStatus(e.target.value as TeamProjectStatus)
                  }
                  className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none"
                >
                  <option value="PROTOTIP">Prototip</option>
                  <option value="ISHGA_TUSHGAN">Ishga tushgan</option>
                  <option value="TADQIQOT">Tadqiqot</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Boshlangan sana
                </label>
                <input
                  type="date"
                  value={newProjDate}
                  onChange={(e) => setNewProjDate(e.target.value)}
                  className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Qisqa tavsifi *
              </label>
              <textarea
                rows={3}
                required
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                placeholder="Loyiha nimani hal qiladi va qanday natija beradi?"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Loyiha rasmi (ixtiyoriy)
              </label>
              {newProjImage ? (
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200">
                  <img
                    src={newProjImage}
                    alt="Loyiha rasmi"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setNewProjImage(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/75 text-white flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="tma-neu-chip w-full py-2.5 px-3.5 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Qurilmadan rasm yuklash (max 1.5 MB)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProjectImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Havola (ixtiyoriy)
              </label>
              <input
                type="url"
                value={newProjLink}
                onChange={(e) => setNewProjLink(e.target.value)}
                placeholder="https://github.com/..."
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAddProjectOpen(false)}
                className="tma-neu-chip py-2.5 rounded-2xl text-xs font-extrabold text-slate-700"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="tma-royal-btn py-2.5 rounded-2xl text-xs font-extrabold"
              >
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Hybrid Role Editor Modal (Strict Preset List + Optional Short Custom Name) */}
      {editingMember && (
        <div
          onClick={() => setEditingMember(null)}
          className="fixed inset-0 z-[105] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
        >
          <form
            onSubmit={handleSaveHybridRole}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[28px] p-5 space-y-4 animate-tma-fade-up"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  A&apos;zo rolini belgilash
                </h3>
                <p className="text-[11px] font-semibold text-slate-500">
                  {editingMember.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {roleError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{roleError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100">
              <button
                type="button"
                onClick={() => setRoleMode("preset")}
                className={`py-2 rounded-xl text-xs font-extrabold transition-all ${
                  roleMode === "preset"
                    ? "bg-white text-[#1D4ED8]"
                    : "text-slate-600"
                }`}
              >
                Tayyor ro&apos;yxat
              </button>
              <button
                type="button"
                onClick={() => setRoleMode("custom")}
                className={`py-2 rounded-xl text-xs font-extrabold transition-all ${
                  roleMode === "custom"
                    ? "bg-white text-[#1D4ED8]"
                    : "text-slate-600"
                }`}
              >
                Qisqa custom nom
              </button>
            </div>

            {roleMode === "preset" ? (
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TEAM_ROLES.filter((r) => r.key !== "LEADER").map(
                  (preset) => {
                    const active = selectedPresetRole === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setSelectedPresetRole(preset.key)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                          active
                            ? "tma-royal-btn"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {preset.fullTitle}
                      </button>
                    );
                  }
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Custom rol nomi (max {MAX_CUSTOM_ROLE_CHARS} belgi)
                </label>
                <input
                  type="text"
                  maxLength={MAX_CUSTOM_ROLE_CHARS}
                  value={customRoleText}
                  onChange={(e) => setCustomRoleText(e.target.value)}
                  placeholder="Masalan: ML Muhandis, Backend Lead..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none"
                />
                <p className="text-[10.5px] text-slate-400">
                  15 belgidan uzun bo&apos;lsa kartada qisqa badge (
                  <strong>{truncateRoleBadge(customRoleText || "Rol nomi")}</strong>)
                  va bosilganda to&apos;liq nom ko&apos;rsatiladi.
                </p>
              </div>
            )}

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500">
                Kartada ko&apos;rinishi:
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${previewRole.pillClassName}`}
              >
                {previewRole.shortBadge}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="tma-neu-chip py-2.5 rounded-2xl text-xs font-extrabold text-slate-700"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={roleSaving}
                className="tma-royal-btn py-2.5 rounded-2xl text-xs font-extrabold disabled:opacity-60"
              >
                {roleSaving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Join Modal */}
      {joinModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-white rounded-[28px] p-5 space-y-4 animate-tma-fade-up">
            {joinStep === "confirmed" ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center">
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
                    chiqish jarayonida.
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

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    Qaysi rolga qo&apos;shilmoqchisiz? *
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100">
                    <button
                      type="button"
                      onClick={() => setJoinRoleMode("preset")}
                      className={`py-1.5 rounded-xl text-[11px] font-extrabold transition-all ${
                        joinRoleMode === "preset"
                          ? "bg-white text-[#1D4ED8]"
                          : "text-slate-600"
                      }`}
                    >
                      Sardor rollari
                    </button>
                    <button
                      type="button"
                      onClick={() => setJoinRoleMode("custom")}
                      className={`py-1.5 rounded-xl text-[11px] font-extrabold transition-all ${
                        joinRoleMode === "custom"
                          ? "bg-white text-[#1D4ED8]"
                          : "text-slate-600"
                      }`}
                    >
                      O&apos;zim kiritaman
                    </button>
                  </div>

                  {joinRoleMode === "preset" ? (
                    <div className="flex flex-wrap gap-1.5">
                      {leaderRoleOptions.map((opt) => {
                        const active = joinPresetRole === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setJoinPresetRole(opt.key)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                              active
                                ? "tma-royal-btn"
                                : "tma-neu-chip text-slate-700"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <input
                        type="text"
                        maxLength={MAX_CUSTOM_ROLE_CHARS}
                        value={joinCustomRole}
                        onChange={(e) => setJoinCustomRole(e.target.value)}
                        placeholder="Masalan: ML Muhandis, Backend Lead..."
                        className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                      />
                      <p className="text-[10px] text-slate-400">
                        Badge ko&apos;rinishi:{" "}
                        <strong>
                          {truncateRoleBadge(joinCustomRole || "Custom rol")}
                        </strong>
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Jamoaga qanday amaliy foyda bera olasiz? *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={joinNote}
                    onChange={(e) => setJoinNote(e.target.value)}
                    placeholder="1–2 jumlada ko'nikmalaringiz va jamoaga qo'sha oladigan hissangizni yozing..."
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    GitHub / Portfolio / Behance havolasi (ixtiyoriy)
                  </label>
                  <input
                    type="url"
                    value={joinPortfolioUrl}
                    onChange={(e) => setJoinPortfolioUrl(e.target.value)}
                    placeholder="https://github.com/... yoki https://behance.net/..."
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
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
