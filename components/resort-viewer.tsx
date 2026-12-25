"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { OperationStatus } from "@/components/operation-status";
import { LanguageLink } from "@/components/language-link";
import { pisteColor, pisteName, type Ride } from "@/lib/pistes";
import { href, VIEWER, type Locale } from "@/lib/i18n";
import type { Layers, ResortScene, RideStatus } from "@/lib/resort-scene";
import type { Resort } from "@/lib/resorts";

type Props = { locale: Locale; resort: Resort; options: Pick<Resort, "slug" | "name">[] };

const LAYERS: (keyof Layers)[] = ["satellite", "trees", "pistes"];
const control = "min-h-11 cursor-pointer rounded border border-[#8fa3b3] px-3 font-semibold";

export function ResortViewer({ locale, resort, options }: Props) {
  const t = VIEWER[locale];
  const title = locale === "en" ? `${resort.name} ski resort: 3D map` : `Smučišče ${resort.name}: 3D zemljevid`;
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scene = useRef<ResortScene | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [pistes, setPistes] = useState<Ride[]>([]);
  const [ride, setRide] = useState<RideStatus | null>(null);
  const [layers, setLayers] = useState<Layers>({ satellite: false, trees: true, pistes: true });

  useEffect(() => {
    let active = true;
    let current: ResortScene | null = null;
    (async () => {
      try {
        const { ResortScene } = await import("@/lib/resort-scene");
        if (!active || !canvas.current || !labels.current) return;
        current = new ResortScene(canvas.current, labels.current, resort.slug, { onRide: setRide });
        scene.current = current;
        const loaded = await current.load();
        if (!active) return;
        setPistes(loaded);
        setStatus("ready");
      } catch (error) {
        if (!active) return;
        console.error(error);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
      current?.dispose();
      scene.current = null;
    };
  }, [resort.slug, attempt]);

  useEffect(() => {
    if (status === "ready") scene.current?.setLayers(layers);
  }, [layers, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && scene.current?.endRide();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section aria-label={`${t.map}: ${resort.name}`} className="relative h-[calc(100dvh-64px)] min-h-[480px] overflow-hidden bg-sky">
      <Image
        src={`/images/${resort.slug}.jpg`}
        alt={title}
        fill
        preload
        sizes="100vw"
        className={`object-cover ${status === "ready" ? "invisible" : ""}`}
      />
      <canvas key={attempt} ref={canvas} aria-label={`${t.map}, ${resort.name}`} className={`absolute inset-0 h-full w-full touch-none ${status === "ready" ? "" : "opacity-0"}`} />
      <div
        ref={labels}
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden text-sm font-semibold [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_5px_#fff] [&>span]:absolute [&>span]:left-0 [&>span]:top-0 [&>span]:whitespace-nowrap"
      />

      <section
        className={`absolute left-3 top-3 flex max-h-[58%] w-[min(320px,calc(100%-24px))] flex-col gap-2.5 overflow-y-auto rounded-md bg-white px-4 py-3 min-[621px]:flex min-[621px]:max-h-[calc(100%-56px)] ${ride ? "max-[620px]:hidden" : ""}`}
      >
        <div>
          <div className="flex justify-between gap-3 text-sm">
            <Link href={href(locale)} className="underline">{t.all}</Link>
            <LanguageLink locale={locale} slug={resort.slug} />
          </div>
          <h1 className="font-display text-2xl leading-none min-[621px]:text-3xl">{title}</h1>
        </div>
        <select
          id="resort"
          aria-label={t.resort}
          value={resort.slug}
          onChange={(e) => router.push(href(locale, e.target.value))}
          className={`${control} w-full shrink-0 bg-white`}
        >
          {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
        </select>
        <p>
          {resort.bottomM} {t.to} {resort.topM} m, {resort.pisteKm.toLocaleString(locale === "en" ? "en-GB" : "sl-SI")} {t.mapped}, {t.lifts}: {resort.lifts}
        </p>
        <OperationStatus locale={locale} slug={resort.slug} detailed />
        <div className="flex flex-wrap gap-1.5">
          {LAYERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={layers[key]}
              onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
              className={`${control} ${layers[key] ? "bg-ink text-white" : "bg-white"}`}
            >
              {t[key]}
            </button>
          ))}
        </div>
        {status === "ready" && (
          <>
            <p>{pistes.length ? t.pick : t.none}</p>
            <ul className="min-h-36 overflow-auto border-t border-[#d5dee5]">
              {pistes.map((piste, i) => (
                <li key={i} className="border-b border-[#e6ecf0]">
                  <button
                    type="button"
                    onClick={() => scene.current?.startRide(piste, pisteName(piste.n, piste.i, locale))}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-1 text-left hover:bg-[#eef4f8]"
                  >
                    <span className="size-3.5 shrink-0 rounded-full" style={{ background: pisteColor(piste.d) }} />
                    <span className="min-w-0">{pisteName(piste.n, piste.i, locale)}</span>
                    <span className="ml-auto shrink-0 text-sm text-[#4a5d6c]">{piste.l} m</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {status !== "ready" && (
        <div role="status" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-md bg-white px-4 py-3 font-medium">
          {status === "loading" ? t.loading : (
            <>
              {t.failed}
              <button type="button" className={control} onClick={() => { setStatus("loading"); setAttempt((a) => a + 1); }}>{t.retry}</button>
            </>
          )}
        </div>
      )}

      {ride && (
        <div className="absolute bottom-16 left-1/2 flex w-max max-w-[calc(100%-24px)] min-[621px]:left-[calc(50%+170px)] min-[621px]:max-w-[calc(100%-364px)] -translate-x-1/2 items-center gap-3.5 rounded-md bg-white px-3.5 py-2.5">
          <span className="tabular-nums">{ride.name}, {ride.kmh} km/h, {ride.altitude} m</span>
          <button type="button" className={control} onClick={() => scene.current?.endRide()}>{t.end}</button>
        </div>
      )}

      <footer className="absolute bottom-2 right-2.5 max-w-[calc(100%-20px)] rounded bg-white/80 px-2 py-0.5 text-[13px]">
        {t.terrain}: ARSO, CC BY 4.0, {t.via} <a className="underline" href="https://mapterhorn.com/attribution">Mapterhorn</a>. {t.credits}: ©{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, ODbL. {t.satelliteCredit}: Copernicus Sentinel-2.
      </footer>
    </section>
  );
}
