import type { MetadataRoute } from "next";
import { resorts } from "@/lib/resorts";
import { absolute, DATA_DATE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), lastModified: DATA_DATE, images: [absolute("/images/krvavec.jpg")] },
    ...resorts.map(({ slug }) => ({ url: absolute(`/${slug}`), lastModified: DATA_DATE, images: [absolute(`/images/${slug}.jpg`)] })),
  ];
}
