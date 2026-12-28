import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";

const FOUNDER_PHOTO_PATH =
  "/assets/aistudio/file_00000000c0a481f5a8dec994cf646b78__1__01b539e2.png";
const PORTFOLIO_URL = "https://bayondy.web.app/";

export function FounderSection({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section className="w-full py-16 sm:py-24 lg:py-28 bg-transparent relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
            {/* Portrait authentique */}
            <div className="lg:col-span-5">
              <div className="relative max-w-sm mx-auto lg:mx-0">
                <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[var(--surface-well)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)]">
                  <Image
                    src={FOUNDER_PHOTO_PATH}
                    alt={t("apropos.titreNom", lang)}
                    fill
                    sizes="(max-width: 1024px) 90vw, 380px"
                    className="object-cover object-top"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0D14]/80 via-[#0A0D14]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="font-display font-bold text-lg leading-tight">
                      {t("apropos.titreNom", lang)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-xs text-zinc-200">
                      <MapPin className="w-3.5 h-3.5 text-[#a870f6] shrink-0" aria-hidden="true" />
                      <span>{t("apropos.carteBaseValeur", lang)}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Récit éditorial & preuves */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="flex items-center gap-3 font-sans text-[13px] sm:text-sm font-semibold text-[var(--home-orange-light)]">
                <span className="w-6 h-px bg-[var(--home-orange)] shrink-0" aria-hidden="true" />
                <span>{t("apropos.visionBadge", lang)}</span>
              </div>

              <h2 className="font-display font-extrabold text-[1.85rem] sm:text-[2.5rem] lg:text-[2.75rem] tracking-[-0.032em] leading-[1.06] text-ice-white text-balance">
                {t("apropos.visionTitre", lang)}
              </h2>

              <div className="space-y-3.5 max-w-[60ch] text-[15.5px] sm:text-[17px] font-sans text-slate-600 dark:text-zinc-300 leading-[1.65]">
                <p>{t("apropos.bio", lang)}</p>
                <p>{t("apropos.bioSecondaire", lang)}</p>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={localizePath("/a-propos", lang)}
                  className="group inline-flex items-center gap-2 min-h-[44px] font-sans text-[15px] font-semibold text-ice-white hover:text-[var(--home-orange-light)] border-b border-[var(--border-strong)] hover:border-[var(--home-orange)] py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-sm whitespace-nowrap"
                >
                  <span>{t("nav.apropos", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 min-h-[44px] font-sans text-[15px] font-medium text-slate-600 dark:text-zinc-300 hover:text-ice-white py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-sm whitespace-nowrap"
                >
                  <span>{t("apropos.ctaPortfolio", lang)}</span>
                  <ArrowUpRight
                    className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FounderSection;
