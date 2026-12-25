import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME, short_name: "Smučišča 3D", description: "3D zemljevid slovenskih smučišč", lang: "sl", start_url: "/", display: "standalone",
    background_color: "#a9c9e6", theme_color: "#a9c9e6",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
