import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section className="w-full py-14 sm:py-24 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="relative rounded-2xl sm:rounded-3xl surface-contrast border border-black/10 dark:border-white/12 text-white px-6 py-10 sm:px-12 sm:py-16 overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 55% 65% at 92% 18%, rgba(145, 75, 241,0.18) 0%, rgba(145, 75, 241,0.04) 45%, transparent 72%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-center">
              <div className="lg:col-span-7 max-w-xl space-y-3.5 sm:space-y-4 text-left">
                <div className="inline-flex items-center gap-3">
                  <span className="w-6 h-px bg-[#914bf1] shrink-0" aria-hidden="true" />
                  <span className="font-sans text-[13px] sm:text-sm font-medium text-[#FF9A73]">
                    {t("final.badge", lang)}
                  </span>
                </div>

                <h2 className="font-display font-extrabold text-[1.85rem] sm:text-[2.5rem] lg:text-[2.85rem] text-white tracking-[-0.032em] leading-[1.06] text-balance">
                  {t("final.titre", lang)}
                </h2>

                <p className="text-[15px] sm:text-lg text-zinc-300 leading-relaxed font-sans text-pretty">
                  {t("final.sousTitre", lang)}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end items-stretch sm:items-center gap-2.5 sm:gap-3.5 shrink-0">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] sm:min-h-[50px] px-6 py-3 rounded-xl bg-[#914bf1] hover:bg-[#7432d4] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(145, 75, 241,0.48)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <span>{t("final.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href={localizePath("/formations", lang)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[50px] px-5 py-2.5 sm:py-3 rounded-xl border border-transparent sm:border-white/15 bg-transparent sm:bg-white/[0.05] hover:bg-white/[0.10] font-sans text-[15px] sm:text-base font-semibold text-zinc-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap shrink-0"
                >
                  <span>{t("hero.cta", lang)}</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FinalCta;
