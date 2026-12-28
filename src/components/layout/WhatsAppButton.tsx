"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { stripLocalePrefix } from "@/lib/i18n/routing";

const WHATSAPP_URL = "https://wa.me/50938133150";

export function WhatsAppButton() {
  const { t } = useI18n();
  const pathname = usePathname() || "/";
  const cleanPath = stripLocalePrefix(pathname);

  // Masquer dans l'espace admin et dans le lecteur vidéo étudiant
  if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/mes-formations/")) {
    return null;
  }

  const isCourseDetail =
    cleanPath.startsWith("/formations/") && cleanPath.length > "/formations/".length;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("aide.whatsappAria")}
      title="WhatsApp · +509 3813 3150"
      className={`fixed right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center gap-2 w-11 h-11 min-w-[44px] min-h-[44px] sm:w-auto sm:h-10 sm:px-4 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white border border-[#141414] shadow-[3px_3px_0_#141414] transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-px hover:shadow-[4px_4px_0_#141414] active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] focus-visible:ring-offset-2 ${
        isCourseDetail ? "bottom-20 lg:bottom-6" : "bottom-4"
      }`}
    >
      <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      <span className="hidden sm:inline font-sans text-sm font-semibold">
        WhatsApp
      </span>
    </a>
  );
}

export default WhatsAppButton;
