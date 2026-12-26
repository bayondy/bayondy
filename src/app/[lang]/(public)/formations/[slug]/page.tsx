import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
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
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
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

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)] max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 pb-28 sm:py-12 lg:pb-16 focus:outline-none"
      >
        {/* Fil d'Ariane structuré compact sur mobile */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 sm:mb-7 flex items-center gap-1 font-mono text-[11px] sm:text-xs text-slate-600 dark:text-zinc-400 min-w-0"
        >
          <Link
            href={homePath}
            className="min-h-[40px] sm:min-h-[36px] inline-flex items-center px-1.5 rounded hover:text-[var(--home-orange-light)] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
          >
            {t("catalogue.accueilFil", lang)}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <Link
            href={catalogPath}
            className="min-h-[40px] sm:min-h-[36px] inline-flex items-center px-1.5 rounded hover:text-[var(--home-orange-light)] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
          >
            {t("nav.formations", lang)}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <span
            className="text-ice-white font-semibold truncate min-w-0 flex-1 px-1"
            aria-current="page"
          >
            {course.title}
          </span>
        </nav>

        {/* Layout CSS Grid : sur mobile Prix+MonCash juste après le visuel ; sur desktop sidebar sticky à droite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-12 items-start">
          {/* Bloc 1 (haut gauche) : Métadonnées + Titre + Couverture */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-4 sm:space-y-6">
            <div className="animate-hero-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-sans text-xs sm:text-[13px] text-slate-600 dark:text-zinc-400 tabular-nums">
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
            <h1 className="animate-hero-2 font-display font-extrabold text-[1.7rem] sm:text-4xl lg:text-[3rem] tracking-[-0.03em] text-ice-white leading-[1.09] text-balance">
              {course.title}
            </h1>

            {/* Description courte introductive */}
            {course.shortDescription && (
              <p className="animate-hero-2 font-sans text-[15px] sm:text-xl text-slate-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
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
          <aside
            id="inscription"
            className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-3 min-w-0 lg:sticky lg:top-24 scroll-mt-24 animate-hero-4"
          >
            <div className="relative rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-4 sm:p-6 overflow-hidden">
              <div
                className="pointer-events-none absolute -top-20 -right-16 w-52 h-52 rounded-full opacity-35 dark:opacity-45"
                style={{
                  background:
                    "radial-gradient(circle, var(--brand-glow-soft) 0%, transparent 70%)",
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-4">
                {/* En-tête Prix & Accès */}
                <div className="space-y-2 pb-3.5 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400">
                      {t("catalogue.prixLabel", lang)}
                    </span>
                    <span className="font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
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

                {/* Action principale MonCash / NatCash / Inscription */}
                <EnrollButton
                  courseId={course.id}
                  courseSlug={course.slug}
                  courseTitle={course.title}
                  priceUSD={course.priceUSD}
                  priceHTG={course.priceHTG}
                />

                {/* Récapitulatif compact des atouts */}
                <ul className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-1 gap-2">
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0">
                    <Check className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    <span className="truncate sm:whitespace-normal">
                      {t("catalogue.langueDuCours", lang)} : {t(languageKey, lang)}
                    </span>
                  </li>
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0">
                    <Check className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    <span>{t("catalogue.atoutMobile", lang)}</span>
                  </li>
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0 min-[420px]:col-span-2 lg:col-span-1">
                    <Check className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    <span>{t("catalogue.atoutRythme", lang)}</span>
                  </li>
                </ul>

                <div className="pt-2.5 border-t border-[var(--border-faint)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t("paiement.garantieSecurite", lang)}</span>
                  </span>
                  <Link
                    href={contactFormationPath}
                    className="min-h-[36px] inline-flex items-center gap-1.5 font-medium text-ice-white hover:text-[var(--home-orange-light)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                  >
                    <MessageCircle
                      className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t("catalogue.poserQuestion", lang)}</span>
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* Bloc 3 (bas gauche) : Ruban specs + 01 Inclus + 02 Programme + 03 À propos + 04 Paiement */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-8 sm:space-y-12">
            {/* Ruban architectural 4 métriques — grille 2x2 nette sur mobile sans cassure de bordure */}
            <section
              aria-label={t("catalogue.specsBadge", lang)}
              className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--surface-well)]/55">
                <p className="font-sans text-xs font-semibold text-[var(--home-orange-light)]">
                  {t("catalogue.specsBadge", lang)}
                </p>
                {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                  <a
                    href="#programme"
                    className="min-h-[32px] inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:text-[var(--home-orange-light)] whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{t("catalogue.decouvrirProgramme", lang)}</span>
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border-subtle)]">
                <div className="bg-[var(--deep-navy)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Layers className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.niveau", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(levelKey, lang)}
                  </p>
                </div>

                <div className="bg-[var(--deep-navy)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Globe className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.langue", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(languageKey, lang)}
                  </p>
                </div>

                <div className="bg-[var(--deep-navy)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.dureeLabel", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                    {durationText || "—"}
                  </p>
                </div>

                <div className="bg-[var(--deep-navy)] p-3.5 sm:p-4 space-y-1">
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

            {/* 01 · Inclus avec cette formation — Composition asymétrique mobile-first */}
            <section
              aria-label={t("catalogue.ceQueVousObtenez", lang)}
              className="space-y-4 sm:space-y-5"
            >
              <div className="flex items-center gap-3 font-sans text-[13px] font-semibold text-slate-600 dark:text-zinc-400">
                <span className="font-mono text-xs font-bold text-[var(--home-orange-light)] tabular-nums">01</span>
                <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
                <span>{t("catalogue.sectionInclusEyebrow", lang)}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 rounded-2xl border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden bg-[var(--deep-navy)]">
                {/* Bloc ancre contrasté : titre éditorial + point fort 01 */}
                <div className="sm:col-span-5 surface-contrast relative p-4 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden">
                  <div
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-45"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(255,91,34,0.28) 0%, transparent 72%)",
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative z-10 space-y-1.5">
                    <p className="font-sans text-xs font-medium text-[#FF9A73]">
                      {t("catalogue.parcoursFormat", lang)}
                    </p>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-[#F4F6FA] leading-snug">
                      {t("catalogue.ceQueVousObtenez", lang)}
                    </h2>
                  </div>

                  <div className="relative z-10 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Video
                        className="w-4 h-4 text-[#FF8A60] shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-sans text-[13px] sm:text-sm font-semibold text-[#F4F6FA] leading-snug">
                        {t("catalogue.inclus1", lang)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#FF8A60] tabular-nums shrink-0">
                      01
                    </span>
                  </div>
                </div>

                {/* Grille asymétrique 2 + 1 sur mobile et desktop */}
                <ul className="sm:col-span-7 grid grid-cols-2 gap-px bg-[var(--border-subtle)]">
                  <li className="bg-[var(--deep-navy)] p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Smartphone
                        className="w-4 h-4 text-[var(--home-orange-light)] shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                        02
                      </span>
                    </div>
                    <span className="font-sans text-[13px] sm:text-sm font-medium text-ice-white leading-snug break-words">
                      {t("catalogue.inclus2", lang)}
                    </span>
                  </li>

                  <li className="bg-[var(--deep-navy)] p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <RefreshCw
                        className="w-4 h-4 text-[var(--home-orange-light)] shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                        03
                      </span>
                    </div>
                    <span className="font-sans text-[13px] sm:text-sm font-medium text-ice-white leading-snug break-words">
                      {t("catalogue.inclus3", lang)}
                    </span>
                  </li>

                  <li className="col-span-2 bg-[var(--surface-well)]/75 p-4 sm:px-5 sm:py-4 flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck
                        className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-sans text-[13px] sm:text-sm font-semibold text-ice-white leading-snug">
                        {t("catalogue.inclus4", lang)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)] tabular-nums shrink-0">
                      04
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* 02 · Programme / Syllabus */}
            {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
              <section id="programme" className="scroll-mt-24 space-y-5">
                <div className="flex items-center gap-3 font-sans text-[13px] font-semibold text-slate-600 dark:text-zinc-400">
                  <span className="font-mono text-xs font-bold text-[var(--home-orange-light)] tabular-nums">02</span>
                  <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
                  <span>{t("catalogue.sectionProgrammeEyebrow", lang)}</span>
                </div>

                <Syllabus syllabus={course.syllabus} lang={lang} />
              </section>
            )}

            {/* 03 · Description détaillée */}
            {hasDescription && (
              <section className="space-y-5 pt-2">
                <div className="flex items-center gap-3 font-sans text-[13px] font-semibold text-slate-600 dark:text-zinc-400">
                  <span className="font-mono text-xs font-bold text-[var(--home-orange-light)] tabular-nums">03</span>
                  <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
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

            {/* Formateur / Fondateur */}
            <section
              aria-label={t("apropos.titreNom", lang)}
              className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
            >
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0">
                <Image
                  src="/assets/aistudio/file_00000000c0a481f5a8dec994cf646b78__1__01b539e2.png"
                  alt={t("apropos.titreNom", lang)}
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-ice-white">
                    {t("apropos.titreNom", lang)}
                  </h2>
                  <Link
                    href={localizePath("/a-propos", lang)}
                    className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[var(--home-orange-light)] hover:underline whitespace-nowrap"
                  >
                    <span>{t("nav.apropos", lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <p className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400">
                  {t("apropos.carteRoleValeur", lang)} · {t("apropos.carteBaseValeur", lang)}
                </p>
                <p className="font-sans text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {t("apropos.bio", lang)}
                </p>
              </div>
            </section>

            {/* Paiement transparent MonCash & NatCash */}
            <section className="space-y-5 pt-2">
              <div className="flex items-center gap-3 font-sans text-[13px] font-semibold text-slate-600 dark:text-zinc-400">
                <span className="font-mono text-xs font-bold text-[var(--home-orange-light)] tabular-nums">
                  {paymentIndex}
                </span>
                <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
                <span>{t("catalogue.sectionPaiementEyebrow", lang)}</span>
              </div>

              <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-4 sm:p-6 space-y-4 sm:space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 sm:pb-4 border-b border-[var(--border-subtle)]">
                  <div className="space-y-1 min-w-0">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-ice-white">
                      {t("paiement.titreSection", lang)}
                    </h2>
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                      {t("paiement.uniquePaiement", lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PaymentBrandLogo method="moncash" size="xs" />
                    <PaymentBrandLogo method="natcash" size="xs" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PaymentBrandLogo method="moncash" size="md" />
                      <div className="min-w-0 flex-1">
                        <span className="block font-display font-bold text-sm text-ice-white">
                          {t("paiement.moncashTitre", lang)}
                        </span>
                        <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5 leading-snug">
                          {t("paiement.moncashDesc", lang)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 self-start min-[380px]:self-center">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t("paiement.statutDisponible", lang)}</span>
                    </span>
                  </div>

                  <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PaymentBrandLogo method="natcash" size="md" />
                      <div className="min-w-0 flex-1">
                        <span className="block font-display font-bold text-sm text-ice-white">
                          {t("paiement.natcashTitre", lang)}
                        </span>
                        <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5 leading-snug">
                          {t("paiement.natcashDesc", lang)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 self-start min-[380px]:self-center">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t("paiement.statutDisponible", lang)}</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
                  {checkoutSteps.map((step) => (
                    <div
                      key={step.num}
                      className="p-3 sm:p-4 bg-[var(--surface-well)] flex items-baseline sm:block gap-3 sm:space-y-1"
                    >
                      <span className="font-mono text-[11px] font-bold text-[var(--home-orange-light)] tabular-nums shrink-0 sm:block">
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

      {/* Barre sticky mobile d'inscription */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-nav)] backdrop-blur-xl px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)]">
        <div className="min-w-0">
          <PriceTag
            priceUSD={course.priceUSD}
            priceHTG={course.priceHTG}
            size="sm"
            lang={lang}
          />
        </div>
        <a
          href="#inscription"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
        >
          <span>{t("paiement.choisirPaiement", lang)}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <Footer />
    </div>
  );
}
