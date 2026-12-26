import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ContactPageClient } from "@/components/contact/ContactPageClient";
import { isContactSubjectId } from "@/lib/contact/validation";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ sujet?: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return buildLocalizedMetadata({
    lang,
    path: "/contact",
    title: t("contact.metaTitre", lang),
    description: t("contact.metaDescription", lang),
  });
}

async function ContactWithSearchParams({
  searchParams,
}: {
  searchParams: Promise<{ sujet?: string }>;
}) {
  const resolved = await searchParams;
  const initialSubject = isContactSubjectId(resolved.sujet)
    ? resolved.sujet
    : "formation";

  return <ContactPageClient initialSubject={initialSubject} />;
}

export default async function ContactPage({ params, searchParams }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  const siteUrl = getSiteUrl();
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;
  const contactUrl = `${siteUrl}${localizePath("/contact", lang)}`;

  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t("contact.metaTitre", lang),
    description: t("contact.metaDescription", lang),
    url: contactUrl,
    inLanguage: lang === "kr" ? "ht" : "fr",
    mainEntity: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: siteUrl,
      telephone: "+50938133150",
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
        name: t("nav.contact", lang),
        item: contactUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        <Suspense fallback={<ContactPageClient />}>
          <ContactWithSearchParams searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
