import React from "react";
import type { Metadata } from "next";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { ProgressionClient } from "./ProgressionClient";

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
    path: "/progression",
    title: t("progressionPage.titre", lang),
    description: t("progressionPage.sousTitre", lang),
    robots: {
      index: false,
      follow: false,
    },
  });
}

export default function ProgressionPage() {
  return <ProgressionClient />;
}
