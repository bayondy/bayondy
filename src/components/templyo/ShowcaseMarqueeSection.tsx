import React from "react";
import type { PublicCourse } from "@/types/firestore";
import type { AppLang } from "@/lib/i18n/config";
import { EyebrowTag } from "./EyebrowTag";

interface ShowcaseMarqueeProps {
  eyebrow: string;
  heading: string;
  description: string;
  courses: PublicCourse[];
  lang?: AppLang;
}

const SHOWCASE_SLIDES = [
  {
    title: "Design UI/UX",
    tag: "PORTFOLIO",
    bg: "linear-gradient(135deg, #ea580c 0%, #f97316 42%, #9a3412 100%)",
    dark: true,
  },
  {
    title: "AI & Automation",
    tag: "SAAS",
    bg: "linear-gradient(135deg, #6d28d9 0%, #8b5cf6 52%, #4c1d95 100%)",
    dark: true,
  },
  {
    title: "Web Strategy",
    tag: "AGENCY",
    bg: "linear-gradient(135deg, #f97316 0%, #fbbf24 38%, #0f172a 100%)",
    dark: false,
  },
  {
    title: "No-Code Studio",
    tag: "STUDIO",
    bg: "linear-gradient(135deg, #ec4899 0%, #f472b6 38%, #fb923c 100%)",
    dark: false,
  },
  {
    title: "Product Launch",
    tag: "STARTUP",
    bg: "linear-gradient(135deg, #6366f1 0%, #7c3aed 50%, #312e81 100%)",
    dark: true,
  },
  {
    title: "Brand Identity",
    tag: "BUSINESS",
    bg: "linear-gradient(135deg, #fbbf24 0%, #f97316 55%, #ea580c 100%)",
    dark: true,
  },
];

export function ShowcaseMarqueeSection({
  eyebrow,
  heading,
  description,
}: ShowcaseMarqueeProps) {
  const renderList = (keyPrefix: string, ariaHidden?: boolean) => (
    <ul
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 gap-4 pr-4 sm:gap-6 sm:pr-6"
    >
      {SHOWCASE_SLIDES.map((slide, idx) => (
        <li
          key={`${keyPrefix}-${idx}`}
          className="w-[248px] shrink-0 rounded-xl border border-[#e7e2da] bg-white p-2 shadow-nudge sm:w-[380px] lg:w-[400px]"
          style={{ rotate: idx % 2 === 0 ? "-0.8deg" : "0.8deg" }}
        >
          <div
            className="relative aspect-[4/3] overflow-hidden rounded-lg flex items-center justify-center p-4 sm:p-6"
            style={{ background: slide.bg }}
          >
            <div
              className={`w-[88%] h-[84%] rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-xl ${
                slide.dark ? "bg-[#121216] text-white" : "bg-white text-[#141414]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-current opacity-30" />
                <span className="h-2 w-2 rounded-full bg-current opacity-30" />
                <span className="h-2 w-2 rounded-full bg-current opacity-30" />
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#914bf1]">
                  {slide.tag}
                </span>
                <p className="mt-1 font-heading text-xl font-semibold tracking-tight leading-tight">
                  {slide.title}
                </p>
              </div>
              <div className="h-2 w-20 rounded-full bg-current opacity-20" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      id="showcase"
      className="scroll-mt-20 overflow-hidden border-b border-[#e7e2da] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <EyebrowTag label={eyebrow} />
          <h2 className="mt-5 font-heading text-balance text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#141414] sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5f5b55] sm:mt-5 sm:text-lg">
            {description}
          </p>
        </div>
      </div>

      <div className="group mt-10 flex py-3 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)] sm:mt-14 sm:[mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="animate-templyo-marquee">
          {renderList("a", false)}
          {renderList("b", true)}
        </div>
      </div>
    </section>
  );
}
