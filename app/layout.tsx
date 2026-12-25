import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const condensed = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: "600", variable: "--font-barlow-condensed" });

export const metadata: Metadata = {
  title: { default: "Slovenska smučišča 3D", template: "%s | Slovenska smučišča 3D" },
  description: "3D pregled 19 slovenskih smučišč s pravim terenom, progami in žičnicami.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#a9c9e6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl" className={`${barlow.variable} ${condensed.variable}`}>
      <body className="overflow-hidden bg-sky font-sans text-ink">{children}</body>
    </html>
  );
}
