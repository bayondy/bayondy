import React from "react";
import { Globe, MousePointer2 } from "lucide-react";
import { EyebrowTag } from "./EyebrowTag";

interface HowItWorksProps {
  eyebrow: string;
  heading: string;
  description: string;
  steps: {
    title: string;
    description: string;
  }[];
  buttonLabel: string;
  liveDomain?: string;
}

export function HowItWorksSection({
  eyebrow,
  heading,
  description,
  steps,
  buttonLabel,
  liveDomain = "bayondy.com",
}: HowItWorksProps) {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-[#e7e2da] py-16 sm:py-24 lg:py-32">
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

        <ol className="mt-10 grid gap-5 sm:mt-14 sm:gap-6 md:grid-cols-3">
          {steps[0] && (
            <li className="flex flex-col rounded-xl border border-[#e7e2da] bg-white p-5 shadow-nudge sm:p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#914bf1]/25 bg-white text-sm font-medium text-[#914bf1] shadow-tag">
                1
              </span>
              <h3 className="mt-5 font-heading text-xl font-medium tracking-[-0.01em] text-[#141414]">
                {steps[0].title}
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-[#5f5b55]">
                {steps[0].description}
              </p>
              <div className="grid-bg-sm mt-6 h-24 rounded-lg border border-[#e7e2da]">
                <div className="relative flex h-full items-center justify-center">
                  <span className="inline-flex h-9 items-center rounded-lg border border-[#141414] bg-[#141414] px-4 text-sm font-medium text-white shadow-btn">
                    {buttonLabel}
                  </span>
                  <MousePointer2
                    className="absolute bottom-3 right-[16%] h-5 w-5 fill-white text-[#141414] sm:right-[24%]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </li>
          )}

          {steps[1] && (
            <li className="flex flex-col rounded-xl border border-[#e7e2da] bg-white p-5 shadow-nudge sm:p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#914bf1]/25 bg-white text-sm font-medium text-[#914bf1] shadow-tag">
                2
              </span>
              <h3 className="mt-5 font-heading text-xl font-medium tracking-[-0.01em] text-[#141414]">
                {steps[1].title}
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-[#5f5b55]">
                {steps[1].description}
              </p>
              <div className="grid-bg-sm mt-6 h-24 rounded-lg border border-[#e7e2da]">
                <div className="flex h-full items-center justify-center gap-3">
                  <span
                    className="h-9 w-9 rounded-lg border border-[#e7e2da] shadow-nudge"
                    style={{ background: "#141414" }}
                  />
                  <span
                    className="h-9 w-9 rounded-lg border border-[#e7e2da] shadow-nudge"
                    style={{ background: "#ebe5da" }}
                  />
                  <span
                    className="h-9 w-9 rounded-lg border border-[#e7e2da] shadow-nudge"
                    style={{ background: "#914bf1" }}
                  />
                  <span className="ml-1 flex h-9 items-center rounded-lg border border-[#e7e2da] bg-white px-3 font-heading text-lg font-medium text-[#141414] shadow-nudge">
                    Aa
                  </span>
                </div>
              </div>
            </li>
          )}

          {steps[2] && (
            <li className="flex flex-col rounded-xl border border-[#e7e2da] bg-white p-5 shadow-nudge sm:p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#914bf1]/25 bg-white text-sm font-medium text-[#914bf1] shadow-tag">
                3
              </span>
              <h3 className="mt-5 font-heading text-xl font-medium tracking-[-0.01em] text-[#141414]">
                {steps[2].title}
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-[#5f5b55]">
                {steps[2].description}
              </p>
              <div className="grid-bg-sm mt-6 h-24 rounded-lg border border-[#e7e2da] px-3">
                <div className="flex h-full items-center justify-center">
                  <span className="flex h-9 max-w-full items-center gap-2 rounded-lg border border-[#e7e2da] bg-white px-2.5 shadow-nudge sm:gap-2.5 sm:px-3">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]" />
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#88827a]" aria-hidden="true" />
                    <span className="truncate text-sm font-medium text-[#141414]">
                      {liveDomain}
                    </span>
                    <span className="shrink-0 font-mono uppercase rounded bg-[#f3ecfe] px-1.5 py-0.5 text-[10px] tracking-[0.12em] text-[#914bf1]">
                      Live
                    </span>
                  </span>
                </div>
              </div>
            </li>
          )}
        </ol>
      </div>
    </section>
  );
}
