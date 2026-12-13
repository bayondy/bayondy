import type { MetadataRoute } from "next";
import { isValidCoverUrl } from "@/lib/admin/cover";
import { getPublishedCourses } from "@/lib/courses/queries";
import { LEGAL_DRAFT } from "@/lib/legal/config";
import { getSiteUrl } from "@/lib/site";

function buildBilingualEntries(
  siteUrl: string,
  basePath: string,
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>,
  priority: number,
  options?: {
    lastModified?: Date;
    frImages?: string[];
    htImages?: string[];
  }
): MetadataRoute.Sitemap {
  const frUrl = `${siteUrl}${basePath === "/" ? "/" : basePath}`;
  const htUrl = `${siteUrl}${basePath === "/" ? "/ht" : `/ht${basePath}`}`;
  const languages = {
    fr: frUrl,
    ht: htUrl,
    "x-default": frUrl,
  };
  const lastModified = options?.lastModified ?? new Date();
  const frImages =
    options?.frImages && options.frImages.length > 0
      ? options.frImages
      : undefined;
  const htImages =
    options?.htImages && options.htImages.length > 0
      ? options.htImages
      : undefined;

  return [
    {
      url: frUrl,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(frImages ? { images: frImages } : {}),
    },
    {
      url: htUrl,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(htImages ? { images: htImages } : {}),
    },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const courses = await getPublishedCourses();

  const latestCourseDate = courses.reduce<Date | null>((latest, course) => {
    if (!course.updatedAt) return latest;
    const parsed = new Date(course.updatedAt);
    if (Number.isNaN(parsed.getTime())) return latest;
    return !latest || parsed > latest ? parsed : latest;
  }, null);

  const catalogLastModified = latestCourseDate ?? now;

  const staticRoutes: MetadataRoute.Sitemap = [
    ...buildBilingualEntries(siteUrl, "/", "weekly", 1.0, {
      lastModified: catalogLastModified,
      frImages: [`${siteUrl}/opengraph-image`],
      htImages: [`${siteUrl}/ht/opengraph-image`],
    }),
    ...buildBilingualEntries(siteUrl, "/formations", "weekly", 0.9, {
      lastModified: catalogLastModified,
      frImages: [`${siteUrl}/fr/opengraph-image`],
      htImages: [`${siteUrl}/ht/opengraph-image`],
    }),
    ...buildBilingualEntries(siteUrl, "/faq", "monthly", 0.7, {
      lastModified: now,
    }),
    ...buildBilingualEntries(siteUrl, "/a-propos", "monthly", 0.7, {
      lastModified: now,
    }),
    ...buildBilingualEntries(siteUrl, "/contact", "monthly", 0.7, {
      lastModified: now,
    }),
    ...(LEGAL_DRAFT
      ? []
      : [
          ...buildBilingualEntries(siteUrl, "/conditions", "yearly", 0.3, {
            lastModified: now,
          }),
          ...buildBilingualEntries(siteUrl, "/confidentialite", "yearly", 0.3, {
            lastModified: now,
          }),
        ]),
  ];

  const courseRoutes: MetadataRoute.Sitemap = courses
    .filter((course) => Boolean(course.slug))
    .flatMap((course) => {
      const parsedDate = course.updatedAt ? new Date(course.updatedAt) : null;
      const lastModified =
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : now;
      const coverImages =
        isValidCoverUrl(course.coverUrl) && course.coverUrl?.startsWith("https://")
          ? [course.coverUrl]
          : [];

      return buildBilingualEntries(
        siteUrl,
        `/formations/${course.slug}`,
        "weekly",
        0.85,
        {
          lastModified,
          frImages: [
            ...coverImages,
            `${siteUrl}/fr/formations/${course.slug}/opengraph-image`,
          ],
          htImages: [
            ...coverImages,
            `${siteUrl}/ht/formations/${course.slug}/opengraph-image`,
          ],
        }
      );
    });

  return [...staticRoutes, ...courseRoutes];
}
