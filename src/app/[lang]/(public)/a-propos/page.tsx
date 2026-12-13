import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Compass,
  Database,
  Globe,
  Languages,
  Layers,
  MapPin,
  MessageCircle,
  Smartphone,
  Target,
  Wallet,
  Wifi,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroUnderlineWord } from "@/components/ui/HeroUnderlineWord";
import { KineticMarquee } from "@/components/ui/KineticMarquee";
import { Reveal, RevealItem, RevealStagger } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

const PORTFOLIO_URL = "https://bayondy.web.app/";
const LINKEDIN_URL =
  "https://www.linkedin.com/in/bayondy-edouard?originalSubdomain=ht";
const WHATSAPP_URL = "https://wa.me/50938133150";
const BAYONDY_PHOTO_PATH =
  "/assets/aistudio/file_00000000c0a481f5a8dec994cf646b78__1__01b539e2.png";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);
  const pageTitle = `${t("apropos.titreNom", lang)} | ${t("nav.apropos", lang)}`;

  return buildLocalizedMetadata({
    lang,
    path: "/a-propos",
    title: pageTitle,
    description: t("apropos.metaDescription", lang),
  });
}

export default async function AProposPage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  const constraints = [
    {
      num: "01",
      title: t("apropos.contrainte1Titre", lang),
      desc: t("apropos.contrainte1Desc", lang),
      Icon: Wifi,
    },
    {
      num: "02",
      title: t("apropos.contrainte2Titre", lang),
      desc: t("apropos.contrainte2Desc", lang),
      Icon: Smartphone,
    },
    {
      num: "03",
      title: t("apropos.contrainte3Titre", lang),
      desc: t("apropos.contrainte3Desc", lang),
      Icon: Wallet,
    },
    {
      num: "04",
      title: t("apropos.contrainte4Titre", lang),
      desc: t("apropos.contrainte4Desc", lang),
      Icon: Languages,
    },
  ];

  const promiseSteps = [
    {
      num: "01",
      title: t("apropos.etape1Titre", lang),
      desc: t("apropos.etape1Desc", lang),
      highlight: false,
    },
    {
      num: "02",
      title: t("apropos.etape2Titre", lang),
      desc: t("apropos.etape2Desc", lang),
      highlight: false,
    },
    {
      num: "03",
      title: t("apropos.etape3Titre", lang),
      desc: t("apropos.etape3Desc", lang),
      highlight: false,
    },
    {
      num: "04",
      title: t("apropos.etape4Titre", lang),
      desc: t("apropos.etape4Desc", lang),
      highlight: true,
    },
  ];

  const stackPillars = [
    {
      num: t("apropos.pilier1Num", lang),
      title: t("apropos.pilier1Titre", lang),
      desc: t("apropos.pilier1Desc", lang),
      Icon: Code2,
      items: ["React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5 / CSS3"],
    },
    {
      num: t("apropos.pilier2Num", lang),
      title: t("apropos.pilier2Titre", lang),
      desc: t("apropos.pilier2Desc", lang),
      Icon: Database,
      items: ["Node.js", "Firebase", "SQL"],
    },
    {
      num: t("apropos.pilier3Num", lang),
      title: t("apropos.pilier3Titre", lang),
      desc: t("apropos.pilier3Desc", lang),
      Icon: Layers,
      items: ["Git / GitHub", "Framer", t("apropos.carteFocusValeur", lang)],
    },
  ];

  const coreTechs = [
    "React",
    "TypeScript",
    "Node.js",
    "Tailwind CSS",
    "Firebase",
    "HTML5 / CSS3",
    "JavaScript",
    "SQL",
    "Git / GitHub",
  ];

  const cardProfiles = [
    { label: "Portfolio", href: PORTFOLIO_URL },
    { label: "LinkedIn", href: LINKEDIN_URL },
    { label: "Framer", href: PORTFOLIO_URL },
    { label: "WhatsApp", href: WHATSAPP_URL },
  ];

  const siteUrl = getSiteUrl();
  const aboutUrl = `${siteUrl}${localizePath("/a-propos", lang)}`;
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: aboutUrl,
    inLanguage: lang === "kr" ? "ht" : "fr",
    mainEntity: {
      "@type": "Person",
      name: t("apropos.titreNom", lang),
      jobTitle: t("apropos.carteRoleValeur", lang),
      description: t("apropos.metaDescription", lang),
      image: `${siteUrl}${BAYONDY_PHOTO_PATH}`,
      url: aboutUrl,
      sameAs: [PORTFOLIO_URL, LINKEDIN_URL],
      worksFor: {
        "@type": "EducationalOrganization",
        name: SITE_NAME,
        url: siteUrl,
      },
    },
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
        name: t("nav.apropos", lang),
        item: aboutUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)]">
        {/* Hero éditorial & Portrait Studio */}
        <section className="relative w-full pt-8 pb-12 sm:pt-12 sm:pb-16 overflow-hidden bg-transparent transition-colors duration-200">
          <div
            className="absolute inset-x-0 top-0 h-[440px] pointer-events-none opacity-0 dark:opacity-85"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 0%, var(--brand-glow) 0%, var(--brand-glow-soft) 48%, transparent 78%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Colonne éditoriale gauche */}
              <div className="lg:col-span-7 flex flex-col justify-center gap-6 sm:gap-7 py-1 lg:py-4">
                <div className="space-y-5">
                  <div className="animate-hero-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[var(--home-orange-light)]">
                    <span>{t("apropos.heroSurTitre", lang)}</span>
                    <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                      <MapPin
                        className="w-3.5 h-3.5 text-[var(--home-orange)]"
                        aria-hidden="true"
                      />
                      {t("apropos.metaLieu", lang)}
                    </span>
                  </div>

                  <h1 className="animate-hero-2 font-display font-extrabold text-[2.15rem] sm:text-5xl lg:text-[3.55rem] tracking-[-0.035em] text-ice-white leading-[1.06] text-balance">
                    <span className="block">{t("apropos.heroTitreLigne1", lang)}</span>
                    <span className="block mt-1">
                      {t("apropos.heroTitreLigne2Prefix", lang)}
                      <HeroUnderlineWord>
                        {t("apropos.heroTitreLigne2Accent", lang)}
                      </HeroUnderlineWord>
                    </span>
                  </h1>

                  <div className="animate-hero-2 space-y-3 max-w-xl font-sans text-[15px] sm:text-[17px] text-slate-700 dark:text-zinc-300 leading-relaxed">
                    <p>{t("apropos.heroDesc", lang)}</p>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400">
                      {t("apropos.bioSecondaire", lang)}
                    </p>
                  </div>
                </div>

                {/* Actions principales immédiatement accessibles */}
                <div className="animate-hero-3 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={localizePath("/formations", lang)}
                      className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF6B36] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans font-semibold text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                    >
                      <span>{t("apropos.ctaFormations", lang)}</span>
                      <ArrowRight
                        className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </Link>

                    <Link
                      href={localizePath("/contact", lang)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--border-strong)] surface-glass hover:border-[var(--home-orange)]/55 text-ice-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                    >
                      <span>{t("apropos.ctaContacter", lang)}</span>
                    </Link>

                    <a
                      href={PORTFOLIO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-2 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-ice-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md"
                    >
                      <span>{t("apropos.ctaPortfolio", lang)}</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-[var(--home-orange-light)]"
                        aria-hidden="true"
                      />
                    </a>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-600 dark:text-zinc-400">
                      <span className="text-ice-white font-semibold">
                        {t("apropos.titreNom", lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t("apropos.carteBaseValeur", lang)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {cardProfiles.map((profile) => (
                        <a
                          key={profile.label}
                          href={profile.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:text-[var(--home-orange-light)] transition-colors whitespace-nowrap shrink-0 min-h-[40px] px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                        >
                          <span>{profile.label}</span>
                          <ArrowUpRight
                            className="w-3 h-3 text-[var(--home-orange-light)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Colonne droite : Portrait Studio Pleine Hauteur */}
              <div className="lg:col-span-5 animate-hero-4">
                <figure className="group relative w-full max-w-md mx-auto lg:max-w-none aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[520px] rounded-2xl overflow-hidden surface-contrast border border-white/15 shadow-[var(--contrast-shadow)]">
                  <Image
                    src={BAYONDY_PHOTO_PATH}
                    alt={t("apropos.titreNom", lang)}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover object-[50%_12%] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />

                  {/* Halo studio subtil en coin sans masquer le visage */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 88% 12%, rgba(255, 91, 34, 0.16) 0%, transparent 45%)",
                    }}
                    aria-hidden="true"
                  />

                  {/* Scrim de lisibilité mesuré pour la légende inférieure */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#07090E]/95 via-[#07090E]/60 to-transparent"
                    aria-hidden="true"
                  />

                  <figcaption className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 lg:p-7 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF885C]">
                        {t("apropos.carteLabel", lang)} · {t("apropos.carteBaseValeur", lang)}
                      </p>
                      <p className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight mt-1 leading-tight truncate">
                        {t("apropos.titreNom", lang)}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-zinc-200 mt-1.5 leading-snug max-w-xs">
                        {t("apropos.carteRoleValeur", lang)}
                      </p>
                    </div>

                    <a
                      href={PORTFOLIO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white/10 hover:bg-[#FF5B22] text-white hover:text-[#07080A] border border-white/15 backdrop-blur-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF885C]"
                      aria-label={t("apropos.ctaPortfolio", lang)}
                      title={t("apropos.profilPortfolioUrl", lang)}
                    >
                      <Globe className="w-4 h-4" aria-hidden="true" />
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Barre Studio & Compétences pleine largeur sous le split Hero */}
            <div className="animate-hero-4 mt-10 sm:mt-12 pt-7 border-t border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                    {t("apropos.carteRoleLabel", lang)}
                  </p>
                  <p className="font-sans text-sm font-medium text-ice-white mt-1.5 leading-snug">
                    {t("apropos.carteRoleValeur", lang)}
                  </p>
                </div>

                <div className="min-w-0 sm:border-l sm:border-[var(--border-subtle)] sm:pl-6">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                    {t("apropos.carteFocusLabel", lang)}
                  </p>
                  <p className="font-sans text-sm font-medium text-ice-white mt-1.5 leading-snug">
                    {t("apropos.carteFocusValeur", lang)}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                    {t("apropos.stackTitre", lang)}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)] tabular-nums">
                    09
                  </span>
                </div>

                <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-x-4 gap-y-2">
                  {coreTechs.map((tech, idx) => (
                    <li key={tech} className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono text-[10px] text-[var(--home-orange-light)] tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="font-sans text-[13px] font-medium text-ice-white truncate">
                        {tech}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Ruban continu */}
        <KineticMarquee />

        {/* Section 01 : Notre Histoire & Réalités terrain */}
        <section className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative transition-colors duration-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reveal>
              <SectionHeader
                index="01"
                eyebrow={t("apropos.histoireBadge", lang)}
                titlePrimary={t("apropos.histoireTitrePrimary", lang)}
                titleMuted={t("apropos.histoireTitreMuted", lang)}
                align="stacked"
                className="mb-10 sm:mb-14"
              />
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <Reveal className="lg:col-span-5 space-y-5">
                <p className="font-sans text-[15px] sm:text-base text-slate-700 dark:text-zinc-200 leading-relaxed">
                  {t("apropos.histoirePara1", lang)}
                </p>
                <p className="font-sans text-[15px] sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {t("apropos.histoirePara2", lang)}
                </p>
                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-600 dark:text-zinc-400">
                  <span>{t("apropos.metaLieu", lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t("apropos.bento1Meta", lang)}</span>
                </div>
              </Reveal>

              <RevealStagger className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {constraints.map((item) => {
                  const ItemIcon = item.Icon;
                  return (
                    <RevealItem key={item.num} className="flex">
                      <article className="group w-full rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/40 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between gap-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--home-orange)] shrink-0">
                            <ItemIcon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                            {item.num}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-base sm:text-lg text-ice-white mb-1.5">
                            {item.title}
                          </h3>
                          <p className="font-sans text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </article>
                    </RevealItem>
                  );
                })}
              </RevealStagger>
            </div>
          </div>
        </section>

        {/* Section 02 : Notre Promesse (4 étapes) */}
        <section className="w-full py-16 sm:py-24 bg-transparent relative">
          <div
            className="section-hairline absolute top-0 inset-x-0 h-px"
            aria-hidden="true"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reveal>
              <SectionHeader
                index="02"
                eyebrow={t("apropos.promesseBadge", lang)}
                titlePrimary={t("apropos.promesseTitrePrimary", lang)}
                titleMuted={t("apropos.promesseTitreMuted", lang)}
                description={t("apropos.promesseDesc", lang)}
                align="split"
                className="mb-10 sm:mb-14"
              />
            </Reveal>

            <RevealStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[var(--border-subtle)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
              {promiseSteps.map((step) => (
                <RevealItem key={step.num} className="flex">
                  <div className="w-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <span
                      className={`w-10 h-10 rounded-xl font-mono text-xs font-bold inline-flex items-center justify-center tabular-nums shrink-0 ${
                        step.highlight
                          ? "bg-[#C93004] dark:bg-[#FF5B22] text-white dark:text-[#07080A] shadow-[0_8px_20px_-6px_var(--home-orange-glow)]"
                          : "bg-[var(--surface-well)] border border-[var(--border-subtle)] text-ice-white"
                      }`}
                    >
                      {step.num}
                    </span>

                    <div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-ice-white mb-2">
                        {step.title}
                      </h3>
                      <p className="font-sans text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </RevealItem>
              ))}
            </RevealStagger>
          </div>
        </section>

        {/* Section 03 : Pourquoi Bayondy Akademi ? (Bento asymétrique) */}
        <section className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative transition-colors duration-200">
          <div
            className="section-hairline absolute top-0 inset-x-0 h-px"
            aria-hidden="true"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reveal>
              <SectionHeader
                index="03"
                eyebrow={t("apropos.pourquoiBadge", lang)}
                titlePrimary={t("apropos.pourquoiTitrePrimary", lang)}
                titleMuted={t("apropos.pourquoiTitreMuted", lang)}
                description={t("apropos.pourquoiDesc", lang)}
                align="split"
                className="mb-10 sm:mb-14"
              />
            </Reveal>

            <RevealStagger className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Carte ancre sombre (2 rangées sur desktop) */}
              <RevealItem className="flex md:row-span-2">
                <article className="w-full rounded-2xl surface-contrast border border-white/10 p-6 sm:p-8 flex flex-col justify-between gap-8 relative overflow-hidden">
                  <div
                    className="absolute -bottom-16 -right-16 w-52 h-52 rounded-full pointer-events-none opacity-45"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(255, 91, 34, 0.25) 0%, transparent 70%)",
                    }}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 space-y-5">
                    <span className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 inline-flex items-center justify-center text-[#FF885C]">
                      <Globe className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <div className="space-y-3">
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-white leading-snug text-balance">
                        {t("apropos.bento1Titre", lang)}
                      </h3>
                      <p className="font-sans text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
                        {t("apropos.bento1Desc", lang)}
                      </p>
                    </div>
                  </div>

                  <p className="relative z-10 pt-5 border-t border-white/10 font-mono text-xs text-[#FF885C] tracking-wide">
                    {t("apropos.bento1Meta", lang)}
                  </p>
                </article>
              </RevealItem>

              {/* Carte 2 : Mobile */}
              <RevealItem className="flex">
                <article className="w-full rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--home-orange)]">
                    <Smartphone className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.bento2Titre", lang)}
                    </h3>
                    <p className="font-sans text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                      {t("apropos.bento2Desc", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>

              {/* Carte 3 : MonCash */}
              <RevealItem className="flex">
                <article className="w-full rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--home-orange)]">
                    <Wallet className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.bento3Titre", lang)}
                    </h3>
                    <p className="font-sans text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                      {t("apropos.bento3Desc", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>

              {/* Carte 4 : Accent Orange Marque */}
              <RevealItem className="flex">
                <article className="w-full rounded-2xl bg-[#C93004] dark:bg-[#FF5B22] text-white dark:text-[#07080A] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_14px_30px_-14px_var(--home-orange-glow)]">
                  <span className="w-10 h-10 rounded-xl bg-white/15 dark:bg-black/10 inline-flex items-center justify-center">
                    <Zap className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-lg mb-1.5">
                      {t("apropos.bento4Titre", lang)}
                    </h3>
                    <p className="font-sans text-sm text-white/90 dark:text-[#07080A]/85 leading-relaxed">
                      {t("apropos.bento4Desc", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>

              {/* Carte 5 : Progression */}
              <RevealItem className="flex">
                <article className="w-full rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--home-orange)]">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.bento5Titre", lang)}
                    </h3>
                    <p className="font-sans text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                      {t("apropos.bento5Desc", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>
            </RevealStagger>
          </div>
        </section>

        {/* Section 04 : Mission, Vision, Mot du Fondateur & Technologies */}
        <section className="w-full py-16 sm:py-24 bg-transparent relative">
          <div
            className="section-hairline absolute top-0 inset-x-0 h-px"
            aria-hidden="true"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reveal>
              <SectionHeader
                index="04"
                eyebrow={t("apropos.missionBadge", lang)}
                titlePrimary={t("apropos.visionTitre", lang)}
                align="stacked"
                className="mb-10 sm:mb-12"
              />
            </Reveal>

            {/* Mission & Vision */}
            <RevealStagger className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <RevealItem className="flex">
                <article className="w-full rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--home-orange)]">
                    <Target className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-xl text-ice-white mb-2.5">
                      {t("apropos.missionTitre", lang)}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {t("apropos.missionTexte", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>

              <RevealItem className="flex">
                <article className="w-full rounded-2xl surface-contrast border border-white/10 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 inline-flex items-center justify-center text-[#FF885C]">
                    <Compass className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-xl text-white mb-2.5">
                      {t("apropos.visionCarteTitre", lang)}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-zinc-300 leading-relaxed">
                      {t("apropos.visionCarteTexte", lang)}
                    </p>
                  </div>
                </article>
              </RevealItem>
            </RevealStagger>

            {/* Mot du fondateur */}
            <Reveal className="mt-6">
              <figure className="rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-9 lg:p-10">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)] mb-4">
                  {t("apropos.fondateurBadge", lang)}
                </p>
                <blockquote className="font-display font-semibold text-xl sm:text-2xl lg:text-[1.7rem] text-ice-white leading-[1.32] tracking-tight max-w-4xl text-balance">
                  {t("apropos.fondateurCitation", lang)}
                </blockquote>
                <figcaption className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[#040A17] shrink-0">
                      <Image
                        src={BAYONDY_PHOTO_PATH}
                        alt={t("apropos.titreNom", lang)}
                        width={48}
                        height={48}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm sm:text-base text-ice-white">
                        {t("apropos.titreNom", lang)}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                        {t("apropos.fondateurRole", lang)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                    <a
                      href={PORTFOLIO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 min-h-[44px] text-slate-700 dark:text-zinc-300 hover:text-[var(--home-orange-light)] transition-colors whitespace-nowrap"
                    >
                      <span>Portfolio</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 min-h-[44px] text-slate-700 dark:text-zinc-300 hover:text-[var(--home-orange-light)] transition-colors whitespace-nowrap"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 min-h-[44px] text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap"
                    >
                      <span>WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </figcaption>
              </figure>
            </Reveal>

            {/* Savoir-faire technique en 3 piliers */}
            <div className="mt-14 pt-12 border-t border-[var(--border-subtle)]">
              <Reveal>
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)] mb-2">
                      {t("apropos.stackBadge", lang)}
                    </p>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white tracking-tight">
                      {t("apropos.stackTitre", lang)}
                    </h3>
                  </div>
                  <p className="max-w-md text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                    {t("apropos.stackSousTitre", lang)}
                  </p>
                </div>
              </Reveal>

              <RevealStagger className="grid grid-cols-1 md:grid-cols-3 rounded-2xl surface-glass border border-[var(--border-subtle)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden">
                {stackPillars.map((pillar) => {
                  const PillarIcon = pillar.Icon;
                  return (
                    <RevealItem key={pillar.num} className="flex">
                      <article className="w-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                        <div>
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <span className="font-mono text-xs font-semibold text-[var(--home-orange-light)] tabular-nums">
                              {pillar.num}
                            </span>
                            <PillarIcon
                              className="w-4 h-4 text-slate-600 dark:text-zinc-400"
                              strokeWidth={1.9}
                              aria-hidden="true"
                            />
                          </div>
                          <h4 className="font-display font-semibold text-lg text-ice-white mb-2">
                            {pillar.title}
                          </h4>
                          <p className="text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                            {pillar.desc}
                          </p>
                        </div>

                        <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                          {pillar.items.map((tech, idx) => (
                            <li
                              key={tech}
                              className="py-2 flex items-center justify-between gap-2 text-sm"
                            >
                              <span className="font-sans font-medium text-ice-white">
                                {tech}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                                0{idx + 1}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    </RevealItem>
                  );
                })}
              </RevealStagger>
            </div>
          </div>
        </section>

        {/* Section 05 : Profils en ligne & CTA Final */}
        <section className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative transition-colors duration-200">
          <div
            className="section-hairline absolute top-0 inset-x-0 h-px"
            aria-hidden="true"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reveal>
              <SectionHeader
                index="05"
                eyebrow={t("apropos.profilsBadge", lang)}
                titlePrimary={t("apropos.profilsTitre", lang)}
                align="stacked"
                className="mb-10 sm:mb-12"
              />
            </Reveal>

            <RevealStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Portfolio */}
              <RevealItem className="flex">
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 hover:-translate-y-0.5 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--home-orange-light)]">
                        <Globe className="w-4 h-4" aria-hidden="true" />
                        <span>{t("apropos.profilPortfolioUrl", lang)}</span>
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-600 dark:text-zinc-300 group-hover:text-[var(--home-orange-light)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.profilPortfolioTitre", lang)}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                      {t("apropos.profilPortfolioDesc", lang)}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-medium text-[var(--home-orange-light)] inline-flex items-center gap-1.5">
                    <span>{t("apropos.profilPortfolioAction", lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              </RevealItem>

              {/* LinkedIn */}
              <RevealItem className="flex">
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 hover:-translate-y-0.5 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
                      <span className="font-mono text-xs text-[var(--home-orange-light)]">
                        {t("apropos.profilLinkedinHandle", lang)}
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-600 dark:text-zinc-300 group-hover:text-[var(--home-orange-light)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.profilLinkedinTitre", lang)}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                      {t("apropos.profilLinkedinDesc", lang)}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-medium text-[var(--home-orange-light)] inline-flex items-center gap-1.5">
                    <span>{t("apropos.profilLinkedinAction", lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              </RevealItem>

              {/* Framer */}
              <RevealItem className="flex">
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 hover:-translate-y-0.5 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
                      <span className="font-mono text-xs text-[var(--home-orange-light)]">
                        {t("apropos.profilFramerHandle", lang)}
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-600 dark:text-zinc-300 group-hover:text-[var(--home-orange-light)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.profilFramerTitre", lang)}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                      {t("apropos.profilFramerDesc", lang)}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-medium text-[var(--home-orange-light)] inline-flex items-center gap-1.5">
                    <span>{t("apropos.profilPortfolioAction", lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              </RevealItem>

              {/* WhatsApp */}
              <RevealItem className="flex">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-emerald-500/55 hover:-translate-y-0.5 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t("apropos.profilWhatsappNum", lang)}</span>
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-600 dark:text-zinc-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-ice-white mb-1.5">
                      {t("apropos.profilWhatsappTitre", lang)}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                      {t("apropos.profilWhatsappDesc", lang)}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                    <span>{t("apropos.profilWhatsappAction", lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              </RevealItem>
            </RevealStagger>

            {/* Bannière CTA finale */}
            <Reveal className="mt-14 sm:mt-16">
              <div className="rounded-3xl bg-gradient-to-br from-[#C93004] to-[#9E2200] dark:from-[#D93805] dark:to-[#8F1E00] text-white p-7 sm:p-12 lg:p-14 shadow-[0_22px_50px_-20px_var(--home-orange-glow)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                <div className="max-w-xl space-y-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
                    {t("apropos.ctaFinalBadge", lang)}
                  </p>
                  <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight leading-[1.1] text-balance">
                    {t("apropos.ctaFinalTitre", lang)}
                  </h2>
                  <p className="font-sans text-sm sm:text-base text-white/90 leading-relaxed">
                    {t("apropos.ctaFinalDesc", lang)}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <Link
                    href={localizePath("/formations", lang)}
                    className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white text-[#0B0D12] hover:bg-zinc-100 font-sans font-semibold text-sm shadow-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>{t("apropos.ctaFormations", lang)}</span>
                    <ArrowRight
                      className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href={localizePath("/inscription", lang)}
                    className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl border border-white/35 bg-white/10 hover:bg-white/20 text-white font-sans font-semibold text-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>{t("apropos.ctaFinalBouton2", lang)}</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
