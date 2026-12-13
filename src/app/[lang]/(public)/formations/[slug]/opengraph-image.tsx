import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { formatDuration } from "@/lib/courses/format";
import { formatMonCashAmountHTG } from "@/lib/moncash/buttonDisplay";
import { t } from "@/lib/i18n";
import { routeLangToAppLang } from "@/lib/i18n/config";
import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderCourseOgImage,
  renderDefaultOgImage,
} from "@/lib/og/renderOgImage";

export const alt = t("seo.ogAlt", "fr");
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function CourseOpenGraphImage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const appLang = routeLangToAppLang(rawLang) ?? "fr";
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    return renderDefaultOgImage(appLang);
  }

  const levelLabel = course.level
    ? t(`catalogue.niveaux.${course.level}`, appLang)
    : null;
  const durationText = formatDuration(course.durationMinutes);
  const lessonsLabel =
    course.lessonsCount > 0
      ? `${course.lessonsCount} ${
          course.lessonsCount > 1
            ? t("catalogue.lecons", appLang)
            : t("catalogue.leconSingulier", appLang)
        }`
      : null;
  const htgLabel = formatMonCashAmountHTG(course.priceHTG);
  const priceLabel =
    htgLabel ??
    (typeof course.priceUSD === "number" && course.priceUSD > 0
      ? `$${Math.round(course.priceUSD)} USD`
      : null);

  return renderCourseOgImage({
    title: course.title,
    lang: appLang,
    coverUrl: course.coverUrl,
    levelLabel,
    durationText,
    lessonsLabel,
    priceLabel,
  });
}
