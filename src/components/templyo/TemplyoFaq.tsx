"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { EyebrowTag } from "./EyebrowTag";

interface FaqEntry {
  question: string;
  answer: string;
}

interface TemplyoFaqProps {
  heading: string;
  items: FaqEntry[];
}

export function TemplyoFaq({ heading, items }: TemplyoFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 border-b border-[#e7e2da] py-16 sm:py-24 lg:py-32">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="max-w-2xl">
          <EyebrowTag label="FAQ" />
          <h2 className="mt-5 font-heading text-balance text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#141414] sm:text-5xl">
            {heading}
          </h2>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border bg-white transition-all duration-200 ${
                  isOpen
                    ? "border-[#914bf1] shadow-nudge-brand"
                    : "border-[#e7e2da] hover:border-[#d5cfc5] hover:shadow-nudge"
                }`}
              >
                <button
                  type="button"
                  id={`faq-q-${idx}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${idx}`}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer sm:gap-5 sm:px-5 sm:py-4"
                >
                  <span className="font-heading text-base font-medium tracking-[-0.01em] text-[#141414] sm:text-lg">
                    {item.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isOpen
                        ? "border-[#914bf1]/40 bg-white text-[#914bf1] shadow-tag"
                        : "border-[#e7e2da] bg-[#faf8f5] text-[#5f5b55]"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      <Plus className="h-4 w-4" strokeWidth={2.5} />
                    )}
                  </span>
                </button>
                <div
                  id={`faq-a-${idx}`}
                  role="region"
                  aria-labelledby={`faq-q-${idx}`}
                  hidden={!isOpen}
                >
                  <p className="px-4 pb-4 pr-6 text-sm leading-relaxed text-[#5f5b55] sm:px-5 sm:pb-5 sm:pr-14 sm:text-base">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
