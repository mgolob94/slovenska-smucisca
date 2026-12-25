"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { SOURCE_SLUGS, SOURCE_URL, type OperationReport } from "@/lib/operation";

const TEXT = {
  sl: {
    open: "Obratuje", closed: "Trenutno zaprto", today: "danes", lifts: "naprav", pistes: "prog", of: "od", loading: "Preverjam obratovanje …",
    unknown: "Obratovanja ni bilo mogoče preveriti.", source: "Snežni telefon", checked: "preverjeno ob", kobla: "Kozji hrbet", kanin: "slovenska stran",
  },
  en: {
    open: "Open", closed: "Closed right now", today: "today", lifts: "lifts", pistes: "pistes", of: "of", loading: "Checking opening status…",
    unknown: "Opening status could not be checked.", source: "Snežni telefon", checked: "checked at", kobla: "Kozji hrbet", kanin: "Slovenian side",
  },
};

/** Vir po koncu delovnega časa pri nekaterih smučiščih pusti ure, pri drugih javi zaprto; zato uro preverimo sami. */
function isOpenNow(hours: string) {
  const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Ljubljana" });
  const [from, to] = hours.split("–").map((h) => h.padStart(5, "0"));
  return time >= from && time < to;
}

let shared: { at: number; request: Promise<OperationReport | null> } | null = null;

/** Vse kartice na strani si delijo en zahtevek. */
function load() {
  if (!shared || Date.now() - shared.at > 5 * 60_000) {
    const request = fetch("/api/operation").then((r) => (r.ok ? (r.json() as Promise<OperationReport | null>) : null)).catch(() => null);
    shared = { at: Date.now(), request };
  }
  return shared.request;
}

export function OperationStatus({ locale, slug, detailed = false }: { locale: Locale; slug: string; detailed?: boolean }) {
  const [report, setReport] = useState<OperationReport | null | undefined>();
  const source = SOURCE_SLUGS[slug];

  useEffect(() => {
    if (!source) return;
    let active = true;
    load().then((r) => active && setReport(r));
    return () => void (active = false);
  }, [source]);

  if (!source) return null;
  const t = TEXT[locale];
  const now = report?.resorts[slug];
  const part = slug === "kobla" ? t.kobla : slug === "kanin" ? t.kanin : null;

  if (!now) {
    if (!detailed) return <p className="min-h-6" />;
    return (
      <p className="min-h-12 shrink-0" role="status">
        {report === undefined ? t.loading : <>{t.unknown} <a className="underline" href={`${SOURCE_URL}/${source}`}>{t.source}</a></>}
      </p>
    );
  }
  const open = now.hours !== null && isOpenNow(now.hours);
  return (
    <div className={detailed ? "min-h-12 shrink-0" : "min-h-6"}>
      <p>
        <span aria-hidden className={`mr-2 inline-block size-2.5 rounded-full ${open ? "bg-[#2f9e4f]" : "bg-[#8fa3b3]"}`} />
        <strong className="font-semibold">{open ? t.open : t.closed}</strong>
        {part && ` (${part})`}
        {now.hours && `, ${t.today} ${now.hours}`}
        {now.hours && now.lifts && `, ${now.lifts.open} ${t.of} ${now.lifts.total} ${t.lifts}`}
        {now.hours && detailed && now.pistes && `, ${now.pistes.open} ${t.of} ${now.pistes.total} ${t.pistes}`}
      </p>
      {detailed && report && (
        <p className="text-sm text-[#4a5d6c]">
          <a className="underline" href={`${SOURCE_URL}/${source}`}>{t.source}</a>, {t.checked}{" "}
          {new Date(report.checkedAt).toLocaleTimeString(locale === "en" ? "en-GB" : "sl-SI", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Ljubljana" })}
        </p>
      )}
    </div>
  );
}
