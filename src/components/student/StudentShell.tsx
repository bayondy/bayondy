"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { stripLocalePrefix } from "@/lib/i18n/routing";
import { SITE_NAME } from "@/lib/site";

interface StudentShellProps {
  children: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
}

function StudentSidebarLinks({
  isAdmin,
  onNavigate,
}: {
  isAdmin: boolean;
  onNavigate?: () => void;
}) {
  const { t, localize } = useI18n();
  const rawPathname = usePathname() || "/mes-formations";
  const pathname = stripLocalePrefix(rawPathname);

  const learnLinks = [
    {
      href: localize("/mes-formations"),
      label: t("mesFormations.navTableau"),
      active: pathname === "/mes-formations" || pathname.startsWith("/mes-formations/"),
      Icon: LayoutDashboard,
    },
    {
      href: localize("/progression"),
      label: t("mesFormations.navProgression"),
      active: pathname === "/progression" || pathname.startsWith("/progression/"),
      Icon: TrendingUp,
    },
    {
      href: localize("/catalogue"),
      label: t("mesFormations.navCatalogue"),
      active: pathname === "/catalogue" || pathname.startsWith("/catalogue/"),
      Icon: BookOpen,
    },
  ];

  const accountLinks = [
    {
      href: localize("/profil"),
      label: t("mesFormations.navProfil"),
      active: pathname === "/profil",
      Icon: User,
    },
    ...(isAdmin
      ? [
          {
            href: "/admin",
            label: t("mesFormations.navAdmin"),
            active: pathname.startsWith("/admin"),
            Icon: ShieldCheck,
          },
        ]
      : []),
    {
      href: localize("/"),
      label: t("mesFormations.retourSite"),
      active: false,
      Icon: ArrowLeft,
    },
  ];

  return (
    <nav
      className="flex-1 overflow-y-auto px-3.5 py-5 space-y-5"
      aria-label={t("nav.menu")}
    >
      <div className="space-y-2">
        <p className="px-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400">
          {t("mesFormations.navApprendre")}
        </p>
        <div className="space-y-1">
          {learnLinks.map(({ href, label, active, Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-lg flex items-center gap-3 font-sans text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
                active
                  ? "bg-[#141414] text-white shadow-[2px_2px_0_#914bf1] font-semibold"
                  : "text-[#5f5b55] hover:text-[#141414] hover:bg-[#faf8f5]"
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  active
                    ? "text-[#914bf1] dark:text-[#914bf1]"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
                strokeWidth={active ? 2.2 : 1.9}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="h-px bg-[var(--border-subtle)] mx-2" aria-hidden="true" />

      <div className="space-y-2">
        <p className="px-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400">
          {t("mesFormations.navCompte")}
        </p>
        <div className="space-y-1">
          {accountLinks.map(({ href, label, active, Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-lg flex items-center gap-3 font-sans text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
                active
                  ? "bg-[#141414] text-white shadow-[2px_2px_0_#914bf1] font-semibold"
                  : "text-[#5f5b55] hover:text-[#141414] hover:bg-[#faf8f5]"
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  active
                    ? "text-[#914bf1] dark:text-[#914bf1]"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
                strokeWidth={active ? 2.2 : 1.9}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function StudentShell({
  children,
  pageTitle,
  pageSubtitle,
}: StudentShellProps) {
  const router = useRouter();
  const rawPathname = usePathname() || "/mes-formations";
  const cleanPathname = stripLocalePrefix(rawPathname);
  const inStudentCatalog =
    cleanPathname === "/catalogue" || cleanPathname.startsWith("/catalogue/");
  const { t, localize } = useI18n();
  const { user, isAdmin, profilePhotoUrl, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.push(localize("/"));
    } catch {
      setSigningOut(false);
    }
  };

  const displayName = user?.displayName || user?.email || SITE_NAME;

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full">
      <div className="px-4 h-16 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <Link
          href={localize("/")}
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5 font-heading font-bold text-base sm:text-lg tracking-tight text-[#141414] hover:text-[#914bf1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] rounded-lg py-1 min-w-0"
        >
          <span
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#914bf1] shadow-[2px_2px_0_#141414]"
            style={{ width: 32, height: 32 }}
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/knot.svg" alt="" width={18} height={18} className="h-[58%] w-auto" />
          </span>
          <span className="truncate">{t("accueil.titre")}</span>
        </Link>
      </div>

      <Suspense fallback={<div className="flex-1 px-3.5 py-5" />}>
        <StudentSidebarLinks isAdmin={isAdmin} onNavigate={onNavigate} />
      </Suspense>

      <div className="px-3.5 pb-3 sm:hidden shrink-0">
        <LanguageSwitcher
          variant="segmented"
          className="w-full"
          onAfterSelect={onNavigate}
        />
      </div>

      <div className="p-2.5 border-t border-[var(--border-subtle)] shrink-0">
        {user ? (
          <div className="p-2 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center gap-2 transition-colors hover:border-[var(--border-strong)]">
            <Link
              href={localize("/profil")}
              onClick={onNavigate}
              title={t("profil.modifierProfilTooltip")}
              className="group/profile flex-1 min-w-0 flex items-center gap-2.5 p-1 rounded-xl hover:bg-white/80 dark:hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
            >
              <UserAvatar
                src={profilePhotoUrl ?? user.photoURL}
                name={user.displayName}
                email={user.email}
                size="sm"
                shape="circle"
                highlight={isAdmin}
                className="shrink-0 transition-transform duration-200 group-hover/profile:scale-[1.03]"
              />
              <div className="flex-1 min-w-0">
                <p className="font-sans font-semibold text-sm text-ice-white truncate leading-tight">
                  {displayName}
                </p>
                {user.email && (
                  <p className="font-sans text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    {user.email}
                  </p>
                )}
              </div>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label={t("profil.boutonDeconnexion")}
              title={t("profil.boutonDeconnexion")}
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-white dark:bg-deep-navy hover:border-red-400/60 hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-600 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div
            className="h-14 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] animate-pulse"
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex grid-bg text-[#141414] overflow-x-clip">
      <aside className="hidden lg:flex w-[272px] shrink-0 flex-col bg-white border-r border-[#e7e2da] sticky top-0 h-dvh">
        {sidebarContent()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[82vw] h-full bg-deep-navy border-r border-[var(--border-strong)] shadow-2xl flex flex-col"
            >
              <div className="absolute top-3 right-3 z-20">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t("nav.fermer")}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-ice-white flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              {sidebarContent(() => setMobileOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-3 sm:px-6 lg:px-8 bg-white/85 backdrop-blur border-b border-[#e7e2da] flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t("nav.menu")}
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-white shadow-nudge)] text-ice-white flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              {pageSubtitle && (
                <p className="hidden sm:block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-300 truncate">
                  {pageSubtitle}
                </p>
              )}
              <p className="font-display font-bold text-sm sm:text-lg text-ice-white truncate">
                {pageTitle || t("mesFormations.titre")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSwitcher variant="dropdown" className="hidden sm:block" />
            <ThemeToggle variant="bordered" className="sm:hidden" />
            <ThemeToggle variant="segmented" className="hidden sm:inline-flex" />
            <Link
              href={localize(inStudentCatalog ? "/mes-formations" : "/catalogue")}
              className="min-h-[38px] px-3 sm:px-4 py-1.5 rounded-lg border border-[#d5cfc5] bg-white hover:border-[#141414] hover:shadow-[3px_3px_0_rgba(145,75,241,0.55)] text-[#141414] font-sans font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 sm:gap-2 shadow-nudge-ink transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap shrink-0"
            >
              {inStudentCatalog ? (
                <>
                  <LayoutDashboard className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{t("mesFormations.navTableau")}</span>
                  <span className="sm:hidden">{t("catalogueClient.navMesCoursShort")}</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{t("mesFormations.boutonDecouvrir")}</span>
                  <span className="sm:hidden">{t("nav.formations")}</span>
                </>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
