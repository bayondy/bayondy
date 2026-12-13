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
          <div className="relative rounded-3xl surface-contrast border border-white/12 text-white px-6 py-10 sm:px-12 sm:py-16 overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full border border-white/[0.08]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-85"
              style={{
                background:
                  "radial-gradient(circle at 88% 18%, rgba(255,91,34,0.22) 0%, rgba(255,91,34,0.06) 36%, transparent 65%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-2xl space-y-5 text-left">
              <div className="inline-flex items-center gap-3">
                <span className="w-6 h-px bg-[#FF5B22] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-[#FF7A47]">
                  {t("final.badge", lang)}
                </span>
              </div>

              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-[-0.03em] leading-[1.06] text-balance">
                {t("final.titre", lang)}
              </h2>

              <p className="text-base sm:text-lg text-zinc-200 max-w-xl leading-relaxed font-sans text-balance">
                {t("final.sousTitre", lang)}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-base font-semibold shadow-[0_12px_28px_-10px_rgba(255,91,34,0.55)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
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
                  className="inline-flex items-center justify-center gap-1.5 min-h-[50px] px-5 py-3 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.11] font-sans text-base font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] whitespace-nowrap"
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
