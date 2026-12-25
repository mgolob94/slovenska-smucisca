import Link from "next/link";
import { LanguageLink } from "@/components/language-link";
import { href, type Locale } from "@/lib/i18n";
import { getResorts } from "@/lib/resorts";

export function SiteFooter({ locale, slug }: { locale: Locale; slug?: string }) {
  const en = locale === "en";
  const title = en ? "All ski resorts" : "Vsa smučišča";
  const mapterhorn = <a className="underline" href="https://mapterhorn.com/attribution">Mapterhorn</a>;
  const osm = <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>;
  return (
    <footer className="bg-ink px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <nav aria-label={title}>
          <h2 className="font-display text-2xl">{title}</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5">
            {getResorts(locale).map((r) => (
              <li key={r.slug}><Link href={href(locale, r.slug)} prefetch={false} className="inline-block py-2 underline-offset-4 hover:underline">{r.name}</Link></li>
            ))}
          </ul>
        </nav>
        <p className="mt-6"><LanguageLink locale={locale} slug={slug} /></p>
        <p className="mt-6 max-w-prose text-sm text-white/80">
          {en ? (
            <>
              Unofficial guide. Terrain: ARSO, CC BY 4.0, via {mapterhorn}. Pistes and lifts: © {osm}, ODbL. Satellite images: contains modified
              Copernicus Sentinel data 2025–2026.
            </>
          ) : (
            <>
              Neuradni pregled. Teren: ARSO, CC BY 4.0, prek {mapterhorn}. Proge in žičnice: © {osm}, ODbL. Satelitski posnetki: spremenjeni podatki
              Copernicus Sentinel 2025–2026.
            </>
          )}
        </p>
      </div>
    </footer>
  );
}
