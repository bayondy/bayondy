"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Users,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";
import {
  CONTACT_SUBJECT_IDS,
  MAX_CONTACT_EMAIL_LENGTH,
  MAX_CONTACT_MESSAGE_LENGTH,
  MAX_CONTACT_NAME_LENGTH,
  MAX_CONTACT_SUBJECT_LENGTH,
  validateContactSubmission,
  type ContactSubjectId,
  type ContactValidationField,
} from "@/lib/contact/validation";
import { HeroUnderlineWord } from "@/components/ui/HeroUnderlineWord";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealItem, RevealStagger } from "@/components/ui/Reveal";
import { ContactChatPreview } from "@/components/contact/ContactChatPreview";

const WHATSAPP_URL = "https://wa.me/50938133150";
const PHONE_HREF = "tel:+50938133150";
const PHONE_DISPLAY = "+509 3813 3150";
const COMMUNITY_URL = "https://chat.whatsapp.com/Fk0ZKVVAQQG6XCbf6hWPXs";

interface ContactPageClientProps {
  initialSubject?: ContactSubjectId;
}

export function ContactPageClient({
  initialSubject = "formation",
}: ContactPageClientProps) {
  const { lang, t, localize } = useI18n();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subjectType, setSubjectType] = useState<ContactSubjectId>(initialSubject);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<{
    field?: ContactValidationField;
    text: string;
  } | null>(null);
  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "success" | "unconfigured" | "error"
  >("idle");

  const getValidationErrorMessage = (code: string): string => {
    switch (code) {
      case "NAME_REQUIRED":
        return t("contact.erreurs.nomRequis");
      case "NAME_TOO_LONG":
        return t("contact.erreurs.nomLong");
      case "EMAIL_INVALID":
        return t("contact.erreurs.emailInvalide");
      case "SUBJECT_TOO_LONG":
        return t("contact.erreurs.sujetLong");
      case "MESSAGE_TOO_SHORT":
        return t("contact.erreurs.messageCourt");
      case "MESSAGE_TOO_LONG":
        return t("contact.erreurs.messageLong");
      case "RATE_LIMITED":
        return t("contact.erreurs.tropDeMessages");
      default:
        return t("contact.erreurs.generique");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);

    const check = validateContactSubmission({
      name,
      email,
      subjectType,
      subject,
      message,
      lang: lang === "kr" ? "kr" : "fr",
    });

    if (!check.ok) {
      setFieldError({
        field: check.field,
        text: getValidationErrorMessage(check.code),
      });
      return;
    }

    setSubmitState("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        code?: string;
        field?: ContactValidationField;
      };

      if (response.status === 201) {
        setSubmitState("success");
        return;
      }

      if (response.status === 503 && payload.code === "CONTACT_STORAGE_UNCONFIGURED") {
        setSubmitState("unconfigured");
        return;
      }

      if (response.status === 400 && payload.code) {
        setSubmitState("idle");
        setFieldError({
          field: payload.field,
          text: getValidationErrorMessage(payload.code),
        });
        return;
      }

      if (response.status === 429) {
        setSubmitState("error");
        setFieldError({ text: getValidationErrorMessage("RATE_LIMITED") });
        return;
      }

      setSubmitState("error");
      setFieldError({ text: getValidationErrorMessage("GENERIC") });
    } catch {
      setSubmitState("error");
      setFieldError({ text: getValidationErrorMessage("GENERIC") });
    }
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setFieldError(null);
    setSubmitState("idle");
  };

  return (
    <div className="home-orange selection:bg-[var(--home-orange)]/30 selection:text-[var(--home-orange-light)]">
      {/* 1. Split Hero Contact */}
      <section className="relative w-full pt-8 pb-12 sm:pt-14 sm:pb-20 overflow-hidden bg-transparent">
        <div
          className="absolute inset-x-0 top-0 h-[420px] pointer-events-none opacity-0 dark:opacity-85"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 0%, var(--brand-glow) 0%, var(--brand-glow-soft) 48%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="animate-hero-1 inline-flex items-center gap-3">
                <span className="w-6 h-px bg-[var(--home-orange)] shrink-0" aria-hidden="true" />
                <p className="font-sans text-[13px] sm:text-sm font-semibold text-[var(--home-orange-light)]">
                  {SITE_NAME} · {t("contact.badge")}
                </p>
              </div>

              <h1 className="animate-hero-2 font-display font-extrabold text-[2.1rem] sm:text-5xl lg:text-[3.4rem] tracking-[-0.035em] text-ice-white leading-[1.06] text-balance">
                <span className="block">{t("contact.titreLigne1")}</span>
                <span className="block mt-1">
                  {t("contact.titreLigne2Prefix")}
                  <HeroUnderlineWord>
                    {t("contact.titreLigne2Accent")}
                  </HeroUnderlineWord>
                </span>
              </h1>

              <p className="animate-hero-2 font-sans text-[15px] sm:text-[17px] text-slate-700 dark:text-zinc-300 max-w-lg leading-relaxed text-balance">
                {t("contact.sousTitre")}
              </p>

              <div className="animate-hero-3 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-5 pt-1">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#914bf1] to-brand-dark dark:from-[#914bf1] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("contact.ctaWhatsapp")}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href="#formulaire"
                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--border-strong)] sm:border-transparent sm:px-2 bg-white/70 sm:bg-transparent dark:bg-white/[0.03] sm:dark:bg-transparent font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
                >
                  <span>{t("contact.ctaFormulaire")}</span>
                  <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div className="animate-hero-3 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                <span>{t("apropos.carteBaseValeur")}</span>
                <span aria-hidden="true">·</span>
                <span>{PHONE_DISPLAY}</span>
                <span aria-hidden="true">·</span>
                <span>{t("contact.metaEnLigne")}</span>
              </div>
            </div>

            <div className="lg:col-span-6 animate-hero-4">
              <ContactChatPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 01 · Canaux de contact */}
      <section className="w-full py-14 sm:py-20 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <Reveal>
            <SectionHeader
              index="01"
              eyebrow={t("contact.canauxEyebrow")}
              titlePrimary={t("contact.canauxTitrePrimary")}
              titleMuted={t("contact.canauxTitreMuted")}
            />
          </Reveal>

          <RevealStagger className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {/* Canal 1 : WhatsApp Direct (contraste sombre) */}
            <RevealItem className="flex">
              <article className="w-full rounded-2xl surface-contrast border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden">
                <div
                  className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-55"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%)",
                  }}
                  aria-hidden="true"
                />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                    <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-emerald-400 tabular-nums">
                      {PHONE_DISPLAY}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-lg text-white">
                      {t("contact.canal1Titre")}
                    </h3>
                    <p className="font-sans text-sm text-zinc-300 leading-relaxed">
                      {t("contact.canal1Desc")}
                    </p>
                  </div>
                </div>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:brightness-110 text-[#05100B] font-sans text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>{t("contact.canal1Action")}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </article>
            </RevealItem>

            {/* Canal 2 : Formulaire en ligne */}
            <RevealItem className="flex">
              <article className="w-full rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                    <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-[var(--home-orange-light)] font-semibold">
                      02
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-lg text-ice-white">
                      {t("contact.canal2Titre")}
                    </h3>
                    <p className="font-sans text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {t("contact.canal2Desc")}
                    </p>
                  </div>
                </div>

                <a
                  href="#formulaire"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 text-ice-white font-sans text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <span>{t("contact.canal2Action")}</span>
                  <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </article>
            </RevealItem>

            {/* Canal 3 : Téléphone & Communauté WhatsApp */}
            <RevealItem className="flex">
              <article className="w-full rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                    <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--home-orange-light)] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
                      Haïti
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-lg text-ice-white">
                      {t("contact.canal3Titre")}
                    </h3>
                    <p className="font-sans text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {t("contact.canal3Desc")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={PHONE_HREF}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 text-ice-white font-mono text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[var(--home-orange-light)] shrink-0" aria-hidden="true" />
                    <span>{PHONE_DISPLAY}</span>
                  </a>
                  <a
                    href={COMMUNITY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("footer.reseauxAria.whatsappCommunaute")}
                    title={t("footer.reseaux.whatsappCommunaute")}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] hover:border-emerald-500/45 text-ice-white font-sans text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span>{t("contact.canal3Communaute")}</span>
                  </a>
                </div>
              </article>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      {/* 3. 02 · Formulaire de contact & Infos */}
      <section
        id="formulaire"
        className="w-full py-16 sm:py-24 bg-transparent relative border-t border-[var(--border-subtle)] scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
          <Reveal>
            <SectionHeader
              index="02"
              eyebrow={t("contact.formulaireEyebrow")}
              titlePrimary={t("contact.formulaireTitrePrimary")}
              titleMuted={t("contact.formulaireTitreMuted")}
              description={t("contact.formulaireSousTitre")}
            />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            {/* Formulaire (7 cols) */}
            <div className="lg:col-span-7 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-8">
              {submitState === "success" ? (
                <div className="py-8 text-center space-y-5" role="status">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white">
                      {t("contact.succesTitre")}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {t("contact.succesDesc")}
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold transition-all cursor-pointer"
                    >
                      {t("contact.boutonAutreMessage")}
                    </button>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] hover:border-emerald-500/45 text-ice-white font-sans text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>{t("contact.ctaWhatsapp")}</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitState === "unconfigured" && (
                    <div
                      role="alert"
                      className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 space-y-2.5 text-sm"
                    >
                      <div className="flex items-start gap-2.5 text-amber-800 dark:text-amber-300 font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t("contact.erreurs.serviceNonConfigure")}</span>
                      </div>
                      <div className="flex flex-wrap gap-2.5 pl-6">
                        <a
                          href={WHATSAPP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("contact.ctaWhatsapp")}</span>
                        </a>
                        <a
                          href={PHONE_HREF}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-ice-white text-xs font-mono font-semibold"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{PHONE_DISPLAY}</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {fieldError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300 font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{fieldError.text}</span>
                    </div>
                  )}

                  {/* Sélecteur de sujet rapide */}
                  <div className="space-y-2">
                    <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                      {t("contact.champCategorie")}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CONTACT_SUBJECT_IDS.map((id) => {
                        const isActive = subjectType === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setSubjectType(id)}
                            aria-pressed={isActive}
                            className={`relative min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                              isActive
                                ? "border-transparent text-white dark:text-[var(--home-orange-fg)] font-semibold"
                                : "bg-[var(--surface-well)] border-[var(--border-subtle)] text-slate-800 dark:text-zinc-200 hover:border-[var(--home-orange)]/45"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="contact-subject-tab"
                                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-xl bg-[#0F1219] dark:bg-[var(--home-orange)]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">
                              {t(`contact.sujets.${id}`)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nom + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block font-sans text-xs sm:text-sm font-semibold text-ice-white"
                      >
                        {t("contact.champNom")}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        maxLength={MAX_CONTACT_NAME_LENGTH}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldError?.field === "name") setFieldError(null);
                        }}
                        placeholder={t("contact.champNomPlaceholder")}
                        aria-invalid={fieldError?.field === "name"}
                        className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[var(--surface-well)] border text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] transition-colors ${
                          fieldError?.field === "name"
                            ? "border-red-500"
                            : "border-[var(--border-strong)] dark:border-[var(--border-subtle)]"
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block font-sans text-xs sm:text-sm font-semibold text-ice-white"
                      >
                        {t("contact.champEmail")}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        maxLength={MAX_CONTACT_EMAIL_LENGTH}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldError?.field === "email") setFieldError(null);
                        }}
                        placeholder={t("contact.champEmailPlaceholder")}
                        aria-invalid={fieldError?.field === "email"}
                        className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[var(--surface-well)] border text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] transition-colors ${
                          fieldError?.field === "email"
                            ? "border-red-500"
                            : "border-[var(--border-strong)] dark:border-[var(--border-subtle)]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Objet optionnel */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-subject"
                      className="block font-sans text-xs sm:text-sm font-semibold text-ice-white"
                    >
                      {t("contact.champSujet")}
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      maxLength={MAX_CONTACT_SUBJECT_LENGTH}
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (fieldError?.field === "subject") setFieldError(null);
                      }}
                      placeholder={t("contact.champSujetPlaceholder")}
                      aria-invalid={fieldError?.field === "subject"}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] transition-colors"
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="block font-sans text-xs sm:text-sm font-semibold text-ice-white"
                      >
                        {t("contact.champMessage")}
                      </label>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                        {message.length} / {MAX_CONTACT_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={MAX_CONTACT_MESSAGE_LENGTH}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldError?.field === "message") setFieldError(null);
                      }}
                      placeholder={t("contact.champMessagePlaceholder")}
                      aria-invalid={fieldError?.field === "message"}
                      className={`w-full px-3.5 py-3 rounded-xl bg-[var(--surface-well)] border text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] transition-colors resize-y ${
                        fieldError?.field === "message"
                          ? "border-red-500"
                          : "border-[var(--border-strong)] dark:border-[var(--border-subtle)]"
                      }`}
                    />
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="font-sans text-xs text-slate-600 dark:text-zinc-400">
                      {t("contact.noteConfidentialite")}
                    </p>
                    <button
                      type="submit"
                      disabled={submitState === "submitting"}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#914bf1] to-brand-dark dark:from-[#914bf1] dark:to-[var(--home-orange)] hover:brightness-105 disabled:opacity-60 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                    >
                      {submitState === "submitting" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                          <span>{t("contact.boutonEnvoiEnCours")}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t("contact.boutonEnvoyer")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Colonne d'informations droite (5 cols) */}
            <aside className="lg:col-span-5 space-y-6">
              {/* Carte Horaires & Localisation */}
              <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-6 space-y-5">
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--home-orange-light)]">
                    {t("contact.infosTitre")}
                  </p>
                  <Clock className="w-4 h-4 text-[var(--home-orange-light)]" aria-hidden="true" />
                </div>

                <dl className="divide-y divide-[var(--border-subtle)] text-sm">
                  <div className="py-3 first:pt-0 flex items-center justify-between gap-4">
                    <dt className="text-slate-600 dark:text-zinc-400 inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--home-orange-light)]" aria-hidden="true" />
                      <span>{t("contact.lieuLabel")}</span>
                    </dt>
                    <dd className="font-medium text-ice-white text-right">
                      {t("contact.lieuValeur")}
                    </dd>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600 dark:text-zinc-400">
                      {t("contact.horairesLabel")}
                    </dt>
                    <dd className="font-mono text-xs sm:text-sm font-medium text-ice-white tabular-nums text-right">
                      {t("contact.horairesValeur")}
                    </dd>
                  </div>

                  <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
                    <dt className="text-slate-600 dark:text-zinc-400">
                      {t("contact.telephoneLabel")}
                    </dt>
                    <dd className="font-mono text-xs sm:text-sm font-semibold text-[var(--home-orange-light)] tabular-nums text-right">
                      <a href={PHONE_HREF} className="hover:underline">
                        {PHONE_DISPLAY}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Carte Réseaux sociaux (surface-contrast) */}
              <div className="rounded-2xl surface-contrast border border-white/10 p-6 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#a870f6]">
                    {t("footer.reseauxTitre")}
                  </p>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    0{SITE_SOCIAL_LINKS.length}
                  </span>
                </div>

                <ul className="divide-y divide-white/10">
                  {SITE_SOCIAL_LINKS.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(`footer.reseauxAria.${item.id}`)}
                        className="group py-3 flex items-center justify-between gap-3 text-sm font-medium text-zinc-200 hover:text-[#a870f6] transition-colors min-h-[44px]"
                      >
                        <span>{t(`footer.reseaux.${item.id}`)}</span>
                        <ArrowUpRight
                          className="w-4 h-4 text-zinc-400 group-hover:text-[#a870f6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 4. Bandeau final CTA sombre */}
      <section className="w-full py-12 sm:py-16 bg-transparent">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl surface-contrast border border-white/10 px-6 py-10 sm:px-10 sm:py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full opacity-50"
              style={{
                background:
                  "radial-gradient(circle, rgba(145, 75, 241, 0.24) 0%, transparent 68%)",
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 space-y-2 max-w-xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a870f6]">
                {t("contact.finalBadge")}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight text-balance">
                {t("contact.finalTitre")}
              </h2>
              <p className="font-sans text-sm sm:text-base text-zinc-300">
                {t("contact.finalDesc")}
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#914bf1] hover:brightness-110 text-[#07080A] font-sans text-sm font-semibold transition-all whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("contact.ctaWhatsapp")}</span>
              </a>

              <Link
                href={localize("/formations")}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-sans text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t("hero.cta")}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPageClient;
