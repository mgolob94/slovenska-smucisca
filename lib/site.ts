import type { Locale } from "./i18n";

/** Javni naslov strani; uporabljajo ga canonical, hreflang, sitemap in slike za deljenje. */
export const SITE_URL = "https://smucisca.marcelgolob.com";
export const SITE_NAME: Record<Locale, string> = { sl: "Slovenska smučišča 3D", en: "Slovenia Ski Resorts 3D" };
/** Datum zadnje obdelave podatkov; posodobi ob novem izvozu. */
export const DATA_DATE = "2026-12-25";

export const absolute = (path: string) => new URL(path, SITE_URL).toString();
