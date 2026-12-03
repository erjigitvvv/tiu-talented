"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

export interface TelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface TelegramWebAppInstance {
  initData: string;
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
  };
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
}

export type TmaLanguage = "uz" | "ru";

interface TelegramContextValue {
  isTelegram: boolean;
  isMiniApp: boolean;
  isReady: boolean;
  initData: string;
  tgUser: TelegramWebAppUser | null;
  webApp: TelegramWebAppInstance | null;
  lang: TmaLanguage;
  setLang: (next: TmaLanguage) => void;
  exitMiniAppMode: () => void;
}

const TelegramContext = createContext<TelegramContextValue>({
  isTelegram: false,
  isMiniApp: false,
  isReady: false,
  initData: "",
  tgUser: null,
  webApp: null,
  lang: "uz",
  setLang: () => {},
  exitMiniAppMode: () => {},
});

export function useTelegram() {
  return useContext(TelegramContext);
}

const ROOT_ROUTES = new Set([
  "/tma",
  "/tma/home",
  "/tma/teams",
  "/tma/talents",
  "/tma/opportunities",
  "/tma/settings",
  "/",
  "/dashboard/student",
  "/dashboard/department",
  "/teams",
  "/talents",
  "/opportunities",
]);

const TMA_MODE_KEY = "tiu_tma_mode";
const TMA_LANG_KEY = "tiu_tma_lang";

export default function TelegramProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [lang, setLangState] = useState<TmaLanguage>("uz");
  const [state, setState] = useState<
    Omit<TelegramContextValue, "exitMiniAppMode" | "lang" | "setLang">
  >({
    isTelegram: false,
    isMiniApp: false,
    isReady: false,
    initData: "",
    tgUser: null,
    webApp: null,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(TMA_LANG_KEY);
      if (saved === "uz" || saved === "ru") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: TmaLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem(TMA_LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Detect Telegram SDK + Mini App mode on mount & route changes
  useEffect(() => {
    const tg = (
      window as unknown as { Telegram?: { WebApp?: TelegramWebAppInstance } }
    ).Telegram?.WebApp;

    const hasInitData = Boolean(
      tg && typeof tg.initData === "string" && tg.initData.length > 0
    );

    const onTmaRoute = pathname.startsWith("/tma");
    let storedMiniApp = false;
    try {
      if (onTmaRoute) {
        sessionStorage.setItem(TMA_MODE_KEY, "1");
        storedMiniApp = true;
      } else {
        storedMiniApp = sessionStorage.getItem(TMA_MODE_KEY) === "1";
      }
    } catch {
      storedMiniApp = onTmaRoute;
    }

    const activeMiniApp = hasInitData || onTmaRoute || storedMiniApp;

    if (hasInitData && tg) {
      tg.ready();
      tg.expand();
      if (typeof tg.disableVerticalSwipes === "function") {
        try {
          tg.disableVerticalSwipes();
        } catch {
          // Ignore on older Telegram clients
        }
      }
    }

    if (activeMiniApp) {
      document.documentElement.setAttribute("data-tma", "true");
    } else {
      document.documentElement.removeAttribute("data-tma");
    }

    setState({
      isTelegram: hasInitData,
      isMiniApp: activeMiniApp,
      isReady: true,
      initData: hasInitData && tg ? tg.initData : "",
      tgUser: hasInitData && tg ? tg.initDataUnsafe?.user ?? null : null,
      webApp: hasInitData && tg ? tg : null,
    });
  }, [pathname]);

  const exitMiniAppMode = useCallback(() => {
    try {
      sessionStorage.removeItem(TMA_MODE_KEY);
    } catch {
      // Ignore storage errors
    }

    if (!state.isTelegram) {
      document.documentElement.removeAttribute("data-tma");
      setState((prev) => ({
        ...prev,
        isMiniApp: false,
      }));
      router.push("/");
      router.refresh();
    }
  }, [state.isTelegram, router]);

  // Wire Telegram BackButton based on current route
  useEffect(() => {
    if (!state.isTelegram || !state.webApp?.BackButton) return;

    const backButton = state.webApp.BackButton;
    const handleBack = () => {
      router.back();
    };

    if (ROOT_ROUTES.has(pathname)) {
      backButton.hide();
      return;
    }

    backButton.show();
    backButton.onClick(handleBack);
    return () => {
      backButton.offClick(handleBack);
    };
  }, [state.isTelegram, state.webApp, pathname, router]);

  // If opened inside real Telegram on "/", redirect unauthenticated users to "/tma"
  useEffect(() => {
    if (!state.isReady || !state.isTelegram || pathname !== "/") return;

    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.user) {
          router.replace("/tma");
        }
      })
      .catch(() => {
        if (active) {
          router.replace("/tma");
        }
      });

    return () => {
      active = false;
    };
  }, [state.isReady, state.isTelegram, pathname, router]);

  return (
    <TelegramContext.Provider
      value={{ ...state, lang, setLang, exitMiniAppMode }}
    >
      {children}
    </TelegramContext.Provider>
  );
}
