"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Home,
  Users,
  Trophy,
  Award,
} from "lucide-react";
import { useTelegram } from "@/components/telegram/TelegramProvider";

interface CurrentUser {
  id: string;
  email?: string;
  phone?: string;
  role: "STUDENT" | "DEPT_ADMIN" | "SUPER_ADMIN";
  profile?: {
    fullName: string;
    avatarUrl?: string;
    faculty?: string;
  };
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isTelegram, isMiniApp } = useTelegram();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const isDashboard = pathname.startsWith("/dashboard");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [pathname]);

  const handleLogout = async () => {
    try {
      sessionStorage.setItem("tiu_tma_logged_out", "1");
    } catch {
      // Ignore storage failures in restricted contexts
    }
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push(isTelegram || isMiniApp ? "/tma" : "/");
    router.refresh();
  };

  const navLinks = [
    { name: "Asosiy", href: "/", icon: Home },
    { name: "Jamoalar", href: "/teams", icon: Users },
    { name: "Iqtidorlilar", href: "/talents", icon: Trophy },
    { name: "Tanlovlar", href: "/opportunities", icon: Award },
  ];

  const getDashboardHref = () => {
    if (!user) return "/login";
    if (user.role === "STUDENT") return "/dashboard/student";
    return "/dashboard/department";
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b-[3px] border-slate-950 shadow-[0_4px_0_#0f172a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* YUQORI CHAP: TIU LOGO VA PIXEL BRENDING */}
          <Link href="/" className="flex items-center space-x-3 group">
            <img
              src="/images/tiu-logo.png"
              alt="Tashkent International University"
              className="h-11 sm:h-12 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <div className="flex items-center space-x-1.5 font-pixel">
                <span className="font-bold text-2xl tracking-wider text-slate-950">TIU</span>
                <span className="px-1.5 py-0.5 text-lg font-bold bg-tiu-900 text-amber-300 border-2 border-slate-950 shadow-[2px_2px_0_#0f172a]">
                  TALENTED
                </span>
              </div>
              <p className="text-[10px] tracking-widest uppercase text-slate-500 font-bold mt-0.5">
                {isDashboard ? ">> BOSHQARUV KABINETI" : ">> TOSHKENT XALQARO UNIVERSITETI"}
              </p>
            </div>
          </Link>

          {/* O'RTA: PIXEL NAVIGATSIYA */}
          {!isDashboard ? (
            <nav className="hidden md:flex items-center space-x-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`font-pixel px-3.5 py-2 text-sm font-bold tracking-wide transition-all inline-flex items-center space-x-2 border-2 ${
                      isActive
                        ? "bg-amber-300 text-slate-950 border-slate-950 shadow-[3px_3px_0_#0f172a]"
                        : "bg-transparent border-transparent text-slate-700 hover:bg-tiu-50 hover:text-slate-950 hover:border-slate-950 hover:shadow-[3px_3px_0_#0f172a]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div className="hidden md:flex items-center space-x-3">
              <Link
                href="/"
                className="pixel-btn-white inline-flex items-center space-x-2 text-xs font-bold px-4 py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Asosiy sahifaga qaytish</span>
              </Link>
            </div>
          )}

          {/* O'NG TOMON: PROFIL / KIRISH */}
          <div className="flex items-center space-x-3">
            {loading ? (
              <div className="w-24 h-10 bg-slate-200 border-2 border-slate-950 animate-pulse" />
            ) : user ? (
              <div className="flex items-center space-x-2 bg-amber-50 p-1.5 pl-2.5 pr-2 border-2 border-slate-950 shadow-[3px_3px_0_#0f172a]">
                <Link
                  href={getDashboardHref()}
                  className="flex items-center space-x-2.5 pr-2 text-slate-950 hover:text-tiu-800"
                >
                  <div className="w-8 h-8 bg-tiu-900 text-white flex items-center justify-center text-xs font-pixel font-bold uppercase overflow-hidden border-2 border-slate-950">
                    {user.profile?.avatarUrl ? (
                      <img src={user.profile.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      user.profile?.fullName?.charAt(0) || "U"
                    )}
                  </div>
                  <div className="text-left hidden lg:block">
                    <span className="font-pixel text-xs font-bold text-slate-950 block max-w-[130px] truncate leading-tight">
                      {user.profile?.fullName || user.phone || user.email}
                    </span>
                    <span className="text-[10px] font-bold text-tiu-800 block">
                      {user.role === "STUDENT" ? "TALABA" : "ADMIN"}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Chiqish"
                  className="p-1.5 bg-white text-slate-700 hover:bg-rose-500 hover:text-white border-2 border-slate-950 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="pixel-btn-primary px-5 py-2 text-sm font-bold"
              >
                KIRISH
              </Link>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Menyuni ochish"
                className="pixel-btn-white p-2"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t-2 border-slate-950 bg-white px-5 pt-3 pb-6 space-y-2 shadow-[0_6px_0_#0f172a]">
          {!isDashboard ? (
            navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-pixel flex items-center space-x-3 px-3.5 py-2.5 text-sm font-bold border-2 ${
                    isActive
                      ? "bg-amber-300 border-slate-950 text-slate-950 shadow-[3px_3px_0_#0f172a]"
                      : "bg-slate-50 border-slate-950 text-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })
          ) : (
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="pixel-btn-white flex items-center space-x-2 px-3.5 py-2.5 text-sm font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Asosiy portalga qaytish</span>
            </Link>
          )}

          <div className="pt-3 border-t-2 border-slate-950">
            {user ? (
              <div className="space-y-2">
                <Link
                  href={getDashboardHref()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="pixel-btn-primary block w-full text-center px-4 py-3 text-sm font-bold"
                >
                  Kabinet ({user.profile?.fullName || "Profil"})
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center px-4 py-2.5 bg-rose-50 border-2 border-slate-950 text-rose-700 font-pixel font-bold text-xs shadow-[2px_2px_0_#0f172a]"
                >
                  CHIQISH
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="pixel-btn-primary block text-center px-4 py-3 text-sm font-bold"
              >
                KIRISH
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
