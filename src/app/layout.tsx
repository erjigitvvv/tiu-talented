import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import TelegramProvider from "@/components/telegram/TelegramProvider";
import AppShell from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "TIU Talented — Toshkent Xalqaro Universiteti Iqtidorli Talabalar Portali",
  description:
    "TIU talabalari yutuqlari, raqamli portfolio, rasmiy verifikatsiya, tanlovlar va grantlar arizalari portali.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <body className="flex flex-col min-h-screen text-slate-900 antialiased selection:bg-tiu-100 selection:text-tiu-900">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        <TelegramProvider>
          <AppShell>{children}</AppShell>
        </TelegramProvider>
      </body>
    </html>
  );
}
