"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  LogIn,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { hasCourseAccess } from "@/lib/learning/access";
import { getEnrollmentForCourse } from "@/lib/learning/queries";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  type CheckoutMethod,
  formatMonCashAmountHTG,
} from "@/lib/moncash/buttonDisplay";
import {
  createMonCashOrderId,
  isSafePaymentRedirectUrl,
} from "@/lib/moncash/validation";
import {
  MonCashPayButton,
  PaymentBrandLogo,
} from "@/components/payment/MonCashPayButton";

interface EnrollButtonProps {
  courseId: string;
  courseSlug: string;
  courseTitle?: string;
  priceUSD?: number | null;
  priceHTG?: number | null;
  redirectBasePath?: "/formations" | "/catalogue";
  showPriceSummary?: boolean;
  className?: string;
}

export function EnrollButton({
  courseId,
  courseSlug,
  courseTitle,
  priceUSD,
  priceHTG,
  redirectBasePath = "/formations",
  showPriceSummary = false,
  className = "",
}: EnrollButtonProps) {
  const { lang, t, localize } = useI18n();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const [enrollmentState, setEnrollmentState] = useState<{
    key: string;
    enrolled: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const amountHTG =
    typeof priceHTG === "number" && Number.isFinite(priceHTG)
      ? Math.round(priceHTG)
      : 0;
  const hasUSD =
    typeof priceUSD === "number" && Number.isFinite(priceUSD) && priceUSD > 0;

  const lookupKey =
    user?.uid && courseId && !isAdmin ? `${user.uid}:${courseId}` : null;
  const checkingEnrollment =
    lookupKey !== null && enrollmentState?.key !== lookupKey;
  const enrolled =
    lookupKey !== null &&
    enrollmentState?.key === lookupKey &&
    enrollmentState.enrolled;

  // Vérifier si l'utilisateur connecté est déjà inscrit au cours (inutile pour admin)
  useEffect(() => {
    if (!user?.uid || !courseId || isAdmin || !lookupKey) {
      return;
    }

    let cancelled = false;
    getEnrollmentForCourse(user.uid, courseId)
      .then((enr) => {
        if (!cancelled) {
          setEnrollmentState({
            key: lookupKey,
            enrolled: enr?.status === "active",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEnrollmentState({
            key: lookupKey,
            enrolled: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid, courseId, isAdmin, lookupKey]);

  // 1. État de chargement initial
  if (authLoading || (user && !isAdmin && checkingEnrollment)) {
    return (
      <div
        className={`w-full h-12 rounded-2xl bg-[var(--surface-well)] animate-pulse border border-[var(--border-subtle)] ${className}`}
        aria-hidden="true"
      />
    );
  }

  // 2. Visiteur non connecté : invitation compacte à se connecter + moyens acceptés
  if (!user) {
    const formattedAmount = formatMonCashAmountHTG(amountHTG);
    return (
      <div className={`min-w-0 space-y-3 ${className}`.trim()}>
        {showPriceSummary && formattedAmount && (
          <div className="rounded-xl bg-[#0B0D12] border border-white/10 px-4 py-3 text-white flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
              {t("paiement.totalAPayer")}
            </span>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-display font-bold text-lg text-white whitespace-nowrap">
                {formattedAmount}
              </span>
              {hasUSD && (
                <span className="font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                  ≈ ${Math.round(priceUSD!)} USD
                </span>
              )}
            </div>
          </div>
        )}

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
            <p className="font-display font-semibold text-sm text-ice-white">
              {t("paiement.inviteConnexionTitre")}
            </p>
          </div>
          <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            {t("paiement.inviteConnexionDesc")}
          </p>
        </div>

        <Link
          href={`${localize("/connexion")}?redirect=${encodeURIComponent(
            localize(`${redirectBasePath}/${courseSlug}`)
          )}`}
          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF7847] dark:to-brand hover:brightness-105 text-[var(--brand-fg)] font-sans font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[var(--brand-glow)] transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
        >
          <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t("catalogue.boutonInscrireConnexion")}</span>
        </Link>

        {amountHTG > 0 && (
          <div className="rounded-xl bg-[var(--surface-well)]/75 dark:bg-white/[0.03] border border-[var(--border-subtle)] divide-y divide-[var(--border-faint)] px-3.5 text-xs">
            <div className="py-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-ice-white font-medium">
                <PaymentBrandLogo method="moncash" size="compact" />
                <span>{t("paiement.moncashTitre")}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t("paiement.statutDisponible")}</span>
              </span>
            </div>

            <div className="py-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-ice-white font-medium">
                <PaymentBrandLogo method="natcash" size="compact" />
                <span>{t("paiement.natcashTitre")}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t("paiement.statutDisponible")}</span>
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. Administrateur ou élève déjà inscrit avec accès actif
  const canAccessDirectly = hasCourseAccess({
    isAdmin,
    enrollmentStatus: enrolled ? "active" : null,
  });

  if (canAccessDirectly) {
    return (
      <div className={`space-y-2.5 ${className}`}>
        <Link
          href={localize(`/mes-formations/${courseSlug}`)}
          className="w-full min-h-[50px] px-6 py-3.5 rounded-full bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF7847] dark:to-brand hover:brightness-105 text-[var(--brand-fg)] font-sans font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[var(--brand-glow)] transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
        >
          <span className="w-5 h-5 rounded-full bg-white/20 dark:bg-black/15 flex items-center justify-center" aria-hidden="true">
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
          <span>{t("catalogue.boutonAcceder")}</span>
        </Link>
        {isAdmin && !enrolled && (
          <p className="text-center font-mono text-[11px] font-medium text-brand-light">
            {t("catalogue.accesAdminGratuit")}
          </p>
        )}
      </div>
    );
  }

  // 4. Élève connecté mais pas encore inscrit : paiement MonCash (HTG entier)
  if (amountHTG <= 0) {
    return (
      <div
        className={`w-full min-h-[48px] px-5 py-3.5 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-800 dark:text-ice-white/85 font-sans font-medium text-sm flex items-center justify-center gap-2.5 text-center ${className}`}
        role="status"
      >
        <Clock className="w-4 h-4 text-brand-light flex-shrink-0" aria-hidden="true" />
        <span>{t("catalogue.peyemanBientot")}</span>
      </div>
    );
  }

  const handlePay = async (method: CheckoutMethod) => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20_000);

    try {
      const token = await user.getIdToken();
      const orderId = createMonCashOrderId(courseId);
      const returnPath = localize(
        `/merci?orderId=${encodeURIComponent(orderId)}&courseSlug=${encodeURIComponent(courseSlug)}`
      );
      const returnUrl = `${window.location.origin}${returnPath}`;

      try {
        window.sessionStorage.setItem(
          "bayondy_last_order",
          JSON.stringify({
            orderId,
            courseId,
            courseSlug,
            courseTitle: courseTitle || null,
            amount: amountHTG,
            method,
          })
        );
      } catch {
        // Ignorer si sessionStorage est bloqué en navigation privée
      }

      const res = await fetch("/api/moncash/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amountHTG,
          orderId,
          returnUrl,
          courseId,
          method,
          locale: lang,
        }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => null)) as {
        paymentUrl?: string;
        error?: string;
        code?: string;
      } | null;

      if (!res.ok || !data?.paymentUrl || !isSafePaymentRedirectUrl(data.paymentUrl)) {
        setErrorMessage(data?.error || t("paiement.erreurCreation"));
        setSubmitting(false);
        return;
      }

      window.location.href = data.paymentUrl;
    } catch {
      setErrorMessage(t("paiement.erreurCreation"));
      setSubmitting(false);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <MonCashPayButton
        onClick={handlePay}
        loading={submitting}
        amountHTG={amountHTG}
        priceUSD={priceUSD}
        showSummary={showPriceSummary}
      />

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/85 dark:border-red-500/25 text-red-700 dark:text-red-300 text-xs sm:text-[13px] leading-snug text-left"
        >
          <AlertCircle
            className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
