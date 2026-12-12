import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section className="w-full py-14 sm:py-20 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="relative rounded-3xl surface-contrast border border-white/10 px-6 py-12 sm:px-12 sm:py-16 overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full opacity-55"
              style={{
                background:
                  "radial-gradient(circle, rgba(255, 91, 34, 0.28) 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-2xl space-y-5 text-left">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#FF8C61]">
                {t("final.badge", lang)}
              </p>

              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-[-0.035em] leading-[1.05] text-balance">
                {t("final.titre", lang)}
              </h2>

              <p className="text-sm sm:text-[17px] text-zinc-300 max-w-xl leading-relaxed font-sans text-balance">
                {t("final.sousTitre", lang)}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-5">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:brightness-110 text-[#07080A] font-sans text-sm font-bold shadow-[0_10px_24px_-8px_rgba(255,91,34,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C61] whitespace-nowrap"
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
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] font-sans text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C61] whitespace-nowrap"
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
