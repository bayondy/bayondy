import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Button } from "@/components/ui/Button";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { Reveal } from "@/components/ui/Reveal";

function splitHeadlineAccent(text: string): { prefix: string; accent: string } {
  const match = text.match(/^(.*\s)([^\s?!.:;]+(?:\s*[?!.:;]+)?)$/);
  if (!match) {
    return { prefix: "", accent: text };
  }
  return { prefix: match[1], accent: match[2] };
}

export function FinalCta({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const { prefix, accent } = splitHeadlineAccent(t("final.titre", lang));

  const guarantees = [
    t("bento.badgeCreole", lang),
    t("bento.badgeMobile", lang),
    `MonCash · ${t("bento.badgeAcces", lang)}`,
  ];

  return (
    <section className="w-full py-20 sm:py-32 bg-[var(--surface-band)] relative overflow-hidden transition-colors duration-200">
      <div
        className="section-hairline absolute top-0 inset-x-0 h-px"
        aria-hidden="true"
      />

      {/* Lueur radiale subtile — sans boîte fermée ni cercles concentriques SVG */}
      <div
        className="absolute inset-x-0 top-0 h-72 pointer-events-none opacity-65 dark:opacity-85"
        style={{
          background:
            "radial-gradient(ellipse 56% 62% at 50% 0%, var(--home-orange-glow-soft) 0%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center">
        <Reveal className="flex flex-col items-center">
          <div className="mb-6">
            <PortalSymbol size={48} accent="orange" />
          </div>

          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--home-orange-light)] mb-4">
            {t("final.badge", lang)}
          </p>

          <h2 className="font-display font-bold text-3xl sm:text-5xl lg:text-[3.5rem] text-ice-white tracking-[-0.025em] leading-[1.06] text-balance">
            {prefix}
            <span className="font-serif italic font-normal bg-gradient-to-r from-[#C93004] via-[#B52800] to-[#8F1E00] dark:from-[#FF8C61] dark:to-[#FF5B22] bg-clip-text text-transparent pr-1">
              {accent}
            </span>
          </h2>

          <p className="mt-5 text-base sm:text-lg text-slate-700 dark:text-zinc-300 max-w-lg leading-relaxed font-sans text-balance">
            {t("final.sousTitre", lang)}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto justify-center">
            <Button
              href={localizePath("/inscription", lang)}
              variant="principal"
              accent="orange"
              className="w-full sm:w-auto min-h-[48px] pl-6 pr-2.5 py-2 justify-between sm:justify-center"
            >
              <span>{t("final.cta", lang)}</span>
              <span
                className="w-7 h-7 rounded-full bg-[var(--home-orange-fg)] text-[var(--home-orange)] inline-flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                aria-hidden="true"
              >
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
              </span>
            </Button>

            <Button
              href={localizePath("/formations", lang)}
              variant="secondaire"
              accent="orange"
              className="w-full sm:w-auto min-h-[48px] pl-6 pr-3 py-2 justify-between sm:justify-center"
            >
              <span>{t("hero.cta", lang)}</span>
              <span
                className="w-6 h-6 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08] text-slate-800 dark:text-zinc-200 inline-flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                aria-hidden="true"
              >
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} />
              </span>
            </Button>
          </div>

          <div className="mt-10 pt-7 border-t border-[var(--border-subtle)] w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-[13px] text-slate-700 dark:text-zinc-300 font-sans font-medium">
            {guarantees.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check
                  className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] shrink-0"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FinalCta;
