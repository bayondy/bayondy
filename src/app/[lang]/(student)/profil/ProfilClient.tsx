"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { prepareAvatarDataUrl } from "@/lib/auth/avatarClient";
import {
  formatProfileDate,
  getPrimaryAuthProviderLabel,
  isDisplayNameDirty,
} from "@/lib/auth/profile";
import { StudentShell } from "@/components/student/StudentShell";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { EyebrowTag } from "@/components/templyo/EyebrowTag";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function ProfilClient() {
  const { lang, t, localize } = useI18n();
  const { user, loading } = useRequireAuth();
  const {
    signOut,
    isAdmin,
    profilePhotoUrl,
    updateDisplayName,
    uploadProfilePhoto,
    removeProfilePhoto,
    resetPassword,
  } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayNameDraft, setDisplayNameDraft] = useState<string | null>(null);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [resetSending, setResetSending] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [emailCopied, setEmailCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const currentAvatarUrl = profilePhotoUrl ?? user?.photoURL ?? null;
  const displayNameInput = displayNameDraft ?? user?.displayName ?? "";
  const isDirty = isDisplayNameDirty(displayNameDraft, user?.displayName);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayNameInput.trim();
    if (!trimmed || !isDirty) return;
    setNameSaving(true);
    setNameFeedback(null);
    try {
      await updateDisplayName(trimmed);
      setDisplayNameDraft(null);
      setNameFeedback({ ok: true, text: t("profil.succesNom") });
    } catch {
      setNameFeedback({ ok: false, text: t("profil.erreurNom") });
    } finally {
      setNameSaving(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!user?.email || typeof navigator === "undefined" || !navigator.clipboard)
      return;
    try {
      await navigator.clipboard.writeText(user.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Ignore clipboard permission denials cleanly
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;
    setResetSending(true);
    setResetFeedback(null);
    try {
      await resetPassword(user.email);
      setResetFeedback({ ok: true, text: t("profil.succesMotDePasse") });
    } catch {
      setResetFeedback({ ok: false, text: t("profil.erreurMotDePasse") });
    } finally {
      setResetSending(false);
    }
  };

  const handleAvatarSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || avatarSaving) return;

    setAvatarSaving(true);
    setAvatarFeedback(null);

    try {
      const prepared = await prepareAvatarDataUrl(file);
      if (!prepared.ok) {
        const message =
          prepared.code === "invalid_type"
            ? t("profil.erreurPhotoType")
            : prepared.code === "too_large"
            ? t("profil.erreurPhotoTaille")
            : t("profil.erreurPhotoUpload");
        setAvatarFeedback({ ok: false, text: message });
        return;
      }

      await uploadProfilePhoto(prepared.dataUrl);
      setAvatarFeedback({ ok: true, text: t("profil.succesPhoto") });
    } catch (err) {
      setAvatarFeedback({
        ok: false,
        text: err instanceof Error && err.message ? err.message : t("profil.erreurPhotoUpload"),
      });
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (avatarSaving || !currentAvatarUrl) return;
    setAvatarSaving(true);
    setAvatarFeedback(null);
    try {
      await removeProfilePhoto();
      setAvatarFeedback({ ok: true, text: t("profil.succesSuppressionPhoto") });
    } catch (err) {
      setAvatarFeedback({
        ok: false,
        text: err instanceof Error && err.message ? err.message : t("profil.erreurPhotoUpload"),
      });
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.push(localize("/"));
    } catch {
      setSigningOut(false);
    }
  };

  const resolvedName =
    user?.displayName?.trim() ||
    user?.email?.split("@")[0] ||
    t("profil.titre");
  const createdAtLabel = formatProfileDate(user?.metadata?.creationTime, lang);
  const lastSignInLabel = formatProfileDate(user?.metadata?.lastSignInTime, lang);
  const providerIds = (user?.providerData || [])
    .map((p) => p?.providerId)
    .filter((id): id is string => Boolean(id));
  const providerLabel = getPrimaryAuthProviderLabel(providerIds);

  return (
    <StudentShell pageTitle={t("profil.titre")} pageSubtitle={t("profil.badge")}>
      {loading || !user ? (
        <div className="space-y-8 animate-pulse" aria-hidden="true">
          <div className="h-52 rounded-xl bg-[#141414] border border-[#141414]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-80 rounded-xl bg-white border border-[#e7e2da]" />
            <div className="lg:col-span-5 space-y-6">
              <div className="h-44 rounded-xl bg-white border border-[#e7e2da]" />
              <div className="h-44 rounded-xl bg-white border border-[#e7e2da]" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8 sm:space-y-10">
          {/* Account Overview Card: Dark Grid-on-Ink Hero + Crisp White Metadata Strip */}
          <section className="rounded-xl border border-[#141414] shadow-[6px_6px_0_#914bf1] overflow-hidden bg-white">
            <div className="grid-on-ink p-5 sm:p-7 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 text-white">
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarSelected}
                  className="hidden"
                  aria-label={t("profil.changerPhoto")}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarSaving}
                  aria-label={
                    currentAvatarUrl ? t("profil.changerPhoto") : t("profil.ajouterPhoto")
                  }
                  title={
                    currentAvatarUrl ? t("profil.changerPhoto") : t("profil.ajouterPhoto")
                  }
                  className="group relative rounded-xl shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4a0fa]"
                >
                  <UserAvatar
                    src={currentAvatarUrl}
                    name={user.displayName}
                    email={user.email}
                    size="xl"
                    shape="rounded"
                    highlight={isAdmin}
                    className="ring-2 ring-white/20"
                  />
                  <span className="absolute inset-0 rounded-xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    {avatarSaving ? (
                      <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Camera className="w-5 h-5" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-[#914bf1] text-white border-2 border-[#141414] flex items-center justify-center"
                    aria-hidden="true"
                  >
                    {avatarSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#c4a0fa]">
                    <span>{t("profil.badge")}</span>
                    {isAdmin && (
                      <>
                        <span className="text-white/35" aria-hidden="true">
                          ·
                        </span>
                        <span className="rounded bg-[#914bf1]/25 border border-[#c4a0fa]/30 px-1.5 py-0.5 text-[10px] text-white font-semibold">
                          Admin
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="font-heading font-medium text-2xl sm:text-3xl lg:text-[2.2rem] tracking-[-0.025em] leading-[1.08] text-white truncate">
                    {resolvedName}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-sans text-white/75">
                    <span className="truncate">
                      {user.email || t("profil.nonDefini")}
                    </span>
                    {user.email && (
                      <>
                        <span className="text-white/30" aria-hidden="true">
                          ·
                        </span>
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300 font-medium whitespace-nowrap">
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{t("profil.emailVerifie")}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300 font-medium whitespace-nowrap">
                            <Clock
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{t("profil.emailNonVerifie")}</span>
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href={localize("/mes-formations")}
                  className="min-h-[42px] px-5 py-2 rounded-lg border border-white bg-white text-[#141414] font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] inline-flex items-center justify-center gap-2 transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4a0fa] whitespace-nowrap shrink-0"
                >
                  <LayoutDashboard
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("mesFormations.navTableau")}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Integrated Bottom 3-Column Account Metadata Strip */}
            <dl className="border-t border-[#e7e2da] bg-white grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#e7e2da]">
              <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                    {t("profil.compteCree")}
                  </dt>
                  <dd className="font-mono text-sm sm:text-base font-semibold text-[#141414] mt-1 tabular-nums">
                    {createdAtLabel}
                  </dd>
                </div>
                <span className="w-9 h-9 rounded-lg border border-[#e7e2da] bg-[#faf8f5] text-[#141414] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                    {t("profil.dernierAcces")}
                  </dt>
                  <dd className="font-mono text-sm sm:text-base font-semibold text-[#141414] mt-1 tabular-nums">
                    {lastSignInLabel}
                  </dd>
                </div>
                <span className="w-9 h-9 rounded-lg border border-[#e7e2da] bg-[#faf8f5] text-[#141414] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                    {t("profil.methodeConnexion")}
                  </dt>
                  <dd className="font-mono text-sm sm:text-base font-semibold text-[#141414] mt-1 truncate">
                    {providerLabel}
                  </dd>
                </div>
                <span className="w-9 h-9 rounded-lg border border-[#914bf1]/25 bg-[#f3ecfe] text-[#914bf1] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </dl>
          </section>

          {/* 12-Column Settings Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 01 — Personal Information (7 cols) */}
            <section className="lg:col-span-7 space-y-5">
              <div className="space-y-2.5">
                <EyebrowTag label={t("profil.badge")} />
                <h2 className="font-heading font-medium text-2xl tracking-[-0.02em] text-[#141414]">
                  {t("profil.infoPersonnelles")}
                </h2>
              </div>

              <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 sm:p-6 space-y-6">
                <div className="rounded-lg grid-bg-sm border border-[#e7e2da] p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <UserAvatar
                        src={currentAvatarUrl}
                        name={user.displayName}
                        email={user.email}
                        size="md"
                        shape="rounded"
                        highlight={isAdmin}
                      />
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#141414]">
                          {t("profil.photoProfil")}
                        </p>
                        <p className="font-sans text-xs text-[#5f5b55]">
                          {t("profil.photoFormatInfo")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={avatarSaving}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-[#d5cfc5] shadow-nudge-ink hover:border-[#141414] text-[#141414] font-sans font-medium text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                      >
                        {avatarSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-[#914bf1] shrink-0" aria-hidden="true" />
                            <span>{t("profil.photoEnvoi")}</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-[#914bf1] shrink-0" aria-hidden="true" />
                            <span>
                              {currentAvatarUrl
                                ? t("profil.changerPhoto")
                                : t("profil.ajouterPhoto")}
                            </span>
                          </>
                        )}
                      </button>

                      {currentAvatarUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          disabled={avatarSaving}
                          aria-label={t("profil.supprimerPhoto")}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-red-300 bg-white text-red-700 hover:bg-red-50 font-sans font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{t("profil.supprimerPhoto")}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {avatarFeedback && (
                    <div
                      role="status"
                      className={`p-3 rounded-lg border text-xs sm:text-sm flex items-center gap-2 ${
                        avatarFeedback.ok
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-red-50 border-red-200 text-red-700"
                      }`}
                    >
                      {avatarFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{avatarFeedback.text}</span>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSaveName} className="space-y-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="profil-display-name"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a] flex items-center gap-2"
                    >
                      <UserIcon
                        className="w-3.5 h-3.5 text-[#914bf1]"
                        aria-hidden="true"
                      />
                      <span>{t("profil.nom")}</span>
                    </label>
                    <input
                      id="profil-display-name"
                      type="text"
                      required
                      value={displayNameInput}
                      onChange={(e) => {
                        setDisplayNameDraft(e.target.value);
                        if (nameFeedback) setNameFeedback(null);
                      }}
                      placeholder={t("auth.nomPlaceholder")}
                      className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#faf8f5] border border-[#e7e2da] text-[#141414] placeholder:text-[#88827a] text-sm focus:border-[#914bf1] focus:outline-none focus:ring-2 focus:ring-[#914bf1]/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="profil-email"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a] flex items-center gap-2"
                    >
                      <Mail
                        className="w-3.5 h-3.5 text-[#88827a]"
                        aria-hidden="true"
                      />
                      <span>{t("profil.email")}</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="profil-email"
                        type="email"
                        readOnly
                        value={user.email || t("profil.nonDefini")}
                        className="flex-1 min-w-0 min-h-[44px] px-4 py-2 rounded-lg bg-[#f4f1ec] border border-[#e7e2da] text-[#5f5b55] text-sm cursor-default focus:outline-none"
                      />
                      {user.email && (
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-label={t("profil.copierEmail")}
                          title={t("profil.copierEmail")}
                          className="min-h-[44px] px-3.5 rounded-lg border border-[#d5cfc5] bg-white shadow-nudge-ink hover:border-[#141414] text-[#141414] font-mono text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                        >
                          {emailCopied ? (
                            <>
                              <Check
                                className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{t("profil.emailCopie")}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="hidden sm:inline">
                                {t("profil.copierEmail")}
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {nameFeedback && (
                    <div
                      role="status"
                      className={`p-3.5 rounded-lg border text-xs sm:text-sm flex items-center gap-2.5 ${
                        nameFeedback.ok
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-red-50 border-red-200 text-red-700"
                      }`}
                    >
                      {nameFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{nameFeedback.text}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#e7e2da] flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={nameSaving || !isDirty}
                      className="min-h-[42px] px-6 py-2 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans font-medium text-sm inline-flex items-center gap-2 shadow-[3px_3px_0_#914bf1] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] disabled:opacity-45 disabled:shadow-none disabled:hover:translate-y-0 transition-[transform,box-shadow] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                    >
                      <span>
                        {nameSaving
                          ? t("profil.enregistrement")
                          : t("profil.enregistrer")}
                      </span>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* Right Column: 02 Security & 03 Preferences (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* 02 — Security & Session */}
              <section className="space-y-5">
                <div className="space-y-2.5">
                  <EyebrowTag label={providerLabel} />
                  <h2 className="font-heading font-medium text-2xl tracking-[-0.02em] text-[#141414]">
                    {t("profil.securite")}
                  </h2>
                </div>

                <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 sm:p-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <Lock
                      className="w-4 h-4 text-brand-light mt-1 shrink-0"
                      aria-hidden="true"
                    />
                    <p className="font-sans text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                      {t("profil.securiteDescription")}
                    </p>
                  </div>

                  {resetFeedback && (
                    <div
                      role="status"
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 ${
                        resetFeedback.ok
                          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                          : "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/25 text-red-700 dark:text-red-300"
                      }`}
                    >
                      {resetFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{resetFeedback.text}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                    {user.email && (
                      <button
                        type="button"
                        onClick={handleResetPassword}
                        disabled={resetSending}
                        className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-white border border-[#d5cfc5] shadow-nudge-ink hover:border-[#141414] text-[#141414] font-sans font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                      >
                        <KeyRound
                          className="w-4 h-4 text-brand-light shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {resetSending
                            ? t("auth.chargement")
                            : t("profil.reinitialiserMotDePasse")}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 font-sans font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {signingOut
                          ? t("auth.chargement")
                          : t("profil.boutonDeconnexion")}
                      </span>
                    </button>
                  </div>
                </div>
              </section>

              {/* 03 — Preferences & Quick Access */}
              <section className="space-y-4">
                <h2 className="font-heading font-medium text-xl tracking-[-0.015em] text-[#141414]">
                  {t("profil.preferences")}
                </h2>

                <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge divide-y divide-[#e7e2da] overflow-hidden">
                  <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                    <span className="font-sans text-sm font-medium text-[#141414]">
                      {t("profil.themeActuel")}
                    </span>
                    <ThemeToggle variant="segmented" />
                  </div>

                  <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-sans text-sm font-medium text-[#141414]">
                      {t("profil.langueActuelle")}
                    </span>
                    <LanguageSwitcher variant="segmented" />
                  </div>

                  <Link
                    href={localize("/mes-formations")}
                    className="px-5 py-3.5 min-h-[48px] flex items-center justify-between gap-3 hover:bg-[#faf8f5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                  >
                    <span className="flex items-center gap-3 font-sans text-sm font-medium text-[#141414] min-w-0">
                      <LayoutDashboard
                        className="w-4 h-4 text-[#914bf1] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{t("profil.mesFormations")}</span>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-[#88827a] shrink-0"
                      aria-hidden="true"
                    />
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="px-5 py-3.5 min-h-[48px] flex items-center justify-between gap-3 hover:bg-[#faf8f5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                    >
                      <span className="flex items-center gap-3 font-sans text-sm font-semibold text-[#914bf1] min-w-0">
                        <ShieldCheck
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {t("mesFormations.navAdmin")}
                        </span>
                      </span>
                      <ArrowRight
                        className="w-4 h-4 text-[#914bf1] shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </StudentShell>
  );
}
