import "server-only";
import React from "react";
import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "@/lib/i18n";
import type { AppLang } from "@/lib/i18n/config";
import { SITE_NAME } from "@/lib/site";
import { isAllowedOgCoverUrl, truncateOgTitle } from "@/lib/og/helpers";

export { isAllowedOgCoverUrl, truncateOgTitle };

export const OG_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_CONTENT_TYPE = "image/png";

const fontSansRegular = readFileSync(
  join(process.cwd(), "src/assets/fonts/NotoSansDisplay-Regular.ttf")
);
const fontSansBold = readFileSync(
  join(process.cwd(), "src/assets/fonts/NotoSansDisplay-Bold.ttf")
);
const fontSerifItalic = readFileSync(
  join(process.cwd(), "src/assets/fonts/NotoSerifDisplay-Italic.ttf")
);
const fontMonoMedium = readFileSync(
  join(process.cwd(), "src/assets/fonts/JetBrainsMono-Medium.ttf")
);

const OG_FONTS = [
  {
    name: "BAYONDY Sans",
    data: fontSansRegular,
    style: "normal" as const,
    weight: 400 as const,
  },
  {
    name: "BAYONDY Sans",
    data: fontSansBold,
    style: "normal" as const,
    weight: 700 as const,
  },
  {
    name: "BAYONDY Serif",
    data: fontSerifItalic,
    style: "italic" as const,
    weight: 400 as const,
  },
  {
    name: "BAYONDY Mono",
    data: fontMonoMedium,
    style: "normal" as const,
    weight: 500 as const,
  },
];

const B_PORTAL_PATH =
  "M38 22H65C76.6 22 85 29.8 85 40.5C85 48.2 80.5 54 73.5 56.6C83.2 59.4 90 67.2 90 77.5C90 89.8 80.2 98 67 98H38C33.6 98 30 94.4 30 90V30C30 25.6 33.6 22 38 22ZM46 34.5V50.5H62C67.8 50.5 71.5 47.2 71.5 42.5C71.5 37.8 67.8 34.5 62 34.5H46ZM46 64V85.5H64.5C71.8 85.5 76.5 81.4 76.5 74.75C76.5 68.1 71.8 64 64.5 64H46Z";

function splitSloganAccent(slogan: string): { lead: string; accent: string } {
  const parts = slogan.trim().split(/\s+/);
  if (parts.length <= 1) {
    return { lead: "", accent: slogan.trim() };
  }
  const accent = parts.pop() ?? "";
  return { lead: parts.join(" "), accent };
}

async function tryLoadSafeCoverDataUri(
  coverUrl: string | null | undefined
): Promise<string | null> {
  if (!isAllowedOgCoverUrl(coverUrl)) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(coverUrl, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);

    if (!response.ok) return null;
    const contentType =
      response.headers.get("content-type")?.toLowerCase() ?? "";
    if (
      !contentType.startsWith("image/png") &&
      !contentType.startsWith("image/jpeg") &&
      !contentType.startsWith("image/webp")
    ) {
      return null;
    }
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > 2 * 1024 * 1024) {
      return null;
    }
    const mime = contentType.split(";")[0].trim();
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function PortalMarkSvg({
  size = 84,
  idSuffix = "main",
}: {
  size?: number;
  idSuffix?: string;
}) {
  const gradId = `og-portal-grad-${idSuffix}`;
  const sheenId = `og-portal-sheen-${idSuffix}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="30"
          y1="20"
          x2="90"
          y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF9F7A" />
          <stop offset="35%" stopColor="#914bf1" />
          <stop offset="76%" stopColor="#7432d4" />
          <stop offset="100%" stopColor="#B82C02" />
        </linearGradient>
        <linearGradient
          id={sheenId}
          x1="30"
          y1="22"
          x2="74"
          y2="66"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={B_PORTAL_PATH}
        fillRule="evenodd"
        clipRule="evenodd"
        fill={`url(#${gradId})`}
      />
      <path
        d={B_PORTAL_PATH}
        fillRule="evenodd"
        clipRule="evenodd"
        fill={`url(#${sheenId})`}
      />
    </svg>
  );
}

function ArchitecturalBackdrop({ idSuffix }: { idSuffix: string }) {
  return (
    <svg
      width="1200"
      height="630"
      viewBox="0 0 1200 630"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "1200px",
        height: "630px",
      }}
    >
      <defs>
        <pattern
          id={`grid-${idSuffix}`}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 48 0 L 0 0 0 48"
            fill="none"
            stroke="#F4F6FA"
            strokeOpacity="0.045"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="1.2" fill="#914bf1" fillOpacity="0.22" />
        </pattern>
      </defs>
      <rect
        width="1200"
        height="630"
        fill={`url(#grid-${idSuffix})`}
        opacity="0.9"
      />
    </svg>
  );
}

function BrandTile({
  size = 54,
  idSuffix,
}: {
  size?: number;
  idSuffix: string;
}) {
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size * 0.25)}px`,
        backgroundColor: "#111520",
        backgroundImage:
          "radial-gradient(circle at 78% 22%, rgba(145, 75, 241, 0.26) 0%, rgba(145, 75, 241, 0.12) 48%, rgba(10, 13, 20, 1) 86%)",
        border: "1px solid rgba(255, 138, 96, 0.28)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 12px 28px rgba(0, 0, 0, 0.50)",
      }}
    >
      <PortalMarkSvg size={Math.round(size * 0.72)} idSuffix={idSuffix} />
    </div>
  );
}

export function renderDefaultOgImage(lang: AppLang = "fr"): ImageResponse {
  const slogan = t("accueil.slogan", lang);
  const { lead, accent } = splitSloganAccent(slogan);
  const badge = t("hero.badge", lang);
  const subtitle = t("hero.sousTitre", lang);
  const creoleBadge = t("bento.badgeCreole", lang);
  const mobileBadge = t("bento.badgeMobile", lang);
  const paymentBadge = t("bento.badgePaiement", lang);
  const playerLabel = t("hero.apercu.badge", lang);
  const lessonSample = t("hero.apercu.lecon1", lang).replace(/^\d+\.\s*/, "");
  const lessonDuration = t("hero.apercu.lecon1Duree", lang);
  const accessBadge = t("hero.studio.accesDebloque", lang);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          justifyContent: "space-between",
          padding: "58px 60px",
          backgroundColor: "#0A0D14",
          backgroundImage:
            "radial-gradient(circle at 84% 26%, rgba(145, 75, 241, 0.22) 0%, rgba(145, 75, 241, 0.10) 34%, transparent 64%), radial-gradient(circle at 12% 94%, rgba(145, 75, 241, 0.10) 0%, rgba(18, 23, 34, 0.60) 44%, transparent 72%)",
          fontFamily: "BAYONDY Sans",
          color: "#F4F6FA",
          position: "relative",
        }}
      >
        <ArchitecturalBackdrop idSuffix={`default-${lang}`} />

        {/* Colonne éditoriale gauche */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "655px",
            height: "100%",
            position: "relative",
          }}
        >
          {/* En-tête de marque */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <BrandTile size={54} idSuffix={`tile-${lang}`} />
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span
                style={{
                  fontSize: "21px",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: "#F4F6FA",
                }}
              >
                {SITE_NAME}
              </span>
              <div
                style={{
                  width: "1px",
                  height: "18px",
                  backgroundColor: "rgba(244, 246, 250, 0.22)",
                }}
              />
              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "13px",
                  fontWeight: 500,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#a870f6",
                }}
              >
                {badge}
              </span>
            </div>
          </div>

          {/* Slogan & proposition de valeur */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: "64px",
                fontWeight: 700,
                lineHeight: 1.06,
                letterSpacing: "-0.03em",
                color: "#F4F6FA",
              }}
            >
              {lead ? <span>{lead}</span> : null}
              <span
                style={{
                  fontFamily: "BAYONDY Serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  color: "#a870f6",
                  fontSize: "72px",
                  lineHeight: 1.06,
                }}
              >
                {accent}
              </span>
            </div>

            <div
              style={{
                fontSize: "22px",
                fontWeight: 400,
                lineHeight: 1.44,
                color: "rgba(244, 246, 250, 0.78)",
                maxWidth: "590px",
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Barre de repères */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              paddingTop: "20px",
              borderTop: "1px solid rgba(244, 246, 250, 0.14)",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "4px",
                borderRadius: "999px",
                backgroundImage:
                  "linear-gradient(90deg, #914bf1 0%, #FF9F7A 100%)",
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontFamily: "BAYONDY Mono",
                fontSize: "14px",
                fontWeight: 500,
                color: "rgba(244, 246, 250, 0.84)",
              }}
            >
              <span>{creoleBadge}</span>
              <span style={{ color: "#a870f6" }}>·</span>
              <span>{mobileBadge}</span>
              <span style={{ color: "#a870f6" }}>·</span>
              <span>{paymentBadge}</span>
            </div>
          </div>
        </div>

        {/* Carte studio droite (Lecteur & Portail) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            width: "395px",
            height: "100%",
            position: "relative",
          }}
        >
          <div
            style={{
              width: "380px",
              height: "488px",
              borderRadius: "28px",
              backgroundColor: "#121722",
              backgroundImage:
                "linear-gradient(160deg, rgba(26, 33, 48, 0.96) 0%, rgba(10, 13, 20, 0.98) 100%)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "0 32px 72px rgba(0, 0, 0, 0.65)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "26px",
              position: "relative",
            }}
          >
            {/* En-tête studio épuré */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: "14px",
                borderBottom: "1px solid rgba(255, 255, 255, 0.10)",
              }}
            >
              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "12px",
                  fontWeight: 500,
                  letterSpacing: "0.10em",
                  textTransform: "uppercase",
                  color: "#a870f6",
                }}
              >
                {playerLabel}
              </span>
              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "rgba(244, 246, 250, 0.72)",
                }}
              >
                1080p HD
              </span>
            </div>

            {/* Emblème B central dans cadre d'aperçu */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "18px",
                height: "235px",
                borderRadius: "20px",
                backgroundColor: "rgba(10, 13, 20, 0.65)",
                backgroundImage:
                  "radial-gradient(circle at 50% 45%, rgba(145, 75, 241, 0.18) 0%, rgba(145, 75, 241, 0.04) 48%, transparent 74%)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <PortalMarkSvg size={114} idSuffix={`hero-${lang}`} />
              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "12px",
                  letterSpacing: "0.10em",
                  textTransform: "uppercase",
                  color: "rgba(244, 246, 250, 0.76)",
                }}
              >
                {t("catalogue.langues.ht", lang)} · MonCash &amp; NatCash
              </span>
            </div>

            {/* Barre de leçon en cours */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                padding: "16px",
                borderRadius: "16px",
                backgroundColor: "rgba(10, 13, 20, 0.80)",
                border: "1px solid rgba(255, 255, 255, 0.10)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    maxWidth: "240px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "999px",
                      backgroundColor: "#914bf1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
                      <path d="M1.5 1L9 6L1.5 11V1Z" fill="#FFFFFF" />
                    </svg>
                  </div>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#F4F6FA",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                  >
                    {lessonSample}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "BAYONDY Mono",
                    fontSize: "12px",
                    color: "#a870f6",
                  }}
                >
                  {lessonDuration}
                </span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: "6px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(244, 246, 250, 0.12)",
                  display: "flex",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: "68%",
                    height: "100%",
                    borderRadius: "999px",
                    backgroundImage:
                      "linear-gradient(90deg, #914bf1 0%, #FF9F7A 100%)",
                  }}
                />
              </div>

              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "11px",
                  color: "rgba(244, 246, 250, 0.65)",
                }}
              >
                {accessBadge}
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: OG_FONTS,
    }
  );
}

export async function renderCourseOgImage(options: {
  title: string;
  lang?: AppLang;
  coverUrl?: string | null;
  levelLabel?: string | null;
  durationText?: string | null;
  lessonsLabel?: string | null;
  priceLabel?: string | null;
}): Promise<ImageResponse> {
  const lang = options.lang ?? "fr";
  const displayTitle = truncateOgTitle(options.title, 66);
  const badge = t("seo.ogFormationBadge", lang);
  const slogan = t("accueil.slogan", lang);
  const { lead, accent } = splitSloganAccent(slogan);
  const safeCoverUri = await tryLoadSafeCoverDataUri(options.coverUrl);

  const specParts = [
    options.levelLabel?.trim(),
    options.durationText?.trim(),
    options.lessonsLabel?.trim(),
  ].filter((part): part is string => Boolean(part));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 60px",
          backgroundColor: "#0A0D14",
          backgroundImage:
            "radial-gradient(circle at 86% 22%, rgba(145, 75, 241, 0.22) 0%, rgba(145, 75, 241, 0.08) 38%, transparent 66%), radial-gradient(circle at 12% 92%, rgba(18, 23, 34, 0.85) 0%, transparent 64%)",
          fontFamily: "BAYONDY Sans",
          color: "#F4F6FA",
          position: "relative",
        }}
      >
        <ArchitecturalBackdrop idSuffix={`course-${lang}`} />

        {/* En-tête de marque */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <BrandTile size={52} idSuffix={`course-tile-${lang}`} />
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span
                style={{
                  fontSize: "21px",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: "#F4F6FA",
                }}
              >
                {SITE_NAME}
              </span>
              <div
                style={{
                  width: "1px",
                  height: "18px",
                  backgroundColor: "rgba(244, 246, 250, 0.22)",
                }}
              />
              <span
                style={{
                  fontFamily: "BAYONDY Mono",
                  fontSize: "13px",
                  fontWeight: 500,
                  letterSpacing: "0.10em",
                  textTransform: "uppercase",
                  color: "#a870f6",
                }}
              >
                {badge}
              </span>
            </div>
          </div>

          {options.priceLabel ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 20px",
                borderRadius: "12px",
                backgroundColor: "rgba(145, 75, 241, 0.14)",
                border: "1px solid rgba(255, 138, 96, 0.36)",
                color: "#FF9F7A",
                fontFamily: "BAYONDY Mono",
                fontSize: "16px",
                fontWeight: 500,
              }}
            >
              {options.priceLabel}
            </div>
          ) : null}
        </div>

        {/* Corps central : Titre formation + vignette de couverture cadrée */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "44px",
            width: "100%",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              width: safeCoverUri ? "640px" : "980px",
            }}
          >
            <div
              style={{
                fontSize: safeCoverUri ? "54px" : "62px",
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: "-0.028em",
                maxHeight: "196px",
                overflow: "hidden",
                color: "#F4F6FA",
              }}
            >
              {displayTitle}
            </div>

            {specParts.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontFamily: "BAYONDY Mono",
                  fontSize: "16px",
                  fontWeight: 500,
                  color: "rgba(244, 246, 250, 0.80)",
                }}
              >
                {specParts.map((part, idx) => (
                  <React.Fragment key={part}>
                    {idx > 0 ? (
                      <span style={{ color: "#a870f6" }}>·</span>
                    ) : null}
                    <span>{part}</span>
                  </React.Fragment>
                ))}
              </div>
            ) : null}

            <div
              style={{
                width: "88px",
                height: "4px",
                borderRadius: "999px",
                backgroundImage:
                  "linear-gradient(90deg, #914bf1 0%, #FF9F7A 100%)",
              }}
            />
          </div>

          {safeCoverUri ? (
            <div
              style={{
                width: "390px",
                height: "244px",
                borderRadius: "20px",
                overflow: "hidden",
                backgroundColor: "#121722",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                boxShadow: "0 24px 54px rgba(0, 0, 0, 0.65)",
                display: "flex",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeCoverUri}
                alt=""
                style={{
                  width: "390px",
                  height: "244px",
                  objectFit: "cover",
                }}
              />
            </div>
          ) : null}
        </div>

        {/* Pied de bannière */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "20px",
            borderTop: "1px solid rgba(244, 246, 250, 0.14)",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "8px",
              fontSize: "23px",
              fontWeight: 700,
              color: "rgba(244, 246, 250, 0.90)",
            }}
          >
            {lead ? <span>{lead}</span> : null}
            <span
              style={{
                fontFamily: "BAYONDY Serif",
                fontStyle: "italic",
                fontWeight: 400,
                color: "#a870f6",
                fontSize: "26px",
              }}
            >
              {accent}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <PortalMarkSvg size={30} idSuffix={`course-foot-${lang}`} />
            <span
              style={{
                fontFamily: "BAYONDY Mono",
                fontSize: "14px",
                color: "rgba(244, 246, 250, 0.72)",
                letterSpacing: "0.08em",
              }}
            >
              MonCash · NatCash · {t("catalogue.langues.ht", lang)}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: OG_FONTS,
    }
  );
}
