"use client";

import React from "react";
import { ExternalLink, Phone, Send } from "lucide-react";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        openTelegramLink?: (url: string) => void;
        openLink?: (url: string) => void;
      };
    };
  }
}

export function normalizeTelegramUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^@[a-zA-Z0-9_]{3,32}$/.test(trimmed)) {
    return `https://t.me/${trimmed.slice(1)}`;
  }
  const tmeMatch = trimmed.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([a-zA-Z0-9_+/?=&-]+)$/i);
  if (tmeMatch) {
    return `https://t.me/${tmeMatch[1]}`;
  }
  return null;
}

export function openSmartUrl(url: string, isTelegram = false) {
  if (typeof window === "undefined") return;
  const tg = window.Telegram?.WebApp;
  if (isTelegram && tg?.openTelegramLink) {
    try {
      tg.openTelegramLink(url);
      return;
    } catch {
      // fallback below
    }
  }
  if (!isTelegram && tg?.openLink) {
    try {
      tg.openLink(url);
      return;
    } catch {
      // fallback below
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export interface ParsedContact {
  kind: "telegram" | "phone" | "url" | "text";
  label: string;
  href?: string;
}

export function parseContactInfo(raw: string): ParsedContact[] {
  const parts = raw
    .split(/[|\n,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((part) => {
    const tgUrl = normalizeTelegramUrl(part);
    if (tgUrl) {
      const display = part.startsWith("@")
        ? part
        : `@${tgUrl.replace(/^https?:\/\/t\.me\//i, "")}`;
      return { kind: "telegram", label: display, href: tgUrl };
    }

    if (/^https?:\/\//i.test(part)) {
      return { kind: "url", label: part, href: part };
    }

    const digits = part.replace(/[^\d+]/g, "");
    if (/^\+?\d{7,15}$/.test(digits)) {
      return { kind: "phone", label: part, href: `tel:${digits}` };
    }

    // Check if there is an embedded @username inside the part
    const embeddedTg = part.match(/@([a-zA-Z0-9_]{3,32})/);
    if (embeddedTg) {
      return {
        kind: "telegram",
        label: part,
        href: `https://t.me/${embeddedTg[1]}`,
      };
    }

    return { kind: "text", label: part };
  });
}

export function SmartContactChips({ contactInfo }: { contactInfo: string }) {
  const items = parseContactInfo(contactInfo);
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, idx) => {
        if (item.kind === "telegram" && item.href) {
          return (
            <a
              key={idx}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (window.Telegram?.WebApp?.openTelegramLink) {
                  e.preventDefault();
                  openSmartUrl(item.href!, true);
                }
              }}
              className="tma-royal-btn px-3.5 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center space-x-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </a>
          );
        }

        if (item.kind === "phone" && item.href) {
          return (
            <a
              key={idx}
              href={item.href}
              className="tma-chip-dark px-3.5 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center space-x-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-blue-300" />
              <span>{item.label}</span>
            </a>
          );
        }

        if (item.kind === "url" && item.href) {
          return (
            <a
              key={idx}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (window.Telegram?.WebApp?.openLink) {
                  e.preventDefault();
                  openSmartUrl(item.href!, false);
                }
              }}
              className="tma-neu-chip px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8] inline-flex items-center space-x-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="truncate max-w-[220px]">{item.label}</span>
            </a>
          );
        }

        return (
          <span
            key={idx}
            className="tma-neu-chip px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700"
          >
            {item.label}
          </span>
        );
      })}
    </div>
  );
}

const TOKEN_REGEX =
  /(https?:\/\/[^\s<]+|(?:^|\s)(?:t\.me|telegram\.me)\/[a-zA-Z0-9_+/?=&-]+|(?:^|\s)@[a-zA-Z0-9_]{3,32})/g;

export function SmartLinkText({ text }: { text: string }) {
  const parts = text.split(TOKEN_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const leadingSpace = part.startsWith(" ") ? " " : "";
        const core = part.trim();

        if (/^https?:\/\//i.test(core)) {
          const isTg = /^https?:\/\/(?:t\.me|telegram\.me)\//i.test(core);
          return (
            <React.Fragment key={idx}>
              {leadingSpace}
              <a
                href={core}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (
                    (isTg && window.Telegram?.WebApp?.openTelegramLink) ||
                    (!isTg && window.Telegram?.WebApp?.openLink)
                  ) {
                    e.preventDefault();
                    openSmartUrl(core, isTg);
                  }
                }}
                className="font-bold text-[#1D4ED8] underline underline-offset-2 break-all"
              >
                {core}
              </a>
            </React.Fragment>
          );
        }

        const tgUrl = normalizeTelegramUrl(core);
        if (tgUrl) {
          return (
            <React.Fragment key={idx}>
              {leadingSpace}
              <a
                href={tgUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (window.Telegram?.WebApp?.openTelegramLink) {
                    e.preventDefault();
                    openSmartUrl(tgUrl, true);
                  }
                }}
                className="font-bold text-[#1D4ED8] underline underline-offset-2"
              >
                {core}
              </a>
            </React.Fragment>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
