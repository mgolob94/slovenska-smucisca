import type { Metadata } from "next";
import { count, fmt, LIFTS } from "./format";
import type { ResortDetails } from "./resorts";
import { absolute, DATA_DATE, SITE_NAME, SITE_URL } from "./site";

type PageMeta = { title: string; description: string; path: string; image: string; imageAlt: string };

export function pageMetadata({ title, description, path, image, imageAlt }: PageMeta): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "sl_SI", siteName: SITE_NAME, url: path, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export const resortTitle = (r: ResortDetails) => `Smučišče ${r.name}: 3D zemljevid prog in žičnic`;

export const resortDescription = (r: ResortDetails) =>
  `3D zemljevid smučišča ${r.name}: ${count(r.lifts, LIFTS)}${r.pisteKm ? `, ${fmt(r.pisteKm)} km vrisanih prog` : ""}, od ${r.bottomM} do ${r.topM} m. Oglej si potek, dolžino in težavnost prog.`;

const website = { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "sl" };

export const homeJsonLd = (resorts: ResortDetails[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    website,
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/#page`,
      url: `${SITE_URL}/`,
      name: "3D zemljevid slovenskih smučišč",
      isPartOf: { "@id": website["@id"] },
      inLanguage: "sl",
      dateModified: DATA_DATE,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: resorts.length,
        itemListElement: resorts.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: absolute(`/${r.slug}`) })),
      },
    },
  ],
});

export function resortJsonLd(r: ResortDetails) {
  const url = absolute(`/${r.slug}`);
  const { lat, lon, website: official } = r.details;
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: resortTitle(r),
        description: resortDescription(r),
        inLanguage: "sl",
        dateModified: DATA_DATE,
        isPartOf: { "@id": website["@id"] },
        primaryImageOfPage: { "@type": "ImageObject", url: absolute(`/images/${r.slug}.jpg`), width: 1200, height: 630 },
        about: { "@id": `${url}#resort` },
      },
      {
        // Kraj, o katerem stran govori; stran ni uradna predstavitev smučišča.
        "@type": "Place",
        "@id": `${url}#resort`,
        name: `Smučišče ${r.name}`,
        geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lon },
        ...(official ? { sameAs: [official] } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Slovenska smučišča", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: r.name, item: url },
        ],
      },
    ],
  };
}
