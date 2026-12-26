import React from "react";

interface SectionHeaderProps {
  index?: string;
  eyebrow: string;
  titlePrimary: string;
  titleMuted?: string;
  description?: string;
  action?: React.ReactNode;
  align?: "split" | "stacked";
  className?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  titlePrimary,
  titleMuted,
  description,
  action,
  align = "split",
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`space-y-3.5 sm:space-y-4 ${className}`}>
      <div className="flex items-center gap-3 font-sans text-[13px] sm:text-sm font-semibold text-[var(--home-orange-light)]">
        {index && (
          <span className="font-mono text-xs font-bold tabular-nums shrink-0">
            {index}
          </span>
        )}
        <span
          className="h-px w-6 bg-[var(--home-orange)] shrink-0"
          aria-hidden="true"
        />
        <span className="truncate">{eyebrow}</span>
      </div>

      {align === "split" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display font-extrabold text-[1.85rem] sm:text-[2.5rem] lg:text-[2.85rem] tracking-[-0.032em] leading-[1.06] text-balance">
              <span className="text-ice-white">{titlePrimary}</span>
              {titleMuted && (
                <>
                  {" "}
                  <span className="text-[var(--home-orange)]">
                    {titleMuted}
                  </span>
                </>
              )}
            </h2>
          </div>

          {(description || action) && (
            <div className="lg:col-span-5 flex flex-col items-start gap-3.5 lg:pb-1">
              {description && (
                <p className="text-[15.5px] sm:text-[17px] text-slate-600 dark:text-zinc-300 font-sans leading-[1.6] text-pretty max-w-[46ch]">
                  {description}
                </p>
              )}
              {action}
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-3xl space-y-4">
          <h2 className="font-display font-extrabold text-[1.85rem] sm:text-[2.5rem] lg:text-[2.85rem] tracking-[-0.032em] leading-[1.06] text-balance">
            <span className="text-ice-white">{titlePrimary}</span>
            {titleMuted && (
              <>
                {" "}
                <span className="text-[var(--home-orange)]">
                  {titleMuted}
                </span>
              </>
            )}
          </h2>
          {description && (
            <p className="text-[15.5px] sm:text-lg text-slate-600 dark:text-zinc-300 font-sans leading-[1.6] text-pretty max-w-[60ch]">
              {description}
            </p>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export default SectionHeader;
