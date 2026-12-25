import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";
import { SITE_URL } from "./lib/site";

/** Odtis vsebine public/data. Nova koda tako nikoli ne dobi starih podatkov iz predpomnilnika brskalnika. */
function dataVersion() {
  const hash = createHash("sha256");
  for (const file of readdirSync("public/data").sort()) hash.update(file).update(readFileSync(`public/data/${file}`));
  return hash.digest("hex").slice(0, 12);
}

const config: NextConfig = {
  env: { DATA_VERSION: dataVersion() },
  // Dva korenska layouta (sl, en) potrebujeta skupno stran 404.
  experimental: { globalNotFound: true },
  // Stran gostuje na Hetznerju; stari naslov na Vercelu vodi nanjo.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "slovenska-smucisca.vercel.app" }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/data/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};

export default config;
