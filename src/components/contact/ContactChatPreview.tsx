"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCheck, MessageCircle, ShieldCheck, Smartphone } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";

const SCENARIO_IDS = ["moncash", "mobile"] as const;
type ScenarioId = (typeof SCENARIO_IDS)[number];

export function ContactChatPreview() {
  const { t } = useI18n();
  const [scenario, setScenario] = useState<ScenarioId>("moncash");
  const shouldReduceMotion = useReducedMotion();

  const question =
    scenario === "moncash"
      ? t("contact.apercuQ1")
      : t("contact.apercuQ2");
  const reply =
    scenario === "moncash"
      ? t("contact.apercuR1")
      : t("contact.apercuR2");

  return (
    <div className="rounded-2xl surface-contrast border border-white/10 p-5 sm:p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -right-20 w-64 h-64 rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(145, 75, 241, 0.24) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* En-tête de la fenêtre de support */}
      <div className="relative z-10 flex items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm sm:text-base text-white truncate">
              {t("contact.apercuTitre")}
            </p>
            <p className="font-mono text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
              +509 3813 3150
            </p>
          </div>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a870f6] font-semibold shrink-0">
          {t("contact.apercuBadge")}
        </span>
      </div>

      {/* Sélecteur rapide d'exemple */}
      <div
        className="relative z-10 mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10"
        role="tablist"
        aria-label={t("contact.apercuTitre")}
      >
        {SCENARIO_IDS.map((id) => {
          const isActive = scenario === id;
          const label =
            id === "moncash"
              ? t("contact.apercuOnglet1")
              : t("contact.apercuOnglet2");
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setScenario(id)}
              className={`relative min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a870f6] ${
                isActive ? "text-[#07080A]" : "text-zinc-300 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="contact-preview-tab"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 rounded-lg bg-[#914bf1]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 truncate block">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Conversation simulée */}
      <div className="relative z-10 mt-4 min-h-[168px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            className="space-y-3"
          >
            {/* Question */}
            <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-white/10 border border-white/10 px-4 py-2.5 text-left">
              <p className="font-sans text-xs sm:text-[13px] text-zinc-100 leading-relaxed">
                {question}
              </p>
            </div>

            {/* Réponse Bayondy Akademi */}
            <div className="mr-auto max-w-[92%] rounded-2xl rounded-tl-sm bg-[#161922] border border-[#914bf1]/30 px-4 py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a870f6]">
                  Bayondy Akademi
                </span>
                <CheckCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              </div>
              <p className="font-sans text-xs sm:text-[13px] text-zinc-200 leading-relaxed">
                {reply}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pied technique authentique */}
      <div className="relative z-10 mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>MonCash · {t("tarifs.statutDisponible")}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-[#a870f6] shrink-0" aria-hidden="true" />
          <span>{t("bento.badgeMobile")}</span>
        </span>
      </div>
    </div>
  );
}

export default ContactChatPreview;
