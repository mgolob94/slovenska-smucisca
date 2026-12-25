import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResortViewer } from "@/components/resort-viewer";
import { getResort, resorts } from "@/lib/resorts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return resorts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resort = getResort((await params).slug);
  return resort ? { title: resort.name } : {};
}

export default async function ResortPage({ params }: Props) {
  const resort = getResort((await params).slug);
  if (!resort) notFound();
  return <ResortViewer key={resort.slug} resort={resort} options={resorts.map(({ slug, name }) => ({ slug, name }))} />;
}
