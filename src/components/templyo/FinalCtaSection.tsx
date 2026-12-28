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
    <section className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="grid-on-ink mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#141414] bg-[#141414] text-center text-white shadow-[5px_5px_0_#914bf1] sm:shadow-[8px_8px_0_#914bf1]">
        <div className="flex flex-col items-center px-5 py-14 sm:px-12 sm:py-28">
          <span className="font-mono uppercase text-[11px] tracking-[0.18em] text-white/60 sm:text-xs">
            {eyebrow}
          </span>
          <h2 className="mt-4 max-w-3xl font-heading text-balance text-[clamp(1.9rem,6vw,4.6rem)] font-medium leading-[1.06] tracking-[-0.025em] sm:mt-5">
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-white/75 sm:mt-6 sm:text-lg">
            {description}
          </p>
          <div className="mt-8 flex w-full max-w-xs flex-col items-stretch gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
            <Link
              href={primaryHref}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white bg-white px-7 text-base font-medium text-[#141414] shadow-btn transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] sm:w-auto"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondaryHref}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/40 bg-transparent px-7 text-base font-medium text-white transition-colors hover:border-white hover:bg-white/10 sm:w-auto"
            >
              {secondaryLabel}
            </Link>
          </div>
          <span className="mt-7 font-mono uppercase text-[10px] tracking-[0.16em] text-white/50 sm:mt-8 sm:text-[11px] sm:tracking-[0.18em]">
            {metaText}
          </span>
        </div>
      </div>
    </section>
  );
}
