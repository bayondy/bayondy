"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { AuthNav } from "@/components/auth/AuthNav";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { stripLocalePrefix } from "@/lib/i18n/routing";

export function MobileMenu() {
  const { t, lang, localize } = useI18n();
  const isKr = lang === "kr";
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "/";
  const cleanPath = stripLocalePrefix(pathname);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const links = [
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
    {
      href: localize("/#faq"),
      label: t("nav.faq"),
      isActive: cleanPath === "/faq",
    },
  ];

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        aria-label={open ? t("nav.fermer") : t("nav.menu")}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d5cfc5] bg-white text-[#141414] shadow-nudge-ink transition-colors hover:border-[#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] cursor-pointer"
      >
        {open ? (
          <X
            className="w-5 h-5 text-[var(--home-orange-light)]"
            strokeWidth={2}
            aria-hidden="true"
          />
        ) : (
          <Menu className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 top-16 bottom-0 z-40 bg-black/55 backdrop-blur-xs"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-nav-drawer"
              aria-label={t("nav.menu")}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[var(--border-subtle)] bg-[var(--deep-navy)] px-4 pb-6 pt-3 shadow-[var(--card-shadow-hover)]"
            >
              <div className="divide-y divide-[var(--border-faint)]">
                {links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={item.isActive ? "page" : undefined}
                    className={`min-h-[48px] flex items-center justify-between px-2 font-medium text-sm transition-colors ${
                      item.isActive
                        ? "text-[var(--home-orange-light)] font-semibold"
                        : "text-ice-white hover:text-[var(--home-orange-light)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className={`w-4 h-4 ${
                        item.isActive
                          ? "text-[var(--home-orange-light)]"
                          : "text-slate-700 dark:text-zinc-300"
                      }`}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border-subtle)]">
                <LanguageSwitcher
                  variant="segmented"
                  className="w-full"
                  onAfterSelect={() => setOpen(false)}
                />
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border-subtle)]">
                <AuthNav mobile onNavigate={() => setOpen(false)} />
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MobileMenu;
