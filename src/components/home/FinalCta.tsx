import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <Reveal className="flex flex-col items-center">
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-ice-white tracking-[-0.025em] leading-[1.08] text-balance">
            {t("final.titre", lang)}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-700 dark:text-zinc-300 max-w-lg leading-relaxed font-sans text-balance">
            {t("final.sousTitre", lang)}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <Link
              href={localizePath("/inscription", lang)}
              className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[0_8px_22px_-8px_var(--home-orange-glow)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
            >
              <span>{t("final.cta", lang)}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </Link>

            <Link
              href={localizePath("/formations", lang)}
              className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
            >
              <span>{t("hero.cta", lang)}</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FinalCta;
