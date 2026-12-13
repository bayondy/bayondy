import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PlayerView } from "@/components/player/PlayerView";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";

export const instant = false;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = resolvePageLang(rawLang);

  return buildLocalizedMetadata({
    lang,
    path: `/mes-formations/${slug}`,
    title: t("mesFormations.titre", lang),
    description: t("mesFormations.sousTitre", lang),
    robots: {
      index: false,
      follow: false,
    },
  });
}

export default async function StudentPlayerPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col bg-transparent text-ice-white">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
            <div className="h-5 w-44 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] studio-shimmer" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="aspect-video w-full rounded-2xl bg-[#0B0E17] border border-[var(--border-subtle)] studio-shimmer" />
                <div className="h-36 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
              </div>
              <div className="lg:col-span-4 space-y-5">
                <div className="h-24 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
                <div className="h-80 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
              </div>
            </div>
          </div>
        </div>
      }
    >
      <PlayerView slug={slug} />
    </Suspense>
  );
}
