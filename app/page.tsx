import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { count, fmt, LIFTS } from "@/lib/format";
import { resorts } from "@/lib/resorts";
import { homeJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Slovenska smučišča: 3D zemljevid prog in žičnic",
  description: `3D zemljevid ${resorts.length} slovenskih smučišč s pravim reliefom. Primerjaj proge, težavnost, žičnice in višino ter se virtualno zapelji po progi.`,
  path: "/",
  image: "/og/home.jpg",
  imageAlt: "3D zemljevid slovenskih smučišč",
});

const highest = resorts.reduce((a, b) => (b.topM > a.topM ? b : a));
const drop = resorts.reduce((a, b) => (b.topM - b.bottomM > a.topM - a.bottomM ? b : a));
const [longest] = resorts;

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd(resorts)} />
      <main>
        <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-sky">
          <Image src="/images/krvavec.jpg" alt="3D prikaz smučišča Krvavec s progami in okoliškimi vrhovi" fill preload sizes="100vw" className="object-cover" />
          <div className="relative w-full bg-white/92 px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-5xl">
              <h1 className="font-display text-4xl leading-none sm:text-5xl">3D zemljevid slovenskih smučišč</h1>
              <p className="mt-3 max-w-prose text-lg">
                {resorts.length} smučišč s pravim reliefom, progami in žičnicami. Izberi smučišče, zavrti teren in se virtualno zapelji po progi.
              </p>
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl">Izberi smučišče</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {resorts.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${r.slug}`} prefetch={false} className="group block">
                    <Image
                      src={`/images/${r.slug}.jpg`} alt={`3D prikaz smučišča ${r.name}`} width={1200} height={630}
                      sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="aspect-[40/21] w-full rounded-md object-cover"
                    />
                    <h3 className="mt-3 font-display text-2xl group-hover:underline">{r.name}</h3>
                    <p>{r.bottomM}–{r.topM} m, {count(r.lifts, LIFTS)}{r.pisteKm ? `, ${fmt(r.pisteKm)} km vrisanih prog` : ""}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-[#eef4f8] px-4 py-12 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl">Primerjava slovenskih smučišč</h2>
            <p className="mt-4 max-w-prose text-lg">
              Največ vrisanih prog ima <Link className="underline" href={`/${longest.slug}`}>{longest.name}</Link>, {fmt(longest.pisteKm)} km. Najvišje sega{" "}
              <Link className="underline" href={`/${highest.slug}`}>{highest.name}</Link>, do {fmt(highest.topM)} m. Največjo višinsko razliko med najnižjo in najvišjo
              vrisano točko ima <Link className="underline" href={`/${drop.slug}`}>{drop.name}</Link>, {fmt(drop.topM - drop.bottomM)} m.
            </p>
            <h2 className="mt-10 font-display text-3xl">Kako nastane 3D zemljevid</h2>
            <p className="mt-4 max-w-prose">
              Relief temelji na državnem lidarskem snemanju površja. Proge, težavnost in žičnice so iz odprtega zemljevida OpenStreetMap, zato se lahko
              kilometri razlikujejo od uradnih podatkov smučišč. Kanin vključuje tudi italijansko Sello Neveo. Podatkov o trenutnem obratovanju in snegu tu ni.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
