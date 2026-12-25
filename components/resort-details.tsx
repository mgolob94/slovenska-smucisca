import Link from "next/link";
import { fmt, LIFT_TYPES } from "@/lib/format";
import { DIFFICULTY_NAMES, pisteColor, type Difficulty } from "@/lib/pistes";
import { nearby, type ResortDetails } from "@/lib/resorts";

const ORDER: (Difficulty | null)[] = ["novice", "easy", "intermediate", "advanced", "expert", "freeride", null];
const label = (d: Difficulty | null) => (d ? DIFFICULTY_NAMES[d] : "brez oznake");
const cell = "py-2.5 pr-4 text-left align-top";
const num = `${cell} whitespace-nowrap tabular-nums`;

export function ResortDetailsSection({ resort }: { resort: ResortDetails }) {
  const { details: d, name } = resort;
  const byDifficulty = ORDER.map((key) => ({
    key,
    length: d.pistes.filter((p) => p.difficulty === key).reduce((sum, p) => sum + p.length, 0),
  })).filter((g) => g.length);
  const total = byDifficulty.reduce((sum, g) => sum + g.length, 0);
  const longest = d.pistes[0];
  const longestLift = d.lifts[0];
  const has = { seats: d.lifts.some((l) => l.seats), capacity: d.lifts.some((l) => l.capacity), year: d.lifts.some((l) => l.year) };

  return (
    <article id="podatki" className="bg-white px-4 pb-14 pt-3 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-3xl">Podatki o smučišču {name}</h2>
        <nav aria-label="Pot" className="mt-4 text-sm">
          <Link href="/" className="underline">Slovenska smučišča</Link> <span aria-hidden>/</span> <span aria-current="page">{name}</span>
        </nav>

        <p className="mt-4 max-w-prose text-lg">
          {name} je smučišče v gorski skupini {d.range} (občina: {d.municipality}). Vrisane proge in naprave segajo od {fmt(resort.bottomM)} do{" "}
          {fmt(resort.topM)} metrov nadmorske višine.{resort.pisteKm ? <> Skupna dolžina vrisanih alpskih prog je {fmt(resort.pisteKm)} km.</> : null}
          {longest && <> Najdaljši neprekinjeno vrisan odsek{longest.name ? <> je {longest.name} in</> : null} meri {fmt(longest.length)} m z višinsko razliko {fmt(longest.top - longest.bottom)} m.</>}
          {longestLift && <> Najdaljša naprava{longestLift.name ? <> je {longestLift.name} ({LIFT_TYPES[longestLift.type] ?? "žičnica"}),</> : null} dolžine {fmt(longestLift.length)} m.</>}
        </p>
        {resort.slug === "kobla" && <p className="mt-3 max-w-prose">Redno obratovanje smučišča Kobla je opuščeno; prikazan je potek nekdanjih prog.</p>}

        <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-[#d5dee5] py-6 sm:grid-cols-4">
          {[
            ["Najvišja točka", `${fmt(resort.topM)} m`],
            ["Najnižja točka", `${fmt(resort.bottomM)} m`],
            ["Višinska razlika", `${fmt(resort.topM - resort.bottomM)} m`],
            ["Vrisane proge", resort.pisteKm ? `${fmt(resort.pisteKm)} km` : "ni podatka"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col-reverse justify-end"><dt className="text-sm text-[#4a5d6c]">{term}</dt><dd className="font-display text-3xl">{value}</dd></div>
          ))}
        </dl>

        {total > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-3xl">Smučarske proge: {name}</h2>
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
                <caption className="sr-only">Proge smučišča {name} z dolžino, višinsko razliko in povprečnim naklonom</caption>
                <thead className="sticky top-0 bg-white text-sm text-[#4a5d6c]">
                  <tr>{["Proga", "Težavnost", "Dolžina", "Višinska razlika", "Povprečni naklon"].map((h) => <th key={h} scope="col" className={`${cell} font-normal`}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {d.pistes.map((p, i) => (
                    <tr key={i} className="border-t border-[#e6ecf0]">
                      <th scope="row" className={`${cell} font-semibold`}>{p.name ?? "Neimenovan odsek"}{p.lit && <span className="font-normal"> (osvetljena)</span>}</th>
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
          <h2 className="font-display text-3xl">Žičnice in vlečnice: {name}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse">
              <caption className="sr-only">Žičniške naprave smučišča {name}</caption>
              <thead className="text-sm text-[#4a5d6c]">
                <tr>
                  {["Naprava", "Vrsta", "Dolžina", "Višina", has.seats && "Oseb na enoto", has.capacity && "Oseb na uro", has.year && "Leto"].filter(Boolean).map((h) => <th key={h as string} scope="col" className={`${cell} font-normal`}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {d.lifts.map((l, i) => (
                  <tr key={i} className="border-t border-[#e6ecf0]">
                    <th scope="row" className={`${cell} font-semibold`}>{l.name ?? "Neimenovana naprava"}</th>
                    <td className={cell}>{LIFT_TYPES[l.type] ?? "žičnica"}</td>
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
              <h2 className="font-display text-3xl">Vrhovi v okolici</h2>
              <ul className="mt-3">{d.peaks.map((p) => <li key={p.name} className="flex justify-between gap-4 border-t border-[#e6ecf0] py-2.5"><span>{p.name}</span><span className="tabular-nums">{fmt(p.altitude)} m</span></li>)}</ul>
            </section>
          )}
          <section>
            <h2 className="font-display text-3xl">Bližnja smučišča</h2>
            <ul className="mt-3">
              {nearby(resort).map(({ resort: r, km }) => (
                <li key={r.slug} className="flex justify-between gap-4 border-t border-[#e6ecf0] py-2.5"><Link className="font-semibold underline" href={`/${r.slug}`}>{r.name}</Link><span className="tabular-nums">{km} km zračne razdalje</span></li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-10 max-w-prose">
          <h2 className="font-display text-3xl">Od kod so podatki</h2>
          <p className="mt-3">
            Relief je izmerjen z lidarjem, proge in naprave pa so iz odprtega zemljevida OpenStreetMap, zato se lahko dolžine in število razlikujejo od
            uradnih. Stran ne prikazuje trenutnega obratovanja, snežnih razmer ali cen vozovnic.
            {d.website && <> Te najdeš na <a className="underline" href={d.website}>uradni strani smučišča {name}</a>.</>}
          </p>
        </section>
      </div>
    </article>
  );
}
