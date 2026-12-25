"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pisteColor, pisteName, type Piste } from "@/lib/pistes";
import type { Layers, ResortScene, RideStatus } from "@/lib/resort-scene";
import type { Resort } from "@/lib/resorts";

type Props = { resort: Resort; options: Pick<Resort, "slug" | "name">[] };

const LAYER_NAMES: [keyof Layers, string][] = [["satellite", "Satelit"], ["trees", "Drevesa"], ["pistes", "Proge"]];
const control = "min-h-11 cursor-pointer rounded border border-[#8fa3b3] px-3 font-semibold";

export function ResortViewer({ resort, options }: Props) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scene = useRef<ResortScene | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [pistes, setPistes] = useState<Piste[]>([]);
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
        setPistes([...loaded].sort((a, b) => b.l - a.l));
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
    <section aria-label={`3D zemljevid: ${resort.name}`} className="relative h-[calc(100dvh-64px)] min-h-[480px] overflow-hidden bg-sky">
      <Image
        src={`/images/${resort.slug}.jpg`}
        alt={`3D prikaz smučišča ${resort.name} s progami, žičnicami in okoliškimi vrhovi`}
        fill
        preload
        sizes="100vw"
        className={`object-cover ${status === "ready" ? "invisible" : ""}`}
      />
      <canvas key={attempt} ref={canvas} aria-label={`3D prikaz: ${resort.name}`} className={`absolute inset-0 h-full w-full touch-none ${status === "ready" ? "" : "opacity-0"}`} />
      <div
        ref={labels}
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden text-sm font-semibold [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_5px_#fff] [&>span]:absolute [&>span]:left-0 [&>span]:top-0 [&>span]:whitespace-nowrap"
      />

      <section
        className={`absolute left-3 top-3 flex max-h-[58%] w-[min(320px,calc(100%-24px))] flex-col gap-2.5 rounded-md bg-white px-4 py-3 min-[621px]:flex min-[621px]:max-h-[calc(100%-56px)] ${ride ? "max-[620px]:hidden" : ""}`}
      >
        <div>
          <Link href="/" className="text-sm underline">Slovenska smučišča</Link>
          <h1 className="font-display text-2xl leading-none min-[621px]:text-3xl">Smučišče {resort.name}: 3D zemljevid</h1>
        </div>
        <select
          id="resort"
          aria-label="Smučišče"
          value={resort.slug}
          onChange={(e) => router.push(`/${e.target.value}`)}
          className={`${control} w-full shrink-0 bg-white`}
        >
          {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
        </select>
        <p>
          {resort.bottomM} do {resort.topM} m, {resort.pisteKm.toLocaleString("sl-SI")} km vrisanih prog, naprav: {resort.lifts}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {LAYER_NAMES.map(([key, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={layers[key]}
              onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
              className={`${control} ${layers[key] ? "bg-ink text-white" : "bg-white"}`}
            >
              {name}
            </button>
          ))}
        </div>
        {status === "ready" && (
          <>
            <p>{pistes.length ? "Izberi progo za spust." : "Za to smučišče v OpenStreetMap ni vrisanih prog."}</p>
            <ul className="overflow-auto border-t border-[#d5dee5]">
              {pistes.map((piste, i) => (
                <li key={i} className="border-b border-[#e6ecf0]">
                  <button
                    type="button"
                    onClick={() => scene.current?.startRide(piste)}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-1 text-left hover:bg-[#eef4f8]"
                  >
                    <span className="size-3.5 shrink-0 rounded-full" style={{ background: pisteColor(piste.d) }} />
                    <span className="min-w-0">{pisteName(piste)}</span>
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
          {status === "loading" ? "Nalagam teren …" : (
            <>
              Terena ni bilo mogoče naložiti.
              <button type="button" className={control} onClick={() => { setStatus("loading"); setAttempt((a) => a + 1); }}>Poskusi znova</button>
            </>
          )}
        </div>
      )}

      {ride && (
        <div className="absolute bottom-16 left-1/2 flex w-max max-w-[calc(100%-24px)] min-[621px]:left-[calc(50%+170px)] min-[621px]:max-w-[calc(100%-364px)] -translate-x-1/2 items-center gap-3.5 rounded-md bg-white px-3.5 py-2.5">
          <span className="tabular-nums">{ride.name}, {ride.kmh} km/h, {ride.altitude} m</span>
          <button type="button" className={control} onClick={() => scene.current?.endRide()}>Končaj</button>
        </div>
      )}

      <footer className="absolute bottom-2 right-2.5 max-w-[calc(100%-20px)] rounded bg-white/80 px-2 py-0.5 text-[13px]">
        Teren: ARSO, CC BY 4.0, prek <a className="underline" href="https://mapterhorn.com/attribution">Mapterhorn</a>. Proge, žičnice: ©{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, ODbL. Satelit: Copernicus Sentinel-2.
      </footer>
    </section>
  );
}
