"use client";

import React, { useEffect, useState } from "react";

interface HeroRotatorProps {
  words: string[];
  interval?: number;
}

export function HeroRotator({ words, interval = 1800 }: HeroRotatorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);

  useEffect(() => {
    if (words.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((curr) => {
        setPrevIndex(curr);
        return (curr + 1) % words.length;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className="font-bungee my-5 flex w-full justify-center text-[clamp(1.55rem,7.2vw,5.2rem)] leading-none sm:my-8">
      <span
        aria-hidden="true"
        className="relative inline-grid max-w-full min-w-[210px] grid-cols-[100%] align-baseline rounded-xl border-2 border-[#914bf1] bg-white px-5 py-3 shadow-[4px_4px_0_#914bf1] sm:min-w-[380px] sm:px-10 sm:py-4 sm:shadow-[6px_6px_0_#914bf1]"
      >
        <span className="absolute z-10 h-3 w-3 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white -left-[7px] -top-[7px]" />
        <span className="absolute z-10 h-3 w-3 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white -right-[7px] -top-[7px]" />
        <span className="absolute z-10 h-3 w-3 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white -bottom-[7px] -left-[7px]" />
        <span className="absolute z-10 h-3 w-3 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white -bottom-[7px] -right-[7px]" />
        <span className="col-start-1 row-start-1 grid grid-cols-[100%] overflow-hidden py-0.5">
          {words.map((word, idx) => {
            const isActive = idx === activeIndex;
            const isExit = idx === prevIndex && !isActive;
            const cls = isActive
              ? "hero-word-item is-active"
              : isExit
                ? "hero-word-item is-exit"
                : "hero-word-item no-anim";
            return (
              <span key={`${word}-${idx}`} className={`${cls} text-[#141414]`}>
                {word}
              </span>
            );
          })}
        </span>
      </span>
    </span>
  );
}
