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
import { EyebrowTag } from "@/components/templyo/EyebrowTag";
import { FinalCtaSection } from "@/components/templyo/FinalCtaSection";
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
    { num: "01", title: t("apropos.contrainte1Titre", lang), desc: t("apropos.contrainte1Desc", lang), Icon: Wifi },
    { num: "02", title: t("apropos.contrainte2Titre", lang), desc: t("apropos.contrainte2Desc", lang), Icon: Smartphone },
    { num: "03", title: t("apropos.contrainte3Titre", lang), desc: t("apropos.contrainte3Desc", lang), Icon: Wallet },
    { num: "04", title: t("apropos.contrainte4Titre", lang), desc: t("apropos.contrainte4Desc", lang), Icon: Languages },
  ];

  const promiseSteps = [
    { num: "1", title: t("apropos.etape1Titre", lang), desc: t("apropos.etape1Desc", lang), highlight: false },
    { num: "2", title: t("apropos.etape2Titre", lang), desc: t("apropos.etape2Desc", lang), highlight: false },
    { num: "3", title: t("apropos.etape3Titre", lang), desc: t("apropos.etape3Desc", lang), highlight: false },
    { num: "4", title: t("apropos.etape4Titre", lang), desc: t("apropos.etape4Desc", lang), highlight: true },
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

  const profiles = [
    {
      href: PORTFOLIO_URL,
      handle: t("apropos.profilPortfolioUrl", lang),
      title: t("apropos.profilPortfolioTitre", lang),
      desc: t("apropos.profilPortfolioDesc", lang),
      action: t("apropos.profilPortfolioAction", lang),
      Icon: Globe,
      emerald: false,
    },
    {
      href: LINKEDIN_URL,
      handle: t("apropos.profilLinkedinHandle", lang),
      title: t("apropos.profilLinkedinTitre", lang),
      desc: t("apropos.profilLinkedinDesc", lang),
      action: t("apropos.profilLinkedinAction", lang),
      Icon: Compass,
      emerald: false,
    },
    {
      href: PORTFOLIO_URL,
      handle: t("apropos.profilFramerHandle", lang),
      title: t("apropos.profilFramerTitre", lang),
      desc: t("apropos.profilFramerDesc", lang),
      action: t("apropos.profilPortfolioAction", lang),
      Icon: Layers,
      emerald: false,
    },
    {
      href: WHATSAPP_URL,
      handle: t("apropos.profilWhatsappNum", lang),
      title: t("apropos.profilWhatsappTitre", lang),
      desc: t("apropos.profilWhatsappDesc", lang),
      action: t("apropos.profilWhatsappAction", lang),
      Icon: MessageCircle,
      emerald: true,
    },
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
      worksFor: { "@type": "EducationalOrganization", name: SITE_NAME, url: siteUrl },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl },
      { "@type": "ListItem", position: 2, name: t("nav.apropos", lang), item: aboutUrl },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col text-[#141414] overflow-x-clip">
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

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero éditorial & Portrait encadré Templyo */}
        <section className="border-b border-[#e7e2da] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <EyebrowTag label={t("apropos.heroSurTitre", lang)} />
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#5f5b55]">
                    <MapPin className="w-3.5 h-3.5 text-[#914bf1]" aria-hidden="true" />
                    <span>{t("apropos.metaLieu", lang)}</span>
                  </span>
                </div>

                <h1 className="font-heading font-medium text-[2.2rem] sm:text-5xl lg:text-[3.6rem] tracking-[-0.025em] text-[#141414] leading-[1.06] text-balance">
                  <span className="block">{t("apropos.heroTitreLigne1", lang)}</span>
                  <span className="block mt-1">
                    {t("apropos.heroTitreLigne2Prefix", lang)}
                    <span className="text-[#914bf1] underline decoration-2 decoration-[#914bf1]/40 underline-offset-[6px]">
                      {t("apropos.heroTitreLigne2Accent", lang)}
                    </span>
                  </span>
                </h1>

                <div className="space-y-3 max-w-xl font-sans text-base sm:text-lg text-[#5f5b55] leading-relaxed">
                  <p>{t("apropos.heroDesc", lang)}</p>
                  <p className="text-sm sm:text-base">{t("apropos.bioSecondaire", lang)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={localizePath("/formations", lang)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#141414] bg-[#141414] px-6 text-sm sm:text-base font-medium text-white shadow-[3px_3px_0_#914bf1] transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] whitespace-nowrap"
                  >
                    <span>{t("apropos.ctaFormations", lang)}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    href={localizePath("/contact", lang)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#d5cfc5] bg-white px-5 text-sm sm:text-base font-medium text-[#141414] shadow-nudge-ink transition-[border-color,box-shadow] hover:border-[#141414] hover:shadow-[3px_3px_0_rgba(145,75,241,0.55)] whitespace-nowrap"
                  >
                    <span>{t("apropos.ctaContacter", lang)}</span>
                  </Link>
                  <a
                    href={PORTFOLIO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2 text-sm font-medium text-[#141414] underline decoration-2 decoration-[#914bf1]/45 underline-offset-[6px] hover:text-[#914bf1] hover:decoration-[#914bf1] transition-colors whitespace-nowrap"
                  >
                    <span>{t("apropos.ctaPortfolio", lang)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Portrait studio encadré avec ombre violette Templyo */}
              <div className="lg:col-span-5">
                <figure className="relative mx-auto max-w-md lg:max-w-none overflow-hidden rounded-xl border-2 border-[#141414] bg-[#141414] shadow-[8px_8px_0_#914bf1]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <Image
                      src={BAYONDY_PHOTO_PATH}
                      alt={t("apropos.titreNom", lang)}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-cover object-[50%_14%]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#141414] via-[#141414]/65 to-transparent"
                      aria-hidden="true"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c4a0fa]">
                          {t("apropos.carteLabel", lang)} · {t("apropos.carteBaseValeur", lang)}
                        </p>
                        <p className="mt-1 font-heading text-xl sm:text-2xl font-medium text-white truncate">
                          {t("apropos.titreNom", lang)}
                        </p>
                        <p className="mt-1 font-sans text-xs sm:text-sm text-white/75 leading-snug">
                          {t("apropos.carteRoleValeur", lang)}
                        </p>
                      </div>
                      <a
                        href={PORTFOLIO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("apropos.ctaPortfolio", lang)}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-[#914bf1] hover:border-[#914bf1] transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </figcaption>
                  </div>
                </figure>
              </div>
            </div>

            {/* Bandeau Compétences & Rôle */}
            <div className="mt-12 rounded-xl border border-[#e7e2da] bg-white p-5 sm:p-6 shadow-nudge grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                    {t("apropos.carteRoleLabel", lang)}
                  </p>
                  <p className="mt-1.5 font-sans text-sm font-medium text-[#141414]">
                    {t("apropos.carteRoleValeur", lang)}
                  </p>
                </div>
                <div className="sm:border-l sm:border-[#e7e2da] sm:pl-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                    {t("apropos.carteFocusLabel", lang)}
                  </p>
                  <p className="mt-1.5 font-sans text-sm font-medium text-[#141414]">
                    {t("apropos.carteFocusValeur", lang)}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-7 lg:border-l lg:border-[#e7e2da] lg:pl-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                    {t("apropos.stackTitre", lang)}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#914bf1] tabular-nums">
                    09
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {coreTechs.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#e7e2da] bg-[#faf8f5] px-2.5 py-1 font-mono text-[11px] text-[#141414]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 01 : Notre Histoire & Réalités terrain */}
        <section className="border-b border-[#e7e2da] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <EyebrowTag label={t("apropos.histoireBadge", lang)} />
              <h2 className="mt-5 font-heading text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08]">
                <span className="text-[#141414]">{t("apropos.histoireTitrePrimary", lang)} </span>
                <span className="text-[#88827a]">{t("apropos.histoireTitreMuted", lang)}</span>
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="font-sans text-base text-[#141414] leading-relaxed">
                  {t("apropos.histoirePara1", lang)}
                </p>
                <p className="font-sans text-base text-[#5f5b55] leading-relaxed">
                  {t("apropos.histoirePara2", lang)}
                </p>
                <div className="pt-4 border-t border-[#e7e2da] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#88827a]">
                  <span>{t("apropos.metaLieu", lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t("apropos.bento1Meta", lang)}</span>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {constraints.map((item) => {
                  const ItemIcon = item.Icon;
                  return (
                    <article
                      key={item.num}
                      className="rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-4 transition-[border-color,box-shadow] hover:border-[#914bf1] hover:shadow-nudge-brand"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="w-10 h-10 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] inline-flex items-center justify-center shrink-0">
                          <ItemIcon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#88827a] tabular-nums">
                          {item.num}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-heading text-lg font-medium text-[#141414]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 font-sans text-sm text-[#5f5b55] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 02 : Notre Promesse (4 étapes) */}
        <section className="border-b border-[#e7e2da] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <EyebrowTag label={t("apropos.promesseBadge", lang)} />
              <h2 className="mt-5 font-heading text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08]">
                <span className="text-[#141414]">{t("apropos.promesseTitrePrimary", lang)} </span>
                <span className="text-[#88827a]">{t("apropos.promesseTitreMuted", lang)}</span>
              </h2>
              <p className="mt-5 max-w-xl text-lg text-[#5f5b55] leading-relaxed">
                {t("apropos.promesseDesc", lang)}
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {promiseSteps.map((step) => (
                <li
                  key={step.num}
                  className={`flex flex-col rounded-xl border p-6 ${
                    step.highlight
                      ? "border-[#141414] bg-[#914bf1] text-white shadow-[4px_4px_0_#141414]"
                      : "border-[#e7e2da] bg-white text-[#141414] shadow-nudge"
                  }`}
                >
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm font-medium ${
                      step.highlight
                        ? "border-white/30 bg-white/15 text-white"
                        : "border-[#914bf1]/25 bg-white text-[#914bf1] shadow-tag"
                    }`}
                  >
                    {step.num}
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-medium tracking-[-0.01em]">
                    {step.title}
                  </h3>
                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      step.highlight ? "text-white/90" : "text-[#5f5b55]"
                    }`}
                  >
                    {step.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 03 : Pourquoi Bayondy (Bento) */}
        <section className="border-b border-[#e7e2da] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <EyebrowTag label={t("apropos.pourquoiBadge", lang)} />
              <h2 className="mt-5 font-heading text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08]">
                <span className="text-[#141414]">{t("apropos.pourquoiTitrePrimary", lang)} </span>
                <span className="text-[#88827a]">{t("apropos.pourquoiTitreMuted", lang)}</span>
              </h2>
              <p className="mt-5 max-w-xl text-lg text-[#5f5b55] leading-relaxed">
                {t("apropos.pourquoiDesc", lang)}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="md:row-span-2 grid-on-ink rounded-xl border border-[#141414] p-7 sm:p-8 flex flex-col justify-between gap-8 text-white shadow-[6px_6px_0_#914bf1]">
                <div className="space-y-5">
                  <span className="w-11 h-11 rounded-lg border border-white/15 bg-white/10 inline-flex items-center justify-center text-[#c4a0fa]">
                    <Globe className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="space-y-3">
                    <h3 className="font-heading text-2xl font-medium leading-snug">
                      {t("apropos.bento1Titre", lang)}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-white/75 leading-relaxed">
                      {t("apropos.bento1Desc", lang)}
                    </p>
                  </div>
                </div>
                <p className="pt-5 border-t border-white/15 font-mono text-xs text-[#c4a0fa]">
                  {t("apropos.bento1Meta", lang)}
                </p>
              </article>

              <article className="rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-5">
                <span className="w-10 h-10 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] inline-flex items-center justify-center">
                  <Smartphone className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#141414]">{t("apropos.bento2Titre", lang)}</h3>
                  <p className="mt-1.5 font-sans text-sm text-[#5f5b55] leading-relaxed">{t("apropos.bento2Desc", lang)}</p>
                </div>
              </article>

              <article className="rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-5">
                <span className="w-10 h-10 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] inline-flex items-center justify-center">
                  <Wallet className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#141414]">{t("apropos.bento3Titre", lang)}</h3>
                  <p className="mt-1.5 font-sans text-sm text-[#5f5b55] leading-relaxed">{t("apropos.bento3Desc", lang)}</p>
                </div>
              </article>

              <article className="rounded-xl border border-[#141414] bg-[#914bf1] text-white p-6 shadow-[4px_4px_0_#141414] flex flex-col justify-between gap-5">
                <span className="w-10 h-10 rounded-lg border border-white/25 bg-white/15 inline-flex items-center justify-center">
                  <Zap className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-medium">{t("apropos.bento4Titre", lang)}</h3>
                  <p className="mt-1.5 font-sans text-sm text-white/90 leading-relaxed">{t("apropos.bento4Desc", lang)}</p>
                </div>
              </article>

              <article className="rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-5">
                <span className="w-10 h-10 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] inline-flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-medium text-[#141414]">{t("apropos.bento5Titre", lang)}</h3>
                  <p className="mt-1.5 font-sans text-sm text-[#5f5b55] leading-relaxed">{t("apropos.bento5Desc", lang)}</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 04 : Mission, Vision, Citation & Piliers techniques */}
        <section className="border-b border-[#e7e2da] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl">
              <EyebrowTag label={t("apropos.missionBadge", lang)} />
              <h2 className="mt-5 font-heading text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#141414] leading-[1.08]">
                {t("apropos.visionTitre", lang)}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <article className="rounded-xl border border-[#e7e2da] bg-white p-7 shadow-nudge flex flex-col justify-between gap-6">
                <span className="w-10 h-10 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] inline-flex items-center justify-center">
                  <Target className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-medium text-[#141414] mb-2">
                    {t("apropos.missionTitre", lang)}
                  </h3>
                  <p className="font-sans text-sm sm:text-base text-[#5f5b55] leading-relaxed">
                    {t("apropos.missionTexte", lang)}
                  </p>
                </div>
              </article>

              <article className="grid-on-ink rounded-xl border border-[#141414] p-7 shadow-[6px_6px_0_#914bf1] text-white flex flex-col justify-between gap-6">
                <span className="w-10 h-10 rounded-lg border border-white/15 bg-white/10 text-[#c4a0fa] inline-flex items-center justify-center">
                  <Compass className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-medium mb-2">
                    {t("apropos.visionCarteTitre", lang)}
                  </h3>
                  <p className="font-sans text-sm sm:text-base text-white/75 leading-relaxed">
                    {t("apropos.visionCarteTexte", lang)}
                  </p>
                </div>
              </article>
            </div>

            <figure className="rounded-xl border border-[#e7e2da] bg-white p-6 sm:p-9 shadow-nudge">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#914bf1] mb-4">
                {t("apropos.fondateurBadge", lang)}
              </p>
              <blockquote className="font-heading text-xl sm:text-2xl lg:text-3xl font-medium text-[#141414] leading-[1.3] tracking-[-0.015em] max-w-4xl">
                {t("apropos.fondateurCitation", lang)}
              </blockquote>
              <figcaption className="mt-6 pt-5 border-t border-[#e7e2da] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#141414] bg-[#141414] shrink-0">
                    <Image
                      src={BAYONDY_PHOTO_PATH}
                      alt={t("apropos.titreNom", lang)}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="font-heading text-sm sm:text-base font-medium text-[#141414]">
                      {t("apropos.titreNom", lang)}
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-[#5f5b55]">
                      {t("apropos.fondateurRole", lang)}
                    </p>
                  </div>
                </div>
              </figcaption>
            </figure>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
              {stackPillars.map((pillar) => {
                const PillarIcon = pillar.Icon;
                return (
                  <article
                    key={pillar.num}
                    className="rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="font-mono text-xs font-semibold text-[#914bf1] tabular-nums">
                          {pillar.num}
                        </span>
                        <PillarIcon className="w-4 h-4 text-[#88827a]" aria-hidden="true" />
                      </div>
                      <h4 className="font-heading text-lg font-medium text-[#141414] mb-1.5">
                        {pillar.title}
                      </h4>
                      <p className="font-sans text-sm text-[#5f5b55] leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                    <ul className="divide-y divide-[#e7e2da] border-t border-[#e7e2da]">
                      {pillar.items.map((tech, idx) => (
                        <li key={tech} className="py-2 flex items-center justify-between text-sm">
                          <span className="font-sans font-medium text-[#141414]">{tech}</span>
                          <span className="font-mono text-[11px] text-[#88827a] tabular-nums">
                            0{idx + 1}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 05 : Profils en ligne */}
        <section className="border-b border-[#e7e2da] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <EyebrowTag label={t("apropos.profilsBadge", lang)} />
              <h2 className="mt-5 font-heading text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#141414] leading-[1.08]">
                {t("apropos.profilsTitre", lang)}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {profiles.map((p) => {
                const PIcon = p.Icon;
                return (
                  <a
                    key={p.title}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative rounded-xl border border-[#e7e2da] bg-white p-6 shadow-nudge flex flex-col justify-between gap-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#914bf1] hover:shadow-nudge-brand"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#e7e2da]">
                        <span
                          className={`inline-flex items-center gap-2 font-mono text-[11px] truncate ${
                            p.emerald ? "text-emerald-700" : "text-[#914bf1]"
                          }`}
                        >
                          <PIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{p.handle}</span>
                        </span>
                        <ArrowUpRight
                          className="w-4 h-4 text-[#88827a] group-hover:text-[#914bf1] shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-heading text-lg font-medium text-[#141414] mb-1.5">
                        {p.title}
                      </h3>
                      <p className="font-sans text-sm text-[#5f5b55] leading-relaxed">
                        {p.desc}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs font-medium inline-flex items-center gap-1.5 ${
                        p.emerald ? "text-emerald-700" : "text-[#914bf1]"
                      }`}
                    >
                      <span>{p.action}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final Dark CTA */}
        <FinalCtaSection
          eyebrow={t("apropos.ctaFinalBadge", lang)}
          heading={t("apropos.ctaFinalTitre", lang)}
          description={t("apropos.ctaFinalDesc", lang)}
          primaryLabel={t("apropos.ctaFormations", lang)}
          primaryHref={localizePath("/formations", lang)}
          secondaryLabel={t("apropos.ctaFinalBouton2", lang)}
          secondaryHref={localizePath("/inscription", lang)}
          metaText={
            lang === "kr"
              ? "Bayondy · MonCash & NatCash · Aksè imedya"
              : "Bayondy · MonCash & NatCash · Accès immédiat"
          }
        />
      </main>

      <Footer />
    </div>
  );
}
