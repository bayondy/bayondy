import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  Languages,
  MessageCircle,
  PlayCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseFilters } from "@/components/course/CourseFilters";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { Reveal } from "@/components/ui/Reveal";
import { HeroUnderlineWord } from "@/components/ui/HeroUnderlineWord";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
import { getPublishedCourses } from "@/lib/courses/queries";
import { computeCatalogStats } from "@/lib/courses/catalog";
import { t } from "@/lib/i18n";
import type { AppLang } from "@/lib/i18n/config";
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
    path: "/formations",
    title: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
  });
}

function CatalogSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true">
      <div className="h-44 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)]" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-80 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)]"
          />
        ))}
      </div>
    </div>
  );
}

async function CatalogContent({ lang }: { lang: AppLang }) {
  const courses = await getPublishedCourses();
  const { totalCourses, totalModules, totalLessons } = computeCatalogStats(courses);
  const faqHref = localizePath("/faq", lang);
  const contactHref = localizePath("/contact", lang);
  const siteUrl = getSiteUrl();
  const catalogUrl = `${siteUrl}${localizePath("/formations", lang)}`;
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
    url: catalogUrl,
    inLanguage: lang === "kr" ? "ht" : "fr",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: siteUrl,
    },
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
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("catalogue.titre", lang),
        item: catalogUrl,
      },
    ],
  };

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

      {/* 1. Split Hero Éditorial du Catalogue */}
      <section className="relative w-full pt-10 pb-10 sm:pt-16 sm:pb-14 overflow-hidden bg-transparent transition-colors duration-200">
        <div
          className="absolute inset-x-0 top-0 h-[420px] pointer-events-none opacity-0 dark:opacity-85"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 0%, var(--brand-glow) 0%, var(--brand-glow-soft) 48%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5 sm:space-y-6">
              <div className="animate-hero-1 inline-flex items-center gap-3">
                <span className="w-6 h-px bg-[var(--home-orange)] shrink-0" aria-hidden="true" />
                <p className="font-sans text-[13px] sm:text-sm text-[var(--home-orange-light)] font-semibold">
                  {SITE_NAME} · {t("catalogue.badge", lang)}
                </p>
              </div>

              <h1 className="animate-hero-2 font-display font-extrabold text-[2.1rem] sm:text-5xl lg:text-[3.4rem] tracking-[-0.035em] text-ice-white leading-[1.06] text-balance">
                <span className="block">{t("catalogue.titreLigne1", lang)}</span>
                <span className="block mt-1">
                  {t("catalogue.titreLigne2Prefix", lang)}
                  <HeroUnderlineWord>
                    {t("catalogue.titreLigne2Accent", lang)}
                  </HeroUnderlineWord>
                </span>
              </h1>

              <p className="animate-hero-2 font-sans text-[15px] sm:text-lg text-slate-700 dark:text-zinc-300 leading-relaxed max-w-xl text-balance">
                {t("catalogue.sousTitre", lang)}
              </p>

              <div className="animate-hero-3 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-5 pt-1">
                {totalCourses > 0 ? (
                  <a
                    href="#disponibles"
                    className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF6B36] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap shrink-0"
                  >
                    <span>{t("catalogue.boutonExplorer", lang)}</span>
                    <ArrowDown className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={contactHref}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF6B36] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] transition-all duration-200 whitespace-nowrap shrink-0"
                  >
                    <span>{t("catalogue.aideContactBouton", lang)}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                )}

                {(totalCourses > 0 || totalModules > 0 || totalLessons > 0) && (
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs sm:text-sm text-slate-700 dark:text-zinc-300 font-sans font-medium tabular-nums">
                    {totalCourses > 0 && (
                      <div className="inline-flex items-baseline gap-1.5">
                        <span className="font-mono font-bold text-[var(--home-orange-light)]">
                          {String(totalCourses).padStart(2, "0")}
                        </span>
                        <span>
                          {totalCourses > 1
                            ? t("catalogue.statFormations", lang)
                            : t("catalogue.statFormationsSingulier", lang)}
                        </span>
                      </div>
                    )}

                    {totalCourses > 0 && totalModules > 0 && (
                      <span className="text-slate-400 dark:text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                    )}

                    {totalModules > 0 && (
                      <div className="inline-flex items-baseline gap-1.5">
                        <span className="font-mono font-bold text-[var(--home-orange-light)]">
                          {String(totalModules).padStart(2, "0")}
                        </span>
                        <span>
                          {totalModules > 1
                            ? t("catalogue.statModules", lang)
                            : t("catalogue.statModulesSingulier", lang)}
                        </span>
                      </div>
                    )}

                    {(totalCourses > 0 || totalModules > 0) && totalLessons > 0 && (
                      <span className="text-slate-400 dark:text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                    )}

                    {totalLessons > 0 && (
                      <div className="inline-flex items-baseline gap-1.5">
                        <span className="font-mono font-bold text-[var(--home-orange-light)]">
                          {String(totalLessons).padStart(2, "0")}
                        </span>
                        <span>
                          {totalLessons > 1
                            ? t("catalogue.statLecons", lang)
                            : t("catalogue.statLeconsSingulier", lang)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Colonne droite : Fiche studio structurée (ce que comprend chaque formation) */}
            <div className="lg:col-span-5 animate-hero-4 flex">
              <div className="w-full rounded-2xl surface-contrast border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden">
                <div
                  className="pointer-events-none absolute -top-20 -right-16 w-52 h-52 rounded-full opacity-50"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255, 91, 34, 0.22) 0%, transparent 70%)",
                  }}
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                  <p className="font-display text-sm font-semibold text-white tracking-tight">
                    {t("catalogue.apercuTitre", lang)}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PaymentBrandLogo method="moncash" size="xs" />
                    <PaymentBrandLogo method="natcash" size="xs" />
                  </div>
                </div>

                <ul className="relative z-10 divide-y divide-white/10 text-[14.5px] font-sans text-zinc-200 flex-1 flex flex-col justify-center">
                  <li className="py-3 first:pt-0 flex items-start gap-3">
                    <PlayCircle
                      className="w-4 h-4 text-[#FF885C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{t("catalogue.apercuPoint1", lang)}</span>
                  </li>
                  <li className="py-3 flex items-start gap-3">
                    <BarChart3
                      className="w-4 h-4 text-[#FF885C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{t("catalogue.apercuPoint2", lang)}</span>
                  </li>
                  <li className="py-3 last:pb-0 flex items-start gap-3">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{t("catalogue.apercuPoint3", lang)}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Corps du catalogue */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pb-24 sm:pb-24 space-y-10 sm:space-y-12">
        {courses.length === 0 ? (
          <section className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <PortalSymbol accent="brand" size={26} className="opacity-95" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[var(--home-orange-light)]">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("catalogue.roadmapBadge", lang)}</span>
                </span>
              </div>
              <div className="space-y-2">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white tracking-tight text-balance">
                  {t("catalogue.vide", lang)}
                </h2>
                <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-300 max-w-xl leading-relaxed">
                  {t("catalogue.videDescription", lang)}
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch gap-3">
              <Link
                href={localizePath("/inscription", lang)}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold transition-all whitespace-nowrap"
              >
                <span>{t("final.cta", lang)}</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <Link
                href={faqHref}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 text-ice-white font-sans text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t("catalogue.aideBouton", lang)}</span>
              </Link>
            </div>
          </section>
        ) : (
          <CourseFilters courses={courses} />
        )}

        {/* 3. Bandeau 3 atouts */}
        <section
          aria-label={t("catalogue.apercuTitre", lang)}
          className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden"
        >
          {[
            {
              num: "01",
              title: t("catalogue.promesse1Titre", lang),
              desc: t("catalogue.promesse1Desc", lang),
              Icon: Languages,
            },
            {
              num: "02",
              title: t("catalogue.promesse2Titre", lang),
              desc: t("catalogue.promesse2Desc", lang),
              Icon: Smartphone,
            },
            {
              num: "03",
              title: t("catalogue.promesse3Titre", lang),
              desc: t("catalogue.promesse3Desc", lang),
              Icon: ShieldCheck,
            },
          ].map(({ num, title, desc, Icon }) => (
            <div key={num} className="p-5 sm:p-6 flex items-start gap-3.5 min-w-0 h-full">
              <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--home-orange-light)] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-[var(--home-orange-light)] tabular-nums">
                    {num}
                  </span>
                  <h2 className="font-display font-semibold text-sm sm:text-base text-ice-white leading-snug">
                    {title}
                  </h2>
                </div>
                <p className="font-sans text-xs sm:text-[13px] text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 4. Bandeau d'aide & contact */}
        <Reveal delayMs={60}>
          <section className="rounded-2xl surface-contrast border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-50"
              style={{
                background:
                  "radial-gradient(circle, rgba(255, 91, 34, 0.22) 0%, transparent 68%)",
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 space-y-1.5 max-w-xl">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                {t("catalogue.aideTitre", lang)}
              </h2>
              <p className="font-sans text-sm sm:text-base text-zinc-300">
                {t("aide.sousTitre", lang)}
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href={contactHref}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FF5B22] hover:brightness-110 text-[#07080A] text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF885C]"
              >
                <span>{t("catalogue.aideContactBouton", lang)}</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              </Link>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <Link
                href={faqHref}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t("catalogue.aideBouton", lang)}</span>
                <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </>
  );
}

export default async function FormationsPage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)] focus:outline-none"
      >
        <Suspense
          fallback={
            <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
              <CatalogSkeleton />
            </div>
          }
        >
          <CatalogContent lang={lang} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
