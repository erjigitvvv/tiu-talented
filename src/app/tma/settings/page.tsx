"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  ImagePlus,
  Languages,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trophy,
  Upload,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  TmaLanguage,
  useTelegram,
} from "@/components/telegram/TelegramProvider";
import { ACHIEVEMENT_CATEGORIES, DEKANATLAR } from "@/lib/constants";
import TmaMyTeamSection from "./TmaMyTeamSection";
import TmaAnnouncementsSection from "./TmaAnnouncementsSection";
import TmaNotificationsSection from "./TmaNotificationsSection";

interface UserProfileData {
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string;
  dekanat?: string | null;
  faculty?: string;
  specialty?: string | null;
  groupName?: string;
  courseYear?: number;
  gpa?: number;
  phone?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  headline?: string | null;
  interests?: string | null;
  experience?: string | null;
  skills?: string | null;
  telegram?: string | null;
  instagram?: string | null;
  totalPoints?: number;
}

interface SettingsUser {
  id: string;
  email?: string | null;
  phone?: string | null;
  telegramId?: string | null;
  role: "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN";
  profile?: UserProfileData | null;
}

interface ProfileFormState {
  firstName: string;
  lastName: string;
  headline: string;
  dekanat: string;
  specialty: string;
  groupName: string;
  courseYear: string;
  gpa: string;
  phone: string;
  interests: string;
  skills: string;
  experience: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
}

interface TmaMyAchievement {
  id: string;
  title: string;
  category: string;
  description: string;
  proofUrl: string;
  imageUrl: string | null;
  dateAchieved: string;
  createdAt: string;
  status: string;
  points: number;
  adminFeedback: string | null;
}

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

function formatDateDDMMYYYY(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}.${month}.${year}`;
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

const COPY: Record<
  TmaLanguage,
  {
    loading: string;
    settingsTitle: string;
    settingsSubtitle: string;
    myProfileBadge: string;
    myProfileLabel: string;
    myProfileDesc: string;
    myTeamLabel: string;
    myTeamDesc: string;
    announcementsLabel: string;
    announcementsDesc: string;
    achievementsLabel: string;
    achievementsDesc: string;
    applicationsLabel: string;
    applicationsDesc: string;
    deptLabel: string;
    deptDesc: string;
    appLanguage: string;
    languageHint: string;
    langUz: string;
    langRu: string;
    roleStudent: string;
    roleDept: string;
    roleAdmin: string;
    pointsSuffix: string;
    tgConnected: string;
    tgDisconnected: string;
    logoutBtn: string;
    loggingOut: string;
    achAddAria: string;
    achLoadingText: string;
    achEmptyTitle: string;
    achEmptyDesc: string;
    achAddFirstBtn: string;
    achStatusApproved: string;
    achStatusPending: string;
    achStatusRejected: string;
    achModalTitle: string;
    achPhotoLabel: string;
    achPhotoBtn: string;
    achPhotoChange: string;
    achTitleLabel: string;
    achTitlePlaceholder: string;
    achCategoryLabel: string;
    achDescLabel: string;
    achDescPlaceholder: string;
    achSubmitBtn: string;
    achSubmittingBtn: string;
    achMissingError: string;
    achCreateSuccess: string;
    achFeedbackLabel: string;
    closeBtn: string;
    backToSettings: string;
    publicProfile: string;
    bannerEditAria: string;
    presetsToggle: string;
    presetsTitle: string;
    avatarEditAria: string;
    nameEditAria: string;
    firstNameLabel: string;
    lastNameLabel: string;
    headlineLabel: string;
    headlinePlaceholder: string;
    facultyLabel: string;
    specialtyLabel: string;
    groupLabel: string;
    courseLabel: string;
    courseSuffix: string;
    gpaLabel: string;
    phoneLabel: string;
    interestsLabel: string;
    skillsLabel: string;
    experienceLabel: string;
    experiencePlaceholder: string;
    bioLabel: string;
    avatarUrlLabel: string;
    bannerUrlLabel: string;
    saveProfileBtn: string;
    savingProfileBtn: string;
    saveSuccess: string;
    saveErrorDefault: string;
    serverError: string;
    fileTypeError: string;
    fileSizeError: string;
    nameRequiredError: string;
  }
> = {
  uz: {
    loading: "Sozlamalar yuklanmoqda...",
    settingsTitle: "Sozlamalar",
    settingsSubtitle: "Shaxsiy kabinet, hujjatlar va til",
    myProfileBadge: "Profilim",
    myProfileLabel: "Profilim",
    myProfileDesc: "Shaxsiy ma'lumotlar, banner va rasmni tahrirlash",
    myTeamLabel: "Guruhim",
    myTeamDesc: "A'zo bo'lgan jamoangiz va sardor boshqaruvi",
    announcementsLabel: "E'lon berish",
    announcementsDesc: "Sardorlar uchun jamoaga taklif e'lonlari",
    achievementsLabel: "Mening yutuqlarim",
    achievementsDesc: "Sertifikatlar, diplomlar va ballar reyestri",
    applicationsLabel: "So'rovlarim / Arizalarim",
    applicationsDesc: "Grant va tanlovlarga yuborilgan arizalar",
    deptLabel: "Bo'lim boshqaruvi",
    deptDesc: "Arizalar, verifikatsiyalar va tanlovlar paneli",
    appLanguage: "Ilova tili",
    languageHint: "Interfeys tilini tanlang",
    langUz: "O'zbekcha",
    langRu: "Русский",
    roleStudent: "Talaba",
    roleDept: "Bo'lim rahbari",
    roleAdmin: "Super Admin",
    pointsSuffix: "ball",
    tgConnected: "Telegram ulangan",
    tgDisconnected: "Telegram ulanmagan",
    logoutBtn: "Tizimdan chiqish",
    loggingOut: "Chiqilmoqda...",
    achAddAria: "Yangi yutuq qo'shish",
    achLoadingText: "Yutuqlar yuklanmoqda...",
    achEmptyTitle: "Hozircha yutuqlar yo'q",
    achEmptyDesc:
      "Yuqoridagi + tugmasini bosib sertifikat yoki diplom rasmini qo'shing",
    achAddFirstBtn: "Yutuq qo'shish",
    achStatusApproved: "Tasdiqlangan",
    achStatusPending: "Tekshiruvda",
    achStatusRejected: "Rad etildi",
    achModalTitle: "Yangi yutuq qo'shish",
    achPhotoLabel: "Rasm biriktirish *",
    achPhotoBtn: "Rasm tanlash (JPG, PNG, WebP)",
    achPhotoChange: "Rasmni o'zgartirish",
    achTitleLabel: "Sarlavha *",
    achTitlePlaceholder: "Masalan: Respublika Hakatoni 1-o'rin sertifikati",
    achCategoryLabel: "Yo'nalishi / Toifa",
    achDescLabel: "Qisqa izoh (ixtiyoriy)",
    achDescPlaceholder: "Musobaqa yoki sertifikat haqida qo'shimcha ma'lumot...",
    achSubmitBtn: "Saqlash va yuborish",
    achSubmittingBtn: "Yuklanmoqda...",
    achMissingError: "Sarlavha yozing va rasm biriktiring",
    achCreateSuccess: "Yutuq muvaffaqiyatli qo'shildi va tekshiruvga yuborildi!",
    achFeedbackLabel: "Bo'lim izohi",
    closeBtn: "Yopish",
    backToSettings: "Sozlamalar",
    publicProfile: "Ommaviy profil",
    bannerEditAria: "Banner rasmini yuklash",
    presetsToggle: "Tayyor bannerlar",
    presetsTitle: "Tayyor fon rasmlari",
    avatarEditAria: "Profil rasmini yuklash",
    nameEditAria: "Ism familiyani tahrirlash",
    firstNameLabel: "Ism",
    lastNameLabel: "Familiya",
    headlineLabel: "Qisqa lavozim / Yo'nalish",
    headlinePlaceholder: "Masalan: 3-kurs Software Engineering | Backend Developer",
    facultyLabel: "Fakultet / Dekanat",
    specialtyLabel: "Mutaxassislik",
    groupLabel: "Guruh",
    courseLabel: "Kurs",
    courseSuffix: "-kurs",
    gpaLabel: "GPA (0 - 5.0)",
    phoneLabel: "Telefon raqam (faqat boshqaruvchi ko'radi)",
    interestsLabel: "Qiziqishlar (1–4 ta, vergul bilan)",
    skillsLabel: "Skillar va ko'nikmalar (vergul bilan)",
    experienceLabel: "Tajriba (har birini yangi qatordan yozing)",
    experiencePlaceholder:
      "Backend Developer Intern — TIU Lab (2025)\nHackathon Lead — AI Team",
    bioLabel: "O'zingiz haqingizda (Bio)",
    avatarUrlLabel: "Profil rasmi havolasi (URL)",
    bannerUrlLabel: "Banner rasmi havolasi (URL)",
    saveProfileBtn: "O'zgarishlarni saqlash",
    savingProfileBtn: "Saqlanmoqda...",
    saveSuccess: "Profilingiz muvaffaqiyatli yangilandi!",
    saveErrorDefault: "Profilni saqlashda xatolik yuz berdi",
    serverError: "Server bilan aloqa uzildi",
    fileTypeError: "Faqat rasm faylini tanlang (JPG, PNG, WebP)",
    fileSizeError: "Rasm hajmi 1.5 MB dan oshmasligi kerak",
    nameRequiredError: "Ism va familiyani kiriting",
  },
  ru: {
    loading: "Загрузка настроек...",
    settingsTitle: "Настройки",
    settingsSubtitle: "Личный профиль, документы и язык",
    myProfileBadge: "Мой профиль",
    myProfileLabel: "Мой профиль",
    myProfileDesc: "Редактирование личных данных, баннера и фото",
    myTeamLabel: "Моя команда",
    myTeamDesc: "Ваша команда, роли и настройки капитана",
    announcementsLabel: "Объявления",
    announcementsDesc: "Публикация приглашений в команду (для капитанов)",
    achievementsLabel: "Мои достижения",
    achievementsDesc: "Сертификаты, дипломы и рейтинг баллов",
    applicationsLabel: "Мои заявки и запросы",
    applicationsDesc: "Заявки на гранты и университетские конкурсы",
    deptLabel: "Панель отдела",
    deptDesc: "Заявки, верификация и управление конкурсами",
    appLanguage: "Язык приложения",
    languageHint: "Выберите язык интерфейса",
    langUz: "O'zbekcha",
    langRu: "Русский",
    roleStudent: "Студент",
    roleDept: "Руководитель отдела",
    roleAdmin: "Супер Админ",
    pointsSuffix: "баллов",
    tgConnected: "Telegram подключён",
    tgDisconnected: "Telegram не подключён",
    logoutBtn: "Выйти из системы",
    loggingOut: "Выход...",
    achAddAria: "Добавить достижение",
    achLoadingText: "Загрузка достижений...",
    achEmptyTitle: "Пока нет достижений",
    achEmptyDesc:
      "Нажмите + вверху, чтобы прикрепить фото сертификата или диплома",
    achAddFirstBtn: "Добавить достижение",
    achStatusApproved: "Подтверждено",
    achStatusPending: "На проверке",
    achStatusRejected: "Отклонено",
    achModalTitle: "Добавить достижение",
    achPhotoLabel: "Прикрепить фото *",
    achPhotoBtn: "Выбрать фото (JPG, PNG, WebP)",
    achPhotoChange: "Изменить фото",
    achTitleLabel: "Заголовок *",
    achTitlePlaceholder: "Например: Сертификат 1 место на Хакатоне",
    achCategoryLabel: "Категория",
    achDescLabel: "Комментарий (необязательно)",
    achDescPlaceholder: "Краткое описание достижения или конкурса...",
    achSubmitBtn: "Сохранить и отправить",
    achSubmittingBtn: "Отправка...",
    achMissingError: "Укажите заголовок и прикрепите фото",
    achCreateSuccess: "Достижение успешно добавлено и отправлено на проверку!",
    achFeedbackLabel: "Комментарий отдела",
    closeBtn: "Закрыть",
    backToSettings: "Настройки",
    publicProfile: "Публичный профиль",
    bannerEditAria: "Загрузить фото баннера",
    presetsToggle: "Готовые фоны",
    presetsTitle: "Готовые фоны баннера",
    avatarEditAria: "Загрузить фото профиля",
    nameEditAria: "Редактировать имя и фамилию",
    firstNameLabel: "Имя",
    lastNameLabel: "Фамилия",
    headlineLabel: "Краткая позиция / Статус",
    headlinePlaceholder: "Например: Студент 3 курса SE | Backend Developer",
    facultyLabel: "Факультет / Деканат",
    specialtyLabel: "Специальность",
    groupLabel: "Группа",
    courseLabel: "Курс",
    courseSuffix: " курс",
    gpaLabel: "GPA (0 - 5.0)",
    phoneLabel: "Телефон (виден только администратору)",
    interestsLabel: "Интересы (1–4, через запятую)",
    skillsLabel: "Навыки и скиллы (через запятую)",
    experienceLabel: "Опыт (каждая запись с новой строки)",
    experiencePlaceholder:
      "Backend Developer Intern — TIU Lab (2025)\nHackathon Lead — AI Team",
    bioLabel: "О себе (Bio)",
    avatarUrlLabel: "Ссылка на фото профиля (URL)",
    bannerUrlLabel: "Ссылка на баннер (URL)",
    saveProfileBtn: "Сохранить изменения",
    savingProfileBtn: "Сохранение...",
    saveSuccess: "Профиль успешно обновлён!",
    saveErrorDefault: "Ошибка при сохранении профиля",
    serverError: "Потеряно соединение с сервером",
    fileTypeError: "Выберите файл изображения (JPG, PNG, WebP)",
    fileSizeError: "Размер изображения не должен превышать 1.5 МБ",
    nameRequiredError: "Введите имя и фамилию",
  },
};

function deriveProfileForm(user: SettingsUser): ProfileFormState {
  const p = user.profile || {};
  const rawFull = (p.fullName || "").trim();
  const parts = rawFull ? rawFull.split(/\s+/) : [];
  const firstName = (p.firstName || parts[0] || "").trim();
  const lastName = (p.lastName || parts.slice(1).join(" ") || "").trim();

  return {
    firstName,
    lastName,
    headline: p.headline || "",
    dekanat: p.dekanat || p.faculty || DEKANATLAR[0],
    specialty: p.specialty || "",
    groupName: p.groupName || "",
    courseYear: String(p.courseYear && p.courseYear > 0 ? p.courseYear : 1),
    gpa: p.gpa !== undefined && p.gpa > 0 ? p.gpa.toFixed(2) : "",
    phone: p.phone || user.phone || "",
    interests: p.interests || "",
    skills: p.skills || "",
    experience: p.experience || "",
    bio: p.bio || "",
    avatarUrl: p.avatarUrl || "",
    bannerUrl: p.bannerUrl || "",
  };
}

export default function TmaSettingsPage() {
  const router = useRouter();
  const { lang, setLang } = useTelegram();
  const [user, setUser] = useState<SettingsUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [activeView, setActiveView] = useState<
    "main" | "profile" | "achievements" | "team" | "announcements" | "notifications"
  >("main");
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Achievements view & modal state
  const [myAchievements, setMyAchievements] = useState<TmaMyAchievement[]>([]);
  const [achLoading, setAchLoading] = useState(false);
  const [addAchOpen, setAddAchOpen] = useState(false);
  const [selectedAch, setSelectedAch] = useState<TmaMyAchievement | null>(null);
  const [achTitle, setAchTitle] = useState("");
  const [achImageUrl, setAchImageUrl] = useState("");
  const [achCategory, setAchCategory] = useState(ACHIEVEMENT_CATEGORIES[0]);
  const [achDescription, setAchDescription] = useState("");
  const [achSubmitting, setAchSubmitting] = useState(false);
  const [achError, setAchError] = useState("");
  const [achSuccess, setAchSuccess] = useState("");

  const [nameEditing, setNameEditing] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [form, setForm] = useState<ProfileFormState>({
    firstName: "",
    lastName: "",
    headline: "",
    dekanat: DEKANATLAR[0],
    specialty: "",
    groupName: "",
    courseYear: "1",
    gpa: "",
    phone: "",
    interests: "",
    skills: "",
    experience: "",
    bio: "",
    avatarUrl: "",
    bannerUrl: "",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const firstNameInputRef = useRef<HTMLInputElement | null>(null);

  const t = COPY[lang];

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.user) {
          router.replace("/tma");
          return;
        }
        setUser(data.user);
        setForm(deriveProfileForm(data.user));
        // Support deep-link from push notification (?view=team | announcements | notifications)
        try {
          const params = new URLSearchParams(window.location.search);
          const v = params.get("view");
          if (v === "team" || v === "announcements" || v === "notifications") {
            setActiveView(v);
          }
        } catch {
          // ignore
        }
        // Fetch unread push notification count
        fetch("/api/notifications")
          .then((r) => r.json())
          .then((n) => {
            if (active && typeof n?.unreadCount === "number") {
              setUnreadNotifCount(n.unreadCount);
            }
          })
          .catch(() => {});
      })
      .catch(() => {
        if (active) router.replace("/tma");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      sessionStorage.setItem("tiu_tma_logged_out", "1");
      localStorage.setItem("tiu_tma_logged_out", "1");
      localStorage.removeItem("tiu_tma_session_token");
    } catch {
      // Ignore storage errors
    }
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/tma");
      router.refresh();
    }
  };

  const handleImageFile = (
    field: "avatarUrl" | "bannerUrl",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSaveError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSaveError(t.fileTypeError);
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setSaveError(t.fileSizeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaveError("");
    setSaveSuccess("");

    const computedFullName = [form.firstName.trim(), form.lastName.trim()]
      .filter(Boolean)
      .join(" ");

    if (!computedFullName) {
      setSaveError(t.nameRequiredError);
      setNameEditing(true);
      setTimeout(() => firstNameInputRef.current?.focus(), 0);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          fullName: computedFullName,
          headline: form.headline.trim(),
          dekanat: form.dekanat,
          specialty: form.specialty.trim(),
          groupName: form.groupName.trim(),
          courseYear: parseInt(form.courseYear, 10) || 1,
          gpa: form.gpa.trim() ? parseFloat(form.gpa) : 0,
          phone: form.phone.trim(),
          interests: form.interests
            .split(/[,·•]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 4)
            .join(", "),
          skills: form.skills.trim(),
          experience: form.experience.trim(),
          bio: form.bio.trim(),
          avatarUrl: form.avatarUrl.trim(),
          bannerUrl: form.bannerUrl.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || t.saveErrorDefault);
        setSaving(false);
        return;
      }

      const updatedUser: SettingsUser = {
        ...user,
        profile: data.profile || {
          ...user.profile,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          fullName: computedFullName,
          headline: form.headline.trim() || null,
          dekanat: form.dekanat,
          faculty: form.dekanat,
          specialty: form.specialty.trim() || null,
          groupName: form.groupName.trim() || "Biriktirilmagan",
          courseYear: parseInt(form.courseYear, 10) || 1,
          gpa: form.gpa.trim() ? parseFloat(form.gpa) : 0,
          phone: form.phone.trim() || null,
          interests: form.interests.trim() || null,
          skills: form.skills.trim() || null,
          experience: form.experience.trim() || null,
          bio: form.bio.trim() || null,
          avatarUrl: form.avatarUrl.trim() || null,
          bannerUrl: form.bannerUrl.trim() || null,
        },
      };

      setUser(updatedUser);
      setForm(deriveProfileForm(updatedUser));
      setNameEditing(false);
      setSaveSuccess(t.saveSuccess);
      router.refresh();
    } catch {
      setSaveError(t.serverError);
    } finally {
      setSaving(false);
    }
  };

  const openProfileView = () => {
    if (user) {
      setForm(deriveProfileForm(user));
    }
    setSaveError("");
    setSaveSuccess("");
    setNameEditing(false);
    setShowPresets(false);
    setLangMenuOpen(false);
    setActiveView("profile");
  };

  const openAchievementsView = async () => {
    setAchError("");
    setAchSuccess("");
    setAddAchOpen(false);
    setSelectedAch(null);
    setLangMenuOpen(false);
    setActiveView("achievements");
    setAchLoading(true);

    try {
      const res = await fetch("/api/achievements");
      const data = await res.json();
      if (res.ok && Array.isArray(data.achievements)) {
        setMyAchievements(data.achievements);
      }
    } catch {
      // Ignore transient fetch errors
    } finally {
      setAchLoading(false);
    }
  };

  const handleAchImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAchError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAchError(t.fileTypeError);
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setAchError(t.fileSizeError);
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

  const handleCreateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAchError("");
    setAchSuccess("");

    if (!achTitle.trim() || !achImageUrl.trim()) {
      setAchError(t.achMissingError);
      return;
    }

    setAchSubmitting(true);
    try {
      const res = await fetch("/api/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: achTitle.trim(),
          category: achCategory,
          description: achDescription.trim(),
          imageUrl: achImageUrl.trim(),
          proofUrl: achImageUrl.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.achievement) {
        setAchError(data.error || t.saveErrorDefault);
        setAchSubmitting(false);
        return;
      }

      setMyAchievements((prev) => [data.achievement, ...prev]);
      setAddAchOpen(false);
      setAchTitle("");
      setAchImageUrl("");
      setAchCategory(ACHIEVEMENT_CATEGORIES[0]);
      setAchDescription("");
      setAchSuccess(t.achCreateSuccess);
      router.refresh();
    } catch {
      setAchError(t.serverError);
    } finally {
      setAchSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="tma-glass-card rounded-[28px] p-8 text-center text-xs font-semibold text-slate-500">
          {t.loading}
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const fullName =
    user.profile?.fullName || user.phone || user.email || t.roleStudent;
  const facultyLabel = user.profile?.dekanat || user.profile?.faculty || "TIU";
  const groupLabel =
    user.profile?.groupName && user.profile.groupName !== "Biriktirilmagan"
      ? `${user.profile.groupName}${
          user.profile.courseYear ? ` • ${user.profile.courseYear}${t.courseSuffix}` : ""
        }`
      : "";
  const isStudent = user.role === "STUDENT";
  const roleLabel =
    user.role === "STUDENT"
      ? t.roleStudent
      : user.role === "DEPT_ADMIN"
      ? t.roleDept
      : t.roleAdmin;

  const fullNamePreview =
    [form.firstName.trim(), form.lastName.trim()].filter(Boolean).join(" ") ||
    fullName;

  const hasCustomDekanat =
    form.dekanat && !DEKANATLAR.includes(form.dekanat);

  // View D: Guruhim (My Team & Sardor Management)
  if (activeView === "team") {
    return (
      <TmaMyTeamSection
        lang={lang}
        onBack={() => setActiveView("main")}
      />
    );
  }

  // View E: E'lon berish (Sardor Recruitment Announcements)
  if (activeView === "announcements") {
    return (
      <TmaAnnouncementsSection
        lang={lang}
        onBack={() => setActiveView("main")}
      />
    );
  }

  // View F: Xabarnomalar (In-app Push Notifications)
  if (activeView === "notifications") {
    return (
      <TmaNotificationsSection
        lang={lang}
        onBack={() => setActiveView("main")}
        onOpenTeam={() => setActiveView("team")}
        onUnreadChange={setUnreadNotifCount}
      />
    );
  }

  // View B: Profilim (Inline Profile Editor)
  if (activeView === "profile") {
    return (
      <div
        key="settings-profile"
        className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveView("main")}
            className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.backToSettings}</span>
          </button>

          {isStudent && (
            <Link
              href={`/tma/talents/${user.id}`}
              className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-slate-700 hover:text-[#1D4ED8]"
            >
              <span>{t.publicProfile}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          {/* Header Card: Banner + Circular Avatar + Bold Name & Pencil Button */}
          <section className="tma-glass-card rounded-[28px] overflow-hidden">
            {/* Banner Preview + Upload */}
            <div className="h-28 sm:h-32 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
              {form.bannerUrl ? (
                <img
                  src={form.bannerUrl}
                  alt={fullNamePreview}
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <div className="pointer-events-none absolute -top-8 -left-8 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
                  <div className="pointer-events-none absolute -bottom-8 right-6 w-36 h-36 rounded-full bg-blue-300/20 blur-2xl" />
                </>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

              <div className="absolute top-3 right-3 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPresets((v) => !v)}
                  className="px-2.5 py-1.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-[10.5px] font-extrabold text-[#1D4ED8] shadow-md inline-flex items-center space-x-1"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{t.presetsToggle}</span>
                </button>

                <label
                  aria-label={t.bannerEditAria}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-[#1D4ED8] flex items-center justify-center shadow-md cursor-pointer transition-all"
                >
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFile("bannerUrl", e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="px-5 pb-5">
              {/* Circular Avatar with Upload Button */}
              <div className="flex items-end justify-between gap-2">
                <div className="relative w-20 h-20 -mt-10 z-10 flex-shrink-0">
                  <div className="w-20 h-20 rounded-full ring-4 ring-white shadow-lg overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white text-2xl font-black">
                    {form.avatarUrl ? (
                      <img
                        src={form.avatarUrl}
                        alt={fullNamePreview}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      fullNamePreview.charAt(0).toUpperCase()
                    )}
                  </div>

                  <label
                    aria-label={t.avatarEditAria}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white text-[#1D4ED8] border border-blue-100 shadow-md flex items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile("avatarUrl", e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <span className="tma-neu-chip px-3 py-1 rounded-full text-[11px] font-bold text-[#1D4ED8]">
                  {roleLabel}
                </span>
              </div>

              {/* Optional Toggleable Preset Banner Strip */}
              {showPresets && (
                <div className="mt-4 p-3 rounded-2xl bg-blue-50/75 border border-blue-100 space-y-2">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                    {t.presetsTitle}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {BANNER_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            bannerUrl: preset.url,
                          }))
                        }
                        className={`rounded-xl overflow-hidden border-2 text-left transition-all ${
                          form.bannerUrl === preset.url
                            ? "border-[#2563EB] shadow-sm"
                            : "border-white"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="h-11 w-full object-cover"
                        />
                        <div className="bg-white px-2 py-1 text-[10.5px] font-bold text-slate-700">
                          {preset.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bold Ism Familiya + Circular Pencil Icon Right Beside It */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0">
                    <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
                      {fullNamePreview}
                    </h1>
                    <button
                      type="button"
                      aria-label={t.nameEditAria}
                      onClick={() => {
                        setNameEditing((prev) => {
                          const next = !prev;
                          if (next) {
                            setTimeout(
                              () => firstNameInputRef.current?.focus(),
                              0
                            );
                          }
                          return next;
                        });
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        nameEditing
                          ? "bg-[#2563EB] text-white shadow-sm"
                          : "tma-neu-chip text-[#1D4ED8] hover:text-[#2563EB]"
                      }`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline First / Last Name Inputs toggled & focused by Pencil Icon */}
                {nameEditing && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1 animate-tma-fade-up">
                    <div>
                      <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        {t.firstNameLabel}
                      </label>
                      <input
                        ref={firstNameInputRef}
                        type="text"
                        required
                        value={form.firstName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            firstName: e.target.value,
                          }))
                        }
                        className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        {t.lastNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={form.lastName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            lastName: e.target.value,
                          }))
                        }
                        className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <p className="text-xs font-medium text-slate-500 truncate">
                  {form.headline || `${form.dekanat}${form.groupName ? ` • ${form.groupName}` : ""}`}
                </p>
              </div>
            </div>
          </section>

          {saveError && (
            <div className="p-3.5 bg-red-50/90 border border-red-200 rounded-2xl text-xs text-red-700 font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="p-3.5 bg-emerald-50/95 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {/* Profile Form Fields */}
          <section className="tma-glass-card rounded-[28px] p-5 space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.headlineLabel}
              </label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, headline: e.target.value }))
                }
                placeholder={t.headlinePlaceholder}
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t.facultyLabel}
                </label>
                <select
                  value={form.dekanat}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, dekanat: e.target.value }))
                  }
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                >
                  {hasCustomDekanat && (
                    <option value={form.dekanat}>{form.dekanat}</option>
                  )}
                  {DEKANATLAR.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t.specialtyLabel}
                </label>
                <input
                  type="text"
                  value={form.specialty}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, specialty: e.target.value }))
                  }
                  className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t.groupLabel}
                </label>
                <input
                  type="text"
                  value={form.groupName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, groupName: e.target.value }))
                  }
                  placeholder="SE-22-01"
                  className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t.courseLabel}
                </label>
                <select
                  value={form.courseYear}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, courseYear: e.target.value }))
                  }
                  className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                >
                  {[1, 2, 3, 4].map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                      {t.courseSuffix}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t.gpaLabel}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="5"
                  value={form.gpa}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gpa: e.target.value }))
                  }
                  placeholder="4.85"
                  className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.phoneLabel}
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+998 90 123 45 67"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.interestsLabel}
              </label>
              <input
                type="text"
                value={form.interests}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, interests: e.target.value }))
                }
                placeholder="AI, Backend, Fintech, Robotics (max 4 ta)"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
              />
              {form.interests.trim() && (
                <p className="mt-1.5 px-1 text-[11px] font-bold text-[#1D4ED8] line-clamp-2 leading-snug">
                  {form.interests
                    .split(/[,·•]/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 4)
                    .join(" · ")}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.skillsLabel}
              </label>
              <input
                type="text"
                value={form.skills}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, skills: e.target.value }))
                }
                placeholder="Python, TypeScript, Next.js, SQL"
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.experienceLabel}
              </label>
              <textarea
                rows={3}
                value={form.experience}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, experience: e.target.value }))
                }
                placeholder={t.experiencePlaceholder}
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t.bioLabel}
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="tma-royal-btn w-full py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? t.savingProfileBtn : t.saveProfileBtn}</span>
            </button>
          </section>
        </form>
      </div>
    );
  }

  // View C: Mening yutuqlarim (Inline Achievements List + "+" Add Photo & Title Modal)
  if (activeView === "achievements") {
    return (
      <div
        key="settings-achievements"
        className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
      >
        {/* Top Bar with Back, Title & Circular "+" Add Button */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveView("main")}
            className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8] flex-shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.backToSettings}</span>
          </button>

          <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight truncate">
            {t.achievementsLabel}
          </h1>

          <button
            type="button"
            aria-label={t.achAddAria}
            onClick={() => {
              setAchError("");
              setAddAchOpen(true);
            }}
            className="w-10 h-10 rounded-full tma-royal-btn flex items-center justify-center flex-shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {achSuccess && (
          <div className="p-3.5 bg-emerald-50/95 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{achSuccess}</span>
          </div>
        )}

        {/* Achievements List */}
        {achLoading ? (
          <div className="tma-glass-card rounded-[28px] p-8 text-center text-xs font-semibold text-slate-500">
            {t.achLoadingText}
          </div>
        ) : myAchievements.length === 0 ? (
          <div className="tma-glass-card rounded-[28px] p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto border border-blue-100">
              <Trophy className="w-6 h-6" />
            </div>
            <h2 className="text-sm font-black text-slate-900">
              {t.achEmptyTitle}
            </h2>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              {t.achEmptyDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setAchError("");
                setAddAchOpen(true);
              }}
              className="tma-royal-btn inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-2xl text-xs font-extrabold"
            >
              <Plus className="w-4 h-4" />
              <span>{t.achAddFirstBtn}</span>
            </button>
          </div>
        ) : (
          <section className="tma-glass-card rounded-[28px] p-4 divide-y divide-slate-100/90">
            {myAchievements.map((ach) => {
              const thumbUrl = resolveAchievementImage(ach);
              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedAch(ach)}
                  className="w-full text-left flex items-center gap-3 py-3 px-1.5 -mx-1.5 rounded-2xl hover:bg-blue-50/50 active:scale-[0.99] transition-all"
                >
                  <div className="w-[82px] h-[58px] rounded-2xl overflow-hidden flex-shrink-0 border border-white shadow-sm bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]">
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

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {ach.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-400 mt-1 truncate">
                      {formatDateDDMMYYYY(ach.dateAchieved)} • {ach.category}
                    </p>
                  </div>

                  <div className="flex-shrink-0">
                    {ach.status === "APPROVED" ? (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black inline-flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>+{ach.points}</span>
                      </span>
                    ) : ach.status === "REJECTED" ? (
                      <span className="px-2.5 py-1 rounded-xl bg-red-50 text-red-700 border border-red-200 text-[10.5px] font-extrabold inline-flex items-center space-x-1">
                        <XCircle className="w-3 h-3" />
                        <span>{t.achStatusRejected}</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-[10.5px] font-extrabold inline-flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{t.achStatusPending}</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </section>
        )}

        {/* Achievement Detail Modal */}
        {selectedAch && (
          <div
            onClick={() => setSelectedAch(null)}
            className="fixed inset-0 z-[60] bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="tma-glass-card w-full max-w-md rounded-[28px] overflow-hidden max-h-[88vh] flex flex-col"
            >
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
                    <div className="h-44 w-full bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex items-center justify-center text-white">
                      <Award className="w-12 h-12 text-amber-300" />
                    </div>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setSelectedAch(null)}
                  aria-label={t.closeBtn}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white backdrop-blur-md text-slate-700 flex items-center justify-center shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-100 text-[10.5px] font-extrabold">
                    {selectedAch.category}
                  </span>
                  {selectedAch.status === "APPROVED" ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black">
                      {t.achStatusApproved} (+{selectedAch.points})
                    </span>
                  ) : selectedAch.status === "REJECTED" ? (
                    <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold">
                      {t.achStatusRejected}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                      {t.achStatusPending}
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {selectedAch.title}
                </h3>

                {selectedAch.description && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {selectedAch.description}
                  </p>
                )}

                {selectedAch.adminFeedback && (
                  <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-100 text-xs text-slate-700">
                    <span className="font-extrabold text-[#1D4ED8]">
                      {t.achFeedbackLabel}:{" "}
                    </span>
                    {selectedAch.adminFeedback}
                  </div>
                )}

                <div className="flex items-center space-x-1.5 pt-1 text-[11px] font-semibold text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{formatDateDDMMYYYY(selectedAch.dateAchieved)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAch(null)}
                  className="tma-royal-btn w-full py-3 rounded-2xl text-xs sm:text-sm font-extrabold"
                >
                  {t.closeBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add New Achievement Modal (Photo Upload + Title) */}
        {addAchOpen && (
          <div
            onClick={() => setAddAchOpen(false)}
            className="fixed inset-0 z-[60] bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="tma-glass-card w-full max-w-md rounded-[28px] p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-blue-100/80 pb-3">
                <h3 className="text-base font-black text-slate-900">
                  {t.achModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setAddAchOpen(false)}
                  aria-label={t.closeBtn}
                  className="tma-neu-chip w-8 h-8 rounded-xl flex items-center justify-center text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {achError && (
                <div className="p-3 bg-red-50/90 border border-red-200 rounded-2xl text-xs text-red-700 font-semibold flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                  <span>{achError}</span>
                </div>
              )}

              <form onSubmit={handleCreateAchievement} className="space-y-4">
                {/* Photo Upload Area */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.achPhotoLabel}
                  </label>
                  {achImageUrl ? (
                    <div className="relative rounded-2xl overflow-hidden border border-white shadow-sm bg-blue-50/50">
                      <img
                        src={achImageUrl}
                        alt={achTitle || t.achModalTitle}
                        className="w-full h-44 object-contain"
                      />
                      <div className="absolute top-2.5 right-2.5 flex items-center space-x-1.5">
                        <label className="px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-extrabold text-[#1D4ED8] shadow cursor-pointer">
                          {t.achPhotoChange}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAchImageFile}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setAchImageUrl("")}
                          aria-label={t.closeBtn}
                          className="w-7 h-7 rounded-full bg-white/95 text-slate-600 shadow flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="tma-neu-chip w-full py-7 px-4 rounded-2xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center space-y-2 cursor-pointer text-center hover:border-[#2563EB] transition-colors">
                      <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-extrabold text-[#1D4ED8]">
                        {t.achPhotoBtn}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAchImageFile}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.achTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={achTitle}
                    onChange={(e) => setAchTitle(e.target.value)}
                    placeholder={t.achTitlePlaceholder}
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.achCategoryLabel}
                  </label>
                  <select
                    value={achCategory}
                    onChange={(e) => setAchCategory(e.target.value)}
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-none"
                  >
                    {ACHIEVEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Description */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.achDescLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={achDescription}
                    onChange={(e) => setAchDescription(e.target.value)}
                    placeholder={t.achDescPlaceholder}
                    className="tma-neu-input w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={achSubmitting}
                  className="tma-royal-btn w-full py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-extrabold disabled:opacity-50"
                >
                  {achSubmitting ? t.achSubmittingBtn : t.achSubmitBtn}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // View A: Main Sozlamalar Screen (glides in from right)
  return (
    <div
      key="settings-main"
      className="max-w-lg mx-auto px-4 py-5 space-y-4 animate-tma-slide-right"
    >
      {/* Page Title + Push Notification Bell */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(37,99,235,0.3)]">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
              {t.settingsTitle}
            </h1>
            <p className="text-[11px] text-slate-500">{t.settingsSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setLangMenuOpen(false);
            setActiveView("notifications");
          }}
          aria-label="Xabarnomalar"
          className="relative tma-neu-chip w-10 h-10 rounded-2xl flex items-center justify-center text-slate-700 hover:text-[#1D4ED8]"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white">
              {unreadNotifCount > 9 ? "9+" : unreadNotifCount}
            </span>
          )}
        </button>
      </div>

      {/* 1. Own Profile Hero Card (Banner + Circular Avatar) */}
      <section
        style={{ animationDelay: "80ms" }}
        className="tma-glass-card rounded-[28px] overflow-hidden animate-tma-fade-up"
      >
        <div className="h-28 sm:h-32 w-full relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F172A]">
          {user.profile?.bannerUrl ? (
            <img
              src={user.profile.bannerUrl}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <div className="pointer-events-none absolute -top-8 -left-8 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-8 right-6 w-36 h-36 rounded-full bg-blue-300/20 blur-2xl" />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
        </div>

        <div className="px-5 pb-5">
          <div className="flex items-end justify-between gap-2">
            {/* Circular Avatar overlapping banner */}
            <div className="w-20 h-20 rounded-full ring-4 ring-white shadow-lg -mt-10 relative z-10 overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white text-2xl font-black flex-shrink-0">
              {user.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                fullName.charAt(0).toUpperCase()
              )}
            </div>

            <button
              type="button"
              onClick={openProfileView}
              className="tma-neu-chip px-3 py-1.5 rounded-full text-[11px] font-extrabold text-[#1D4ED8] inline-flex items-center space-x-1"
            >
              <Pencil className="w-3 h-3" />
              <span>{t.myProfileBadge}</span>
            </button>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex items-center space-x-1.5">
              <h2 className="text-lg font-black text-slate-900 truncate">
                {fullName}
              </h2>
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            </div>

            <p className="text-xs font-semibold text-[#1D4ED8] line-clamp-1">
              {user.profile?.headline ||
                `${facultyLabel}${groupLabel ? ` • ${groupLabel}` : ""}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-slate-100">
            <span className="tma-chip-dark px-3 py-1 rounded-full text-[11px] font-bold">
              {roleLabel}
            </span>
            {isStudent && (
              <>
                <span className="tma-chip-dark px-3 py-1 rounded-full text-[11px] font-extrabold inline-flex items-center space-x-1">
                  <Trophy className="w-3 h-3 text-blue-300" />
                  <span>
                    {user.profile?.totalPoints ?? 0} {t.pointsSuffix}
                  </span>
                </span>
                <span className="tma-chip-dark px-3 py-1 rounded-full text-[11px] font-extrabold">
                  GPA{" "}
                  {user.profile?.gpa && user.profile.gpa > 0
                    ? user.profile.gpa.toFixed(2)
                    : "—"}
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. Menu List Card: Profilim, Yutuqlarim, So'rovlarim / Arizalarim */}
      <div
        style={{ animationDelay: "140ms" }}
        className="tma-glass-card rounded-[28px] p-3 space-y-2 animate-tma-fade-up"
      >
        <button
          type="button"
          onClick={openProfileView}
          className="tma-neu-chip w-full text-left flex items-center justify-between p-3.5 rounded-2xl"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                {t.myProfileLabel}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {t.myProfileDesc}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
        </button>

        {isStudent ? (
          <>
            <button
              type="button"
              onClick={() => {
                setLangMenuOpen(false);
                setActiveView("team");
              }}
              className="tma-neu-chip w-full text-left flex items-center justify-between p-3.5 rounded-2xl"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {t.myTeamLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {t.myTeamDesc}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setLangMenuOpen(false);
                setActiveView("announcements");
              }}
              className="tma-neu-chip w-full text-left flex items-center justify-between p-3.5 rounded-2xl"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {t.announcementsLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {t.announcementsDesc}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            </button>

            <button
              type="button"
              onClick={openAchievementsView}
              className="tma-neu-chip w-full text-left flex items-center justify-between p-3.5 rounded-2xl"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {t.achievementsLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {t.achievementsDesc}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            </button>

            <Link
              href="/dashboard/student/applications"
              className="tma-neu-chip flex items-center justify-between p-3.5 rounded-2xl"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {t.applicationsLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {t.applicationsDesc}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            </Link>

            <Link
              href="/tma/ranks"
              className="tma-neu-chip flex items-center justify-between p-3.5 rounded-2xl"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 border border-amber-200">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {lang === "ru"
                      ? "Цифровые звания и уровни"
                      : "Raqamli unvonlar va darajalar"}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {lang === "ru"
                      ? "Условия, суть и привилегии всех званий"
                      : "Barcha unvonlar mohiyati, shartlari va imtiyozlari"}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            </Link>
          </>
        ) : (
          <Link
            href="/dashboard/department"
            className="tma-neu-chip flex items-center justify-between p-3.5 rounded-2xl"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
                <Settings className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                  {t.deptLabel}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {t.deptDesc}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          </Link>
        )}
      </div>

      {/* 3. Language Dropdown Card: O'zbekcha | Русский */}
      <div
        style={{ animationDelay: "190ms" }}
        className="tma-glass-card rounded-[28px] p-3.5 space-y-2 animate-tma-fade-up relative z-20"
      >
        <button
          type="button"
          aria-expanded={langMenuOpen}
          aria-haspopup="listbox"
          onClick={() => setLangMenuOpen((prev) => !prev)}
          className="tma-neu-chip w-full px-4 py-3 rounded-2xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0 border border-blue-100">
              <Languages className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {t.appLanguage}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {t.languageHint}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-100 text-xs font-extrabold">
              {lang === "uz" ? t.langUz : t.langRu}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                langMenuOpen ? "rotate-180 text-[#1D4ED8]" : ""
              }`}
            />
          </div>
        </button>

        {langMenuOpen && (
          <div
            role="listbox"
            aria-label={t.appLanguage}
            className="rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-[0_14px_30px_rgba(37,99,235,0.14)] p-1.5 space-y-1 animate-tma-fade-up"
          >
            {(
              [
                { code: "uz" as TmaLanguage, label: t.langUz },
                { code: "ru" as TmaLanguage, label: t.langRu },
              ] as const
            ).map((opt) => {
              const selected = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLang(opt.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-all ${
                    selected
                      ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-sm"
                      : "text-slate-700 hover:bg-blue-50/70"
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="w-4 h-4 text-white" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Bottom Action (Logout only) */}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="w-full py-3.5 px-4 rounded-2xl bg-red-50/90 hover:bg-red-100/90 border border-red-200/80 text-red-600 font-extrabold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-xs transition-all disabled:opacity-50"
      >
        <LogOut className="w-4 h-4" />
        <span>{loggingOut ? t.loggingOut : t.logoutBtn}</span>
      </button>
    </div>
  );
}
