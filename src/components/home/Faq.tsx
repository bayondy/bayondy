import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { FaqList } from "@/components/faq/FaqList";
import { Reveal } from "@/components/ui/Reveal";

export function Faq({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section
      id="faq"
      className="w-full py-16 sm:py-24 bg-transparent scroll-mt-20 relative border-t border-[var(--border-subtle)] transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 text-left space-y-4 lg:sticky lg:top-24">
              <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
                <span className="text-[var(--home-orange-light)] tabular-nums shrink-0">
                  04
                </span>
                <span className="h-px w-8 bg-[var(--border-strong)] shrink-0" aria-hidden="true" />
                <span>{t("nav.faq", lang)}</span>
              </div>

              <h2 className="font-display font-bold text-[1.85rem] sm:text-4xl tracking-[-0.03em] leading-[1.06] text-balance">
                <span className="text-ice-white">{t("faq.titrePrimary", lang)}</span>{" "}
                <span className="text-slate-400 dark:text-zinc-500 font-semibold">
                  {t("faq.titreMuted", lang)}
                </span>
              </h2>

              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                {t("faq.sousTitreSection", lang)}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <Link
                  href={localizePath("/faq", lang)}
                  className="group inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("nav.faq", lang)}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href={localizePath("/contact", lang)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-sm font-medium text-slate-600 dark:text-zinc-300 hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("nav.contact", lang)}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqList accent="orange" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Faq;
