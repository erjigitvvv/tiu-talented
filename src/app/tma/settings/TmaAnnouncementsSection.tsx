"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Gift,
  ImagePlus,
  ListChecks,
  Megaphone,
  Plus,
  Send,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { TmaLanguage } from "@/components/telegram/TelegramProvider";
import {
  SmartLinkText,
  normalizeTelegramUrl,
  openSmartUrl,
} from "@/components/telegram/SmartLinkText";

interface AnnouncementItem {
  id: string;
  teamId: string;
  teamName: string;
  teamCategory: string;
  teamFaculty: string;
  teamAvatar: string | null;
  teamMembersCount: number;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  title: string;
  content: string;
  requirements: string | null;
  offers: string | null;
  bannerUrl: string | null;
  linkUrl: string | null;
  createdAt: string;
  myStatus: "NONE" | "PENDING" | "ACCEPTED" | "REJECTED" | "LEADER";
  canDelete: boolean;
}

interface LedTeamOption {
  id: string;
  name: string;
  category: string;
  avatarUrl: string | null;
}

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
}

export default function TmaAnnouncementsSection({
  lang,
  onBack,
}: {
  lang: TmaLanguage;
  onBack: () => void;
}) {
  const isRu = lang === "ru";
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [ledTeams, setLedTeams] = useState<LedTeamOption[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [busyKey, setBusyKey] = useState("");

  // Create Announcement Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [requirements, setRequirements] = useState("");
  const [offers, setOffers] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  // Join Confirmation Modal
  const [joinTarget, setJoinTarget] = useState<AnnouncementItem | null>(null);
  const [joinNote, setJoinNote] = useState("");
  const [joinStep, setJoinStep] = useState<"confirm" | "done">("confirm");

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/teams/announcements");
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            (isRu ? "Ошибка загрузки объявлений" : "E'lonlarni yuklashda xatolik")
        );
        return;
      }
      setAnnouncements(Array.isArray(data.announcements) ? data.announcements : []);
      const led: LedTeamOption[] = Array.isArray(data.ledTeams) ? data.ledTeams : [];
      setLedTeams(led);
      setCanCreate(Boolean(data.canCreate));
      if (led.length > 0) {
        setSelectedTeamId((prev) => prev || led[0].id);
      }
    } catch {
      setErrorMsg(isRu ? "Нет связи с сервером" : "Server bilan aloqa uzildi");
    } finally {
      setLoading(false);
    }
  }, [isRu]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBannerFile = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (typeof reader.result === "string") setBannerUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeamId || !title.trim() || !content.trim()) return;
    setErrorMsg("");
    setSuccessMsg("");
    setBusyKey("create-ann");
    try {
      const res = await fetch("/api/teams/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: selectedTeamId,
          title: title.trim(),
          content: content.trim(),
          requirements: requirements.trim(),
          offers: offers.trim(),
          bannerUrl: bannerUrl.trim(),
          linkUrl: linkUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "E'lon joylashda xatolik");
        return;
      }
      setCreateOpen(false);
      setTitle("");
      setContent("");
      setRequirements("");
      setOffers("");
      setBannerUrl("");
      setLinkUrl("");
      setSuccessMsg(
        isRu
          ? "Объявление успешно опубликовано!"
          : "Jamoaga taklif e'loni muvaffaqiyatli joylandi!"
      );
      await loadData();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleDelete = async (ann: AnnouncementItem) => {
    const ok = window.confirm(
      isRu
        ? `Удалить объявление "${ann.title}"?`
        : `"${ann.title}" e'lonini o'chirasizmi?`
    );
    if (!ok) return;
    setBusyKey(`del-${ann.id}`);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/teams/announcements/${ann.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "O'chirishda xatolik");
        return;
      }
      setSuccessMsg(isRu ? "Объявление удалено" : "E'lon o'chirildi");
      await loadData();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  const handleConfirmJoin = async () => {
    if (!joinTarget) return;
    setBusyKey(`join-${joinTarget.id}`);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/teams/${joinTarget.teamId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "MEMBER",
          joinNote: joinNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "So'rov yuborishda xatolik");
        setJoinTarget(null);
        return;
      }
      setJoinStep("done");
      await loadData();
    } catch {
      setErrorMsg(isRu ? "Ошибка сервера" : "Server bilan aloqa uzildi");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <div
      key="settings-announcements"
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

        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setCreateOpen(true);
            }}
            className="tma-royal-btn px-3.5 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center space-x-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{isRu ? "Дать объявление" : "E'lon berish"}</span>
          </button>
        )}
      </div>

      {/* Header */}
      <div>
        <h1 className="font-sans text-xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <Megaphone className="w-5 h-5 text-[#2563EB]" />
          <span>{isRu ? "Объявления команд" : "E'lon berish va e'lonlar"}</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {canCreate
            ? isRu
              ? "Вы капитан — можете публиковать приглашения в свою команду"
              : "Sardor sifatida talabalarni jamoangizga taklif qiluvchi e'lon joylashingiz mumkin"
            : isRu
            ? "Актуальные приглашения в университетские команды"
            : "Jamoa sardorlari tomonidan berilgan taklif e'lonlari"}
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

      {/* Sardor Info Banner if not a Sardor */}
      {!loading && !canCreate && (
        <div className="tma-glass-card rounded-[22px] p-3.5 flex items-start space-x-2.5 text-xs text-slate-600">
          <Crown className="w-4 h-4 text-[#2563EB] flex-shrink-0 mt-0.5" />
          <span>
            {isRu
              ? "Публиковать новые объявления могут только капитаны команд. Вы можете откликнуться на любые активные объявления ниже."
              : "Yangi e'lon berish faqat jamoa sardorlari uchun ochiq. Quyidagi faol e'lonlar orqali jamoalarga qo'shilishingiz mumkin."}
          </span>
        </div>
      )}

      {/* Announcements List */}
      {loading ? (
        <div className="tma-glass-card rounded-[28px] p-8 text-center text-xs font-semibold text-slate-500">
          {isRu ? "Загрузка..." : "E'lonlar yuklanmoqda..."}
        </div>
      ) : announcements.length === 0 ? (
        <div className="tma-glass-card rounded-[28px] p-8 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <Megaphone className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-sans text-sm font-black text-slate-900">
              {isRu ? "Пока нет активных объявлений" : "Hozircha faol e'lonlar yo'q"}
            </h2>
            <p className="text-xs text-slate-500">
              {canCreate
                ? isRu
                  ? "Нажмите «Дать объявление», чтобы пригласить студентов в свою команду."
                  : "Yuqoridagi «E'lon berish» tugmasi orqali jamoangizga talabalarni taklif qiling."
                : isRu
                ? "Когда капитаны опубликуют приглашения, они появятся здесь."
                : "Jamoa sardorlari e'lon joylaganda shu yerda ko'rinadi."}
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="tma-royal-btn px-5 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isRu ? "Создать объявление" : "Birinchi e'lonni berish"}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <article
              key={ann.id}
              className="tma-glass-card rounded-[28px] overflow-hidden"
            >
              {/* Optional Banner Image */}
              {ann.bannerUrl && (
                <div className="w-full max-h-48 overflow-hidden bg-slate-100 relative">
                  <img
                    src={ann.bannerUrl}
                    alt={ann.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
                </div>
              )}

              <div className="p-4 space-y-3">
                {/* Team & Date Header */}
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/tma/teams/${ann.teamId}`}
                    className="inline-flex items-center space-x-2 min-w-0 group"
                  >
                    <div className="w-8 h-8 rounded-xl overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-black text-xs flex items-center justify-center flex-shrink-0">
                      {ann.teamAvatar ? (
                        <img
                          src={ann.teamAvatar}
                          alt={ann.teamName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        ann.teamName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 truncate group-hover:text-[#1D4ED8]">
                        {ann.teamName}
                      </div>
                      <div className="text-[10.5px] text-slate-400 inline-flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDateDDMMYYYY(ann.createdAt)}</span>
                        <span>•</span>
                        <Users className="w-3 h-3" />
                        <span>{ann.teamMembersCount}</span>
                      </div>
                    </div>
                  </Link>

                  {ann.canDelete && (
                    <button
                      type="button"
                      disabled={busyKey === `del-${ann.id}`}
                      onClick={() => handleDelete(ann)}
                      aria-label="E'lonni o'chirish"
                      className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Title & Content */}
                <div className="space-y-1">
                  <h3 className="font-sans text-sm sm:text-base font-black text-slate-900">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    <SmartLinkText text={ann.content} />
                  </p>
                </div>

                {/* Talablar (Requirements) */}
                {ann.requirements && (
                  <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 space-y-1">
                    <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                      <ListChecks className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{isRu ? "Требования" : "Talablar"}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      <SmartLinkText text={ann.requirements} />
                    </p>
                  </div>
                )}

                {/* Takliflar (Offers) */}
                {ann.offers && (
                  <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1">
                    <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#1D4ED8] flex items-center space-x-1.5">
                      <Gift className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{isRu ? "Что мы предлагаем" : "Takliflar"}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      <SmartLinkText text={ann.offers} />
                    </p>
                  </div>
                )}

                {/* Optional Announcement Link */}
                {ann.linkUrl && (() => {
                  const tgHref = normalizeTelegramUrl(ann.linkUrl);
                  const resolvedHref =
                    tgHref ||
                    (/^https?:\/\//i.test(ann.linkUrl)
                      ? ann.linkUrl
                      : `https://${ann.linkUrl}`);
                  const isTg = Boolean(tgHref);
                  return (
                    <a
                      href={resolvedHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (
                          (isTg && window.Telegram?.WebApp?.openTelegramLink) ||
                          (!isTg && window.Telegram?.WebApp?.openLink)
                        ) {
                          e.preventDefault();
                          openSmartUrl(resolvedHref, isTg);
                        }
                      }}
                      className="tma-neu-chip w-full py-2.5 px-3.5 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-between gap-2"
                    >
                      <span className="truncate">
                        {isTg
                          ? `Telegram: ${ann.linkUrl}`
                          : ann.linkUrl.replace(/^https?:\/\//i, "")}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                    </a>
                  );
                })()}

                {/* Bottom Action Button */}
                <div className="pt-1">
                  {ann.myStatus === "LEADER" ? (
                    <div className="w-full py-2.5 px-3 rounded-2xl bg-blue-50 border border-blue-100 text-[#1D4ED8] text-xs font-extrabold flex items-center justify-center space-x-1.5">
                      <Crown className="w-3.5 h-3.5" />
                      <span>
                        {isRu ? "Ваша команда (Капитан)" : "Sizning jamoangiz e'loni"}
                      </span>
                    </div>
                  ) : ann.myStatus === "ACCEPTED" ? (
                    <div className="w-full py-2.5 px-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold flex items-center justify-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isRu ? "Вы уже в команде" : "Siz ushbu jamoa a'zosisiz"}</span>
                    </div>
                  ) : ann.myStatus === "PENDING" ? (
                    <div className="w-full py-2.5 px-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold flex items-center justify-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>{isRu ? "Заявка на рассмотрении" : "So'rovingiz jarayonda"}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setJoinNote("");
                        setJoinStep("confirm");
                        setJoinTarget(ann);
                      }}
                      className="tma-royal-btn w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isRu ? "Присоединиться" : "Qo'shilish"}</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 1: CREATE ANNOUNCEMENT (Sardor only)                        */}
      {/* ================================================================= */}
      {createOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white rounded-[28px] p-5 space-y-3.5 shadow-2xl animate-tma-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-sm font-black text-slate-900">
                {isRu ? "Новое объявление" : "Jamoaga taklif e'loni"}
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {ledTeams.length > 1 && (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {isRu ? "Команда" : "Jamoa"}
                </label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  {ledTeams.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {tm.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Optional Banner Photo */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu ? "Баннер (необязательно)" : "Banner rasm (ixtiyoriy)"}
              </label>
              {bannerUrl && (
                <div className="relative rounded-2xl overflow-hidden max-h-36 bg-slate-100">
                  <img
                    src={bannerUrl}
                    alt="Banner preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setBannerUrl("")}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <label className="tma-neu-chip w-full py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-1.5 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {bannerUrl
                    ? isRu
                      ? "Заменить баннер"
                      : "Bannerni o'zgartirish"
                    : isRu
                    ? "Загрузить баннер (JPG, PNG)"
                    : "Banner yuklash (ixtiyoriy)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu ? "Заголовок *" : "E'lon sarlavhasi *"}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: AI Hakaton jamoasiga dasturchi va dizayner qidiramiz!"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu ? "Текст объявления *" : "E'lon haqida matn *"}
              </label>
              <textarea
                rows={3}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Jamoangiz maqsadi va loyihasi haqida qisqacha yozing..."
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu ? "Требования к кандидатам" : "Talablar (kimlar qo'shilishi mumkin)"}
              </label>
              <textarea
                rows={2}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Masalan: React/Python asoslari, mas'uliyatlilik, haftasiga 5 soat vaqt"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu ? "Предложения / Преимущества" : "Takliflar (jamoa nima beradi)"}
              </label>
              <textarea
                rows={2}
                value={offers}
                onChange={(e) => setOffers(e.target.value)}
                placeholder="Masalan: Real loyiha tajribasi, respublika hakatonlarida ishtirok, sertifikat"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                {isRu
                  ? "Ссылка или Telegram (необязательно)"
                  : "Havola / Link yoki Telegram (ixtiyoriy)"}
              </label>
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://... yoki @telegram_username"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busyKey === "create-ann"}
              className="tma-royal-btn w-full py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>
                {busyKey === "create-ann"
                  ? isRu
                    ? "Публикация..."
                    : "Joylanmoqda..."
                  : isRu
                  ? "Опубликовать объявление"
                  : "E'lonni joylash"}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: JOIN CONFIRMATION MODAL (Triggers Push to Sardor)        */}
      {/* ================================================================= */}
      {joinTarget && (
        <div className="fixed inset-0 z-[110] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-white rounded-[28px] p-5 space-y-4 shadow-2xl animate-tma-fade-up">
            {joinStep === "done" ? (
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
                    So&apos;rovingiz yuborildi!
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed px-2">
                    <strong>{joinTarget.teamName}</strong> jamoasi sardoriga
                    xabarnoma yuborildi. Sardor profilingizni ko&apos;rib
                    tasdiqlaganida yoki rad etganida sizga xabarnoma keladi.
                  </p>
                </div>

                <div className="space-y-2">
                  <Link
                    href="/dashboard/student/applications"
                    onClick={() => setJoinTarget(null)}
                    className="tma-neu-chip w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center space-x-1.5"
                  >
                    <span>So&apos;rovlarim bo&apos;limida ko&apos;rish</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setJoinTarget(null)}
                    className="tma-royal-btn w-full py-3 rounded-2xl text-xs font-extrabold"
                  >
                    Yopish
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans text-base font-black text-slate-900">
                      Qo&apos;shilishni tasdiqlang
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {joinTarget.teamName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJoinTarget(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-blue-50/60 border border-blue-100 rounded-2xl p-3">
                  <strong>{joinTarget.teamName}</strong> jamoasiga qo&apos;shilish
                  so&apos;rovini yuborishni tasdiqlaysizmi? Tasdiqlasangiz jamoa
                  sardoriga darhol bildirishnoma yuboriladi.
                </p>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    Qisqa izoh (ixtiyoriy)
                  </label>
                  <textarea
                    rows={2}
                    value={joinNote}
                    onChange={(e) => setJoinNote(e.target.value)}
                    placeholder="Sardor uchun qisqa xabar..."
                    className="tma-neu-input w-full px-3.5 py-2 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setJoinTarget(null)}
                    className="tma-neu-chip py-3 px-4 rounded-2xl text-xs font-extrabold text-slate-700"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `join-${joinTarget.id}`}
                    onClick={handleConfirmJoin}
                    className="tma-royal-btn py-3 px-4 rounded-2xl text-xs font-extrabold disabled:opacity-60"
                  >
                    {busyKey === `join-${joinTarget.id}`
                      ? "Yuborilmoqda..."
                      : "Tasdiqlash"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
