import React from "react";

export function HeroUnderlineWord({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block text-[var(--home-orange)] whitespace-nowrap">
      <span>{children}</span>
      <svg
        viewBox="0 0 220 14"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 left-0 w-full h-3 text-[var(--home-orange)]"
      >
        <path
          d="M3 10.5C68 3.2 152 2.4 217 8.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="animate-stroke-draw"
        />
      </svg>
    </span>
  );
}

export default HeroUnderlineWord;
