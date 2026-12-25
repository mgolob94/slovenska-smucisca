import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { OperationStatus } from "@/components/operation-status";
import { SiteFooter } from "@/components/site-footer";
import { fmt, href, liftCount, type Locale } from "@/lib/i18n";
import { getResorts, type ResortDetails } from "@/lib/resorts";
import { homeJsonLd } from "@/lib/seo";

const GLOSSARY = [
  ["smučišče", "ski resort"], ["proga", "piste, ski run"], ["žičnica", "lift"], ["sedežnica", "chairlift"], ["vlečnica", "drag lift"],
  ["smučarska vozovnica", "ski pass"], ["izposoja opreme", "equipment rental"], ["odprto / zaprto", "open / closed"],
];

export function HomePage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const resorts = getResorts(locale);
  const [longest] = resorts;
  const highest = resorts.reduce((a, b) => (b.topM > a.topM ? b : a));
  const drop = resorts.reduce((a, b) => (b.topM - b.bottomM > a.topM - a.bottomM ? b : a));
  const link = (r: ResortDetails) => <Link className="underline" href={href(locale, r.slug)}>{r.name}</Link>;

  return (
    <>
      <JsonLd data={homeJsonLd(resorts, locale)} />
      <main>
        <Hero locale={locale} count={resorts.length} />

        <section id="smucisca" className="px-4 py-12 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl">{en ? "Choose a ski resort" : "Izberi smučišče"}</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {resorts.map((r) => (
                <li key={r.slug}>
                  <Link href={href(locale, r.slug)} prefetch={false} className="group block">
                    <Image
                      src={`/images/${r.slug}.jpg`} alt={en ? `3D view of ${r.name} ski resort` : `3D prikaz smučišča ${r.name}`} width={1200} height={630}
                      sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="aspect-[40/21] w-full rounded-md object-cover"
                    />
                    <h3 className="mt-3 font-display text-2xl group-hover:underline">{r.name}</h3>
                    <p>
                      {r.bottomM}–{r.topM} m, {liftCount(locale, r.lifts)}
                      {r.pisteKm ? `, ${fmt(locale, r.pisteKm)} km ${en ? "of mapped pistes" : "vrisanih prog"}` : ""}
                    </p>
                    <OperationStatus locale={locale} slug={r.slug} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-[#eef4f8] px-4 py-12 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl">{en ? "Slovenian ski resorts compared" : "Primerjava slovenskih smučišč"}</h2>
            <p className="mt-4 max-w-prose text-lg">
              {en ? (
                <>
                  {link(longest)} has the most mapped pistes, {fmt(locale, longest.pisteKm)} km. {link(highest)} reaches the highest, up to{" "}
                  {fmt(locale, highest.topM)} m. {link(drop)} has the biggest difference between its lowest and highest mapped points,{" "}
                  {fmt(locale, drop.topM - drop.bottomM)} m.
                </>
              ) : (
                <>
                  Največ vrisanih prog ima {link(longest)}, {fmt(locale, longest.pisteKm)} km. Najvišje sega {link(highest)}, do {fmt(locale, highest.topM)} m.
                  Največjo višinsko razliko med najnižjo in najvišjo vrisano točko ima {link(drop)}, {fmt(locale, drop.topM - drop.bottomM)} m.
                </>
              )}
            </p>
            {en && (
              <>
                <h2 className="mt-10 font-display text-3xl">Slovenian words you will see on the slopes</h2>
                <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                  {GLOSSARY.map(([word, meaning]) => (
                    <div key={word} className="flex justify-between gap-4 border-t border-[#d5dee5] py-2.5"><dt lang="sl" className="font-semibold">{word}</dt><dd>{meaning}</dd></div>
                  ))}
                </dl>
              </>
            )}
            <h2 className="mt-10 font-display text-3xl">{en ? "How the 3D map is made" : "Kako nastane 3D zemljevid"}</h2>
            <p className="mt-4 max-w-prose">
              {en
                ? "The terrain comes from Slovenia's national lidar survey. Pistes, difficulty and lifts come from OpenStreetMap, so lengths can differ from the resorts' official figures. Kanin includes Sella Nevea on the Italian side. Today's opening status comes from Snežni telefon and is refreshed every half hour."
                : "Relief temelji na državnem lidarskem snemanju površja. Proge, težavnost in žičnice so iz odprtega zemljevida OpenStreetMap, zato se lahko kilometri razlikujejo od uradnih podatkov smučišč. Kanin vključuje tudi italijansko Sello Neveo. Današnje obratovanje je s Snežnega telefona in se osvežuje na pol ure."}
            </p>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
