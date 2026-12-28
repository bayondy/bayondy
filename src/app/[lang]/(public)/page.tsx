import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/course/CourseCard";
import { EyebrowTag } from "@/components/templyo/EyebrowTag";
import { HeroRotator } from "@/components/templyo/HeroRotator";
import { ShowcaseMarqueeSection } from "@/components/templyo/ShowcaseMarqueeSection";
import { HowItWorksSection } from "@/components/templyo/HowItWorksSection";
import { TemplyoFaq } from "@/components/templyo/TemplyoFaq";
import { FinalCtaSection } from "@/components/templyo/FinalCtaSection";
import { getPublishedCourses } from "@/lib/courses/queries";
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
  const courses = await getPublishedCourses();
  const featuredCourses = courses.slice(0, 3);
  const isKr = lang === "kr";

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
    publisher: { "@id": `${siteUrl}/#organization` },
  };

  const faqItems = ([1, 2, 3, 4, 5] as const).map((n) => ({
    question: t(`faq.q${n}`, lang),
    answer: t(`faq.r${n}`, lang),
  }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: appLangToHtmlLang(lang),
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  // Structured navigation hints for Google Sitelinks (matching professional search appearance)
  const sitelinksJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [
      {
        "@type": "SiteNavigationElement",
        position: 1,
        name: isKr ? "Fòmasyon yo" : "Formations",
        description: t("catalogue.metaDescription", lang),
        url: `${siteUrl}${localizePath("/formations", lang)}`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 2,
        name: isKr ? "Apropo" : "À propos",
        description: t("apropos.metaDescription", lang),
        url: `${siteUrl}${localizePath("/a-propos", lang)}`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 3,
        name: isKr ? "Kontak" : "Contact",
        description: isKr
          ? "Kontakte ekip Bayondy Akademi sou WhatsApp oswa pa imèl."
          : "Contactez l'équipe Bayondy Akademi sur WhatsApp ou par e-mail.",
        url: `${siteUrl}${localizePath("/contact", lang)}`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 4,
        name: "FAQ",
        description: isKr
          ? "Tout repons sou fòmasyon yo, MonCash ak NatCash."
          : "Toutes les réponses sur les formations, MonCash et NatCash.",
        url: `${siteUrl}${localizePath("/faq", lang)}`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 5,
        name: isKr ? "Enskripsyon" : "Inscription",
        description: isKr
          ? "Kreye kont ou pou w aksede ak fòmasyon w yo."
          : "Créez votre compte pour accéder immédiatement à vos formations.",
        url: `${siteUrl}${localizePath("/inscription", lang)}`,
      },
    ],
  };

  const formationsHref = localizePath("/formations", lang);
  const rotatorWords = isKr
    ? ["DIJITAL", "DESIGN", "BIZNIS", "WEB", "IA", "PWOJÈ"]
    : ["PORTFOLIO", "DIGITAL", "DESIGN", "BUSINESS", "IA", "STUDIO"];

  const howSteps = [
    {
      title: isKr ? "Chwazi fòmasyon an" : "Choisissez votre formation",
      description: isKr
        ? "Aksede rapid ak MonCash oswa NatCash an yon sèl klik."
        : "Parcourez le catalogue et débloquez votre accès avec MonCash ou NatCash en un clic.",
    },
    {
      title: isKr ? "Aprann nan ritm pa w" : "Apprenez à votre rythme",
      description: isKr
        ? "Videyo klè, pwojè pratik ak egzèsis etap pa etap sou telefòn oswa òdinatè."
        : "Des leçons claires, des projets concrets et des ressources modifiables partout.",
    },
    {
      title: isKr ? "Pibliye & lanse" : "Lancez vos projets",
      description: isKr
        ? "Aplike sa w aprann pou kreye pwòp pwojè w oswa sèvis pa w."
        : "Publiez vos créations, décrochez vos premiers clients et passez à l'action.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col text-[#141414] overflow-x-clip">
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(sitelinksJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 1. Hero Section (Templyo exact layout) */}
        <section className="border-b border-[#e7e2da]">
          <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-16 pt-14 text-center sm:px-6 sm:pb-20 sm:pt-28">
            <h1 className="sr-only">
              {isKr
                ? "Lanse konpetans ou nan tan rekò."
                : "Lancez vos compétences en un temps record."}
            </h1>
            <div aria-hidden="true" className="flex w-full flex-col items-center">
              <span className="font-heading text-[clamp(2rem,5.4vw,4.2rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[#141414]">
                {isKr ? "Lanse pwojè" : "Lancez votre"}
              </span>
              <HeroRotator words={rotatorWords} />
              <span className="font-heading text-[clamp(2rem,5.4vw,4.2rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[#141414]">
                {isKr ? "nan tan rekò." : "en un temps record."}
              </span>
            </div>

            <p className="mt-6 max-w-lg text-balance text-base leading-relaxed text-[#5f5b55] sm:mt-8 sm:text-lg">
              {t("seo.description", lang)}
            </p>

            <div className="mt-8 flex w-full flex-col items-center gap-4 sm:mt-10 sm:w-auto sm:flex-row sm:gap-8">
              <Link
                href={formationsHref}
                className="inline-flex h-11 w-full max-w-xs items-center justify-center gap-2 rounded-lg border border-[#141414] bg-[#141414] px-7 text-base font-medium text-white shadow-btn transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] focus-visible:ring-offset-2 sm:w-auto sm:max-w-none"
              >
                {isKr ? "Dekouvri fòmasyon yo" : "Découvrir les formations"}
              </Link>
              <a
                href="#how-it-works"
                className="py-1 text-[15px] font-medium text-[#141414] underline decoration-2 decoration-[rgba(145,75,241,0.45)] underline-offset-[6px] transition-colors hover:text-[#914bf1] hover:decoration-[#914bf1]"
              >
                {isKr ? "Gade kijan li mache" : "Voir comment ça marche"}
              </a>
            </div>
          </div>
        </section>

        {/* 2. Featured Formations Section */}
        <section id="featured" className="scroll-mt-20 border-b border-[#e7e2da] py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <EyebrowTag label={isKr ? "Chwa espesyal" : "À la une"} />
                <h2 className="mt-5 font-heading text-balance text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#141414] sm:text-5xl">
                  {isKr
                    ? "Dekouvri fòmasyon vedèt nou yo."
                    : "Explorez nos formations à la une."}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5f5b55] sm:mt-5 sm:text-lg">
                  {isKr
                    ? "Yon seleksyon fòmasyon pratik pou fè w avanse pi vit, adapte pou telefòn ak òdinatè."
                    : "Une sélection conçue pour élever vos compétences. Chaque formation est prête à suivre, concrète et orientée résultats."}
                </p>
              </div>
              <Link
                href={formationsHref}
                className="inline-flex h-11 w-full items-center justify-center gap-2 self-stretch rounded-lg border border-[#d5cfc5] bg-white px-7 text-base font-medium text-[#141414] shadow-nudge-ink transition-[border-color,box-shadow] hover:border-[#141414] hover:shadow-[3px_3px_0_rgba(145,75,241,0.55)] whitespace-nowrap sm:w-auto sm:self-start lg:self-auto"
              >
                {isKr
                  ? `Wè tout ${courses.length > 0 ? courses.length : ""} fòmasyon yo`
                  : `Voir toutes les formations${courses.length > 0 ? ` (${courses.length})` : ""}`}
              </Link>
            </div>

            {featuredCourses.length > 0 ? (
              <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="mt-14 rounded-xl border border-[#e7e2da] bg-white p-10 text-center shadow-nudge">
                <p className="font-heading text-xl font-medium text-[#141414]">
                  {t("catalogue.vide", lang)}
                </p>
                <p className="mt-2 text-[#5f5b55]">
                  {t("catalogue.videDescription", lang)}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 3. Showcase Marquee Section */}
        <ShowcaseMarqueeSection
          eyebrow={isKr ? "Apèsi" : "Aperçu"}
          heading={
            isKr
              ? "Aprann pi vit. Travay pi entèlijan."
              : "Apprenez plus vite. Créez mieux."
          }
          description={
            isKr
              ? "Fòmasyon reyèl, pwojè pratik, ak sipò an kreyòl ayisyen ak fransè pou w reyisi."
              : "Des parcours complets, des projets concrets et des méthodes modernes pour publier rapidement et progresser."
          }
          courses={courses}
          lang={lang}
        />

        {/* 4. How It Works Section */}
        <HowItWorksSection
          eyebrow={isKr ? "Kijan sa mache" : "Comment ça marche"}
          heading={
            isKr
              ? "Etap fasil pou nouvo pwojè w la."
              : "Des étapes simples vers vos objectifs."
          }
          description={
            isKr
              ? "Soti nan lide rive nan pwojè reyèl san w pa kòmanse nan vid."
              : "De la découverte à la maîtrise sans partir d'une page blanche."
          }
          steps={howSteps}
          buttonLabel={isKr ? "Kòmanse kounye a" : "Commencer"}
          liveDomain="bayondy.com"
        />

        {/* 5. FAQ Section */}
        <TemplyoFaq
          heading={isKr ? "Kesyon ak repons." : "Questions fréquentes."}
          items={faqItems}
        />

        {/* 6. Final Dark CTA Banner */}
        <FinalCtaSection
          eyebrow={isKr ? "Pare lè w pare" : "Prêt quand vous l'êtes"}
          heading={
            isKr
              ? "Lanse avni w jodi a."
              : "Lancez votre parcours aujourd'hui."
          }
          description={
            isKr
              ? "Chwazi yon fòmasyon, suiv li nan ritm pa w, epi pase nan aksyon nan kèk etap."
              : "Choisissez une formation, apprenez à votre rythme et passez à l'action en quelques étapes simples."
          }
          primaryLabel={isKr ? "Dekouvri fòmasyon yo" : "Découvrir les formations"}
          primaryHref={formationsHref}
          secondaryLabel={isKr ? "Kijan sa mache" : "Comment ça marche"}
          secondaryHref="#how-it-works"
          metaText={`${
            courses.length > 0 ? `${courses.length} formations · ` : ""
          }MonCash & NatCash · Accès immédiat`}
        />
      </main>

      <Footer />
    </div>
  );
}
