import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";
import { FeaturesBentoGrid } from "@/components/home/FeaturesBentoGrid";

export function Features({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section
      id="kijan"
      className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative scroll-mt-20 border-t border-[var(--border-subtle)] transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-end mb-10 sm:mb-14">
            <div className="lg:col-span-7">
              <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] text-ice-white tracking-tight leading-[1.08] text-balance">
                {t("bento.titreSection", lang)}
              </h2>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-300 font-sans leading-relaxed text-balance">
                {t("bento.sousTitreSection", lang)}
              </p>
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
              >
                <span>{t("hero.cta", lang)}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </Reveal>

        <FeaturesBentoGrid />
      </div>
    </section>
  );
}

export default Features;
