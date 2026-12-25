import { fmt, liftType, rangeName, type Locale } from "@/lib/i18n";
import type { PisteInfo, ResortDetails } from "@/lib/resorts";

/** Uvodni odstavek; vsak jezik ima svoj stavčni vzorec. */
export function ResortIntro({ locale, resort }: { locale: Locale; resort: ResortDetails }) {
  const { details: d, name, slug, pisteKm, bottomM, topM } = resort;
  const f = (n: number) => fmt(locale, n);
  const piste = d.pistes.reduce<PisteInfo | null>((a, b) => (a && a.length >= b.length ? a : b), null);
  const [lift] = d.lifts;
  const className = "mt-4 max-w-prose text-lg";

  if (locale === "en") {
    return (
      <>
        <p className={className}>
          {name} is a ski resort in Slovenia, in the {rangeName(locale, d.range)} (municipality of {d.municipality}). Its mapped pistes and lifts lie
          between {f(bottomM)} and {f(topM)} metres above sea level.
          {pisteKm ? <> Mapped downhill pistes add up to {f(pisteKm)} km.</> : null}
          {piste && <> The longest piste{piste.name ? `, ${piste.name},` : ""} is {f(piste.length)} m long and drops {f(piste.top - piste.bottom)} m.</>}
          {lift && <> The longest lift{lift.name ? `, ${lift.name} (${liftType(locale, lift.type)}),` : ""} runs for {f(lift.length)} m.</>}
        </p>
        {slug === "kanin" && <p className="mt-3 max-w-prose">Pistes on the Slovenian side are marked as disused in OpenStreetMap, so only the Sella Nevea pistes on the Italian side are shown.</p>}
        {slug === "kobla" && <p className="mt-3 max-w-prose">Of the former Kobla ski resort only the short Kozji hrbet drag lift still runs; pistes marked as abandoned are left out of the map.</p>}
      </>
    );
  }
  return (
    <>
      <p className={className}>
        {name} je smučišče v gorski skupini {d.range} (občina: {d.municipality}). Vrisane proge in naprave segajo od {f(bottomM)} do {f(topM)} metrov
        nadmorske višine.{pisteKm ? <> Skupna dolžina vrisanih alpskih prog je {f(pisteKm)} km.</> : null}
        {piste && <> Najdaljša proga{piste.name ? <> je {piste.name} in</> : null} meri {f(piste.length)} m z višinsko razliko {f(piste.top - piste.bottom)} m.</>}
        {lift && <> Najdaljša naprava{lift.name ? <> je {lift.name} ({liftType(locale, lift.type)}),</> : null} dolžine {f(lift.length)} m.</>}
      </p>
      {slug === "kanin" && <p className="mt-3 max-w-prose">Proge na slovenski strani so v OpenStreetMap označene kot opuščene, zato so prikazane samo proge na italijanski strani, Sella Nevea.</p>}
      {slug === "kobla" && <p className="mt-3 max-w-prose">Od nekdanjega smučišča Kobla obratuje le še vlečnica Kozji hrbet; proge, označene kot opuščene, na zemljevidu niso prikazane.</p>}
    </>
  );
}
