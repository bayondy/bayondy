"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AuthNavProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function AuthNav({ mobile = false, onNavigate }: AuthNavProps) {
  const { user, loading, isAdmin } = useAuth();
  const { t, localize } = useI18n();

  if (loading) {
    if (mobile) {
      return (
        <div className="flex flex-col gap-2.5 animate-pulse" aria-hidden="true">
          <div className="h-11 rounded-full bg-slate-200 dark:bg-white/5 w-full" />
          <div className="h-11 rounded-full bg-slate-200/80 dark:bg-white/10 w-full" />
        </div>
      );
    }
    return (
      <div
        className="hidden lg:flex items-center gap-3 animate-pulse shrink-0"
        aria-hidden="true"
      >
        <div className="h-9 w-16 rounded-lg bg-slate-200 dark:bg-white/5" />
        <div className="h-10 w-32 rounded-full bg-slate-200/80 dark:bg-white/10" />
      </div>
    );
  }

  const primaryBtnClasses =
    "group inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap shrink-0";

  if (user) {
    if (mobile) {
      return (
        <div className="flex flex-col gap-2 pt-1">
          {isAdmin && (
            <Link
              href="/admin"
              onClick={onNavigate}
              className="min-h-[44px] flex items-center justify-between px-3 rounded-xl text-[var(--home-orange-light)] hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors font-sans text-sm font-semibold"
            >
              <span>Admin</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            </Link>
          )}
          <Link
            href={localize("/profil")}
            onClick={onNavigate}
            className="min-h-[44px] flex items-center justify-between px-3 rounded-xl text-ice-white hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors font-medium text-sm"
          >
            <span>{t("nav.profil")}</span>
            <ArrowRight className="w-4 h-4 text-slate-600 dark:text-zinc-300" aria-hidden="true" />
          </Link>
          <Link
            href={localize("/mes-formations")}
            onClick={onNavigate}
            className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#141414] bg-[#141414] text-white transition-[transform,box-shadow] font-medium text-sm shadow-[3px_3px_0_#914bf1]"
          >
            <span>{t("mesFormations.navTableau")}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>
      );
    }

    return (
      <div className="hidden lg:flex items-center gap-3.5 shrink-0">
        {isAdmin && (
          <Link
            href="/admin"
            className="text-sm font-semibold text-[var(--home-orange-light)] hover:text-[var(--home-orange)] py-1.5 px-1 transition-colors whitespace-nowrap shrink-0"
          >
            Admin
          </Link>
        )}
        <Link
          href={localize("/profil")}
          className="text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-ice-white py-1.5 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap shrink-0"
        >
          {t("nav.profil")}
        </Link>
        <Link href={localize("/mes-formations")} className={primaryBtnClasses}>
          <span>{t("mesFormations.navTableau")}</span>
          <ArrowRight
            className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200"
            strokeWidth={2.3}
            aria-hidden="true"
          />
        </Link>
      </div>
    );
  }

  if (mobile) {
    return (
      <div className="flex flex-col gap-2.5 pt-2">
        <Link
          href={localize("/connexion")}
          onClick={onNavigate}
          className="min-h-[44px] flex items-center justify-center px-4 rounded-xl border border-[var(--border-strong)] bg-white dark:bg-[var(--surface-glass)] text-ice-white hover:bg-[var(--surface-well)] transition-colors font-semibold text-sm"
        >
          {t("nav.connexion")}
        </Link>
        <Link
          href={localize("/inscription")}
          onClick={onNavigate}
          className="group min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#141414] bg-[#141414] text-white font-medium text-sm shadow-[3px_3px_0_#914bf1] transition-[transform,box-shadow] duration-200"
        >
          <span>{t("nav.inscription")}</span>
          <ArrowRight
            className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200"
            strokeWidth={2.2}
            aria-hidden="true"
          />
        </Link>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex items-center gap-4 shrink-0">
      <Link
        href={localize("/connexion")}
        className="text-sm font-medium text-slate-700 dark:text-zinc-200 hover:text-ice-white py-2 px-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap shrink-0"
      >
        {t("nav.connexion")}
      </Link>
      <Link href={localize("/inscription")} className={primaryBtnClasses}>
        <span>{t("nav.inscription")}</span>
        <ArrowRight
          className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200"
          strokeWidth={2.3}
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

export default AuthNav;
