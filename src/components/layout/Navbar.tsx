"use client";

import Link from "next/link";
import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AuthNav } from "@/components/auth/AuthNav";
import { NavLinks } from "@/components/layout/NavLinks";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SITE_NAME } from "@/lib/site";

export function Navbar() {
  const { t, localize } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7e2da] bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={localize("/")}
          aria-label={SITE_NAME}
          className="flex min-w-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] rounded-lg"
        >
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#914bf1] shadow-[2px_2px_0_#141414]"
            style={{ width: 34, height: 34 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/knot.svg"
              alt=""
              width={20}
              height={20}
              className="h-[58%] w-auto"
            />
          </span>
          <span className="truncate font-heading text-lg font-bold tracking-tight text-[#141414]">
            {t("accueil.titre")}
          </span>
        </Link>

        <NavLinks />

        <div className="flex shrink-0 items-center gap-3">
          <LanguageSwitcher variant="dropdown" className="hidden lg:block" />
          <AuthNav />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
