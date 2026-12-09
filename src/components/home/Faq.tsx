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
            <div className="lg:col-span-4 text-left space-y-4">
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-ice-white tracking-tight leading-[1.08] text-balance">
                {t("faq.titreSection", lang)}
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("faq.sousTitreSection", lang)}
              </p>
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
