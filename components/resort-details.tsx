import Link from "next/link";
import { ResortIntro } from "@/components/resort-intro";
import { difficultyName, fmt as format, href, liftType, type Locale } from "@/lib/i18n";
import { pisteColor, type Difficulty } from "@/lib/pistes";
import { distanceKm, nearby, type ResortDetails } from "@/lib/resorts";

const TEXT = {
  sl: {
    data: (n: string) => `Podatki o smučišču ${n}`, path: "Pot", all: "Slovenska smučišča",
    top: "Najvišja točka", bottom: "Najnižja točka", drop: "Višinska razlika", mapped: "Vrisane proge", unknown: "ni podatka",
    pistes: (n: string) => `Smučarske proge: ${n}`, pistesCaption: (n: string) => `Proge smučišča ${n} z dolžino, višinsko razliko in povprečnim naklonom`,
    piste: "Proga", difficulty: "Težavnost", length: "Dolžina", slope: "Povprečni naklon", unnamed: "Neimenovan odsek", lit: "osvetljena",
    lifts: (n: string) => `Žičnice in vlečnice: ${n}`, liftsCaption: (n: string) => `Žičniške naprave smučišča ${n}`,
    lift: "Naprava", type: "Vrsta", altitude: "Višina", seats: "Oseb na enoto", capacity: "Oseb na uro", year: "Leto", unnamedLift: "Neimenovana naprava",
    peaks: "Vrhovi v okolici", nearby: "Bližnja smučišča", away: "km zračne razdalje", source: "Od kod so podatki",
  },
  en: {
    data: (n: string) => `${n} at a glance`, path: "Breadcrumb", all: "Ski resorts in Slovenia",
    top: "Highest point", bottom: "Lowest point", drop: "Vertical drop", mapped: "Mapped pistes", unknown: "no data",
    pistes: (n: string) => `${n} pistes`, pistesCaption: (n: string) => `Pistes at ${n} with length, vertical drop and average gradient`,
    piste: "Piste", difficulty: "Difficulty", length: "Length", slope: "Average gradient", unnamed: "Unnamed section", lit: "floodlit",
    lifts: (n: string) => `${n} ski lifts`, liftsCaption: (n: string) => `Ski lifts at ${n}`,
    lift: "Lift", type: "Type", altitude: "Altitude", seats: "People per carrier", capacity: "People per hour", year: "Year", unnamedLift: "Unnamed lift",
    peaks: "Peaks nearby", nearby: "Other ski resorts nearby", away: "km in a straight line", source: "Where the data comes from",
  },
};

const LJUBLJANA = { lat: 46.0511, lon: 14.5058 };
const LJUBLJANA_AIRPORT = { lat: 46.2237, lon: 14.4576 };

const ORDER: (Difficulty | null)[] = ["novice", "easy", "intermediate", "advanced", "expert", "freeride", null];
const cell = "py-2.5 pr-4 text-left align-top";
const num = `${cell} whitespace-nowrap tabular-nums`;

export function ResortDetailsSection({ locale, resort }: { locale: Locale; resort: ResortDetails }) {
  const t = TEXT[locale];
  const fmt = (n: number) => format(locale, n);
  const label = (d: Difficulty | null) => difficultyName(locale, d);
  const { details: d, name } = resort;
  const byDifficulty = ORDER.map((key) => ({
    key,
    length: d.pistes.filter((p) => p.difficulty === key).reduce((sum, p) => sum + p.length, 0),
  })).filter((g) => g.length);
  const total = byDifficulty.reduce((sum, g) => sum + g.length, 0);
  const has = { seats: d.lifts.some((l) => l.seats), capacity: d.lifts.some((l) => l.capacity), year: d.lifts.some((l) => l.year) };

  return (
    <article id="podatki" className="bg-white px-4 pb-14 pt-3 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-3xl">{t.data(name)}</h2>
        <nav aria-label={t.path} className="mt-4 text-sm">
          <Link href={href(locale)} className="underline">{t.all}</Link> <span aria-hidden>/</span> <span aria-current="page">{name}</span>
        </nav>

        <ResortIntro locale={locale} resort={resort} />

        <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-[#d5dee5] py-6 sm:grid-cols-4">
          {[
            [t.top, `${fmt(resort.topM)} m`],
            [t.bottom, `${fmt(resort.bottomM)} m`],
            [t.drop, `${fmt(resort.topM - resort.bottomM)} m`],
            [t.mapped, resort.pisteKm ? `${fmt(resort.pisteKm)} km` : t.unknown],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col-reverse justify-end"><dt className="text-sm text-[#4a5d6c]">{term}</dt><dd className="font-display text-3xl">{value}</dd></div>
          ))}
        </dl>

        {total > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-3xl">{t.pistes(name)}</h2>
            <ul className="mt-4 space-y-2">
              {byDifficulty.map((g) => (
                <li key={g.key ?? "none"} className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3">
                  <span>{label(g.key)}</span>
                  <span className="h-3.5"><span className="block h-full rounded-sm" style={{ width: `${(g.length / total) * 100}%`, background: pisteColor(g.key) }} /></span>
                  <span className="text-right tabular-nums">{fmt(g.length / 1000)} km</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 max-h-[32rem] overflow-auto">
              <table className="w-full min-w-[32rem] border-collapse">
                <caption className="sr-only">{t.pistesCaption(name)}</caption>
                <thead className="sticky top-0 bg-white text-sm text-[#4a5d6c]">
                  <tr>{[t.piste, t.difficulty, t.length, t.drop, t.slope].map((h) => <th key={h} scope="col" className={`${cell} font-normal`}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {d.pistes.map((p, i) => (
                    <tr key={i} className="border-t border-[#e6ecf0]">
                      <th scope="row" className={`${cell} font-semibold`}>{p.name ?? t.unnamed}{p.lit && <span className="font-normal"> ({t.lit})</span>}</th>
                      <td className={cell}><span className="mr-2 inline-block size-3 rounded-full" style={{ background: pisteColor(p.difficulty) }} />{label(p.difficulty)}</td>
                      <td className={num}>{fmt(p.length)} m</td>
                      <td className={num}>{fmt(p.top - p.bottom)} m</td>
                      <td className={num}>{Math.round(((p.top - p.bottom) / p.length) * 100)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="font-display text-3xl">{t.lifts(name)}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse">
              <caption className="sr-only">{t.liftsCaption(name)}</caption>
              <thead className="text-sm text-[#4a5d6c]">
                <tr>
                  {[t.lift, t.type, t.length, t.altitude, has.seats && t.seats, has.capacity && t.capacity, has.year && t.year].filter(Boolean).map((h) => <th key={h as string} scope="col" className={`${cell} font-normal`}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {d.lifts.map((l, i) => (
                  <tr key={i} className="border-t border-[#e6ecf0]">
                    <th scope="row" className={`${cell} font-semibold`}>{l.name ?? t.unnamedLift}</th>
                    <td className={cell}>{liftType(locale, l.type)}</td>
                    <td className={num}>{fmt(l.length)} m</td>
                    <td className={num}>{l.bottom}–{l.top} m</td>
                    {has.seats && <td className={num}>{l.seats ?? ""}</td>}
                    {has.capacity && <td className={num}>{l.capacity ? fmt(l.capacity) : ""}</td>}
                    {has.year && <td className={num}>{l.year ?? ""}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          {d.peaks.length > 0 && (
            <section>
              <h2 className="font-display text-3xl">{t.peaks}</h2>
              <ul className="mt-3">{d.peaks.map((p) => <li key={p.name} className="flex justify-between gap-4 border-t border-[#e6ecf0] py-2.5"><span>{p.name}</span><span className="tabular-nums">{fmt(p.altitude)} m</span></li>)}</ul>
            </section>
          )}
          <section>
            <h2 className="font-display text-3xl">{t.nearby}</h2>
            <ul className="mt-3">
              {nearby(resort, locale).map(({ resort: r, km }) => (
                <li key={r.slug} className="flex justify-between gap-4 border-t border-[#e6ecf0] py-2.5"><Link className="font-semibold underline" href={href(locale, r.slug)}>{r.name}</Link><span className="tabular-nums">{km} {t.away}</span></li>
              ))}
            </ul>
          </section>
        </div>

        {locale === "en" && (
          <section className="mt-10 max-w-prose">
            <h2 className="font-display text-3xl">Where is {name}?</h2>
            <p className="mt-3">
              {name} is about {Math.round(distanceKm(d, LJUBLJANA))} km from Ljubljana and {Math.round(distanceKm(d, LJUBLJANA_AIRPORT))} km from Ljubljana
              Airport in a straight line; the drive is longer.{" "}
              <a className="underline" href={`https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lon}`}>Show {name} on Google Maps</a>.
            </p>
          </section>
        )}

        <section className="mt-10 max-w-prose">
          <h2 className="font-display text-3xl">{t.source}</h2>
          <p className="mt-3">
            {locale === "en" ? (
              <>
                The terrain was measured with lidar. Pistes and lifts come from OpenStreetMap, so lengths and counts can differ from official figures. This
                page does not show opening status, snow conditions or ski pass prices.
                {d.website && <> For those, see the <a className="underline" href={d.website}>official {name} website</a>.</>}
              </>
            ) : (
              <>
                Relief je izmerjen z lidarjem, proge in naprave pa so iz odprtega zemljevida OpenStreetMap, zato se lahko dolžine in število razlikujejo od
                uradnih. Stran ne prikazuje trenutnega obratovanja, snežnih razmer ali cen vozovnic.
                {d.website && <> Te najdeš na <a className="underline" href={d.website}>uradni strani smučišča {name}</a>.</>}
              </>
            )}
          </p>
        </section>
      </div>
    </article>
  );
}
