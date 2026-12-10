import type { Metadata } from "next";
import Script from "next/script";
import { Pixelify_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import TelegramProvider from "@/components/telegram/TelegramProvider";
import AppShell from "@/components/layout/AppShell";

const pixelFont = Pixelify_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mono",
  display: "swap",
});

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
    <html lang="uz" className={`pixel-theme ${pixelFont.variable} ${monoFont.variable}`}>
      <body className="flex flex-col min-h-screen font-mono text-slate-950 antialiased selection:bg-amber-300 selection:text-slate-950">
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
