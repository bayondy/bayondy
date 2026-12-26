"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { stripLocalePrefix } from "@/lib/i18n/routing";

export function NavLinks() {
  const { t, localize } = useI18n();
  const pathname = usePathname() || "/";
  const cleanPath = stripLocalePrefix(pathname);

  const items = [
    {
      href: localize("/formations"),
      label: t("nav.formations"),
      isActive: cleanPath === "/formations" || cleanPath.startsWith("/formations/"),
    },
    {
      href: localize("/#kijan"),
      label: t("nav.kijan"),
      isActive: false,
    },
    {
      href: localize("/a-propos"),
      label: t("nav.apropos"),
      isActive: cleanPath === "/a-propos",
    },
    {
      href: localize("/contact"),
      label: t("nav.contact"),
      isActive: cleanPath === "/contact",
    },
    {
      href: localize("/faq"),
      label: t("nav.faq"),
      isActive: cleanPath === "/faq",
    },
  ];

  return (
    <nav
      className="hidden lg:flex items-center gap-6 xl:gap-7"
      aria-label={t("nav.menu")}
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.isActive ? "page" : undefined}
          className={`group relative py-2 text-sm xl:text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-sm ${
            item.isActive
              ? "text-ice-white font-semibold"
              : "text-slate-600 dark:text-zinc-300 hover:text-ice-white"
          }`}
        >
          <span>{item.label}</span>
          <span
            className={`absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[var(--home-orange)] transition-opacity duration-150 ${
              item.isActive
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-40"
            }`}
            aria-hidden="true"
          />
        </Link>
      ))}
    </nav>
  );
}

export default NavLinks;
