import type { MetadataRoute } from "next";
import { t } from "@/lib/i18n";
import { SITE_NAME, SITE_SHORT_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description: t("seo.description", "fr"),
    start_url: "/",
    scope: "/",
    lang: "fr",
    dir: "ltr",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#faf8f5",
    theme_color: "#914bf1",
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: t("nav.formations", "fr"),
        short_name: t("nav.formations", "fr"),
        url: "/formations",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: t("nav.mesFormations", "fr"),
        short_name: t("nav.mesFormations", "fr"),
        url: "/mes-formations",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: t("nav.apropos", "fr"),
        short_name: t("nav.apropos", "fr"),
        url: "/a-propos",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: t("nav.contact", "fr"),
        short_name: t("nav.contact", "fr"),
        url: "/contact",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
