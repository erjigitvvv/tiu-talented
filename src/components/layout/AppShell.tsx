"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TmaTopBar from "@/components/telegram/TmaTopBar";
import TmaBottomNav from "@/components/telegram/TmaBottomNav";
import TmaMotionLayer from "@/components/telegram/TmaMotionLayer";
import TmaPushNotificationBanner from "@/components/telegram/TmaPushNotificationBanner";
import { useTelegram } from "@/components/telegram/TelegramProvider";

const AUTH_ROUTES = new Set(["/tma", "/login", "/register"]);

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isMiniApp } = useTelegram();

  const isTmaLoginRoute = pathname === "/tma";
  const isAuthRoute = AUTH_ROUTES.has(pathname);

  if (isTmaLoginRoute) {
    return (
      <>
        <main className="flex-grow">{children}</main>
        <TmaMotionLayer />
      </>
    );
  }

  if (isMiniApp) {
    return (
      <>
        <TmaPushNotificationBanner />
        <TmaTopBar />
        <main className={`flex-grow ${!isAuthRoute ? "pb-32" : ""}`}>
          <div key={pathname} className="animate-tma-page-enter">
            {children}
          </div>
        </main>
        <TmaBottomNav />
        <TmaMotionLayer />
      </>
    );
  }

  return (
    <>
      <TmaPushNotificationBanner />
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </>
  );
}
