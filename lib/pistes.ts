import { VIEWER, type Locale } from "./i18n";

export type Difficulty = "novice" | "easy" | "intermediate" | "advanced" | "expert" | "freeride";
export type Vec3 = [x: number, y: number, z: number];
/** Odsek, kot je vrisan v OpenStreetMap; opuščeni so izločeni. */
export type Piste = { d: Difficulty | null; p: Vec3[] };
/** Cela proga za spust: odseki iz OpenStreetMap so povezani od vrha do dna. Neimenovana ima številko `i`, enako na seznamu in zemljevidu. */
export type Ride = Piste & { n: string | null; i?: number; l: number };

/** Vsebina public/data/<slug>.json. Metri; x = vzhod, y = nadmorska višina, z = jug. */
export type ResortData = {
  size: [width: number, depth: number];
  n: [columns: number, rows: number];
  min: number;
  max: number;
  pistes: Piste[];
  rides: Ride[];
  lifts: { n: string | null; t: string; o: string | null; l: number; p: Vec3[]; y: Vec3[] }[];
  /** [višina tal, višina stavbe, x0, z0, x1, z1 ...] */
  b: [base: number, height: number, outline: number[]][];
  peaks: [name: string, position: Vec3][];
};

const COLORS: Record<Difficulty, string> = {
  novice: "#2f9e4f",
  easy: "#1f6fe0",
  intermediate: "#d92b2b",
  advanced: "#151515",
  expert: "#151515",
  freeride: "#e08a10",
};

export const pisteName = (name: string | null, number: number | null | undefined, locale: Locale) => name ?? `${VIEWER[locale].unnamed} ${number}`;
export const pisteColor = (d: Piste["d"]) => (d ? COLORS[d] : undefined) ?? "#7a3fa0";
