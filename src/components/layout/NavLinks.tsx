"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { stripLocalePrefix } from "@/lib/i18n/routing";

export function NavLinks() {
  const { t, lang, localize } = useI18n();
  const pathname = usePathname() || "/";
  const cleanPath = stripLocalePrefix(pathname);
  const isKr = lang === "kr";

  const items = [
    {
      href: localize("/#how-it-works"),
      label: isKr ? "Kijan sa mache" : "Comment ça marche",
      isActive: false,
    },
    {
      href: localize("/#showcase"),
      label: isKr ? "Apèsi" : "Aperçu",
      isActive: false,
    },
    {
      href: localize("/formations"),
      label: t("nav.formations"),
      isActive: cleanPath === "/formations" || cleanPath.startsWith("/formations/"),
    },
  ];

  return (
    <nav
      className="hidden md:flex items-center gap-8"
      aria-label={t("nav.menu")}
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.isActive ? "page" : undefined}
          className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] rounded-sm ${
            item.isActive ? "text-[#914bf1] font-semibold" : "text-[#5f5b55]"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export default NavLinks;
