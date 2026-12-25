import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Stran ne obstaja" };

export default function NotFound() {
  return (
    <main className="grid h-dvh place-content-center gap-3 text-center">
      <h1 className="font-display text-4xl">Te strani ni</h1>
      <Link href="/" className="underline">Vsa smučišča</Link>
    </main>
  );
}
