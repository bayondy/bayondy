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
    <div className={`space-y-3.5 ${className}`}>
      <div className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-slate-600 dark:text-zinc-400">
        {index && (
          <span className="text-[var(--home-orange-light)] font-semibold tabular-nums shrink-0">
            {index}
          </span>
        )}
        <span
          className="h-px w-8 bg-[var(--border-strong)] shrink-0"
          aria-hidden="true"
        />
        <span className="truncate">{eyebrow}</span>
      </div>

      {align === "split" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display font-bold text-[1.85rem] sm:text-4xl lg:text-[2.65rem] tracking-[-0.03em] leading-[1.06] text-balance">
              <span className="text-ice-white">{titlePrimary}</span>
              {titleMuted && (
                <>
                  {" "}
                  <span className="text-slate-400 dark:text-zinc-500 font-semibold">
                    {titleMuted}
                  </span>
                </>
              )}
            </h2>
          </div>

          {(description || action) && (
            <div className="lg:col-span-5 space-y-3">
              {description && (
                <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 font-sans leading-relaxed text-balance">
                  {description}
                </p>
              )}
              {action}
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-3xl space-y-3">
          <h2 className="font-display font-bold text-[1.85rem] sm:text-4xl lg:text-[2.65rem] tracking-[-0.03em] leading-[1.06] text-balance">
            <span className="text-ice-white">{titlePrimary}</span>
            {titleMuted && (
              <>
                {" "}
                <span className="text-slate-400 dark:text-zinc-500 font-semibold">
                  {titleMuted}
                </span>
              </>
            )}
          </h2>
          {description && (
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 font-sans leading-relaxed text-balance">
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
