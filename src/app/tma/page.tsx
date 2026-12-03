"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTelegram } from "@/components/telegram/TelegramProvider";
import { validateEmailOptional, validatePassword } from "@/lib/validation";

type AuthMode = "welcome" | "login" | "register";
const WELCOME_SEEN_KEY = "tiu_tma_seen_welcome";

export default function TmaAuthPage() {
  const router = useRouter();
  const { isTelegram, isReady, initData, tgUser } = useTelegram();

  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<AuthMode>("welcome");
  const [muted, setMuted] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Register state
  const [regForm, setRegForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
  });
  const [showRegPass, setShowRegPass] = useState(false);

  const passwordCheck = validatePassword(regForm.password);
  const passwordRules = [
    { met: passwordCheck.hasMinLength, label: "Kamida 6 ta belgi" },
    { met: passwordCheck.hasUppercase, label: "Kamida 1 ta katta harf (A–Z)" },
  ];

  // Startup check: existing session OR Telegram initData auto-login
  useEffect(() => {
    if (!isReady) return;
    let cancelled = false;

    const runStartupCheck = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      try {
        const meRes = await fetch("/api/auth/me", {
          signal: controller.signal,
          cache: "no-store",
        });
        const meData = await meRes.json();
        if (cancelled) return;

        if (meData?.user) {
          router.replace("/tma/home");
          return;
        }

        let loggedOutFlag = false;
        try {
          loggedOutFlag = sessionStorage.getItem("tiu_tma_logged_out") === "1";
        } catch {
          loggedOutFlag = false;
        }

        if (isTelegram && initData && !loggedOutFlag) {
          const tgRes = await fetch("/api/auth/telegram", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ initData }),
            signal: controller.signal,
          });
          const tgData = await tgRes.json();
          if (cancelled) return;

          if (tgData?.authenticated && tgData?.user) {
            router.replace("/tma/home");
            return;
          }

          if (tgData?.telegramUser) {
            setRegForm((prev) => ({
              ...prev,
              firstName: prev.firstName || tgData.telegramUser.firstName || "",
              lastName: prev.lastName || tgData.telegramUser.lastName || "",
            }));
          }
        } else if (tgUser) {
          setRegForm((prev) => ({
            ...prev,
            firstName: prev.firstName || tgUser.first_name || "",
            lastName: prev.lastName || tgUser.last_name || "",
          }));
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
          setMode(seenWelcome ? "login" : "welcome");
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
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login: loginIdentifier,
          password: loginPassword,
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
        sessionStorage.removeItem("tiu_tma_logged_out");
        sessionStorage.setItem("tiu_tma_mode", "1");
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

    const pwValidation = validatePassword(regForm.password);
    if (!pwValidation.valid) {
      setError(pwValidation.error || "Parol talablarga javob bermaydi");
      return;
    }

    const emailValidation = validateEmailOptional(regForm.email);
    if (!emailValidation.valid) {
      setError(emailValidation.error || "Email noto'g'ri kiritilgan");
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
          email: regForm.email.trim() || undefined,
          password: regForm.password,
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
        sessionStorage.removeItem("tiu_tma_logged_out");
        sessionStorage.setItem("tiu_tma_mode", "1");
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

  if (checking) {
    return (
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-8 overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#eef3fc] to-[#e4ecfb]">
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-blue-600/15 blur-3xl" />
        <div className="relative tma-glass-card rounded-[32px] p-8 max-w-sm w-full text-center space-y-4">
          <img
            src="/images/tiu-talents-logo.jpg"
            alt="Tashkent International University Talents"
            className="h-16 w-auto mx-auto object-contain mix-blend-multiply animate-pulse"
          />
          <div>
            <p className="font-extrabold text-sm text-slate-800 tracking-tight">
              Tashkent International University iqtidorli talabalar platformasi
            </p>
            <p className="text-xs text-blue-600 font-semibold mt-1.5">
              Yuklanmoqda...
            </p>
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

      <div className="relative w-full max-w-md tma-glass-card p-6 sm:p-8 rounded-[32px] space-y-5">
        {/* Header / Backgroundless Larger Brand Logo & Title */}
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
              {mode === "login" ? "Shaxsiy kabinetga kirish" : "Yangi hisob yaratish"}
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
                    Login
                  </label>
                  <span className="text-[11px] font-medium text-slate-400">
                    Telefon, email yoki ID
                  </span>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-[#2563EB]/80 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="+998 90 123 45 67 yoki email"
                    className="tma-neu-input w-full pl-10 pr-4 py-3 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5 px-0.5">
                  Parol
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
              {/* Ism va Familiya */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Ism *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#2563EB]/70 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={regForm.firstName}
                      onChange={(e) =>
                        setRegForm({ ...regForm, firstName: e.target.value })
                      }
                      placeholder="Jasur"
                      className="tma-neu-input w-full pl-9 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Familiya *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.lastName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, lastName: e.target.value })
                    }
                    placeholder="Aliyev"
                    className="tma-neu-input w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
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

              {/* Email (ixtiyoriy) */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Email (ixtiyoriy)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#2563EB]/70 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={(e) =>
                      setRegForm({ ...regForm, email: e.target.value })
                    }
                    placeholder="misol@tiu.uz"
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
