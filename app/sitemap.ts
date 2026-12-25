import type { MetadataRoute } from "next";
import { href, LOCALES } from "@/lib/i18n";
import { getResorts } from "@/lib/resorts";
import { languages } from "@/lib/seo";
import { absolute, DATA_DATE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [undefined, ...getResorts("sl").map((r) => r.slug)];
  return LOCALES.flatMap((locale) =>
    pages.map((slug) => ({
      url: absolute(href(locale, slug)),
      lastModified: DATA_DATE,
      alternates: { languages: languages(slug, absolute) },
      images: [absolute(`/images/${slug ?? "hero"}.jpg`)],
    })),
  );
}
