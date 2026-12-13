import { getPublishedCourses } from "@/lib/courses/queries";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { formatDuration } from "@/lib/courses/format";
import { LEGAL_DRAFT } from "@/lib/legal/config";
import { formatMonCashAmountHTG } from "@/lib/moncash/buttonDisplay";
import { t } from "@/lib/i18n";
import {
  getSiteUrl,
  SITE_ALTERNATE_NAMES,
  SITE_NAME,
  SITE_SOCIAL_LINKS,
} from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();
  const courses = await getPublishedCourses();

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> ${t("seo.llmsResume", "fr")}`,
    "",
    "## Platform Overview",
    `- Official name: ${SITE_NAME}`,
    ...(SITE_ALTERNATE_NAMES.length > 0
      ? [`- Alternate names: ${SITE_ALTERNATE_NAMES.join(", ")}`]
      : []),
    "- Founder: Bayondy Edouard (Web developer & educator based in Haiti)",
    "- Interface languages: French (`fr`, default at `/`), Haitian Creole (`ht`, at `/ht`)",
    "- Course instruction language: Haitian Creole (`ht`)",
    "- Payment methods: MonCash (live, instant automatic access in HTG), NatCash (coming soon)",
    "- Device focus: Mobile-first video streaming optimized for smartphones and varying connections",
    "- Support: WhatsApp +509 3813 3150",
    `- Canonical Base URL: ${siteUrl}`,
    `- Sitemap: ${siteUrl}/sitemap.xml`,
    `- Robots: ${siteUrl}/robots.txt`,
    "",
    "## Public Pages (French — Default)",
    `- [Accueil](${siteUrl}/): ${t("seo.titreAccueil", "fr")}`,
    `- [Catalogue des formations](${siteUrl}/formations): ${t("catalogue.metaDescription", "fr")}`,
    `- [FAQ](${siteUrl}/faq): ${t("faqPage.metaDescription", "fr")}`,
    `- [À propos](${siteUrl}/a-propos): ${t("apropos.metaDescription", "fr")}`,
    `- [Contact](${siteUrl}/contact): ${t("contact.metaDescription", "fr")}`,
    ...(LEGAL_DRAFT
      ? []
      : [
          `- [Conditions d'utilisation](${siteUrl}/conditions): ${t("conditions.sousTitre", "fr")}`,
          `- [Politique de confidentialité](${siteUrl}/confidentialite): ${t("confidentialite.sousTitre", "fr")}`,
        ]),
    "",
    "## Paj piblik (Kreyòl ayisyen)",
    `- [Akèy](${siteUrl}/ht): ${t("seo.titreAccueil", "kr")}`,
    `- [Katalòg fòmasyon](${siteUrl}/ht/formations): ${t("catalogue.metaDescription", "kr")}`,
    `- [FAQ](${siteUrl}/ht/faq): ${t("faqPage.metaDescription", "kr")}`,
    `- [Konsènan](${siteUrl}/ht/a-propos): ${t("apropos.metaDescription", "kr")}`,
    `- [Kontak](${siteUrl}/ht/contact): ${t("contact.metaDescription", "kr")}`,
    ...(LEGAL_DRAFT
      ? []
      : [
          `- [Kondisyon itilizasyon](${siteUrl}/ht/conditions): ${t("conditions.sousTitre", "kr")}`,
          `- [Politik konfidansyalite](${siteUrl}/ht/confidentialite): ${t("confidentialite.sousTitre", "kr")}`,
        ]),
  ];

  if (courses.length > 0) {
    lines.push("", "## Published Courses");
    for (const course of courses) {
      if (!course.slug) continue;
      const summary = extractCourseExcerpt(
        course.shortDescription,
        course.description,
        220
      );
      const level = course.level
        ? t(`catalogue.niveaux.${course.level}`, "fr")
        : null;
      const duration = formatDuration(course.durationMinutes);
      const modulesCount = Array.isArray(course.syllabus)
        ? course.syllabus.length
        : 0;
      const htgPrice = formatMonCashAmountHTG(course.priceHTG);
      const usdPrice =
        typeof course.priceUSD === "number" && course.priceUSD > 0
          ? `$${Math.round(course.priceUSD)} USD`
          : null;
      const priceStr = [htgPrice, usdPrice].filter(Boolean).join(" / ");
      const meta = [
        level,
        duration,
        modulesCount > 0 ? `${modulesCount} modules` : null,
        course.lessonsCount > 0 ? `${course.lessonsCount} leçons` : null,
        priceStr || null,
      ]
        .filter(Boolean)
        .join(" · ");

      lines.push(
        `- [${course.title}](${siteUrl}/formations/${course.slug}) ([Kreyòl](${siteUrl}/ht/formations/${course.slug}))${meta ? ` — ${meta}` : ""}${summary ? `: ${summary}` : ""}`
      );
    }
  } else {
    lines.push(
      "",
      "## Published Courses",
      `- Catalog is available at ${siteUrl}/formations (new courses published via admin studio).`
    );
  }

  lines.push(
    "",
    "## Key Questions & Answers (FAQ)",
    `- **${t("faq.q1", "fr")}** ${t("faq.r1", "fr")}`,
    `- **${t("faq.q2", "fr")}** ${t("faq.r2", "fr")}`,
    `- **${t("faq.q3", "fr")}** ${t("faq.r3", "fr")}`,
    `- **${t("faq.q4", "fr")}** ${t("faq.r4", "fr")}`,
    `- **${t("faq.q5", "fr")}** ${t("faq.r5", "fr")}`,
    "",
    "## Official Links",
    `- Portfolio (Bayondy Edouard): https://bayondy.web.app/`,
    ...SITE_SOCIAL_LINKS.map((item) => `- ${item.id}: ${item.href}`)
  );

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
