"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  Smartphone,
  Zap,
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
  NATCASH_SQUARE_LOGO_SRC,
  type MonCashMarkSize,
  formatMonCashAmountHTG,
} from "@/lib/moncash/buttonDisplay";

const WHATSAPP_HELP_URL = "https://wa.me/50938133150";

interface PaymentBrandLogoProps {
  method: CheckoutMethod;
  size?: "sm" | "md";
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
  const boxSize = size === "md" ? "w-10 h-10 rounded-xl" : "w-8 h-8 rounded-lg";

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
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  amountHTG?: number | null;
  priceUSD?: number | null;
  className?: string;
}

export function MonCashPayButton({
  onClick,
  disabled = false,
  loading = false,
  amountHTG,
  priceUSD,
  className = "",
}: MonCashPayButtonProps) {
  const { t } = useI18n();
  const [selectedMethod, setSelectedMethod] =
    useState<CheckoutMethod>("moncash");
  const formattedAmount = formatMonCashAmountHTG(amountHTG);
  const hasUSD =
    typeof priceUSD === "number" && Number.isFinite(priceUSD) && priceUSD > 0;

  return (
    <div
      className={`rounded-2xl bg-[var(--surface-well)]/85 dark:bg-white/[0.03] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-4 ${className}`.trim()}
    >
      {/* Résumé sombre style studio inspiré MAE School */}
      <div className="rounded-2xl bg-[#0B0D12] border border-white/10 p-4 text-white space-y-2.5 shadow-[0_12px_28px_-14px_rgba(11,13,18,0.65)]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
            {t("paiement.totalAPayer")}
          </span>
          {formattedAmount && (
            <span className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white tabular-nums whitespace-nowrap">
              {formattedAmount}
            </span>
          )}
        </div>

        <div className="pt-2.5 border-t border-white/10 space-y-1.5 text-xs">
          {hasUSD && (
            <div className="flex items-center justify-between gap-2 text-zinc-400">
              <span>{t("paiement.equivalentUsd")}</span>
              <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                ≈ ${Math.round(priceUSD!)} USD
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 text-zinc-400">
            <span>{t("paiement.accesTypeLabel")}</span>
            <span className="font-medium text-zinc-200">
              {t("paiement.accesTypeValeur")}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-zinc-400">
            <span>{t("paiement.moyenLabel")}</span>
            <span className="font-semibold text-white">
              {selectedMethod === "moncash"
                ? t("paiement.moncashTitre")
                : `${t("paiement.natcashTitre")} (${t("paiement.statutAvenir")})`}
            </span>
          </div>
        </div>
      </div>

      {/* Sélecteur de méthode : MonCash (actif) + NatCash (à venir) */}
      <div className="space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-zinc-300">
          {t("paiement.choisirMethode")}
        </p>

        <div
          role="radiogroup"
          aria-label={t("paiement.choisirMethode")}
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {/* Option 1 : MonCash (Disponible) */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMethod === "moncash"}
            onClick={() => setSelectedMethod("moncash")}
            className={`group flex items-start gap-3 rounded-xl p-3 text-left border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              selectedMethod === "moncash"
                ? "bg-white dark:bg-[#141720] border-[#e6002c] ring-2 ring-[#e6002c]/15 shadow-sm"
                : "bg-white/60 dark:bg-[#11141D] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            <PaymentBrandLogo method="moncash" size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-display font-bold text-sm text-ice-white truncate">
                  {t("paiement.moncashTitre")}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{t("paiement.statutDisponible")}</span>
                </span>
              </div>
              <p className="font-sans text-[11px] text-slate-600 dark:text-zinc-300 leading-snug mt-0.5">
                {t("paiement.moncashDesc")}
              </p>
            </div>
          </button>

          {/* Option 2 : NatCash (Système à venir, pas encore disponible) */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMethod === "natcash"}
            onClick={() => setSelectedMethod("natcash")}
            className={`group flex items-start gap-3 rounded-xl p-3 text-left border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              selectedMethod === "natcash"
                ? "bg-amber-50/60 dark:bg-amber-950/20 border-amber-500/75 ring-2 ring-amber-500/20"
                : "bg-white/55 dark:bg-[#11141D]/80 border-[var(--border-subtle)] opacity-85 hover:opacity-100 hover:border-[var(--border-strong)]"
            }`}
          >
            <PaymentBrandLogo
              method="natcash"
              size="md"
              className={selectedMethod === "natcash" ? "" : "saturate-90"}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-display font-bold text-sm text-ice-white truncate">
                  {t("paiement.natcashTitre")}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                  <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{t("paiement.statutAvenir")}</span>
                </span>
              </div>
              <p className="font-sans text-[11px] text-slate-600 dark:text-zinc-400 leading-snug mt-0.5">
                {t("paiement.natcashDesc")}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Action selon la méthode sélectionnée */}
      {selectedMethod === "moncash" ? (
        <>
          <button
            type="button"
            onClick={onClick}
            disabled={disabled || loading}
            aria-label={
              loading ? t("paiement.redirection") : t("paiement.payerMonCash")
            }
            style={{ backgroundImage: MONCASH_BUTTON_GRADIENT }}
            className="group relative w-full min-h-[56px] px-4 sm:px-5 py-3 rounded-full overflow-hidden border border-white/25 text-white flex items-center justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.40),inset_0_-1px_0_rgba(0,0,0,0.28),0_14px_30px_-10px_rgba(214,0,42,0.52)] hover:brightness-105 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(0,0,0,0.32),0_18px_36px_-8px_rgba(230,0,45,0.68)] active:scale-[0.985] disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d6d] focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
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
              <span className="relative z-10 w-full inline-flex items-center justify-center gap-2.5 font-sans font-semibold text-sm sm:text-base text-white">
                <span
                  className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span>{t("paiement.redirection")}</span>
              </span>
            ) : (
              <>
                <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
                  <MonCashMark
                    size="sm"
                    seamless
                    className="transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                  <span className="font-display font-bold text-sm sm:text-[15px] tracking-tight text-white truncate">
                    {t("paiement.payerMaintenant")}
                  </span>
                </span>
                <span className="relative z-10 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white/95 whitespace-nowrap shrink-0">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </>
            )}
          </button>

          {/* Parcours express en 3 étapes */}
          <ol className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-white/75 dark:bg-[#11141D] py-2.5 text-center">
            <li className="px-1.5 min-w-0">
              <span className="block font-mono text-[10px] font-bold text-brand-light tabular-nums">
                01
              </span>
              <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
                {t("paiement.etape1")}
              </span>
            </li>
            <li className="px-1.5 min-w-0">
              <span className="block font-mono text-[10px] font-bold text-brand-light tabular-nums">
                02
              </span>
              <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
                {t("paiement.etape2")}
              </span>
            </li>
            <li className="px-1.5 min-w-0">
              <span className="block font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                03
              </span>
              <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
                {t("paiement.etape3")}
              </span>
            </li>
          </ol>
        </>
      ) : (
        <div
          role="status"
          className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/25 p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <Clock
              className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <p className="font-display font-bold text-sm text-amber-950 dark:text-amber-100">
                {t("paiement.natcashIndisponibleTitre")}
              </p>
              <p className="font-sans text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                {t("paiement.natcashIndisponibleDesc")}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled
            aria-disabled="true"
            className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-slate-200 dark:bg-white/10 border border-[var(--border-subtle)] text-slate-500 dark:text-zinc-400 font-sans font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 cursor-not-allowed"
          >
            <PaymentBrandLogo method="natcash" size="sm" className="opacity-70" />
            <span>{t("paiement.natcashBoutonIndisponible")}</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMethod("moncash")}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
          >
            <span>{t("paiement.passerMonCash")}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="space-y-2.5">
        <p className="font-sans text-xs font-semibold text-ice-white leading-snug">
          {t("paiement.uniquePaiement")}
        </p>
        <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
          {t("paiement.redirectionDetail")}
        </p>
        <ul className="pt-2.5 border-t border-[var(--border-faint)] space-y-1.5 text-xs text-slate-700 dark:text-zinc-300">
          <li className="flex items-start gap-2">
            <Zap
              className="w-3.5 h-3.5 text-brand-light shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{t("paiement.garantieAcces")}</span>
          </li>
          <li className="flex items-start gap-2">
            <Smartphone
              className="w-3.5 h-3.5 text-brand-light shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{t("paiement.garantieMobile")}</span>
          </li>
          <li className="flex items-start gap-2">
            <Lock
              className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{t("paiement.garantieSecurite")}</span>
          </li>
        </ul>

        <div className="pt-2.5 border-t border-[var(--border-faint)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-sans text-slate-700 dark:text-zinc-300">
            {t("paiement.besoinAide")}
          </span>
          <a
            href={WHATSAPP_HELP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t("paiement.aideWhatsApp")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default MonCashPayButton;
