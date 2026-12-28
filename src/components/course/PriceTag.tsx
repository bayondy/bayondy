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
        className={`inline-flex items-center font-mono uppercase tracking-[0.12em] font-medium rounded-md border text-[#914bf1] bg-[#f3ecfe] border-[#914bf1]/25 ${
          size === "lg" ? "text-xs px-3 py-1.5" : "text-[11px] px-2.5 py-1"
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
          className={`font-heading font-semibold tracking-[-0.025em] text-[#141414] leading-none ${
            size === "lg" ? "text-3xl sm:text-[2.1rem]" : "text-lg sm:text-xl"
          }`}
        >
          {formattedHTG}
        </span>
      )}
      {formattedUSD && (
        <span
          className={`font-mono font-medium text-[#88827a] ${
            size === "lg" ? "text-sm" : "text-xs"
          }`}
        >
          {formattedHTG ? `≈ ${roundedUSD ?? formattedUSD}` : formattedUSD}
        </span>
      )}
    </div>
  );
}

export default PriceTag;
