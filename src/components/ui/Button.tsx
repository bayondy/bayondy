import Link from "next/link";
import React from "react";

export interface ButtonProps {
  variant?: "principal" | "secondaire" | "carbon";
  accent?: "brand" | "orange";
  href?: string;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  ariaLabel?: string;
}

export function Button({
  variant = "principal",
  href,
  children,
  className = "",
  type = "button",
  onClick,
  ariaLabel,
}: ButtonProps) {
  const baseStyles =
    "group inline-flex items-center justify-center gap-2.5 font-medium text-sm px-5 py-2.5 rounded-lg border min-h-[44px] transition-[color,background-color,border-color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] focus-visible:ring-offset-2 select-none whitespace-nowrap cursor-pointer";

  const variantStyles =
    variant === "principal" || variant === "carbon"
      ? "border-[#141414] bg-[#141414] text-white font-medium shadow-[3px_3px_0_#914bf1] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1]"
      : "border-[#d5cfc5] bg-white text-[#141414] shadow-nudge-ink hover:border-[#141414] hover:shadow-[3px_3px_0_rgba(145,75,241,0.55)]";

  const combinedClasses = `${baseStyles} ${variantStyles} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={combinedClasses} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={combinedClasses}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

export default Button;
