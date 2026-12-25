import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid h-dvh place-content-center gap-3 text-center">
      <h1 className="font-display text-4xl">Tega smučišča ni</h1>
      <Link href="/krvavec" className="underline">Odpri Krvavec</Link>
    </main>
  );
}
