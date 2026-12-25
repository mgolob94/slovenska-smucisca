import type { Locale } from "./i18n";

/** Vercel poda domeno produkcije, tudi lastno, ko jo dodaš. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "slovenska-smucisca.vercel.app";

export const SITE_URL = `https://${host}`;
export const SITE_NAME: Record<Locale, string> = { sl: "Slovenska smučišča 3D", en: "Slovenia Ski Resorts 3D" };
/** Datum zadnje obdelave podatkov; posodobi ob novem izvozu. */
export const DATA_DATE = "2026-12-25";

export const absolute = (path: string) => new URL(path, SITE_URL).toString();
