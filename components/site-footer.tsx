import Link from "next/link";
import { resorts } from "@/lib/resorts";

export function SiteFooter() {
  return (
    <footer className="bg-ink px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Vsa smučišča">
          <h2 className="font-display text-2xl">Vsa smučišča</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5">
            {resorts.map((r) => (
              <li key={r.slug}><Link href={`/${r.slug}`} prefetch={false} className="inline-block py-2 underline-offset-4 hover:underline">{r.name}</Link></li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 max-w-prose text-sm text-white/80">
          Neuradni pregled. Teren: ARSO, CC BY 4.0, prek <a className="underline" href="https://mapterhorn.com/attribution">Mapterhorn</a>. Proge in
          žičnice: © <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, ODbL. Satelitski posnetki: spremenjeni
          podatki Copernicus Sentinel 2025–2026.
        </p>
      </div>
    </footer>
  );
}
