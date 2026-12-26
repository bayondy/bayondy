import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FeaturesBentoGrid } from "@/components/home/FeaturesBentoGrid";

export function Features({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section
      id="kijan"
      className="w-full py-16 sm:py-24 lg:py-28 bg-[var(--surface-band)] border-t border-[var(--border-subtle)] relative scroll-mt-20 transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
        <Reveal>
          <SectionHeader
            index="01"
            eyebrow={t("bento.badge", lang)}
            titlePrimary={t("bento.titrePrimary", lang)}
            titleMuted={t("bento.titreMuted", lang)}
            description={t("bento.sousTitreSection", lang)}
            action={
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center gap-2 text-[15px] sm:text-base font-semibold text-ice-white hover:text-[var(--home-orange-light)] border-b border-[var(--border-strong)] hover:border-[var(--home-orange)] py-1.5 min-h-[40px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-sm whitespace-nowrap"
              >
                <span>{t("hero.cta", lang)}</span>
                <ArrowRight
                  className="w-4 h-4 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            }
          />
        </Reveal>

        <FeaturesBentoGrid />
      </div>
    </section>
  );
}

export default Features;
