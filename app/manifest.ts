import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME.sl, short_name: "Smučišča 3D", description: "3D zemljevid slovenskih smučišč", lang: "sl", start_url: "/", display: "standalone",
    background_color: "#17498c", theme_color: "#17498c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
