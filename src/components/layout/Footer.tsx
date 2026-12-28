"use client";

import Link from "next/link";
import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

export function Footer() {
  const { t, localize } = useI18n();
  const currentYear = 2026;

  return (
    <footer className="border-t border-[#e7e2da] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-12 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href={localize("/")}
              aria-label={SITE_NAME}
              className="flex items-center gap-2.5 w-fit"
            >
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#914bf1] shadow-[2px_2px_0_#141414]"
                style={{ width: 34, height: 34 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/knot.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="h-[58%] w-auto"
                />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight text-[#141414]">
                {t("accueil.titre")}
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5f5b55]">
              {t("footer.description")}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={localize("/formations")}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#141414] bg-[#141414] px-4 h-9 text-sm font-medium text-white shadow-[3px_3px_0_#914bf1] transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1]"
              >
                {t("footer.liens.formations")}
              </Link>
              <LanguageSwitcher variant="segmented" />
            </div>
          </div>

          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#88827a]">
              {t("accueil.titre")}
            </span>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href={localize("/")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/formations")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.formations")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/#how-it-works")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("nav.kijan")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/#showcase")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  Aperçu
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/#faq")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.faq")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/a-propos")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.apropos")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#88827a]">
              {t("footer.reseauxTitre")}
            </span>
            <ul className="mt-5 space-y-3">
              {SITE_SOCIAL_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                  >
                    {t(`footer.reseaux.${item.id}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#88827a]">
              {t("footer.legalTitre")}
            </span>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href={localize("/contact")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.contact")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/conditions")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.conditions")}
                </Link>
              </li>
              <li>
                <Link
                  href={localize("/confidentialite")}
                  className="text-sm text-[#141414] transition-colors hover:text-[#914bf1]"
                >
                  {t("footer.liens.confidentialite")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-[#e7e2da] pt-6 text-center text-xs text-[#88827a] sm:mt-14 sm:text-left">
          © {currentYear} {t("seo.nom")}. {t("footer.droits")}
        </p>
      </div>
    </footer>
  );
}

export default Footer;
