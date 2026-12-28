import React from "react";
import { Check } from "lucide-react";
import {
  parseCourseDescription,
  parseInlineSegments,
} from "@/lib/courses/description";

interface CourseDescriptionProps {
  description: string;
  className?: string;
}

function renderInlineText(text: string) {
  const segments = parseInlineSegments(text);
  return segments.map((seg, idx) =>
    seg.bold ? (
      <strong key={idx} className="font-semibold text-ice-white">
        {seg.text}
      </strong>
    ) : (
      <React.Fragment key={idx}>{seg.text}</React.Fragment>
    )
  );
}

export function CourseDescription({
  description,
  className = "",
}: CourseDescriptionProps) {
  const blocks = parseCourseDescription(description);
  if (blocks.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          if (block.level === 3) {
            return (
              <h3
                key={index}
                className="font-display font-semibold text-base sm:text-lg text-ice-white pt-2 first:pt-0 tracking-tight"
              >
                {renderInlineText(block.text)}
              </h3>
            );
          }
          return (
            <h2
              key={index}
              className="font-display font-bold text-lg sm:text-xl text-ice-white pt-3 first:pt-0 tracking-tight border-b border-[var(--border-faint)] pb-2"
            >
              {renderInlineText(block.text)}
            </h2>
          );
        }

        if (block.type === "bullet-list") {
          return (
            <ul key={index} className="space-y-2.5">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="flex items-start gap-3 font-sans text-sm sm:text-base text-[#5f5b55] leading-relaxed"
                >
                  <span
                    className="mt-0.5 w-5 h-5 rounded-md bg-[#f3ecfe] border border-[#914bf1]/25 text-[#914bf1] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                  <span className="min-w-0 flex-1">{renderInlineText(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ordered-list") {
          return (
            <ol key={index} className="space-y-2.5">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="flex items-start gap-3 font-sans text-sm sm:text-base text-[#5f5b55] leading-relaxed"
                >
                  <span className="mt-0.5 w-6 h-6 rounded-md bg-white border border-[#914bf1]/25 text-[#914bf1] font-mono text-xs font-semibold tabular-nums shadow-tag flex items-center justify-center shrink-0">
                    {String(itemIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">{renderInlineText(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p
            key={index}
            className="font-sans text-sm sm:text-base text-slate-700 dark:text-ice-white/80 leading-relaxed whitespace-pre-line"
          >
            {renderInlineText(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export default CourseDescription;
