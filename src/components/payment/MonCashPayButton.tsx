"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  MessageCircle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  type CheckoutMethod,
  MONCASH_BUTTON_GRADIENT,
  MONCASH_BUTTON_IMAGE_SRC,
  MONCASH_IMAGE_CROP_STYLE,
  MONCASH_MARK_SIZES,
  MONCASH_SEAMLESS_MASK_STYLE,
  MONCASH_SQUARE_LOGO_SRC,
  NATCASH_BUTTON_GRADIENT,
  NATCASH_SQUARE_LOGO_SRC,
  type MonCashMarkSize,
  formatMonCashAmountHTG,
} from "@/lib/moncash/buttonDisplay";

const WHATSAPP_HELP_URL = "https://wa.me/50938133150";

type PaymentBrandLogoSize = "xs" | "compact" | "sm" | "md";

const PAYMENT_BRAND_LOGO_SIZES: Record<PaymentBrandLogoSize, string> = {
  xs: "w-4 h-4 rounded-[4px]",
  compact: "w-6 h-6 rounded-md",
  sm: "w-8 h-8 rounded-lg",
  md: "w-10 h-10 rounded-xl",
};

interface PaymentBrandLogoProps {
  method: CheckoutMethod;
  size?: PaymentBrandLogoSize;
  className?: string;
}

export function PaymentBrandLogo({
  method,
  size = "sm",
  className = "",
}: PaymentBrandLogoProps) {
  const isMonCash = method === "moncash";
  const src = isMonCash ? MONCASH_SQUARE_LOGO_SRC : NATCASH_SQUARE_LOGO_SRC;
  const alt = isMonCash ? "MonCash" : "NatCash";
  const boxSize = PAYMENT_BRAND_LOGO_SIZES[size];

  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 border border-black/10 dark:border-white/15 shadow-xs ${boxSize} ${className}`.trim()}
    >
      <Image
        src={src}
        alt={alt}
        width={48}
        height={48}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover select-none"
      />
    </span>
  );
}

interface MonCashMarkProps {
  size?: MonCashMarkSize;
  seamless?: boolean;
  className?: string;
}

export function MonCashMark({
  size = "sm",
  seamless = false,
  className = "",
}: MonCashMarkProps) {
  return (
    <span
      className={`relative inline-block overflow-hidden rounded-full shrink-0 select-none ${MONCASH_MARK_SIZES[size].className} ${className}`.trim()}
      style={seamless ? MONCASH_SEAMLESS_MASK_STYLE : undefined}
    >
      <Image
        src={MONCASH_BUTTON_IMAGE_SRC}
        alt="Pay MonCash"
        width={1280}
        height={720}
        loading="eager"
        referrerPolicy="no-referrer"
        className="max-w-none pointer-events-none select-none"
        style={MONCASH_IMAGE_CROP_STYLE}
      />
    </span>
  );
}

interface MonCashPayButtonProps {
  onClick: (method: CheckoutMethod) => void;
  disabled?: boolean;
  loading?: boolean;
  amountHTG?: number | null;
  priceUSD?: number | null;
  showSummary?: boolean;
  className?: string;
}

export function MonCashPayButton({
  onClick,
  disabled = false,
  loading = false,
  amountHTG,
  priceUSD,
  showSummary = false,
  className = "",
}: MonCashPayButtonProps) {
  const { t } = useI18n();
  const [selectedMethod, setSelectedMethod] =
    useState<CheckoutMethod>("moncash");
  const formattedAmount = formatMonCashAmountHTG(amountHTG);
  const hasUSD =
    typeof priceUSD === "number" && Number.isFinite(priceUSD) && priceUSD > 0;

  return (
    <div className={`min-w-0 space-y-3.5 ${className}`.trim()}>
      {/* Résumé compact optionnel */}
      {showSummary && formattedAmount && (
        <div className="rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.04] border border-[var(--border-subtle)] px-4 py-3 flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400">
            {t("paiement.totalAPayer")}
          </span>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-ice-white whitespace-nowrap">
              {formattedAmount}
            </span>
            {hasUSD && (
              <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                ≈ ${Math.round(priceUSD!)} USD
              </span>
            )}
          </div>
        </div>
      )}

      {/* Sélecteur de méthode : lignes tactiles avec indicateur radio */}
      <div className="space-y-2">
        <p className="font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300">
          {t("paiement.choisirMethode")}
        </p>

        <div
          role="radiogroup"
          aria-label={t("paiement.choisirMethode")}
          className="space-y-2"
        >
          {/* Option 1 : MonCash (Disponible) */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMethod === "moncash"}
            onClick={() => setSelectedMethod("moncash")}
            className={`group w-full min-h-[58px] flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              selectedMethod === "moncash"
                ? "bg-white dark:bg-[#192132] border-[#e6002c] ring-1 ring-[#e6002c]/25 shadow-xs"
                : "bg-[var(--surface-well)]/75 dark:bg-[var(--surface-well)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  selectedMethod === "moncash"
                    ? "border-[#e6002c] bg-[#e6002c]"
                    : "border-slate-400 dark:border-zinc-500 bg-transparent"
                }`}
                aria-hidden="true"
              >
                {selectedMethod === "moncash" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>

              <PaymentBrandLogo method="moncash" size="sm" />

              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-sm text-ice-white leading-tight">
                  {t("paiement.moncashTitre")}
                </p>
                <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-snug mt-0.5 truncate">
                  {t("paiement.moncashDesc")}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("paiement.statutDisponible")}</span>
            </span>
          </button>

          {/* Option 2 : NatCash (Disponible via MonCashConnect) */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMethod === "natcash"}
            onClick={() => setSelectedMethod("natcash")}
            className={`group w-full min-h-[58px] flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f37021] ${
              selectedMethod === "natcash"
                ? "bg-white dark:bg-[#192132] border-[#f37021] ring-1 ring-[#f37021]/25 shadow-xs"
                : "bg-[var(--surface-well)]/75 dark:bg-[var(--surface-well)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  selectedMethod === "natcash"
                    ? "border-[#f37021] bg-[#f37021]"
                    : "border-slate-400 dark:border-zinc-500 bg-transparent"
                }`}
                aria-hidden="true"
              >
                {selectedMethod === "natcash" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>

              <PaymentBrandLogo method="natcash" size="sm" />

              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-sm text-ice-white leading-tight">
                  {t("paiement.natcashTitre")}
                </p>
                <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-snug mt-0.5 truncate">
                  {t("paiement.natcashDesc")}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("paiement.statutDisponible")}</span>
            </span>
          </button>
        </div>
      </div>

      {/* Action principale selon la méthode sélectionnée */}
      <button
        type="button"
        onClick={() => onClick(selectedMethod)}
        disabled={disabled || loading}
        aria-label={
          loading
            ? selectedMethod === "natcash"
              ? t("paiement.redirectionNatCash")
              : t("paiement.redirection")
            : selectedMethod === "natcash"
              ? t("paiement.payerNatCash")
              : t("paiement.payerMonCash")
        }
        style={{
          backgroundImage:
            selectedMethod === "natcash"
              ? NATCASH_BUTTON_GRADIENT
              : MONCASH_BUTTON_GRADIENT,
        }}
        className={`group relative w-full min-h-[52px] px-4 py-2.5 rounded-full overflow-hidden border border-white/25 text-white flex items-center justify-between gap-2.5 hover:brightness-105 hover:-translate-y-0.5 active:scale-[0.985] disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
          selectedMethod === "natcash"
            ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.40),inset_0_-1px_0_rgba(0,0,0,0.22),0_12px_26px_-10px_rgba(243,112,33,0.55)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(0,0,0,0.26),0_16px_32px_-8px_rgba(243,112,33,0.68)] focus-visible:ring-[#ff9a3c]"
            : "shadow-[inset_0_1px_0_rgba(255,255,255,0.40),inset_0_-1px_0_rgba(0,0,0,0.28),0_12px_26px_-10px_rgba(214,0,42,0.55)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(0,0,0,0.32),0_16px_32px_-8px_rgba(230,0,45,0.68)] focus-visible:ring-[#ff4d6d]"
        }`}
      >
        <span
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(105deg, transparent 22%, rgba(255,255,255,0.14) 50%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        {loading ? (
          <span className="relative z-10 w-full inline-flex items-center justify-center gap-2 font-sans font-semibold text-sm text-white">
            <span
              className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>
              {selectedMethod === "natcash"
                ? t("paiement.redirectionNatCash")
                : t("paiement.redirection")}
            </span>
          </span>
        ) : (
          <>
            <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
              <PaymentBrandLogo
                method={selectedMethod}
                size="compact"
                className="ring-2 ring-white/45 shadow-sm"
              />
              <span className="font-display font-bold text-sm tracking-tight text-white whitespace-nowrap">
                {selectedMethod === "natcash"
                  ? t("paiement.payerNatCash")
                  : t("paiement.payerMonCash")}
              </span>
            </span>
            <span className="relative z-10 inline-flex items-center gap-1.5 text-white/95 whitespace-nowrap shrink-0">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </>
        )}
      </button>

      {/* Réassurance concise + lien WhatsApp */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-sans">
          <Lock className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{t("paiement.uniquePaiement")}</span>
        </span>
        <a
          href={WHATSAPP_HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded"
        >
          <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{t("paiement.aideWhatsApp")}</span>
        </a>
      </div>
    </div>
  );
}

export default MonCashPayButton;
