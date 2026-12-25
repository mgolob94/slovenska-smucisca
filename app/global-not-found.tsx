import type { Metadata } from "next";
import { RootShell } from "@/components/root-shell";

export const metadata: Metadata = { title: "Stran ne obstaja / Page not found", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <RootShell locale="sl">
      <main className="grid min-h-dvh place-content-center gap-3 px-4 text-center">
        <h1 className="font-display text-4xl">Te strani ni</h1>
        <a href="/" className="underline">Vsa smučišča</a>
        <a href="/en" lang="en" className="underline">Page not found. See all ski resorts</a>
      </main>
    </RootShell>
  );
}
