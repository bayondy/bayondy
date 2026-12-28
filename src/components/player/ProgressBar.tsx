import React from "react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";

interface ProgressBarProps {
  completedCount: number;
  totalCount: number;
  className?: string;
  showText?: boolean;
  size?: "sm" | "md";
  lang?: AppLang;
}

export function ProgressBar({
  completedCount,
  totalCount,
  className = "",
  showText = true,
  size = "md",
  lang = DEFAULT_APP_LANG,
}: ProgressBarProps) {
  const safeTotal = Math.max(0, totalCount);
  const safeCompleted = Math.min(Math.max(0, completedCount), safeTotal);
  const percentage =
    safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;

  const barHeight = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {showText && (
        <div className="flex items-center justify-between text-[11px] font-mono text-[#88827a]">
          <span className="uppercase tracking-[0.12em]">{t("mesFormations.progression", lang)}</span>
          <span className="font-semibold text-[#914bf1] tabular-nums">
            {safeCompleted}/{safeTotal} ({percentage}%)
          </span>
        </div>
      )}

      <div
        className={`w-full ${barHeight} rounded-sm bg-[#ebe5da] overflow-hidden`}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${t("mesFormations.progression", lang)}: ${percentage}%`}
      >
        <div
          className="h-full bg-[#914bf1] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
