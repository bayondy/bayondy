import React from "react";
import { formatPrice } from "@/lib/courses/format";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";

interface PriceTagProps {
  priceUSD: number | null | undefined;
  priceHTG: number | null | undefined;
  size?: "sm" | "lg";
  variant?: "brand" | "catalog";
  lang?: AppLang;
  className?: string;
}

export function PriceTag({
  priceUSD,
  priceHTG,
  size = "sm",
  lang = DEFAULT_APP_LANG,
  className = "",
}: PriceTagProps) {
  const { hasPrice, formattedUSD, formattedHTG } = formatPrice(
    priceUSD,
    priceHTG,
    lang
  );

  if (!hasPrice) {
    return (
      <span
        className={`inline-flex items-center font-sans font-semibold rounded-lg border text-brand-light bg-[var(--surface-active)] border-[var(--home-orange-vivid)]/40 ${
          size === "lg" ? "text-sm sm:text-base px-3.5 py-1.5" : "text-xs px-2.5 py-1"
        } ${className}`}
      >
        {t("catalogue.prixBientot", lang)}
      </span>
    );
  }

  const roundedUSD =
    typeof priceUSD === "number" && Number.isFinite(priceUSD) && priceUSD > 0
      ? `$${Math.round(priceUSD)} USD`
      : null;

  return (
    <div className={`flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums ${className}`}>
      {formattedHTG && (
        <span
          className={`font-display font-extrabold tracking-[-0.025em] text-ice-white leading-none ${
            size === "lg" ? "text-2xl sm:text-[1.85rem]" : "text-lg sm:text-xl"
          }`}
        >
          {formattedHTG}
        </span>
      )}
      {formattedUSD && (
        <span
          className={`font-sans font-medium text-slate-500 dark:text-zinc-400 ${
            size === "lg" ? "text-[15px] sm:text-base" : "text-sm"
          }`}
        >
          {formattedHTG ? `≈ ${roundedUSD ?? formattedUSD}` : formattedUSD}
        </span>
      )}
    </div>
  );
}

export default PriceTag;
