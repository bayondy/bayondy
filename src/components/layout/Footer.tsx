"use client";

import Link from "next/link";
import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

export function Footer() {
  const { t, localize } = useI18n();
  const currentYear = 2026;

  return (
    <footer className="w-full bg-deep-navy border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-16 sm:pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[var(--border-subtle)]">
          {/* Colonne 1 : Marque, mission, sélecteur de langue */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-5">
            <Link
              href={localize("/")}
              aria-label={SITE_NAME}
              className="inline-flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md py-1"
            >
              <span
                className="w-7 h-7 rounded-lg bg-[#FF5B22] text-white inline-flex items-center justify-center font-display font-bold text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] shrink-0"
                aria-hidden="true"
              >
                B
              </span>
              <span>{t("accueil.titre")}</span>
            </Link>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 max-w-sm font-sans leading-relaxed">
              {t("footer.description")}
            </p>

            <div className="pt-1">
              <LanguageSwitcher variant="segmented" />
            </div>
          </div>

          {/* Colonne 2 : Navigation */}
          <div className="lg:col-span-2">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-zinc-400 mb-4">
              {t("footer.navigationTitre")}
            </p>
            <ul className="space-y-1.5 text-sm sm:text-[15px] font-medium text-slate-700 dark:text-zinc-300">
              <li>
                <Link
                  href={localize("/formations")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.formations")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/#kijan")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("nav.kijan")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/a-propos")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.apropos")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/contact")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.contact")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/faq")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.faq")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Réseaux sociaux */}
          <div className="lg:col-span-3">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-zinc-400 mb-4">
              {t("footer.reseauxTitre")}
            </p>
            <ul className="space-y-1.5 text-sm sm:text-[15px] font-medium text-slate-700 dark:text-zinc-300">
              {SITE_SOCIAL_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(`footer.reseauxAria.${item.id}`)}
                    className="group min-h-[36px] inline-flex items-center gap-1.5 hover:text-ice-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded whitespace-nowrap"
                  >
                    <span>{t(`footer.reseaux.${item.id}`)}</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 4 : Légal */}
          <div className="lg:col-span-2">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-zinc-400 mb-4">
              {t("footer.legalTitre")}
            </p>
            <ul className="space-y-1.5 text-sm sm:text-[15px] font-medium text-slate-700 dark:text-zinc-300">
              <li>
                <Link
                  href={localize("/conditions")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.conditions")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/confidentialite")}
                  className="hover:text-ice-white transition-colors min-h-[36px] inline-flex items-center whitespace-nowrap"
                >
                  {t("footer.liens.confidentialite")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bas de page */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-600 dark:text-zinc-400">
          <span className="font-sans">
            © {currentYear} {t("seo.nom")}. {t("footer.droits")}
          </span>
          <span className="font-serif italic text-sm text-[var(--home-orange-light)] sm:pr-28">
            {t("accueil.slogan")}
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
