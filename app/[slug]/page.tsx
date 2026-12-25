import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ResortDetailsSection } from "@/components/resort-details";
import { ResortViewer } from "@/components/resort-viewer";
import { SiteFooter } from "@/components/site-footer";
import { getResort, resorts } from "@/lib/resorts";
import { pageMetadata, resortDescription, resortJsonLd, resortTitle } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return resorts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resort = getResort((await params).slug);
  if (!resort) return {};
  return pageMetadata({
    title: resortTitle(resort),
    description: resortDescription(resort),
    path: `/${resort.slug}`,
    image: `/og/${resort.slug}.jpg`,
    imageAlt: `3D zemljevid smučišča ${resort.name}`,
  });
}

export default async function ResortPage({ params }: Props) {
  const resort = getResort((await params).slug);
  if (!resort) notFound();
  const { details: _, ...summary } = resort;
  return (
    <>
      <JsonLd data={resortJsonLd(resort)} />
      <main>
        <ResortViewer key={resort.slug} resort={summary} options={resorts.map(({ slug, name }) => ({ slug, name }))} />
        <ResortDetailsSection resort={resort} />
      </main>
      <SiteFooter />
    </>
  );
}
