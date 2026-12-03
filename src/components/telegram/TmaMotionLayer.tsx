"use client";

import { useEffect, useState } from "react";
import { useTelegram } from "./TelegramProvider";

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

export default function TmaMotionLayer() {
  const { isMiniApp } = useTelegram();
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  useEffect(() => {
    if (!isMiniApp) return;

    let nextId = 1;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        'button, a, [role="button"], label, input[type="submit"]'
      );
      if (!interactive) return;

      // Subtle native Telegram haptic feedback when running inside Telegram
      try {
        const tg = (
          window as unknown as {
            Telegram?: {
              WebApp?: {
                HapticFeedback?: {
                  impactOccurred?: (
                    style: "light" | "medium" | "heavy" | "rigid" | "soft"
                  ) => void;
                };
              };
            };
          }
        ).Telegram?.WebApp;
        tg?.HapticFeedback?.impactOccurred?.("light");
      } catch {
        // Ignore on unsupported clients
      }

      const id = nextId++;
      const x = e.clientX;
      const y = e.clientY;
      setRipples((prev) => [...prev.slice(-3), { id, x, y }]);

      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 480);
    };

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMiniApp]);

  if (!isMiniApp || ripples.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="tma-tap-ripple"
        />
      ))}
    </div>
  );
}
