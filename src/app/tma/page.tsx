"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTelegram } from "@/components/telegram/TelegramProvider";
import { validatePassword, validateTiuMail } from "@/lib/validation";

type AuthMode = "welcome" | "login" | "register";
const WELCOME_SEEN_KEY = "tiu_tma_seen_welcome";
const LOGGED_OUT_KEY = "tiu_tma_logged_out";
const SESSION_TOKEN_KEY = "tiu_tma_session_token";

export default function TmaAuthPage() {
  const router = useRouter();
  const { isTelegram, isReady, initData, tgUser } = useTelegram();

  const [checking, setChecking] = useState(true);
  const [loadProgress, setLoadProgress] = useState(18);
  const [loadStage, setLoadStage] = useState("Tizim ishga tushmoqda...");
  const [mode, setMode] = useState<AuthMode>("register");
  const [muted, setMuted] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login state (faqat Hero-Study @tiumail.uz + parol)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Register state (Ism, Familiya ketma-ket, majburiy @tiumail.uz, parol va qayta kiritish)
  const [regForm, setRegForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showRegPass, setShowRegPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [regEmailFocused, setRegEmailFocused] = useState(false);

  const regEmailTrimmed = regForm.email.trim();
  const regEmailCheck = validateTiuMail(regEmailTrimmed);
  const showRegEmailNotice = regEmailFocused || regEmailTrimmed.length > 0;
  const regEmailHasOtherDomain =
    regEmailTrimmed.includes("@") && !regEmailTrimmed.toLowerCase().endsWith("@tiumail.uz");

  const passwordCheck = validatePassword(regForm.password);
  const passwordsMatch =
    regForm.confirmPassword.length > 0 && regForm.password === regForm.confirmPassword;
  const passwordRules = [
    { met: passwordCheck.hasMinLength, label: "Kamida 6 ta belgi" },
    { met: passwordCheck.hasUppercase, label: "Kamida 1 ta katta harf (A–Z)" },
  ];

  // Dynamic startup check: active cookie -> localStorage token restore -> Telegram initData auto-login
  useEffect(() => {
    if (!isReady) return;
    let cancelled = false;

    const persistSessionToken = (token?: string) => {
      try {
        localStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.setItem("tiu_tma_mode", "1");
        if (token) {
          localStorage.setItem(SESSION_TOKEN_KEY, token);
        }
      } catch {
        // Ignore storage restrictions
      }
    };

    const runStartupCheck = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);
      const startedAt = Date.now();

      const waitMinSplash = async () => {
        const elapsed = Date.now() - startedAt;
        if (elapsed < 650) {
          await new Promise((r) => setTimeout(r, 650 - elapsed));
        }
      };

      try {
        let loggedOutFlag = false;
        let savedToken = "";
        try {
          loggedOutFlag =
            localStorage.getItem(LOGGED_OUT_KEY) === "1" ||
            sessionStorage.getItem(LOGGED_OUT_KEY) === "1";
          savedToken = localStorage.getItem(SESSION_TOKEN_KEY) || "";
        } catch {
          loggedOutFlag = false;
        }

        if (!cancelled) {
          setLoadProgress(38);
          setLoadStage("Sessiya tekshirilmoqda...");
        }

        // 1. Check active HttpOnly cookie session
        if (!loggedOutFlag) {
          const meRes = await fetch("/api/auth/me", {
            signal: controller.signal,
            cache: "no-store",
          });
          const meData = await meRes.json();
          if (cancelled) return;

          if (meData?.user) {
            setLoadProgress(100);
            setLoadStage("Xush kelibsiz!");
            await waitMinSplash();
            if (!cancelled) {
              router.replace("/tma/home");
            }
            return;
          }

          // 2. Restore persistent session from localStorage token (if mobile WebView cleared cookie)
          if (savedToken) {
            setLoadProgress(68);
            setLoadStage("Hisobingiz tiklanmoqda...");
            const restoreRes = await fetch("/api/auth/restore", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: savedToken }),
              signal: controller.signal,
            });
            const restoreData = await restoreRes.json();
            if (cancelled) return;

            if (restoreData?.authenticated && restoreData?.user) {
              persistSessionToken(restoreData.sessionToken);
              setLoadProgress(100);
              setLoadStage("Xush kelibsiz!");
              await waitMinSplash();
              if (!cancelled) {
                router.replace("/tma/home");
              }
              return;
            } else {
              try {
                localStorage.removeItem(SESSION_TOKEN_KEY);
              } catch {
                // Ignore
              }
            }
          }

          // 3. Telegram initData auto-login for linked accounts
          if (isTelegram && initData) {
            setLoadProgress(82);
            setLoadStage("Telegram hisobi aniqlanmoqda...");
            const tgRes = await fetch("/api/auth/telegram", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ initData }),
              signal: controller.signal,
            });
            const tgData = await tgRes.json();
            if (cancelled) return;

            if (tgData?.authenticated && tgData?.user) {
              persistSessionToken(tgData.sessionToken);
              setLoadProgress(100);
              setLoadStage("Xush kelibsiz!");
              await waitMinSplash();
              if (!cancelled) {
                router.replace("/tma/home");
              }
              return;
            }

            if (tgData?.telegramUser) {
              setRegForm((prev) => ({
                ...prev,
                firstName: prev.firstName || tgData.telegramUser.firstName || "",
                lastName: prev.lastName || tgData.telegramUser.lastName || "",
              }));
            }
          }
        } else if (tgUser) {
          setRegForm((prev) => ({
            ...prev,
            firstName: prev.firstName || tgUser.first_name || "",
            lastName: prev.lastName || tgUser.last_name || "",
          }));
        }

        if (!cancelled) {
          setLoadProgress(100);
          setLoadStage("Tayyor!");
          await waitMinSplash();
        }
      } catch {
        // Fallback cleanly to welcome/login panel
      } finally {
        clearTimeout(timeoutId);
        if (!cancelled) {
          let seenWelcome = false;
          try {
            seenWelcome = localStorage.getItem(WELCOME_SEEN_KEY) === "1";
          } catch {
            seenWelcome = false;
          }
          setMode(seenWelcome ? "login" : "register");
          setChecking(false);
        }
      }
    };

    runStartupCheck();
    return () => {
      cancelled = true;
    };
  }, [isReady, isTelegram, initData, tgUser, router]);

  const switchMode = (nextMode: AuthMode) => {
    setError("");
    if (nextMode !== "welcome") {
      try {
        localStorage.setItem(WELCOME_SEEN_KEY, "1");
      } catch {
        // Ignore storage restrictions
      }
    }
    setMode(nextMode);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailCheck = validateTiuMail(loginEmail);
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Faqat @tiumail.uz email manzili bilan kirish mumkin");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailCheck.cleanEmail,
          login: emailCheck.cleanEmail,
          password: loginPassword,
          strictTiuMail: true,
          telegramInitData: initData || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kirishda xatolik yuz berdi");
        setLoading(false);
        return;
      }

      try {
        localStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.setItem("tiu_tma_mode", "1");
        if (data.sessionToken) {
          localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
        }
      } catch {
        // Ignore storage restrictions
      }

      router.push("/tma/home");
      router.refresh();
    } catch {
      setError("Server bilan aloqa uzildi. Qaytadan urinib ko'ring.");
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailValidation = validateTiuMail(regForm.email);
    if (!emailValidation.valid) {
      setError(emailValidation.error || "Hero-Study email (@tiumail.uz) noto'g'ri kiritilgan");
      return;
    }

    const pwValidation = validatePassword(regForm.password);
    if (!pwValidation.valid) {
      setError(pwValidation.error || "Parol talablarga javob bermaydi");
      return;
    }

    if (regForm.password !== regForm.confirmPassword) {
      setError("Parollar bir-biriga mos kelmadi. Qaytadan tekshiring.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: regForm.firstName,
          lastName: regForm.lastName,
          phone: regForm.phone,
          email: emailValidation.cleanEmail,
          password: regForm.password,
          confirmPassword: regForm.confirmPassword,
          telegramInitData: initData || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ro'yxatdan o'tishda xatolik yuz berdi");
        setLoading(false);
        return;
      }

      try {
        localStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.removeItem(LOGGED_OUT_KEY);
        sessionStorage.setItem("tiu_tma_mode", "1");
        if (data.sessionToken) {
          localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
        }
      } catch {
        // Ignore storage restrictions
      }

      router.push("/tma/home");
      router.refresh();
    } catch {
      setError("Server bilan aloqa uzildi. Qaytadan urinib ko'ring.");
      setLoading(false);
    }
  };

  // Dynamic Animated Splash Loader
  if (checking) {
    return (
      <div className="relative min-h-screen flex flex-col items-center justify-center px-5 py-10 overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#eef3fc] to-[#e1ebfc]">
        {/* Animated ambient glow orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl animate-pulse" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl animate-pulse" />

        <div className="relative tma-glass-card rounded-[32px] p-8 sm:p-10 max-w-sm w-full text-center space-y-6 animate-tma-page-enter">
          {/* Dynamic Dual Orbiting Rings + Brand Logo */}
          <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-[3px] border-blue-100" />
            <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#2563EB] border-r-[#3B82F6] animate-spin" />
            <div
              className="absolute inset-2.5 rounded-full border-2 border-transparent border-b-[#1D4ED8]/70 border-l-sky-400/70 animate-spin"
              style={{ animationDirection: "reverse", animationDuration: "1.6s" }}
            />
            <div className="w-16 h-16 rounded-2xl bg-white/95 shadow-sm flex items-center justify-center p-2">
              <img
                src="/images/tiu-talents-logo.jpg"
                alt="Tashkent International University Talents"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-black text-base text-slate-900 tracking-tight">
              TIU Talents
            </p>
            <p className="text-xs font-semibold text-[#1D4ED8] transition-all duration-300">
              {loadStage}
            </p>
          </div>

          {/* Dynamic Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-blue-100/90 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#1D4ED8] transition-all duration-500 ease-out"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 px-0.5">
              <span>Toshkent Xalqaro Universiteti</span>
              <span className="text-[#1D4ED8]">{loadProgress}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "welcome") {
    return (
      <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-black">
        {/* Frameless Full-Page Onboarding Video */}
        <video
          src="/videos/onboarding.mp4"
          autoPlay
          muted={muted}
          loop
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Top-Right Subtle Frosted Mute/Unmute Toggle */}
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Ovozni yoqish" : "Ovozni o'chirish"}
          className="tma-chip-glass fixed top-5 right-5 z-20 w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-white" />
          ) : (
            <Volume2 className="w-4 h-4 text-white" />
          )}
        </button>

        {/* Subtle Bottom Scrim + Two Action Buttons */}
        <div
          className="fixed inset-x-0 bottom-0 z-20 px-5 pt-20 pb-8 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"
          style={{
            paddingBottom: "max(2rem, calc(env(safe-area-inset-bottom) + 1rem))",
          }}
        >
          <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="tma-royal-btn w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold flex items-center justify-center space-x-1.5"
            >
              <span>Kirish</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              className="tma-chip-glass w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold text-white hover:bg-white/25 transition-all"
            >
              Ro&apos;yxatdan o&apos;tish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-6 sm:py-10 overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#eef3fc] to-[#e4ecfb]">
      {/* Soft ambient royal-blue orbs for glassmorphism depth */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#2563EB]/18 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-28 w-72 h-72 rounded-full bg-[#3B82F6]/14 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 w-72 h-72 rounded-full bg-[#1D4ED8]/14 blur-3xl" />

      <div className="relative w-full max-w-md tma-glass-card p-6 sm:p-8 rounded-[32px] space-y-5 animate-tma-page-enter">
        {/* Header / Brand Logo & Title */}
        <div className="text-center space-y-3 pt-1">
          <img
            src="/images/tiu-talents-logo.jpg"
            alt="Tashkent International University Talents"
            className="h-24 sm:h-28 w-auto mx-auto object-contain mix-blend-multiply"
          />
          <div className="space-y-1">
            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug px-2">
              Tashkent International University iqtidorli talabalar platformasi
            </h1>
            <p className="text-xs font-semibold text-[#1D4ED8]">
              {mode === "login"
                ? "Hero-Study pochta orqali kirish"
                : "Hero-Study pochta orqali ro'yxatdan o'tish"}
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-50/90 backdrop-blur-sm border border-red-200 text-red-700 px-3.5 py-2.5 rounded-2xl text-xs flex items-start space-x-2 shadow-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {mode === "login" ? (
          <>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <label className="text-xs font-extrabold text-slate-800">
                    Hero-Study Email *
                  </label>
                  <span className="text-[11px] font-bold text-[#2563EB]">
                    @tiumail.uz
                  </span>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#2563EB]/80 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="misol@tiumail.uz"
                    className="tma-neu-input w-full pl-10 pr-4 py-3 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5 px-0.5">
                  Parol *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#2563EB]/80 absolute left-3.5 top-3.5" />
                  <input
                    type={showLoginPass ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="tma-neu-input w-full pl-10 pr-11 py-3 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label="Parolni ko'rsatish"
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-[#1D4ED8] p-0.5 transition-colors"
                  >
                    {showLoginPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="tma-royal-btn w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>{loading ? "Kirilmoqda..." : "Kirish"}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="text-center text-xs text-slate-600 pt-3 border-t border-slate-100">
              Hisobingiz yo&apos;qmi?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="font-extrabold text-[#1D4ED8] hover:text-[#2563EB] underline ml-1"
              >
                Hisob yaratish
              </button>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {/* Ism (ketma-ket) */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Ism *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={regForm.firstName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, firstName: e.target.value })
                    }
                    placeholder="Jasur"
                    className="tma-neu-input w-full pl-10 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Familiya (ketma-ket, pastida) */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Familiya *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={regForm.lastName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, lastName: e.target.value })
                    }
                    placeholder="Aliyev"
                    className="tma-neu-input w-full pl-10 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Hero-Study Email (Majburiy: misol@tiumail.uz) */}
              <div className="relative">
                {/* Ogohlantirish belgisi — yozish/fokus davomida label ustidan chiqadi */}
                <div
                  className={`overflow-hidden transition-all duration-200 ease-out ${
                    showRegEmailNotice
                      ? "max-h-20 opacity-100 mb-1.5 translate-y-0"
                      : "max-h-0 opacity-0 mb-0 -translate-y-1 pointer-events-none"
                  }`}
                >
                  <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-start gap-2 px-3 py-2 rounded-xl border text-[11px] font-semibold leading-snug ${
                      regEmailCheck.valid
                        ? "bg-emerald-50/95 border-emerald-200 text-emerald-700"
                        : regEmailHasOtherDomain
                        ? "bg-red-50/95 border-red-200 text-red-700"
                        : "bg-amber-50/95 border-amber-200 text-amber-800"
                    }`}
                  >
                    {regEmailCheck.valid ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${
                          regEmailHasOtherDomain ? "text-red-500" : "text-amber-500"
                        }`}
                      />
                    )}
                    <span>
                      {regEmailCheck.valid
                        ? "Hero-Study (@tiumail.uz) pochtasi to'g'ri kiritildi."
                        : regEmailHasOtherDomain
                        ? "Boshqa pochta domenlari qabul qilinmaydi — faqat Hero-Study (@tiumail.uz) pochtasi bilan ro'yxatdan o'tish mumkin."
                        : "Diqqat: faqat Hero-Study (@tiumail.uz) pochtasi bilan ro'yxatdan o'tish mumkin."}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Hero-Study Email *
                  </label>
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      const localPart = regForm.email.split("@")[0].trim();
                      if (localPart) {
                        setRegForm({ ...regForm, email: `${localPart}@tiumail.uz` });
                      }
                    }}
                    title="@tiumail.uz qo'shimchasini qo'shish"
                    className="text-[10px] font-bold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                  >
                    @tiumail.uz
                  </button>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onFocus={() => setRegEmailFocused(true)}
                    onBlur={() => setRegEmailFocused(false)}
                    onChange={(e) =>
                      setRegForm({ ...regForm, email: e.target.value })
                    }
                    placeholder="misol@tiumail.uz"
                    className={`tma-neu-input w-full pl-10 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none ${
                      regEmailHasOtherDomain
                        ? "ring-1 ring-red-300"
                        : regEmailCheck.valid
                        ? "ring-1 ring-emerald-300"
                        : ""
                    }`}
                  />
                </div>
              </div>

              {/* Telefon raqam */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Telefon raqam *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    value={regForm.phone}
                    onChange={(e) =>
                      setRegForm({ ...regForm, phone: e.target.value })
                    }
                    placeholder="+998 90 123 45 67"
                    className="tma-neu-input w-full pl-10 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Parol */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Parol *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type={showRegPass ? "text" : "password"}
                    required
                    value={regForm.password}
                    onChange={(e) =>
                      setRegForm({ ...regForm, password: e.target.value })
                    }
                    placeholder="••••••••"
                    className="tma-neu-input w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPass((v) => !v)}
                    aria-label="Parolni ko'rsatish"
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-[#1D4ED8] p-0.5 transition-colors"
                  >
                    {showRegPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Requirements Checklist */}
                <div className="mt-2 space-y-1 pl-1">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center space-x-1.5 text-[11px] font-semibold transition-colors ${
                        rule.met ? "text-emerald-600" : "text-slate-500"
                      }`}
                    >
                      {rule.met ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-blue-200 flex-shrink-0" />
                      )}
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Parolni qayta kiriting */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Parolni qayta kiriting *
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    required
                    value={regForm.confirmPassword}
                    onChange={(e) =>
                      setRegForm({ ...regForm, confirmPassword: e.target.value })
                    }
                    placeholder="Parolni tasdiqlang"
                    className="tma-neu-input w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    aria-label="Tasdiqlash parolini ko'rsatish"
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-[#1D4ED8] p-0.5 transition-colors"
                  >
                    {showConfirmPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {regForm.confirmPassword.length > 0 && (
                  <div
                    className={`mt-1.5 pl-1 flex items-center space-x-1.5 text-[11px] font-semibold ${
                      passwordsMatch ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span>Parollar mos keldi</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                        <span>Parollar mos kelmadi</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="tma-royal-btn w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>{loading ? "Yaratilmoqda..." : "Hisob yaratish"}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="text-center text-xs text-slate-600 pt-2 border-t border-blue-100/80">
              Hisobingiz bormi?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="font-extrabold text-[#1D4ED8] hover:text-[#2563EB] underline ml-1"
              >
                Tizimga kirish
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
