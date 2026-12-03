"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ArrowRight,
  Lock,
  User,
  Phone,
  Mail,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { useTelegram } from "@/components/telegram/TelegramProvider";
import { validateEmailOptional, validatePassword } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();
  const { initData } = useTelegram();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordCheck = validatePassword(formData.password);
  const passwordRules = [
    { met: passwordCheck.hasMinLength, label: "Kamida 6 ta belgi" },
    { met: passwordCheck.hasUppercase, label: "Kamida 1 ta katta harf (A–Z)" },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const pwValidation = validatePassword(formData.password);
    if (!pwValidation.valid) {
      setError(pwValidation.error || "Parol talablarga javob bermaydi");
      return;
    }

    const emailValidation = validateEmailOptional(formData.email);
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
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          email: formData.email.trim() || undefined,
          password: formData.password,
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
      } catch {
        // Ignore storage errors
      }

      // Ro'yxatdan o'tgach, to'g'ridan-to'g'ri profilni to'ldirishga yo'naltiramiz
      router.push("/dashboard/student/profile");
      router.refresh();
    } catch {
      setError("Server bilan aloqa uzildi. Qaytadan urinib ko'ring.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 glass-panel p-8 sm:p-10 rounded-3xl">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-tiu-900 to-tiu-700 text-white shadow-md shadow-tiu-900/20 mb-3 ring-1 ring-white/60">
            <GraduationCap className="w-7 h-7 text-amber-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hisob yaratish
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Dastlabki hisob oching va kabinetingizda dekanat hamda yo&apos;nalishingizni belgilang
          </p>
        </div>

        {error && (
          <div className="bg-red-50/90 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs flex items-start space-x-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Ism va Familiya */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Ism *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Jasur"
                  className="neu-sunken w-full pl-9 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Familiya *
              </label>
              <input
                type="text"
                name="lastName"
                required
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Aliyev"
                className="neu-sunken w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Telefon raqam */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Telefon Raqam *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+998 90 123 45 67"
                className="neu-sunken w-full pl-9 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600 focus:bg-white"
              />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Ushbu raqam orqali keyinchalik tizimga kirishingiz mumkin bo&apos;ladi
            </span>
          </div>

          {/* Email (ixtiyoriy) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Email (ixtiyoriy)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="misol@tiu.uz"
                className="neu-sunken w-full pl-9 pr-3 py-2.5 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Parol */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Parol *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="neu-sunken w-full pl-9 pr-10 py-2.5 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Parolni ko'rsatish"
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 p-0.5"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="mt-2 space-y-1 pl-1">
              {passwordRules.map((rule) => (
                <div
                  key={rule.label}
                  className={`flex items-center space-x-1.5 text-[11px] font-medium transition-colors ${
                    rule.met ? "text-emerald-600" : "text-slate-500"
                  }`}
                >
                  {rule.met ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-tiu-50/70 border border-tiu-200/80 rounded-2xl text-xs text-tiu-950 flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-tiu-700 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Dekanat</strong>, <strong>Yo&apos;nalish</strong> va <strong>Guruh</strong> ma&apos;lumotlarini ro&apos;yxatdan o&apos;tgach, shaxsiy kabinetingizda biriktirasiz.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="neu-btn-primary w-full py-3.5 px-4 rounded-2xl text-white font-black text-sm flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{loading ? "Ro'yxatdan o'tkazilmoqda..." : "Hisob yaratish"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-200/60">
          Hisobingiz bormi?{" "}
          <Link href="/login" className="font-bold text-tiu-800 hover:text-tiu-950 underline ml-1">
            Tizimga kirish
          </Link>
        </div>
      </div>
    </div>
  );
}
