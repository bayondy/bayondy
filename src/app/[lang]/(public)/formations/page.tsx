import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseFilters } from "@/components/course/CourseFilters";
import { EyebrowTag } from "@/components/templyo/EyebrowTag";
import { HowItWorksSection } from "@/components/templyo/HowItWorksSection";
import { FinalCtaSection } from "@/components/templyo/FinalCtaSection";
import { getPublishedCourses } from "@/lib/courses/queries";
import { computeCatalogStats } from "@/lib/courses/catalog";
import { t } from "@/lib/i18n";
import type { AppLang } from "@/lib/i18n/config";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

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
    path: "/formations",
    title: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
  });
}

function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-8 animate-pulse" aria-busy="true">
      <div className="h-28 rounded-xl bg-white border border-[#e7e2da]" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-80 rounded-xl bg-white border border-[#e7e2da]"
          />
        ))}
      </div>
    </div>
  );
}

async function CatalogContent({ lang }: { lang: AppLang }) {
  const courses = await getPublishedCourses();
  const { totalCourses, totalModules, totalLessons } = computeCatalogStats(courses);
  const isKr = lang === "kr";
  const siteUrl = getSiteUrl();
  const catalogUrl = `${siteUrl}${localizePath("/formations", lang)}`;
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
    url: catalogUrl,
    inLanguage: isKr ? "ht" : "fr",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
    ...(courses.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: courses.length,
            itemListElement: courses.map((course, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${siteUrl}${localizePath(`/formations/${course.slug}`, lang)}`,
              name: course.title,
            })),
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl },
      { "@type": "ListItem", position: 2, name: t("catalogue.titre", lang), item: catalogUrl },
    ],
  };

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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(catalogJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Header + 3 KPI Stat Cards + 3-column Grid (templates.html layout) */}
      <section className="border-b border-[#e7e2da] py-12 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <EyebrowTag label={isKr ? "Fòmasyon" : "Formations"} />
              <h1 className="mt-5 font-heading text-balance text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#141414] sm:text-5xl">
                {t("catalogue.titre", lang)}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5f5b55] sm:mt-5 sm:text-lg">
                {t("catalogue.sousTitre", lang)}
              </p>
            </div>

            <div className="grid w-full grid-cols-3 gap-2.5 sm:gap-3 lg:w-auto" aria-label="Statistiques du catalogue">
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#e7e2da] bg-white px-3 py-3 text-center shadow-nudge sm:min-w-[108px] sm:items-start sm:px-5 sm:py-3.5 sm:text-left">
                <span className="font-heading text-xl font-semibold leading-none tracking-[-0.02em] text-[#141414] tabular-nums sm:text-2xl">
                  {totalCourses}
                </span>
                <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#88827a] sm:text-[10px] sm:tracking-[0.14em]">
                  {isKr ? "Fòmasyon" : "Formations"}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center rounded-xl border border-[#e7e2da] bg-white px-3 py-3 text-center shadow-nudge sm:min-w-[108px] sm:items-start sm:px-5 sm:py-3.5 sm:text-left">
                <span className="font-heading text-xl font-semibold leading-none tracking-[-0.02em] text-[#141414] tabular-nums sm:text-2xl">
                  {totalModules}
                </span>
                <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#88827a] sm:text-[10px] sm:tracking-[0.14em]">
                  {isKr ? "Modil" : "Modules"}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center rounded-xl border border-[#e7e2da] bg-white px-3 py-3 text-center shadow-nudge sm:min-w-[108px] sm:items-start sm:px-5 sm:py-3.5 sm:text-left">
                <span className="font-heading text-xl font-semibold leading-none tracking-[-0.02em] text-[#141414] tabular-nums sm:text-2xl">
                  {totalLessons}
                </span>
                <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#88827a] sm:text-[10px] sm:tracking-[0.14em]">
                  {isKr ? "Leson" : "Leçons"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10 sm:mt-12">
            {courses.length === 0 ? (
              <div className="rounded-xl border border-[#e7e2da] bg-white p-10 text-center shadow-nudge">
                <h2 className="font-heading text-2xl font-medium text-[#141414]">
                  {t("catalogue.vide", lang)}
                </h2>
                <p className="mt-3 text-[#5f5b55] max-w-lg mx-auto">
                  {t("catalogue.videDescription", lang)}
                </p>
              </div>
            ) : (
              <CourseFilters courses={courses} />
            )}
          </div>
        </div>
      </section>

      {/* 2. How It Works Section */}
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

      {/* 3. Final Dark CTA Banner */}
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
        primaryHref={localizePath("/formations", lang)}
        secondaryLabel={isKr ? "Kijan sa mache" : "Comment ça marche"}
        secondaryHref="#how-it-works"
        metaText={`${
          courses.length > 0 ? `${courses.length} formations · ` : ""
        }MonCash & NatCash · Accès immédiat`}
      />
    </>
  );
}

export default async function FormationsPage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return (
    <div className="min-h-screen flex flex-col text-[#141414] overflow-x-clip">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent lang={lang} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
