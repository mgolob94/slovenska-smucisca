import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import type { Locale } from "@/lib/i18n";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "@/app/globals.css";

const barlow = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "600"], variable: "--font-barlow" });
const condensed = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: "600", variable: "--font-barlow-condensed" });

export const rootMetadata = (locale: Locale): Metadata => ({
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME[locale],
  title: SITE_NAME[locale],
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
});

export const rootViewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#17498c" };

export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`${barlow.variable} ${condensed.variable}`}>
      <body className="bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
