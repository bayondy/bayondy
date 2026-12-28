"use client";

import React, { useSyncExternalStore } from "react";
import { MonitorSmartphone, Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface ThemeToggleProps {
  className?: string;
  variant?: "bordered" | "ghost" | "segmented";
}

const emptySubscribe = () => () => {};

export function ThemeToggle({ className = "", variant = "bordered" }: ThemeToggleProps) {
  const { theme, preference, toggleTheme, setPreference } = useTheme();
  const { t } = useI18n();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isLight = mounted && theme === "light";
  const activePreference = mounted ? preference : "system";
  const label = isLight ? t("theme.passerSombre") : t("theme.passerClair");

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label={t("theme.label")}
        className={`inline-flex items-center p-1 rounded-lg bg-[var(--surface-well)] border border-[var(--line)] shrink-0 ${className}`.trim()}
      >
        <button
          type="button"
          onClick={() => setPreference("system")}
          aria-label={t("theme.passerSysteme")}
          title={t("theme.passerSysteme")}
          aria-pressed={activePreference === "system"}
          className={`w-8 h-8 min-w-[32px] min-h-[32px] rounded-md inline-flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
            activePreference === "system"
              ? "bg-[#141414] text-white border border-[#141414] shadow-[2px_2px_0_#914bf1]"
              : "text-[#5f5b55] hover:text-[#141414]"
          }`}
        >
          <MonitorSmartphone className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setPreference("light")}
          aria-label={t("theme.passerClair")}
          title={t("theme.passerClair")}
          aria-pressed={activePreference === "light"}
          className={`w-8 h-8 min-w-[32px] min-h-[32px] rounded-md inline-flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
            activePreference === "light"
              ? "bg-[#141414] text-white border border-[#141414] shadow-[2px_2px_0_#914bf1]"
              : "text-[#5f5b55] hover:text-[#141414]"
          }`}
        >
          <Sun className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setPreference("dark")}
          aria-label={t("theme.passerSombre")}
          title={t("theme.passerSombre")}
          aria-pressed={activePreference === "dark"}
          className={`w-8 h-8 min-w-[32px] min-h-[32px] rounded-md inline-flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
            activePreference === "dark"
              ? "bg-[#141414] text-white border border-[#141414] shadow-[2px_2px_0_#914bf1]"
              : "text-[#5f5b55] hover:text-[#141414]"
          }`}
        >
          <Moon className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
        </button>
      </div>
    );
  }

  const variantClasses =
    variant === "ghost"
      ? "w-10 h-10 md:w-9 md:h-9 rounded-lg border border-[var(--line)] bg-white hover:border-[#914bf1] text-[#5f5b55] hover:text-[#141414]"
      : "w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg border border-[var(--line-strong)] bg-white hover:border-[#914bf1] text-[#141414] hover:text-[#914bf1] shadow-nudge-ink";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isLight}
      className={`inline-flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] active:scale-95 shrink-0 cursor-pointer ${variantClasses} ${className}`.trim()}
    >
      <motion.span
        key={isLight ? "moon" : "sun"}
        initial={{ rotate: -25, scale: 0.8, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="inline-flex items-center justify-center"
      >
        {isLight ? (
          <Moon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        ) : (
          <Sun className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        )}
      </motion.span>
    </button>
  );
}

export default ThemeToggle;
