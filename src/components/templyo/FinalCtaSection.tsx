import React from "react";
import Link from "next/link";

interface FinalCtaSectionProps {
  eyebrow: string;
  heading: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  metaText: string;
}

export function FinalCtaSection({
  eyebrow,
  heading,
  description,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  metaText,
}: FinalCtaSectionProps) {
  return (
    <section className="px-4 py-24 sm:px-6 sm:py-32">
      <div className="grid-on-ink mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#141414] bg-[#141414] text-center text-white shadow-[8px_8px_0_#914bf1]">
        <div className="flex flex-col items-center px-6 py-20 sm:px-12 sm:py-28">
          <span className="font-mono uppercase text-xs tracking-[0.18em] text-white/60">
            {eyebrow}
          </span>
          <h2 className="mt-5 max-w-3xl font-heading text-balance text-[clamp(2.4rem,5.6vw,4.6rem)] font-medium leading-[1.04] tracking-[-0.025em]">
            {heading}
          </h2>
          <p className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-white/75">
            {description}
          </p>
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href={primaryHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white bg-white px-7 text-base font-medium text-[#141414] shadow-btn transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1]"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondaryHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/40 bg-transparent px-7 text-base font-medium text-white transition-colors hover:border-white hover:bg-white/10"
            >
              {secondaryLabel}
            </Link>
          </div>
          <span className="mt-8 font-mono uppercase text-[11px] tracking-[0.18em] text-white/50">
            {metaText}
          </span>
        </div>
      </div>
    </section>
  );
}
