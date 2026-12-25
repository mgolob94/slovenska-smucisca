import type { Difficulty } from "./pistes";

export const LOCALES = ["sl", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const href = (locale: Locale, slug = "") => `${locale === "en" ? "/en" : ""}${slug ? `/${slug}` : ""}` || "/";

const TAG: Record<Locale, string> = { sl: "sl-SI", en: "en-GB" };
export const fmt = (locale: Locale, n: number) => new Intl.NumberFormat(TAG[locale], { maximumFractionDigits: 1 }).format(n);

type Forms = { one: string; two: string; few: string; other: string };
const LIFTS: Record<Locale, Forms> = {
  sl: { one: "žičniška naprava", two: "žičniški napravi", few: "žičniške naprave", other: "žičniških naprav" },
  en: { one: "lift", two: "lifts", few: "lifts", other: "lifts" },
};
export function liftCount(locale: Locale, n: number) {
  const form = new Intl.PluralRules(TAG[locale]).select(n) as keyof Forms;
  return `${fmt(locale, n)} ${LIFTS[locale][form] ?? LIFTS[locale].other}`;
}

const DRAG = { sl: "vlečnica", en: "drag lift" };
const LIFT_TYPES: Record<string, Record<Locale, string>> = {
  chair_lift: { sl: "sedežnica", en: "chairlift" },
  gondola: { sl: "kabinska žičnica", en: "gondola" },
  cable_car: { sl: "nihalka", en: "cable car" },
  magic_carpet: { sl: "tekoči trak", en: "magic carpet" },
  "t-bar": DRAG, drag_lift: DRAG, platter: DRAG, "j-bar": DRAG, rope_tow: DRAG,
};
export const liftType = (locale: Locale, type: string) => LIFT_TYPES[type]?.[locale] ?? (locale === "en" ? "lift" : "žičnica");

const DIFFICULTIES: Record<Difficulty | "none", Record<Locale, string>> = {
  novice: { sl: "zelo lahka", en: "beginner" },
  easy: { sl: "lahka", en: "easy" },
  intermediate: { sl: "srednja", en: "intermediate" },
  advanced: { sl: "težka", en: "advanced" },
  expert: { sl: "zelo težka", en: "expert" },
  freeride: { sl: "prosta vožnja", en: "freeride" },
  none: { sl: "brez oznake", en: "not graded" },
};
export const difficultyName = (locale: Locale, d: Difficulty | null) => DIFFICULTIES[d ?? "none"][locale];

const RANGES_EN: Record<string, string> = {
  "Julijske Alpe": "Julian Alps", "Kamniško-Savinjske Alpe": "Kamnik–Savinja Alps", Karavanke: "Karawanks", Pohorje: "Pohorje hills",
  "Škofjeloško hribovje": "Škofja Loka Hills", "Cerkljansko hribovje": "Cerkno Hills", "Posavsko hribovje": "Sava Hills",
};
export const rangeName = (locale: Locale, range: string) => (locale === "en" ? RANGES_EN[range] : undefined) ?? range;

/** Besedila 3D pregledovalnika; samo podatki, ker jih uporablja odjemalec. */
export const VIEWER = {
  sl: {
    all: "Slovenska smučišča", resort: "Smučišče", map: "3D zemljevid", satellite: "Satelit", trees: "Drevesa", pistes: "Proge",
    to: "do", mapped: "km vrisanih prog", lifts: "naprav", unnamed: "Neimenovana proga", pick: "Izberi progo za spust. Ime ali črka je tudi na zemljevidu.",
    none: "Za to smučišče v OpenStreetMap ni vrisanih prog.", loading: "Nalagam teren …", failed: "Terena ni bilo mogoče naložiti.",
    retry: "Poskusi znova", end: "Končaj", terrain: "Teren", via: "prek", credits: "Proge, žičnice", satelliteCredit: "Satelit",
  },
  en: {
    all: "Ski resorts in Slovenia", resort: "Ski resort", map: "3D map", satellite: "Satellite", trees: "Trees", pistes: "Pistes",
    to: "to", mapped: "km of mapped pistes", lifts: "lifts", unnamed: "Unnamed piste", pick: "Pick a piste to ride down. Its name or letter is also on the map.",
    none: "OpenStreetMap has no pistes for this resort.", loading: "Loading terrain…", failed: "The terrain could not be loaded.",
    retry: "Try again", end: "Stop", terrain: "Terrain", via: "via", credits: "Pistes, lifts", satelliteCredit: "Satellite",
  },
} satisfies Record<Locale, Record<string, string>>;
