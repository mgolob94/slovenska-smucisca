import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResortPage } from "@/components/resort-page";
import { getResort, getResorts } from "@/lib/resorts";
import { resortMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getResorts("en").map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resort = getResort((await params).slug, "en");
  return resort ? resortMetadata(resort, "en") : {};
}

export default async function Page({ params }: Props) {
  const resort = getResort((await params).slug, "en");
  if (!resort) notFound();
  return <ResortPage locale="en" resort={resort} />;
}
