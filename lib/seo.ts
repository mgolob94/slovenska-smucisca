import type { Metadata } from "next";
import { fmt, href, liftCount, LOCALES, type Locale } from "./i18n";
import type { ResortDetails } from "./resorts";
import { absolute, DATA_DATE, SITE_NAME, SITE_URL } from "./site";

/** Obe jezikovni različici strani za hreflang; angleška je privzeta za ostale jezike. */
export const languages = (slug?: string, url: (path: string) => string = (p) => p) => ({
  ...Object.fromEntries(LOCALES.map((l) => [l, url(href(l, slug))])),
  "x-default": url(href("en", slug)),
});

type PageMeta = { locale: Locale; slug?: string; title: string; description: string; imageAlt: string };

function pageMetadata({ locale, slug, title, description, imageAlt }: PageMeta): Metadata {
  const url = href(locale, slug);
  const images = [{ url: `/og/${locale === "en" ? "en/" : ""}${slug ?? "home"}.jpg`, width: 1200, height: 630, alt: imageAlt }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: languages(slug) },
    openGraph: {
      type: "website", locale: locale === "en" ? "en_GB" : "sl_SI", alternateLocale: locale === "en" ? "sl_SI" : "en_GB",
      siteName: SITE_NAME[locale], url, title, description, images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const HOME_NAME: Record<Locale, string> = { sl: "3D zemljevid slovenskih smučišč", en: "3D map of ski resorts in Slovenia" };

export const homeMetadata = (locale: Locale, count: number) =>
  pageMetadata({
    locale,
    imageAlt: HOME_NAME[locale],
    ...(locale === "en"
      ? {
          title: "Ski resorts in Slovenia: 3D piste and lift map",
          description: `Explore ${count} ski resorts in Slovenia on a 3D map with real terrain. Compare pistes, difficulty, lifts and altitude, and take a virtual ride down the slopes.`,
        }
      : {
          title: "Slovenska smučišča: 3D zemljevid prog in žičnic",
          description: `3D zemljevid ${count} slovenskih smučišč s pravim reliefom. Primerjaj proge, težavnost, žičnice in višino ter se virtualno zapelji po progi.`,
        }),
  });

const resortTitle = (r: ResortDetails, locale: Locale) =>
  locale === "en" ? `${r.name} ski resort: 3D piste and lift map` : `Smučišče ${r.name}: 3D zemljevid prog in žičnic`;

function resortDescription(r: ResortDetails, locale: Locale) {
  const lifts = liftCount(locale, r.lifts);
  const km = fmt(locale, r.pisteKm);
  return locale === "en"
    ? `3D ski map of ${r.name}, Slovenia: ${lifts}${r.pisteKm ? `, ${km} km of mapped pistes` : ""}, from ${r.bottomM} to ${r.topM} m. See the route, length and difficulty of each slope.`
    : `3D zemljevid smučišča ${r.name}: ${lifts}${r.pisteKm ? `, ${km} km vrisanih prog` : ""}, od ${r.bottomM} do ${r.topM} m. Oglej si potek, dolžino in težavnost prog.`;
}

export const resortMetadata = (r: ResortDetails, locale: Locale) =>
  pageMetadata({
    locale,
    slug: r.slug,
    title: resortTitle(r, locale),
    description: resortDescription(r, locale),
    imageAlt: locale === "en" ? `3D map of ${r.name} ski resort` : `3D zemljevid smučišča ${r.name}`,
  });

const website = (locale: Locale) => {
  const url = absolute(href(locale));
  return { "@type": "WebSite", "@id": `${url}#website`, name: SITE_NAME[locale], url, inLanguage: locale };
};

export function homeJsonLd(resorts: ResortDetails[], locale: Locale) {
  const site = website(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      site,
      {
        "@type": "CollectionPage",
        "@id": `${site.url}#page`,
        url: site.url,
        name: HOME_NAME[locale],
        isPartOf: { "@id": site["@id"] },
        inLanguage: locale,
        dateModified: DATA_DATE,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: resorts.length,
          itemListElement: resorts.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: absolute(href(locale, r.slug)) })),
        },
      },
    ],
  };
}

export function resortJsonLd(r: ResortDetails, locale: Locale) {
  const site = website(locale);
  const url = absolute(href(locale, r.slug));
  const { lat, lon, website: official } = r.details;
  return {
    "@context": "https://schema.org",
    "@graph": [
      site,
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: resortTitle(r, locale),
        description: resortDescription(r, locale),
        inLanguage: locale,
        dateModified: DATA_DATE,
        isPartOf: { "@id": site["@id"] },
        primaryImageOfPage: { "@type": "ImageObject", url: absolute(`/images/${r.slug}.jpg`), width: 1200, height: 630 },
        about: { "@id": `${url}#resort` },
      },
      {
        // Kraj, o katerem stran govori; stran ni uradna predstavitev smučišča.
        "@type": "Place",
        "@id": `${url}#resort`,
        name: locale === "en" ? `${r.name} ski resort` : `Smučišče ${r.name}`,
        geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lon },
        ...(official ? { sameAs: [official] } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: locale === "en" ? "Ski resorts in Slovenia" : "Slovenska smučišča", item: site.url },
          { "@type": "ListItem", position: 2, name: r.name, item: url },
        ],
      },
    ],
  };
}
