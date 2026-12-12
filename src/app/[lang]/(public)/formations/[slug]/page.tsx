import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  MessageCircle,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseDescription } from "@/components/course/CourseDescription";
import { Syllabus } from "@/components/course/Syllabus";
import { CoursePreviewPlayer } from "@/components/course/CoursePreviewPlayer";
import { PriceTag } from "@/components/course/PriceTag";
import { EnrollButton } from "@/components/course/EnrollButton";
import { CourseCard } from "@/components/course/CourseCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import {
  MonCashMark,
  PaymentBrandLogo,
} from "@/components/payment/MonCashPayButton";
import { getPublishedCourseBySlug, getPublishedCourses } from "@/lib/courses/queries";
import { getSimilarCourses } from "@/lib/courses/catalog";
import { formatDuration } from "@/lib/courses/format";
import { isValidCoverUrl } from "@/lib/admin/cover";
import { t } from "@/lib/i18n";
import type { AppLang } from "@/lib/i18n/config";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export const instant = false;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = resolvePageLang(rawLang);
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    return {
      title: t("erreur404.titre", lang),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    course.shortDescription ||
    course.description ||
    t("catalogue.sousTitre", lang);

  return buildLocalizedMetadata({
    lang,
    path: `/formations/${course.slug}`,
    title: course.title,
    description,
    omitImages: true,
  });
}

async function SimilarCoursesSection({
  currentCourseId,
  lang,
  sectionIndex,
}: {
  currentCourseId: string;
  lang: AppLang;
  sectionIndex: string;
}) {
  const allCourses = await getPublishedCourses();
  const similarCourses = getSimilarCourses(allCourses, currentCourseId, 3);

  if (similarCourses.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 sm:mt-20 pt-10 sm:pt-14 border-t border-[var(--border-subtle)] space-y-8">
      <Reveal>
        <SectionHeader
          index={sectionIndex}
          eyebrow={t("catalogue.sectionSimilairesEyebrow", lang)}
          titlePrimary={t("catalogue.similairesTitre", lang)}
          titleMuted={t("catalogue.similairesTitreMuted", lang)}
          align="stacked"
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {similarCourses.map((similar) => (
          <CourseCard key={similar.id} course={similar} layout="grid" />
        ))}
      </div>
    </section>
  );
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { lang: rawLang, slug } = await params;
  const lang = resolvePageLang(rawLang);
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const durationText = formatDuration(course.durationMinutes);
  const levelKey = `catalogue.niveaux.${course.level}`;
  const languageKey = `catalogue.langues.${course.language}`;
  const courseLanguageKey = `catalogue.coursEnLangue.${course.language}`;
  const siteUrl = getSiteUrl();
  const localizedCoursePath = localizePath(`/formations/${course.slug}`, lang);
  const homePath = localizePath("/", lang);
  const catalogPath = localizePath("/formations", lang);
  const contactFormationPath = `${localizePath("/contact", lang)}?sujet=formation`;
  const homeUrl = `${siteUrl}${homePath}`;
  const catalogUrl = `${siteUrl}${catalogPath}`;
  const courseUrl = `${siteUrl}${localizedCoursePath}`;

  const offers: Array<Record<string, unknown>> = [];
  if (typeof course.priceHTG === "number" && course.priceHTG > 0) {
    offers.push({
      "@type": "Offer",
      price: course.priceHTG,
      priceCurrency: "HTG",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  }
  if (typeof course.priceUSD === "number" && course.priceUSD > 0) {
    offers.push({
      "@type": "Offer",
      price: course.priceUSD,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  }

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description:
      course.shortDescription ||
      course.description ||
      t("catalogue.metaDescription", lang),
    inLanguage: course.language || "ht",
    url: courseUrl,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: siteUrl,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      inLanguage: course.language || "ht",
    },
    ...(offers.length === 1 ? { offers: offers[0] } : {}),
    ...(offers.length > 1 ? { offers } : {}),
    ...(isValidCoverUrl(course.coverUrl) && course.coverUrl
      ? { image: course.coverUrl }
      : {}),
  };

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
        name: t("nav.formations", lang),
        item: catalogUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: course.title,
        item: courseUrl,
      },
    ],
  };

  const hasDescription = Boolean(course.description && course.description.trim().length > 0);
  const paymentIndex = hasDescription ? "04" : "03";
  const similarIndex = hasDescription ? "05" : "04";

  const checkoutSteps = [
    { num: "01", label: t("paiement.etape1", lang) },
    { num: "02", label: t("paiement.etape2", lang) },
    { num: "03", label: t("paiement.etape3", lang) },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)] max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 sm:py-12 lg:pb-16">
        {/* Fil d'Ariane structuré */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 sm:mb-7 flex flex-wrap items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-zinc-400"
        >
          <Link
            href={homePath}
            className="min-h-[36px] inline-flex items-center px-1.5 rounded hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
          >
            {t("catalogue.accueilFil", lang)}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <Link
            href={catalogPath}
            className="min-h-[36px] inline-flex items-center px-1.5 rounded hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
          >
            {t("nav.formations", lang)}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <span
            className="text-ice-white font-semibold truncate max-w-[220px] sm:max-w-md px-1"
            aria-current="page"
          >
            {course.title}
          </span>
        </nav>

        {/* Layout CSS Grid : sur mobile Prix+MonCash juste après le visuel ; sur desktop sidebar sticky à droite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
          {/* Bloc 1 (haut gauche) : Métadonnées + Titre + Couverture */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-5 sm:space-y-6">
            <div className="animate-hero-1 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-zinc-400 tabular-nums">
              <span className="text-[var(--home-orange-light)] font-semibold">
                {t(levelKey, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-ice-white font-semibold normal-case tracking-normal">
                {t(courseLanguageKey, lang)}
              </span>
              {durationText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <Clock
                      className="w-3.5 h-3.5 text-[var(--home-orange-light)]"
                      aria-hidden="true"
                    />
                    <span>{durationText}</span>
                  </span>
                </>
              )}
              {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <BookOpen
                      className="w-3.5 h-3.5 text-[var(--home-orange-light)]"
                      aria-hidden="true"
                    />
                    <span>
                      {course.syllabus.length}{" "}
                      {course.syllabus.length > 1
                        ? t("catalogue.modules", lang)
                        : t("catalogue.moduleSingulier", lang)}
                    </span>
                  </span>
                </>
              )}
              {course.lessonsCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <PlayCircle
                      className="w-3.5 h-3.5 text-[var(--home-orange-light)]"
                      aria-hidden="true"
                    />
                    <span>
                      {course.lessonsCount}{" "}
                      {course.lessonsCount > 1
                        ? t("catalogue.lecons", lang)
                        : t("catalogue.leconSingulier", lang)}
                    </span>
                  </span>
                </>
              )}
            </div>

            {/* Titre unique H1 */}
            <h1 className="animate-hero-2 font-display font-extrabold text-3xl sm:text-4xl lg:text-[3rem] tracking-[-0.03em] text-ice-white leading-[1.08] text-balance">
              {course.title}
            </h1>

            {/* Description courte introductive */}
            {course.shortDescription && (
              <p className="animate-hero-2 font-sans text-base sm:text-xl text-slate-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
                {course.shortDescription}
              </p>
            )}

            {/* Visuel de couverture */}
            <div className="animate-hero-3">
              <CoursePreviewPlayer
                courseTitle={course.title}
                coverUrl={course.coverUrl}
              />
            </div>
          </div>

          {/* Bloc 2 (sur mobile juste sous la couverture, sur desktop sidebar sticky droite) */}
          <aside className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-3 lg:sticky lg:top-24 animate-hero-4">
            <div className="relative rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-7 overflow-hidden">
              <div
                className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full opacity-35 dark:opacity-45"
                style={{
                  background:
                    "radial-gradient(circle, var(--brand-glow-soft) 0%, transparent 70%)",
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-5">
                {/* En-tête Prix & Accès */}
                <div className="space-y-2.5 pb-4 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-[0.14em]">
                      {t("catalogue.prixLabel", lang)}
                    </span>
                    <span className="font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {t("fonctionnalites.acces.titre", lang)}
                    </span>
                  </div>

                  <PriceTag
                    priceUSD={course.priceUSD}
                    priceHTG={course.priceHTG}
                    size="lg"
                    lang={lang}
                  />
                </div>

                {/* Action principale MonCash / Inscription */}
                <div className="space-y-3">
                  <EnrollButton
                    courseId={course.id}
                    courseSlug={course.slug}
                    courseTitle={course.title}
                    priceUSD={course.priceUSD}
                    priceHTG={course.priceHTG}
                  />

                  <Link
                    href={contactFormationPath}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 text-ice-white font-sans text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                  >
                    <MessageCircle
                      className="w-4 h-4 text-[var(--home-orange-light)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t("catalogue.poserQuestion", lang)}</span>
                  </Link>
                </div>

                {/* Récapitulatif des atouts de la formation */}
                <ul className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-[var(--home-orange)]/15 border border-[var(--home-orange)]/30 text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.6} aria-hidden="true" />
                    </span>
                    <span>
                      {t("catalogue.langueDuCours", lang)} : {t(languageKey, lang)}
                    </span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-[var(--home-orange)]/15 border border-[var(--home-orange)]/30 text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.6} aria-hidden="true" />
                    </span>
                    <span>{t("catalogue.atoutMobile", lang)}</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-[var(--home-orange)]/15 border border-[var(--home-orange)]/30 text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.6} aria-hidden="true" />
                    </span>
                    <span>{t("catalogue.atoutRythme", lang)}</span>
                  </li>
                </ul>

                <div className="pt-3.5 border-t border-[var(--border-faint)] flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("paiement.garantieSecurite", lang)}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Bloc 3 (bas gauche) : Ruban specs + 01 Inclus + 02 Programme + 03 À propos + 04 Paiement */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-10 sm:space-y-12">
            {/* Ruban architectural 4 métriques */}
            <section
              aria-label={t("catalogue.specsBadge", lang)}
              className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--surface-well)]/55">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)]">
                  {t("catalogue.specsBadge", lang)}
                </p>
                {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                  <a
                    href="#programme"
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:text-[var(--home-orange-light)] whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{t("catalogue.decouvrirProgramme", lang)}</span>
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
                <div className="p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Layers className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.niveau", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(levelKey, lang)}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Globe className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.langue", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(languageKey, lang)}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.dureeLabel", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                    {durationText || "—"}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.structureLabel", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                    {course.lessonsCount > 0
                      ? `${course.lessonsCount} ${
                          course.lessonsCount > 1
                            ? t("catalogue.lecons", lang)
                            : t("catalogue.leconSingulier", lang)
                        }`
                      : Array.isArray(course.syllabus) && course.syllabus.length > 0
                        ? `${course.syllabus.length} ${
                            course.syllabus.length > 1
                              ? t("catalogue.modules", lang)
                              : t("catalogue.moduleSingulier", lang)
                          }`
                        : "—"}
                  </p>
                </div>
              </div>
            </section>

            {/* 01 · Inclus avec cette formation */}
            <section
              aria-label={t("catalogue.ceQueVousObtenez", lang)}
              className="space-y-5"
            >
              <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
                <span className="text-[var(--home-orange-light)] tabular-nums">01</span>
                <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
                <span>{t("catalogue.sectionInclusEyebrow", lang)}</span>
              </div>

              <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-ice-white">
                    {t("catalogue.ceQueVousObtenez", lang)}
                  </h2>
                  <span className="font-mono text-[11px] text-[var(--home-orange-light)] font-semibold">
                    {t("catalogue.parcoursFormat", lang)}
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { Icon: Video, label: t("catalogue.inclus1", lang) },
                    { Icon: Smartphone, label: t("catalogue.inclus2", lang) },
                    { Icon: RefreshCw, label: t("catalogue.inclus3", lang) },
                    { Icon: ShieldCheck, label: t("catalogue.inclus4", lang) },
                  ].map(({ Icon, label }) => (
                    <li
                      key={label}
                      className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-zinc-200"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 leading-snug">{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 02 · Programme / Syllabus */}
            {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
              <section id="programme" className="scroll-mt-24 space-y-5">
                <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
                  <span className="text-[var(--home-orange-light)] tabular-nums">02</span>
                  <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
                  <span>{t("catalogue.sectionProgrammeEyebrow", lang)}</span>
                </div>

                <Syllabus syllabus={course.syllabus} lang={lang} />
              </section>
            )}

            {/* 03 · Description détaillée */}
            {hasDescription && (
              <section className="space-y-5 pt-2">
                <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
                  <span className="text-[var(--home-orange-light)] tabular-nums">03</span>
                  <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
                  <span>{t("catalogue.sectionAProposEyebrow", lang)}</span>
                </div>

                <div className="space-y-4">
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-tight">
                    {t("catalogue.aPropos", lang)}
                  </h2>
                  <CourseDescription description={course.description} />
                </div>
              </section>
            )}

            {/* 04 · Paiement transparent MonCash & NatCash à venir */}
            <section className="space-y-5 pt-2">
              <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
                <span className="text-[var(--home-orange-light)] tabular-nums">
                  {paymentIndex}
                </span>
                <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
                <span>{t("catalogue.sectionPaiementEyebrow", lang)}</span>
              </div>

              <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-ice-white">
                      {t("paiement.titreSection", lang)}
                    </h2>
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                      {t("paiement.uniquePaiement", lang)}
                    </p>
                  </div>
                  <MonCashMark size="sm" className="shrink-0" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-start gap-3">
                    <PaymentBrandLogo method="moncash" size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-ice-white">
                          {t("paiement.moncashTitre", lang)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{t("paiement.statutDisponible", lang)}</span>
                        </span>
                      </div>
                      <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5 leading-snug">
                        {t("paiement.moncashDesc", lang)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--surface-well)]/70 border border-[var(--border-subtle)] flex items-start gap-3 opacity-85">
                    <PaymentBrandLogo method="natcash" size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-ice-white">
                          {t("paiement.natcashTitre", lang)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{t("paiement.statutAvenir", lang)}</span>
                        </span>
                      </div>
                      <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5 leading-snug">
                        {t("paiement.natcashDesc", lang)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {checkoutSteps.map((step) => (
                    <div
                      key={step.num}
                      className="p-3.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] space-y-1"
                    >
                      <span className="font-mono text-[11px] font-bold text-[var(--home-orange-light)] tabular-nums block">
                        {step.num}
                      </span>
                      <p className="font-sans text-xs sm:text-sm font-medium text-ice-white leading-snug">
                        {step.label}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 flex items-center gap-2">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("paiement.redirectionDetail", lang)}</span>
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* 05 · Autres formations (en Suspense pour la compatibilité Next 16) */}
        <Suspense fallback={null}>
          <SimilarCoursesSection
            currentCourseId={course.id}
            lang={lang}
            sectionIndex={similarIndex}
          />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
