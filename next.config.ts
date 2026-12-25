import type { NextConfig } from "next";

const config: NextConfig = {
  // Dva korenska layouta (sl, en) potrebujeta skupno stran 404.
  experimental: { globalNotFound: true },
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
