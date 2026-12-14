"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Award,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  GraduationCap,
  ImagePlus,
  Link2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Send,
  Shield,
  Trash2,
  Trophy,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { TmaLanguage } from "@/components/telegram/TelegramProvider";
import {
  TEAM_MEMBER_ROLES,
  TEAM_STATUS_OPTIONS,
  TeamPermissions,
} from "@/lib/team-permissions";
import {
  MAX_ACTIVE_TEAMS_PER_STUDENT,
  REJECT_REASON_PRESETS,
} from "@/lib/team-join-utils";
import { resolveTeamRoleDisplay } from "@/lib/team-roles";

interface MyTeamMember {
  id: string;
  userId: string;
  role: string;
  status: string;
  orderIndex: number;
  joinedAt: string;
  fullName: string;
  avatarUrl: string | null;
  groupName: string;
  faculty: string;
  specialty: string | null;
  totalPoints: number;
  isLeader: boolean;
}

interface MyTeamPendingRequest {
  id: string;
  userId: string;
  role: string;
  status: string;
  joinNote: string | null;
  portfolioUrl?: string | null;
  joinedAt: string;
  fullName: string;
  avatarUrl: string | null;
  groupName: string;
  faculty: string;
  gpa?: number;
  telegram?: string | null;
  approvedAchievementsCount?: number;
  activeTeamsCount?: number;
  totalPoints: number;
}

interface MyTeamAchievement {
  id: string;
  title: string;
  rank: string;
  description: string | null;
  imageUrl: string | null;
  dateAchieved: string;
  createdAt: string;
}

interface MyTeamItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  faculty: string | null;
  avatarUrl: string | null;
  projectUrl: string | null;
  status: string;
  neededRoles: string | null;
  leaderId: string;
  leaderName: string;
  myMemberId: string | null;
  myRole: string;
  achievementsCount: number;
  feedbacksCount: number;
  permissions: TeamPermissions;
  members: MyTeamMember[];
  pendingRequests: MyTeamPendingRequest[];
  achievements: MyTeamAchievement[];
}

interface CandidateStudent {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  groupName: string;
  faculty: string;
  specialty: string | null;
  totalPoints: number;
}

type DetailTab = "members" | "achievements";

function getRoleLabel(role: string, lang: TmaLanguage): string {
  if (role === "LEADER") return lang === "ru" ? "Капитан" : "Sardor";
  const found = TEAM_MEMBER_ROLES.find((r) => r.value === role);
  if (found) return lang === "ru" ? found.labelRu : found.labelUz;
  return role;
}

function getStatusLabel(status: string, lang: TmaLanguage): string {
  const found = TEAM_STATUS_OPTIONS.find((s) => s.value === status);
  if (found) return lang === "ru" ? found.labelRu : found.labelUz;
  return status;
}

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

function toInputDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export default function TmaMyTeamSection({
  lang,
  onBack,
}: {
  lang: TmaLanguage;
  onBack: () => void;
}) {
  const [teams, setTeams] = useState<MyTeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  // null = show joined teams cards list; string = opened team card detail
  const [openedTeamId, setOpenedTeamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>("members");
  const [busyKey, setBusyKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Edit Team Settings Modal (Banner, Name, Description, Category, Status, Roles, Link)
  const [editTeamOpen, setEditTeamOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editStatus, setEditStatus] = useState("RECRUITING");
  const [editNeededRoles, setEditNeededRoles] = useState("");
  const [editProjectUrl, setEditProjectUrl] = useState("");
  const [editBannerUrl, setEditBannerUrl] = useState("");

  // Add Member Search Modal
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [candidateQuery, setCandidateQuery] = useState("");
  const [candidates, setCandidates] = useState<CandidateStudent[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState("MEMBER");

  // Strict Leader Transfer Confirmation Modal
  const [transferTarget, setTransferTarget] = useState<{
    userId: string;
    fullName: string;
  } | null>(null);
  const [transferConfirmed, setTransferConfirmed] = useState(false);

  // Add / Edit Team Achievement Post Modal
  const [achModalOpen, setAchModalOpen] = useState(false);
  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState("");
  const [achRank, setAchRank] = useState("1-o'rin");
  const [achDate, setAchDate] = useState(toInputDate());
  const [achDescription, setAchDescription] = useState("");
  const [achImageUrl, setAchImageUrl] = useState("");

  const isRu = lang === "ru";

  const loadTeams = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/teams/my");
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            (isRu ? "Ошибка загрузки команд" : "Jamoalarni yuklashda xatolik")
        );
        setLoading(false);
        return;
      }
      const list: MyTeamItem[] = Array.isArray(data.teams) ? data.teams : [];
      setTeams(list);
      setOpenedTeamId((prev) =>
        prev && list.some((t) => t.id === prev) ? prev : null
      );
    } catch {
      setErrorMsg(isRu ? "Нет связи с сервером" : "Server bilan aloqa uzildi");
    } finally {
      setLoading(false);
    }
  }, [isRu]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const activeTeam =
    (openedTeamId && teams.find((t) => t.id === openedTeamId)) || null;

  const openTeamEditModal = (team: MyTeamItem) => {
    setEditName(team.name);
    setEditDescription(team.description);
    setEditCategory(team.category);
    setEditStatus(team.status || "RECRUITING");
    setEditNeededRoles(team.neededRoles || "");
    setEditProjectUrl(team.projectUrl || "");
    setEditBannerUrl(team.avatarUrl || "");
    setErrorMsg("");
    setEditTeamOpen(true);
  };

  const handleBannerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg(
        isRu ? "Выберите изображение (JPG, PNG, WebP)" : "Faqat rasm faylini tanlang"
      );
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setErrorMsg(
        isRu ? "Размер файла не более 1.5 МБ" : "Rasm hajmi 1.5 MB dan oshmasin"
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditBannerUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveTeamSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeam) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey("save-settings");
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          description: editDescription,
          category: editCategory,
          status: editStatus,
          neededRoles: editNeededRoles,
          projectUrl: editProjectUrl,
          avatarUrl: editBannerUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sozlamalarni saqlashda xatolik");
        return;
      }
      setEditTeamOpen(false);
      setSuccessMsg(
        isRu
          ? "Настройки команды сохранены!"
          : "Jamoa ma'lumotlari va banneri saqlandi!"
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  // Search candidates when Add Member modal is open
  const fetchCandidates = useCallback(
    async (teamId: string, q: string) => {
      setCandidatesLoading(true);
      try {
        const res = await fetch(
          `/api/teams/${teamId}/candidates?q=${encodeURIComponent(q)}`
        );
        const data = await res.json();
        if (res.ok && Array.isArray(data.candidates)) {
          setCandidates(data.candidates);
        }
      } catch {
        // Ignore transient search errors
      } finally {
        setCandidatesLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!addMemberOpen || !activeTeam) return;
    const timer = setTimeout(() => {
      fetchCandidates(activeTeam.id, candidateQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [addMemberOpen, activeTeam, candidateQuery, fetchCandidates]);

  const handleAddCandidate = async (candidate: CandidateStudent) => {
    if (!activeTeam) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`add-${candidate.userId}`);
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: candidate.userId,
          role: newMemberRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "A'zo qo'shishda xatolik");
        return;
      }
      setSuccessMsg(
        isRu
          ? `${candidate.fullName} добавлен(а) в команду!`
          : `${candidate.fullName} jamoaga qo'shildi!`
      );
      setCandidates((prev) =>
        prev.filter((c) => c.userId !== candidate.userId)
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const [rejectingReqId, setRejectingReqId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState(
    REJECT_REASON_PRESETS[0]
  );

  const handleRequestAction = async (
    memberId: string,
    status: "ACCEPTED" | "REJECTED",
    rejectReason?: string
  ) => {
    if (!activeTeam) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`req-${memberId}`);
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId,
          status,
          rejectReason: status === "REJECTED" ? rejectReason : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Xatolik yuz berdi");
        return;
      }
      setRejectingReqId(null);
      setSuccessMsg(
        status === "ACCEPTED"
          ? isRu
            ? "Участник принят"
            : "Talaba jamoaga qabul qilindi!"
          : isRu
          ? "Заявка отклонена"
          : "So'rov sabab bilan rad etildi (7 kunlik tanaffus)"
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleRoleChange = async (memberId: string, role: string) => {
    if (!activeTeam) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`role-${memberId}`);
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Rolni o'zgartirishda xatolik");
        return;
      }
      setSuccessMsg(isRu ? "Роль обновлена" : "A'zo roli yangilandi");
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!activeTeam) return;
    const confirmed = window.confirm(
      isRu
        ? `Удалить ${memberName} из команды?`
        : `${memberName} ni jamoadan olib tashlaysizmi?`
    );
    if (!confirmed) return;

    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`remove-${memberId}`);
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}/members`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "A'zoni chiqarishda xatolik");
        return;
      }
      setSuccessMsg(
        isRu ? "Участник удалён" : `${memberName} jamoadan olib tashlandi`
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleConfirmTransferLeader = async () => {
    if (!activeTeam || !transferTarget || !transferConfirmed) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey("transfer-leader");
    try {
      const res = await fetch(`/api/teams/${activeTeam.id}/transfer-leader`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newLeaderUserId: transferTarget.userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sardorlikni topshirishda xatolik");
        return;
      }
      setSuccessMsg(
        isRu
          ? `Все права капитана переданы ${transferTarget.fullName}!`
          : `Barcha sardorlik huquqlari ${transferTarget.fullName} ga to'liq o'tkazildi!`
      );
      setTransferTarget(null);
      setTransferConfirmed(false);
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleLeaveTeam = async (team: MyTeamItem) => {
    if (!team.permissions.canLeaveTeam) {
      setErrorMsg(
        team.permissions.leaveBlockedReason ||
          "Hozircha jamoadan chiqa olmaysiz"
      );
      return;
    }
    const isPending = team.permissions.isPending;
    const confirmed = window.confirm(
      isPending
        ? isRu
          ? `Отменить заявку в "${team.name}"?`
          : `"${team.name}" jamoasiga yuborilgan so'rovni bekor qilasizmi?`
        : isRu
        ? `Выйти из команды "${team.name}"?`
        : `"${team.name}" jamoasidan chiqishni tasdiqlaysizmi?`
    );
    if (!confirmed) return;

    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`leave-${team.id}`);
    try {
      const res = await fetch(`/api/teams/${team.id}/members`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Jamoadan chiqishda xatolik");
        return;
      }
      setOpenedTeamId(null);
      setSuccessMsg(
        isPending
          ? isRu
            ? "Заявка отменена"
            : "So'rov bekor qilindi"
          : isRu
          ? "Вы вышли из команды"
          : "Jamoadan chiqdingiz"
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  // Achievements CRUD handlers
  const openAddAchievementModal = () => {
    setEditingAchId(null);
    setAchTitle("");
    setAchRank("1-o'rin");
    setAchDate(toInputDate());
    setAchDescription("");
    setAchImageUrl("");
    setErrorMsg("");
    setAchModalOpen(true);
  };

  const openEditAchievementModal = (ach: MyTeamAchievement) => {
    setEditingAchId(ach.id);
    setAchTitle(ach.title);
    setAchRank(ach.rank);
    setAchDate(toInputDate(ach.dateAchieved));
    setAchDescription(ach.description || "");
    setAchImageUrl(ach.imageUrl || "");
    setErrorMsg("");
    setAchModalOpen(true);
  };

  const handleAchFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg(isRu ? "Выберите изображение" : "Faqat rasm faylini tanlang");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setErrorMsg(
        isRu ? "Размер файла не более 1.5 МБ" : "Rasm hajmi 1.5 MB dan oshmasin"
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAchImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeam || !achTitle.trim()) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey("save-ach");
    try {
      const url = editingAchId
        ? `/api/teams/${activeTeam.id}/achievements/${editingAchId}`
        : `/api/teams/${activeTeam.id}/achievements`;
      const method = editingAchId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: achTitle.trim(),
          rank: achRank.trim() || "Jamoa yutug'i",
          description: achDescription.trim(),
          imageUrl: achImageUrl.trim(),
          dateAchieved: achDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Yutuqni saqlashda xatolik");
        return;
      }
      setAchModalOpen(false);
      setSuccessMsg(
        editingAchId
          ? isRu
            ? "Достижение обновлено!"
            : "Yutuq muvaffaqiyatli tahrirlandi!"
          : isRu
          ? "Достижение добавлено!"
          : "Yangi yutuq qo'shildi!"
      );
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleDeleteAchievement = async (ach: MyTeamAchievement) => {
    if (!activeTeam) return;
    const confirmed = window.confirm(
      isRu
        ? `Удалить достижение "${ach.title}"?`
        : `"${ach.title}" yutug'ini o'chirasizmi?`
    );
    if (!confirmed) return;

    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey(`del-ach-${ach.id}`);
    try {
      const res = await fetch(
        `/api/teams/${activeTeam.id}/achievements/${ach.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Yutuqni o'chirishda xatolik");
        return;
      }
      setSuccessMsg(isRu ? "Достижение удалено" : "Yutuq o'chirildi");
      await loadTeams();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  // =========================================================================
  // VIEW 2: OPENED TEAM DETAIL & MANAGEMENT CARD
  // =========================================================================
  if (activeTeam) {
    const canManage = activeTeam.permissions.canEditSettings;

    return (
      <div
        key={`team-detail-${activeTeam.id}`}
        className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setOpenedTeamId(null);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isRu ? "Мои команды" : "Guruhlarim"}</span>
          </button>

          <Link
            href={`/tma/teams/${activeTeam.id}`}
            className="tma-neu-chip px-3 py-2 rounded-2xl text-[11px] font-extrabold text-slate-700 hover:text-[#1D4ED8] inline-flex items-center space-x-1"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>{isRu ? "Оммавий sahifa" : "Ommaviy sahifa"}</span>
          </Link>
        </div>

        {/* Feedback alerts */}
        {errorMsg && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Team Hero Banner & Identity Card */}
        <section className="tma-glass-card rounded-[28px] overflow-hidden">
          {/* Full-width Team Banner */}
          <div className="h-36 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
            {activeTeam.avatarUrl ? (
              <img
                src={activeTeam.avatarUrl}
                alt={activeTeam.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-10 right-4 w-40 h-40 rounded-full bg-blue-300/20 blur-2xl" />
              </>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />

            {/* Top-left Role Pill */}
            <div className="absolute top-3 left-3">
              {activeTeam.permissions.isLeader ? (
                <span className="tma-royal-btn px-2.5 py-1 rounded-full text-[10.5px] font-extrabold inline-flex items-center space-x-1 shadow-md">
                  <Crown className="w-3 h-3" />
                  <span>{isRu ? "Капитан" : "Sardor"}</span>
                </span>
              ) : activeTeam.permissions.isPending ? (
                <span className="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-amber-400/95 text-slate-900 inline-flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{isRu ? "Ожидание" : "Kutilmoqda"}</span>
                </span>
              ) : (
                <span className="tma-chip-dark px-2.5 py-1 rounded-full text-[10.5px] font-extrabold inline-flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-blue-300" />
                  <span>{getRoleLabel(activeTeam.myRole, lang)}</span>
                </span>
              )}
            </div>

            {/* Top-Right Sardor Banner/Info Edit Button */}
            {canManage && (
              <button
                type="button"
                onClick={() => openTeamEditModal(activeTeam)}
                aria-label="Jamoa banneri va ma'lumotlarini tahrirlash"
                className="absolute top-3 right-3 px-2.5 py-1.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-[#1D4ED8] text-[10.5px] font-extrabold inline-flex items-center space-x-1 shadow-md transition-all"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{isRu ? "Изменить" : "Tahrirlash"}</span>
              </button>
            )}

            {/* Bottom-Right Glassmorphism Category Pill */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
              className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl border border-white/25 text-[10.5px] font-bold text-white max-w-[65%] truncate"
            >
              {activeTeam.category}
            </div>
          </div>

          {/* Team Body */}
          <div className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-sans text-lg font-extrabold text-slate-900 tracking-tight">
                  {activeTeam.name}
                </h1>
                <p className="text-[11px] font-bold text-[#1D4ED8]">
                  {getStatusLabel(activeTeam.status, lang)} •{" "}
                  {activeTeam.members.length} {isRu ? "участ." : "a'zo"} •{" "}
                  {activeTeam.achievements.length} {isRu ? "достиж." : "yutuq"}
                </p>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => openTeamEditModal(activeTeam)}
                  aria-label="Jamoani tahrirlash"
                  className="tma-neu-chip w-8 h-8 rounded-xl flex items-center justify-center text-[#1D4ED8] flex-shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {activeTeam.description}
            </p>

            {activeTeam.neededRoles && (
              <div className="text-[11px] text-slate-600 bg-slate-50/90 rounded-xl px-3 py-2 border border-slate-100">
                <span className="font-extrabold text-slate-800">
                  {isRu ? "Нужные роли: " : "Kerakli rollar: "}
                </span>
                {activeTeam.neededRoles}
              </div>
            )}
          </div>
        </section>

        {/* Pending View */}
        {activeTeam.permissions.isPending ? (
          <div className="tma-glass-card rounded-[24px] p-4 space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              {isRu
                ? "Ваша заявка отправлена капитану команды. После одобрения откроется полный доступ."
                : "Sizning a'zolik so'rovingiz jamoa sardoriga yuborilgan. Tasdiqlangach, jamoa tarkibiga qo'shilasiz."}
            </p>
            <button
              type="button"
              disabled={busyKey === `leave-${activeTeam.id}`}
              onClick={() => handleLeaveTeam(activeTeam)}
              className="w-full py-2.5 px-4 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-extrabold text-xs flex items-center justify-center space-x-1.5"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isRu ? "Отменить заявку" : "So'rovni bekor qilish"}</span>
            </button>
          </div>
        ) : (
          <>
            {/* 2-Tab Switcher: A'zolar | Yutuqlar */}
            <div className="tma-glass-card p-1.5 rounded-2xl grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("members")}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all ${
                  activeTab === "members"
                    ? "tma-royal-btn"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{isRu ? "Участники" : "A'zolar"}</span>
                {canManage && activeTeam.pendingRequests.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9.5px] font-black">
                    {activeTeam.pendingRequests.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("achievements")}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all ${
                  activeTab === "achievements"
                    ? "tma-royal-btn"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Trophy className="w-4 h-4" />
                <span>{isRu ? "Достижения" : "Yutuqlar"}</span>
                <span className="text-[10.5px] opacity-80">
                  ({activeTeam.achievements.length})
                </span>
              </button>
            </div>

            {/* ============================================================= */}
            {/* TAB 1: MEMBERS (with + Add Member Search Button in Top-Right) */}
            {/* ============================================================= */}
            {activeTab === "members" && (
              <div className="space-y-3.5">
                {/* Pending Join Requests (Sardor only) */}
                {canManage && activeTeam.pendingRequests.length > 0 && (
                  <section className="tma-glass-card rounded-[24px] p-4 space-y-2.5 border border-blue-200/70">
                    <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {isRu
                          ? `Новые заявки (${activeTeam.pendingRequests.length})`
                          : `Yangi so'rovlar (${activeTeam.pendingRequests.length})`}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {activeTeam.pendingRequests.map((req) => {
                        const roleInfo = resolveTeamRoleDisplay(req.role, false);
                        const tgHandle = req.telegram
                          ? req.telegram.trim().replace(/^@/, "")
                          : "";
                        const tgHref = tgHandle
                          ? tgHandle.startsWith("http")
                            ? tgHandle
                            : `https://t.me/${tgHandle}`
                          : null;
                        const isRejectOpen = rejectingReqId === req.id;

                        return (
                          <div
                            key={req.id}
                            className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2.5"
                          >
                            {/* Header: Avatar, Name, Requested Role Pill, Profile Link */}
                            <div className="flex items-center justify-between gap-2">
                              <Link
                                href={`/tma/talents/${req.userId}`}
                                className="flex items-center space-x-2.5 min-w-0 group"
                              >
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
                                  {req.avatarUrl ? (
                                    <img
                                      src={req.avatarUrl}
                                      alt={req.fullName}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    req.fullName.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div className="min-w-0 space-y-0.5">
                                  <div className="text-xs font-extrabold text-slate-900 truncate group-hover:text-[#1D4ED8]">
                                    {req.fullName}
                                  </div>
                                  <span
                                    title={roleInfo.fullTitle}
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${roleInfo.pillClassName}`}
                                  >
                                    {roleInfo.shortBadge}
                                  </span>
                                </div>
                              </Link>

                              <Link
                                href={`/tma/talents/${req.userId}`}
                                className="px-2.5 py-1 rounded-full bg-white border border-blue-200 text-[10px] font-extrabold text-[#1D4ED8] flex-shrink-0"
                              >
                                {isRu ? "Профиль" : "Profil"}
                              </Link>
                            </div>

                            {/* Automatic Candidate Screening Strip: GPA, Fakultet, Guruh, Yutuqlar, Boshqa jamoalar */}
                            <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                              <div className="bg-white/90 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                                <span className="text-slate-500 inline-flex items-center gap-1">
                                  <GraduationCap className="w-3 h-3 text-[#2563EB]" />
                                  <span>GPA</span>
                                </span>
                                <span className="font-black text-slate-900">
                                  {req.gpa && req.gpa > 0
                                    ? req.gpa.toFixed(2)
                                    : "—"}
                                </span>
                              </div>

                              <div className="bg-white/90 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                                <span className="text-slate-500 inline-flex items-center gap-1">
                                  <Award className="w-3 h-3 text-amber-500" />
                                  <span>Yutuqlar</span>
                                </span>
                                <span className="font-black text-slate-900">
                                  {req.approvedAchievementsCount ?? 0} ta
                                </span>
                              </div>

                              <div className="bg-white/90 rounded-xl px-2.5 py-1.5 truncate text-slate-700 font-semibold">
                                {req.faculty || "TIU"}
                                {req.groupName ? ` • ${req.groupName}` : ""}
                              </div>

                              <div className="bg-white/90 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                                <span className="text-slate-500 inline-flex items-center gap-1">
                                  <Users className="w-3 h-3 text-indigo-500" />
                                  <span>Jamoalar</span>
                                </span>
                                <span className="font-black text-slate-900">
                                  {req.activeTeamsCount ?? 0} /{" "}
                                  {MAX_ACTIVE_TEAMS_PER_STUDENT}
                                </span>
                              </div>
                            </div>

                            {/* Motivation & Portfolio Link */}
                            {req.joinNote && (
                              <p className="text-[11px] text-slate-700 bg-white rounded-xl px-3 py-2 leading-relaxed">
                                &ldquo;{req.joinNote}&rdquo;
                              </p>
                            )}

                            {req.portfolioUrl && (
                              <a
                                href={req.portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-blue-100 text-[10.5px] font-extrabold text-[#1D4ED8] hover:underline max-w-full truncate"
                              >
                                <Link2 className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">
                                  Portfolio / GitHub havola
                                </span>
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              </a>
                            )}

                            {/* 3 Action Buttons: Qabul qilish | Telegramda yozish | Rad etish */}
                            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                              <button
                                type="button"
                                disabled={busyKey === `req-${req.id}`}
                                onClick={() =>
                                  handleRequestAction(req.id, "ACCEPTED")
                                }
                                className="tma-royal-btn py-2 px-2 rounded-xl text-[10.5px] font-extrabold inline-flex items-center justify-center space-x-1"
                              >
                                <Check className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="truncate">
                                  {isRu ? "Принять" : "Qabul qilish"}
                                </span>
                              </button>

                              {tgHref ? (
                                <a
                                  href={tgHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[10.5px] font-extrabold inline-flex items-center justify-center space-x-1"
                                >
                                  <Send className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">Telegram</span>
                                </a>
                              ) : (
                                <Link
                                  href={`/tma/talents/${req.userId}`}
                                  className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[10.5px] font-extrabold inline-flex items-center justify-center space-x-1"
                                >
                                  <Send className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">Aloqa</span>
                                </Link>
                              )}

                              <button
                                type="button"
                                disabled={busyKey === `req-${req.id}`}
                                onClick={() => {
                                  if (isRejectOpen) {
                                    setRejectingReqId(null);
                                  } else {
                                    setRejectReasonInput(
                                      REJECT_REASON_PRESETS[0]
                                    );
                                    setRejectingReqId(req.id);
                                  }
                                }}
                                className="py-2 px-2 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-[10.5px] font-extrabold inline-flex items-center justify-center space-x-1"
                              >
                                <X className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="truncate">
                                  {isRu ? "Отклонить" : "Rad etish"}
                                </span>
                              </button>
                            </div>

                            {/* Inline Reject Reason Picker (with short reason) */}
                            {isRejectOpen && (
                              <div className="p-3 rounded-2xl bg-white border border-red-200 space-y-2 animate-tma-fade-up">
                                <span className="text-[10.5px] font-extrabold text-red-700 block">
                                  Rad etish sababini tanlang yoki yozing:
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {REJECT_REASON_PRESETS.map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() =>
                                        setRejectReasonInput(preset)
                                      }
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                                        rejectReasonInput === preset
                                          ? "bg-red-600 text-white"
                                          : "bg-red-50 text-red-700 hover:bg-red-100"
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  ))}
                                </div>
                                <input
                                  type="text"
                                  value={rejectReasonInput}
                                  onChange={(e) =>
                                    setRejectReasonInput(e.target.value)
                                  }
                                  placeholder="Qisqa sabab..."
                                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-800 focus:outline-none"
                                />
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setRejectingReqId(null)}
                                    className="py-1.5 rounded-xl bg-slate-100 text-slate-600 text-[10.5px] font-extrabold"
                                  >
                                    Bekor qilish
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyKey === `req-${req.id}`}
                                    onClick={() =>
                                      handleRequestAction(
                                        req.id,
                                        "REJECTED",
                                        rejectReasonInput.trim() ||
                                          "Bu rol hozir band"
                                      )
                                    }
                                    className="py-1.5 rounded-xl bg-red-600 text-white text-[10.5px] font-extrabold"
                                  >
                                    Tasdiqlash
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Members List Card */}
                <section className="tma-glass-card rounded-[26px] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      {isRu ? "Список участников" : "Jamoa a'zolari"} (
                      {activeTeam.members.length})
                    </h3>

                    {/* Top-right + Button for Sardor to add member via Search */}
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => {
                          setCandidateQuery("");
                          setNewMemberRole("MEMBER");
                          setAddMemberOpen(true);
                        }}
                        aria-label="Yangi a'zo qo'shish"
                        className="tma-royal-btn w-8 h-8 rounded-full flex items-center justify-center shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {activeTeam.members.map((member) => (
                      <div
                        key={member.id}
                        className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/tma/talents/${member.userId}`}
                            className="flex items-center space-x-2.5 min-w-0 group"
                          >
                            <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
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
                              <div className="text-xs font-extrabold text-slate-900 truncate group-hover:text-[#1D4ED8] flex items-center space-x-1">
                                <span className="truncate">
                                  {member.fullName}
                                </span>
                                {member.isLeader && (
                                  <Crown className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                                )}
                              </div>
                              <div className="text-[10.5px] text-slate-500 truncate">
                                {member.groupName || member.faculty} •{" "}
                                {member.totalPoints} {isRu ? "б." : "ball"}
                              </div>
                            </div>
                          </Link>

                          {member.isLeader ? (
                            <span className="tma-royal-btn px-2.5 py-1 rounded-full text-[10px] font-extrabold flex-shrink-0">
                              {isRu ? "Капитан" : "Sardor"}
                            </span>
                          ) : (
                            <span className="tma-neu-chip px-2.5 py-1 rounded-full text-[10px] font-extrabold text-slate-700 flex-shrink-0">
                              {getRoleLabel(member.role, lang)}
                            </span>
                          )}
                        </div>

                        {/* Sardor Controls: Role, Transfer Captaincy, Remove */}
                        {canManage && !member.isLeader && (
                          <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-1.5">
                            <select
                              value={
                                TEAM_MEMBER_ROLES.some(
                                  (r) => r.value === member.role
                                )
                                  ? member.role
                                  : "MEMBER"
                              }
                              disabled={busyKey === `role-${member.id}`}
                              onChange={(e) =>
                                handleRoleChange(member.id, e.target.value)
                              }
                              className="tma-neu-input flex-1 min-w-[115px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none"
                            >
                              {TEAM_MEMBER_ROLES.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {isRu ? opt.labelRu : opt.labelUz}
                                </option>
                              ))}
                            </select>

                            {activeTeam.permissions.canTransferLeadership && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTransferConfirmed(false);
                                  setTransferTarget({
                                    userId: member.userId,
                                    fullName: member.fullName,
                                  });
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-[10.5px] font-extrabold inline-flex items-center space-x-1"
                              >
                                <Crown className="w-3 h-3" />
                                <span>
                                  {isRu ? "Сделать капитаном" : "Sardor qilish"}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={busyKey === `remove-${member.id}`}
                              onClick={() =>
                                handleRemoveMember(member.id, member.fullName)
                              }
                              aria-label="Jamoadan olib tashlash"
                              className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ============================================================= */}
            {/* TAB 2: TEAM ACHIEVEMENTS POSTS (+ Add, Edit, Delete, Date)    */}
            {/* ============================================================= */}
            {activeTab === "achievements" && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {isRu ? "Достижения команды" : "Jamoa yutuqlari"} (
                    {activeTeam.achievements.length})
                  </h3>

                  {/* + Button to add Achievement Post (Sardor only) */}
                  {canManage && (
                    <button
                      type="button"
                      onClick={openAddAchievementModal}
                      className="tma-royal-btn px-3 py-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center space-x-1 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isRu ? "Добавить" : "Yutuq qo'shish"}</span>
                    </button>
                  )}
                </div>

                {activeTeam.achievements.length === 0 ? (
                  <div className="tma-glass-card rounded-[26px] p-8 text-center space-y-2.5">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                      <Trophy className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-slate-500">
                      {isRu
                        ? "Пока нет добавленных достижений команды."
                        : "Hozircha jamoa yutuqlari kiritilmagan."}
                    </p>
                    {canManage && (
                      <button
                        type="button"
                        onClick={openAddAchievementModal}
                        className="tma-royal-btn px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {isRu ? "Добавить первый пост" : "Birinchi yutuqni qo'shish"}
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {activeTeam.achievements.map((ach) => (
                      <article
                        key={ach.id}
                        className="tma-glass-card rounded-[26px] overflow-hidden"
                      >
                        {/* Post Photo on Top */}
                        {ach.imageUrl && (
                          <div className="w-full max-h-60 overflow-hidden bg-slate-100">
                            <img
                              src={ach.imageUrl}
                              alt={ach.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Post Body Below Photo */}
                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center space-x-1">
                                <Trophy className="w-3 h-3 text-amber-300" />
                                <span>{ach.rank}</span>
                              </span>
                              <span className="text-[10.5px] font-semibold text-slate-400 inline-flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>
                                  {formatDateDDMMYYYY(ach.dateAchieved)}
                                </span>
                              </span>
                            </div>

                            {/* Edit & Delete buttons for Sardor */}
                            {canManage && (
                              <div className="flex items-center space-x-1 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditAchievementModal(ach)}
                                  aria-label="Yutuqni tahrirlash"
                                  className="p-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8]"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `del-ach-${ach.id}`}
                                  onClick={() => handleDeleteAchievement(ach)}
                                  aria-label="Yutuqni o'chirish"
                                  className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          <h4 className="font-sans text-sm font-extrabold text-slate-900">
                            {ach.title}
                          </h4>

                          {ach.description && (
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                              {ach.description}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Leave Team Footer */}
            <div className="tma-glass-card rounded-[24px] p-3.5">
              {activeTeam.permissions.leaveBlockedReason ? (
                <div className="flex items-start space-x-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-2xl p-3 font-semibold">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                  <span>{activeTeam.permissions.leaveBlockedReason}</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busyKey === `leave-${activeTeam.id}`}
                  onClick={() => handleLeaveTeam(activeTeam)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-extrabold text-xs flex items-center justify-center space-x-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isRu ? "Выйти из команды" : "Jamoadan chiqish"}</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* ================================================================= */}
        {/* MODAL 1: EDIT TEAM BANNER & SETTINGS (Sardor)                     */}
        {/* ================================================================= */}
        {editTeamOpen && (
          <div className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
            <form
              onSubmit={handleSaveTeamSettings}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white rounded-[28px] p-5 space-y-3.5 shadow-2xl animate-tma-fade-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-sm font-black text-slate-900">
                  {isRu ? "Редактировать команду" : "Jamoani tahrirlash"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditTeamOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Banner Preview & Upload */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Баннер команды" : "Jamoa banneri"}
                </label>
                <div className="h-28 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#0F172A] relative">
                  {editBannerUrl ? (
                    <img
                      src={editBannerUrl}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/70 text-xs font-bold">
                      Banner rasmi
                    </div>
                  )}
                </div>
                <label className="tma-neu-chip w-full py-2 px-3 rounded-xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {isRu ? "Загрузить новый баннер" : "Yangi banner yuklash"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Название команды *" : "Jamoa sarlavhaviy nomi *"}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {isRu ? "Направление *" : "Yo'nalish *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {isRu ? "Статус" : "Qabul holati"}
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                  >
                    {TEAM_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isRu ? opt.labelRu : opt.labelUz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "О команде *" : "Jamoa haqidagi matn *"}
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Нужные роли" : "Kerakli rollar"}
                </label>
                <input
                  type="text"
                  value={editNeededRoles}
                  onChange={(e) => setEditNeededRoles(e.target.value)}
                  placeholder="Frontend, UI/UX, AI..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={busyKey === "save-settings"}
                className="tma-royal-btn w-full py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>
                  {busyKey === "save-settings"
                    ? isRu
                      ? "Сохранение..."
                      : "Saqlanmoqda..."
                    : isRu
                    ? "Сохранить"
                    : "Saqlash"}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* ================================================================= */}
        {/* MODAL 2: ADD MEMBER VIA SEARCH LABEL (Sardor)                     */}
        {/* ================================================================= */}
        {addMemberOpen && (
          <div className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
            <div className="w-full max-w-md max-h-[85vh] flex flex-col bg-white rounded-[28px] p-5 space-y-3.5 shadow-2xl animate-tma-fade-up">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-sm font-black text-slate-900 inline-flex items-center space-x-1.5">
                  <UserPlus className="w-4 h-4 text-[#2563EB]" />
                  <span>
                    {isRu ? "Добавить участника" : "Jamoaga a'zo qo'shish"}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setAddMemberOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Label */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={candidateQuery}
                  onChange={(e) => setCandidateQuery(e.target.value)}
                  placeholder={
                    isRu
                      ? "Поиск по имени, группе или факультету..."
                      : "Ism, guruh yoki fakultet bo'yicha qidirish..."
                  }
                  className="tma-neu-input w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                />
              </div>

              {/* Role to assign on add */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-600">
                  {isRu ? "Роль участника:" : "Beriladigan rol:"}
                </span>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value)}
                  className="tma-neu-input px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none"
                >
                  {TEAM_MEMBER_ROLES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isRu ? opt.labelRu : opt.labelUz}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Results */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 min-h-[160px] max-h-[320px]">
                {candidatesLoading ? (
                  <p className="text-center text-xs text-slate-400 py-6">
                    {isRu ? "Поиск..." : "Qidirilmoqda..."}
                  </p>
                ) : candidates.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-6">
                    {isRu ? "Студенты не найдены" : "Talaba topilmadi"}
                  </p>
                ) : (
                  candidates.map((cand) => (
                    <div
                      key={cand.userId}
                      className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
                          {cand.avatarUrl ? (
                            <img
                              src={cand.avatarUrl}
                              alt={cand.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            cand.fullName.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-900 truncate">
                            {cand.fullName}
                          </div>
                          <div className="text-[10.5px] text-slate-500 truncate">
                            {cand.groupName} • {cand.totalPoints}{" "}
                            {isRu ? "б." : "ball"}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyKey === `add-${cand.userId}`}
                        onClick={() => handleAddCandidate(cand)}
                        className="tma-royal-btn px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex-shrink-0"
                      >
                        {busyKey === `add-${cand.userId}`
                          ? "..."
                          : isRu
                          ? "Добавить"
                          : "Qo'shish"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* MODAL 3: STRICT CONFIRMATION FOR LEADERSHIP TRANSFER              */}
        {/* ================================================================= */}
        {transferTarget && (
          <div className="fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-[28px] p-5 space-y-4 shadow-2xl animate-tma-fade-up">
              <div className="flex items-center space-x-2.5 text-amber-600">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-black text-slate-900">
                    {isRu
                      ? "Передача прав капитана"
                      : "Sardorlikni topshirish"}
                  </h3>
                  <p className="text-[11px] font-semibold text-amber-700">
                    {isRu ? "Требуется строгое подтверждение" : "Qat'iy tasdiqlash talab etiladi"}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-red-50/80 border border-red-200/80 text-xs text-red-900 leading-relaxed">
                {isRu ? (
                  <>
                    Вы передаёте <strong>все права капитана</strong> участнику{" "}
                    <strong>{transferTarget.fullName}</strong>. После
                    подтверждения вы станете обычным участником и потеряете
                    доступ к редактированию команды, участников и достижений.
                  </>
                ) : (
                  <>
                    Siz <strong>barcha sardorlik huquqlarini</strong>{" "}
                    <strong>{transferTarget.fullName}</strong> ga to&apos;liq
                    o&apos;tkazmoqdasiz. Tasdiqlaganingizdan so&apos;ng siz{" "}
                    <strong>oddiy a&apos;zoga</strong> aylanasiz va jamoa
                    sozlamalarini boshqara olmaysiz.
                  </>
                )}
              </div>

              <label className="flex items-start space-x-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={transferConfirmed}
                  onChange={(e) => setTransferConfirmed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span className="text-xs font-bold text-slate-700 leading-snug">
                  {isRu
                    ? "Да, я понимаю и подтверждаю полную передачу прав капитана."
                    : "Ha, tushundim va barcha sardorlik huquqlarini to'liq o'tkazishga roziman."}
                </span>
              </label>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTransferTarget(null);
                    setTransferConfirmed(false);
                  }}
                  className="tma-neu-chip py-2.5 px-3 rounded-2xl text-xs font-extrabold text-slate-700"
                >
                  {isRu ? "Отмена" : "Bekor qilish"}
                </button>
                <button
                  type="button"
                  disabled={
                    !transferConfirmed || busyKey === "transfer-leader"
                  }
                  onClick={handleConfirmTransferLeader}
                  className="py-2.5 px-3 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-extrabold transition-all"
                >
                  {busyKey === "transfer-leader"
                    ? "..."
                    : isRu
                    ? "Подтвердить"
                    : "Tasdiqlash"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* MODAL 4: ADD / EDIT TEAM ACHIEVEMENT POST (Photo + Text + Date)   */}
        {/* ================================================================= */}
        {achModalOpen && (
          <div className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
            <form
              onSubmit={handleSaveAchievement}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white rounded-[28px] p-5 space-y-3.5 shadow-2xl animate-tma-fade-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-sm font-black text-slate-900">
                  {editingAchId
                    ? isRu
                      ? "Редактировать достижение"
                      : "Yutuqni tahrirlash"
                    : isRu
                    ? "Новое достижение команды"
                    : "Yangi yutuq qo'shish"}
                </h3>
                <button
                  type="button"
                  onClick={() => setAchModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Фото достижения" : "Yutuq rasmi (post rasmi)"}
                </label>
                {achImageUrl && (
                  <div className="relative rounded-2xl overflow-hidden max-h-44 bg-slate-100">
                    <img
                      src={achImageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setAchImageUrl("")}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <label className="tma-neu-chip w-full py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-1.5 cursor-pointer">
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {achImageUrl
                      ? isRu
                        ? "Заменить фото"
                        : "Rasmni o'zgartirish"
                      : isRu
                      ? "Выбрать фото (JPG, PNG, WebP)"
                      : "Rasm tanlash (JPG, PNG, WebP)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAchFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Заголовок *" : "Sarlavha *"}
                </label>
                <input
                  type="text"
                  required
                  value={achTitle}
                  onChange={(e) => setAchTitle(e.target.value)}
                  placeholder="Masalan: Respublika AI Hakatoni g'olibi"
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {isRu ? "Место / Награда" : "O'rin / Natija"}
                  </label>
                  <input
                    type="text"
                    value={achRank}
                    onChange={(e) => setAchRank(e.target.value)}
                    placeholder="1-o'rin, Gran-pri..."
                    className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {isRu ? "Дата" : "Sana"}
                  </label>
                  <input
                    type="date"
                    value={achDate}
                    onChange={(e) => setAchDate(e.target.value)}
                    className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Текст поста" : "Yutuq haqida matn"}
                </label>
                <textarea
                  rows={3}
                  value={achDescription}
                  onChange={(e) => setAchDescription(e.target.value)}
                  placeholder="Musobaqa va natija haqida batafsil yozing..."
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={busyKey === "save-ach"}
                className="tma-royal-btn w-full py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>
                  {busyKey === "save-ach"
                    ? isRu
                      ? "Сохранение..."
                      : "Saqlanmoqda..."
                    : editingAchId
                    ? isRu
                      ? "Сохранить изменения"
                      : "O'zgarishlarni saqlash"
                    : isRu
                    ? "Опубликовать"
                    : "Yutuqni joylash"}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: JOINED TEAMS CARDS LIST ("Guruhim")
  // =========================================================================
  return (
    <div
      key="settings-my-team-list"
      className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isRu ? "Настройки" : "Sozlamalar"}</span>
        </button>

        <Link
          href="/tma/teams"
          className="tma-neu-chip px-3 py-2 rounded-2xl text-[11px] font-extrabold text-slate-700 hover:text-[#1D4ED8] inline-flex items-center space-x-1"
        >
          <Users className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{isRu ? "Все команды" : "Barcha jamoalar"}</span>
        </Link>
      </div>

      {/* Title */}
      <div>
        <h1 className="font-sans text-xl font-black text-slate-900 tracking-tight">
          {isRu ? "Мои команды" : "Guruhim"}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {isRu
            ? "Нажмите на карточку команды для просмотра или управления"
            : "A'zo bo'lgan jamoangiz kartasini bosing"}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-start space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="tma-glass-card rounded-[28px] p-8 text-center text-xs font-semibold text-slate-500">
          {isRu ? "Загрузка..." : "Jamoalaringiz yuklanmoqda..."}
        </div>
      ) : teams.length === 0 ? (
        <div className="tma-glass-card rounded-[28px] p-8 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-sans text-sm font-black text-slate-900">
              {isRu
                ? "Вы пока не состоите в команде"
                : "Hozircha birorta jamoaga a'zo emassiz"}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isRu
                ? "Команды создаются администрацией. Вы можете подать заявку в любую открытую команду."
                : "Jamoalar moderator tomonidan yaratiladi. Ochiq jamoalardan biriga a'zolik so'rovi yuborishingiz mumkin."}
            </p>
          </div>
          <Link
            href="/tma/teams"
            className="tma-royal-btn inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-extrabold"
          >
            <Users className="w-4 h-4" />
            <span>{isRu ? "Посмотреть команды" : "Jamoalarni ko'rish"}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {teams.map((tm) => (
            <button
              key={tm.id}
              type="button"
              onClick={() => {
                setOpenedTeamId(tm.id);
                setActiveTab("members");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className="w-full text-left tma-glass-card rounded-[26px] overflow-hidden group transition-transform active:scale-[0.99]"
            >
              {/* Compact Card Banner Preview */}
              <div className="h-20 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
                {tm.avatarUrl && (
                  <img
                    src={tm.avatarUrl}
                    alt={tm.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                <div className="absolute top-2.5 left-3">
                  {tm.permissions.isLeader ? (
                    <span className="tma-royal-btn px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center space-x-1">
                      <Crown className="w-3 h-3" />
                      <span>{isRu ? "Капитан" : "Sardor"}</span>
                    </span>
                  ) : tm.permissions.isPending ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-900 inline-flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{isRu ? "Ожидание" : "Kutilmoqda"}</span>
                    </span>
                  ) : (
                    <span className="tma-chip-dark px-2.5 py-0.5 rounded-full text-[10px] font-extrabold">
                      {getRoleLabel(tm.myRole, lang)}
                    </span>
                  )}
                </div>

                {tm.permissions.canManageRequests &&
                  tm.pendingRequests.length > 0 && (
                    <span className="absolute top-2.5 right-3 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black shadow-sm">
                      +{tm.pendingRequests.length}{" "}
                      {isRu ? "заяв." : "so'rov"}
                    </span>
                  )}
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="font-sans text-sm font-black text-slate-900 truncate group-hover:text-[#1D4ED8] transition-colors">
                    {tm.name}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                    {tm.category} • {tm.members.length}{" "}
                    {isRu ? "участ." : "a'zo"} • {tm.achievements.length}{" "}
                    {isRu ? "достиж." : "yutuq"}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1D4ED8] flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
