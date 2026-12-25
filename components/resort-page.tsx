import { JsonLd } from "@/components/json-ld";
import { ResortDetailsSection } from "@/components/resort-details";
import { ResortViewer } from "@/components/resort-viewer";
import { SiteFooter } from "@/components/site-footer";
import type { Locale } from "@/lib/i18n";
import { getResorts, type ResortDetails } from "@/lib/resorts";
import { resortJsonLd } from "@/lib/seo";

export function ResortPage({ locale, resort }: { locale: Locale; resort: ResortDetails }) {
  const { details: _, ...summary } = resort;
  return (
    <>
      <JsonLd data={resortJsonLd(resort, locale)} />
      <main>
        <ResortViewer key={resort.slug} locale={locale} resort={summary} options={getResorts(locale).map(({ slug, name }) => ({ slug, name }))} />
        <ResortDetailsSection locale={locale} resort={resort} />
      </main>
      <SiteFooter locale={locale} slug={resort.slug} />
    </>
  );
}
