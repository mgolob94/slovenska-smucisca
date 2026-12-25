import { getImageProps } from "next/image";
import Link from "next/link";
import { LanguageLink } from "@/components/language-link";
import { href, type Locale } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

const TEXT = {
  sl: {
    title: "3D zemljevid slovenskih smučišč",
    lead: (n: number) => `${n} smučišč s pravim reliefom, progami in žičnicami. Zavrti teren in se virtualno zapelji po progi.`,
    pick: "Izberi smučišče",
    alt: "3D prikaz zasneženega Vogla s sedežnico, za njim Julijske Alpe s Triglavom",
    caption: "Na sliki: Vogel, zadaj Triglav",
  },
  en: {
    title: "3D map of ski resorts in Slovenia",
    lead: (n: number) => `${n} ski resorts with real terrain, pistes and lifts. Turn the mountain around and take a virtual ride down.`,
    pick: "Choose a resort",
    alt: "3D view of snowy Vogel with its chairlift, with the Julian Alps and Mount Triglav behind",
    caption: "Pictured: Vogel, with Mount Triglav behind",
  },
};

export function Hero({ locale, count }: { locale: Locale; count: number }) {
  const t = TEXT[locale];
  const wide = getImageProps({ src: "/images/hero.jpg", alt: t.alt, width: 2400, height: 1350, sizes: "100vw" }).props;
  const { srcSet, ...tall } = getImageProps({ src: "/images/hero-mobile.jpg", alt: t.alt, width: 1080, height: 2000, sizes: "100vw", loading: "eager", fetchPriority: "high" }).props;

  return (
    <section className="relative flex min-h-[max(34rem,88svh)] flex-col bg-[#17498c] px-4 py-5 text-white sm:px-8">
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet={wide.srcSet} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps za dve postavitvi slike */}
        <img {...tall} alt={t.alt} srcSet={srcSet} className="absolute inset-0 h-full w-full object-cover object-top [@media(min-aspect-ratio:21/10)]:object-[50%_35%]" />
      </picture>
      <div className="relative mx-auto flex w-full max-w-5xl grow flex-col">
        <div className="flex justify-between gap-4">
          <span className="font-semibold">{SITE_NAME[locale]}</span>
          <LanguageLink locale={locale} />
        </div>
        <h1 className="mt-7 max-w-[16ch] font-display text-5xl leading-[0.95] text-balance sm:max-w-none sm:text-6xl lg:text-7xl">{t.title}</h1>
        <p className="mt-4 max-w-[38rem] text-lg sm:text-xl">{t.lead(count)}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-64 text-ink">
          <a href="#smucisca" className="rounded bg-ink px-5 py-3 text-lg font-semibold text-white hover:bg-[#1d3850]">{t.pick}</a>
          <Link href={href(locale, "vogel")} className="rounded bg-white/90 px-3 py-1.5 text-sm underline">{t.caption}</Link>
        </div>
      </div>
    </section>
  );
}
