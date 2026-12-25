import details from "./details.json";
import index from "./resorts.json";
import type { Difficulty } from "./pistes";

export type PisteInfo = { name: string | null; difficulty: Difficulty | null; length: number; top: number; bottom: number; lit: boolean };
export type LiftInfo = {
  name: string | null; type: string; length: number; bottom: number; top: number;
  seats: number | null; capacity: number | null; year: number | null;
};
type Details = {
  municipality: string; range: string; website: string | null; lat: number; lon: number;
  pistes: PisteInfo[]; lifts: LiftInfo[]; peaks: { name: string; altitude: number }[];
};
export type Resort = { slug: string; name: string; pisteKm: number; lifts: number; topM: number; bottomM: number };
export type ResortDetails = Resort & { details: Details };

const byslug = details as unknown as Record<string, Details>;

export const resorts: ResortDetails[] = index.map((r) => {
  const d = byslug[r.s];
  return {
    slug: r.s,
    name: r.n.replace(" (opuščeno)", ""),
    pisteKm: r.km,
    lifts: d.lifts.length,
    topM: Math.max(...[...d.lifts, ...d.pistes].map((x) => x.top)),
    bottomM: Math.min(...[...d.lifts, ...d.pistes].map((x) => x.bottom)),
    details: d,
  };
});

export const getResort = (slug: string) => resorts.find((r) => r.slug === slug);

function distanceKm(a: Details, b: Details) {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return Math.hypot(x, (b.lat - a.lat) * rad) * 6371;
}

export const nearby = (resort: ResortDetails, count = 4) =>
  resorts
    .filter((r) => r.slug !== resort.slug)
    .map((r) => ({ resort: r, km: Math.round(distanceKm(resort.details, r.details)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
