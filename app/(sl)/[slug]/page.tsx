import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResortPage } from "@/components/resort-page";
import { getResort, getResorts } from "@/lib/resorts";
import { resortMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getResorts("sl").map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resort = getResort((await params).slug, "sl");
  return resort ? resortMetadata(resort, "sl") : {};
}

export default async function Page({ params }: Props) {
  const resort = getResort((await params).slug, "sl");
  if (!resort) notFound();
  return <ResortPage locale="sl" resort={resort} />;
}
