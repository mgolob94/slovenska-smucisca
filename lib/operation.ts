/** Današnje obratovanje iz pregleda smučišč na snezni-telefon.si. */
export const SOURCE_URL = "https://snezni-telefon.si";

/** Naš slug → stran na Snežnem telefonu. Pri Kobli obratuje samo Kozji hrbet, pri Kaninu velja za slovensko stran. */
export const SOURCE_SLUGS: Record<string, string> = {
  "mariborsko-pohorje": "mariborsko-pohorje", kanin: "kanin", "kranjska-gora": "kranjska-gora", krvavec: "krvavec", vogel: "vogel", golte: "golte",
  rogla: "rogla", cerkno: "cerkno", kobla: "kozji-hrbet", kope: "kope", "stari-vrh": "stari-vrh", gace: "sc-gace", "soriska-planina": "soriska-planina",
  "velika-planina": "velika-planina", "straza-bled": "straza-bled", "celjska-koca": "celjska-koca",
};

type Count = { open: number; total: number };
/** hours je null, ko vir javi, da smučišče trenutno ne obratuje. */
export type Operation = { hours: string | null; lifts: Count | null; pistes: Count | null };
export type OperationReport = { checkedAt: string; resorts: Record<string, Operation> };

const text = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();

function counter(card: string, label: string): Count | null {
  const m = card.match(new RegExp(`(\\d+)\\s*/\\s*(\\d+)\\s*${label}`, "i"));
  return m && { open: Number(m[1]), total: Number(m[2]) };
}

/** Vsaka kartica je ena povezava na stran smučišča. Kartice, ki je ne razumemo zanesljivo, ne vrnemo. */
export function parseOperation(html: string): Record<string, Operation> {
  const cards = new Map<string, string>();
  for (const [, link, body] of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/g)) {
    const card = text(body);
    if (/naprave/i.test(card)) cards.set(link.replace(/[?#].*$/, "").replace(/\/$/, "").split("/").pop() ?? "", card);
  }
  const resorts: Record<string, Operation> = {};
  for (const [slug, source] of Object.entries(SOURCE_SLUGS)) {
    const card = cards.get(source);
    if (!card) continue;
    const today = card.match(/danes\s*(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/i);
    const lifts = counter(card, "naprave");
    if (/ne obratuje/i.test(card)) resorts[slug] = { hours: null, lifts, pistes: null };
    // Ure brez števila naprav so lahko poletna ali druga ponudba, zato jih ne štejemo za smučanje.
    else if (today && lifts?.open) resorts[slug] = { hours: `${today[1]}–${today[2]}`, lifts, pistes: counter(card, "proge") };
  }
  return resorts;
}

const FRESH = 30 * 60_000;
const RETRY = 5 * 60_000;
const day = (time: number) => new Intl.DateTimeFormat("sl-SI", { timeZone: "Europe/Ljubljana", dateStyle: "short" }).format(time);

let report: OperationReport | null = null;
let nextFetch = 0;
let pending: Promise<void> | null = null;

async function refresh() {
  try {
    const response = await fetch(`${SOURCE_URL}/smucisca`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Snežni telefon: ${response.status}`);
    const resorts = parseOperation(await response.text());
    if (!Object.keys(resorts).length) throw new Error("Snežni telefon: kartic smučišč ni bilo mogoče prebrati");
    report = { checkedAt: new Date().toISOString(), resorts };
    nextFetch = Date.now() + FRESH;
  } catch (error) {
    console.error(error);
    nextFetch = Date.now() + RETRY;
  }
}

/** Vir vprašamo največ enkrat na pol ure za vse obiskovalce. Včerajšnjih ali več kot 2 uri starih podatkov ne vračamo. */
export async function getOperation(): Promise<OperationReport | null> {
  if (Date.now() >= nextFetch) await (pending ??= refresh().finally(() => (pending = null)));
  if (!report) return null;
  const checked = Date.parse(report.checkedAt);
  return Date.now() - checked < 2 * 3_600_000 && day(checked) === day(Date.now()) ? report : null;
}
