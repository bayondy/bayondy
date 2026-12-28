// RELECTURE REQUISE :
// - Les textes en créole haïtien sont une proposition provisoire à faire relire par un locuteur natif.
// - Les mentions d'assistance/juridiques sont à faire valider par une personne qualifiée avant lancement.

import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FaqList } from "@/components/faq/FaqList";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

const WHATSAPP_URL = "https://wa.me/50938133150";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return buildLocalizedMetadata({
    lang,
    path: "/faq",
    title: t("faqPage.titre", lang),
    description: t("faqPage.metaDescription", lang),
  });
}

export default async function FaqPage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang === "kr" ? "ht" : "fr",
    mainEntity: ([1, 2, 3, 4, 5] as const).map((n) => ({
      "@type": "Question",
      name: t(`faq.q${n}`, lang),
      acceptedAnswer: {
        "@type": "Answer",
        text: t(`faq.r${n}`, lang),
      },
    })),
  };

  const siteUrl = getSiteUrl();
  const faqUrl = `${siteUrl}${localizePath("/faq", lang)}`;
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("nav.faq", lang),
        item: faqUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)] w-full max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-24 sm:py-16 focus:outline-none"
      >
        <header className="mb-10 sm:mb-12 animate-hero-1">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="w-6 h-px bg-[var(--home-orange)] shrink-0" aria-hidden="true" />
            <p className="font-sans text-[13px] sm:text-sm font-semibold text-[var(--home-orange-light)]">
              {t("nav.faq", lang)}
            </p>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.032em] text-ice-white leading-[1.06] text-balance">
            {t("faqPage.titre", lang)}
          </h1>
          <p className="mt-4 font-sans text-base sm:text-lg text-slate-700 dark:text-zinc-300 leading-relaxed">
            {t("faqPage.sousTitre", lang)}
          </p>
        </header>

        <section aria-label={t("faqPage.titre", lang)} className="animate-hero-2">
          <FaqList accent="orange" />
        </section>

        <section
          aria-labelledby="aide-titre"
          className="mt-12 sm:mt-16 rounded-2xl surface-contrast border border-white/10 p-6 sm:p-8 space-y-5 animate-hero-3"
        >
          <div className="space-y-1.5">
            <h2
              id="aide-titre"
              className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight"
            >
              {t("aide.titre", lang)}
            </h2>
            <p className="font-sans text-sm sm:text-base text-zinc-300 leading-relaxed">
              {t("aide.sousTitre", lang)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <Link
              href={localizePath("/contact", lang)}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#914bf1] hover:brightness-110 text-[#07080A] font-sans text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a870f6]"
            >
              <span>{t("catalogue.aideContactBouton", lang)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </Link>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-sans text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp · +509 3813 3150</span>
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
