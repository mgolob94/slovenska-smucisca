import data from "./resorts.json";

export type Resort = { slug: string; name: string; pisteKm: number; lifts: number; topM: number; bottomM: number };

export const resorts: Resort[] = data.map((r) => ({
  slug: r.s,
  name: r.n,
  pisteKm: r.km,
  lifts: r.lifts,
  topM: r.top,
  bottomM: r.bot,
}));

export const getResort = (slug: string) => resorts.find((r) => r.slug === slug);
