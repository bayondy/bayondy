import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { KineticMarquee } from "@/components/ui/KineticMarquee";
import { Features } from "@/components/home/Features";
import { FeaturedCourse } from "@/components/home/FeaturedCourse";
import { FounderSection } from "@/components/home/FounderSection";
import { Pricing } from "@/components/home/Pricing";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { t } from "@/lib/i18n";
import { appLangToHtmlLang } from "@/lib/i18n/config";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_ALTERNATE_NAMES, SITE_NAME } from "@/lib/site";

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
    path: "/",
    absoluteTitle: t("seo.titreAccueil", lang),
    description: t("seo.description", lang),
  });
}

export default async function HomePage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);
  const siteUrl = getSiteUrl();
  const localizedPath = localizePath("/", lang);
  const websiteUrl =
    localizedPath === "/" ? siteUrl : `${siteUrl}${localizedPath}`;

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${websiteUrl}/#website`,
    name: SITE_NAME,
    ...(SITE_ALTERNATE_NAMES.length > 0
      ? { alternateName: SITE_ALTERNATE_NAMES }
      : {}),
    url: websiteUrl,
    description: t("seo.description", lang),
    inLanguage: appLangToHtmlLang(lang),
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: appLangToHtmlLang(lang),
    mainEntity: ([1, 2, 3, 4, 5] as const).map((n) => ({
      "@type": "Question",
      name: t(`faq.q${n}`, lang),
      acceptedAnswer: {
        "@type": "Answer",
        text: t(`faq.r${n}`, lang),
      },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)] focus:outline-none"
      >
        <Hero lang={lang} />
        <KineticMarquee />
        <Features lang={lang} />
        <Suspense fallback={null}>
          <FeaturedCourse lang={lang} />
        </Suspense>
        <FounderSection lang={lang} />
        <Pricing lang={lang} />
        <Faq lang={lang} />
        <FinalCta lang={lang} />
      </main>

      <Footer />
    </div>
  );
}
