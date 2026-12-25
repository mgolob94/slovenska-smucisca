import details from "./details.json";
import index from "./resorts.json";
import type { Locale } from "./i18n";
import type { Difficulty } from "./pistes";

export type PisteInfo = { name: string | null; number: number | null; difficulty: Difficulty | null; length: number; top: number; bottom: number; lit: boolean };
export type LiftInfo = {
  name: string | null; type: string; length: number; bottom: number; top: number;
  seats: number | null; capacity: number | null; year: number | null;
};
type Details = {
  municipality: string; range: string; website: string | null; lat: number; lon: number;
  /** Proge za spust; difficultyKm in range_m veljata za vse vrisane odseke. */
  pistes: PisteInfo[]; difficultyKm: [Difficulty | null, number][]; range_m: [bottom: number, top: number] | null; lifts: LiftInfo[]; peaks: { name: string; altitude: number }[];
};
export type Resort = { slug: string; name: string; pisteKm: number; lifts: number; topM: number; bottomM: number };
export type ResortDetails = Resort & { details: Details };

const byslug = details as unknown as Record<string, Details>;

const resorts: ResortDetails[] = index.map((r) => {
  const d = byslug[r.s];
  return {
    slug: r.s,
    name: r.n.replace(" (opuščeno)", ""),
    pisteKm: r.km,
    lifts: d.lifts.length,
    topM: Math.max(...d.lifts.map((l) => l.top), d.range_m?.[1] ?? 0),
    bottomM: Math.min(...d.lifts.map((l) => l.bottom), d.range_m?.[0] ?? Infinity),
    details: d,
  };
});

const NAMES_EN: Record<string, string> = { "kranjska-gora": "Kranjska Gora and Planica" };
const resortsEn = resorts.map((r) => ({ ...r, name: NAMES_EN[r.slug] ?? r.name }));

export const getResorts = (locale: Locale) => (locale === "en" ? resortsEn : resorts);
export const getResort = (slug: string, locale: Locale) => getResorts(locale).find((r) => r.slug === slug);

type Point = Pick<Details, "lat" | "lon">;
export function distanceKm(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return Math.hypot(x, (b.lat - a.lat) * rad) * 6371;
}

export const nearby = (resort: ResortDetails, locale: Locale, count = 4) =>
  getResorts(locale)
    .filter((r) => r.slug !== resort.slug)
    .map((r) => ({ resort: r, km: Math.round(distanceKm(resort.details, r.details)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
