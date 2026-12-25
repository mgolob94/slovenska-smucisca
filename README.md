# Slovenska smučišča 3D

Next.js (App Router) in three.js pregledovalnik 19 slovenskih smučišč.

```bash
npm install
npm run dev
```

- `lib/resort-scene.ts`: 3D scena (teren, drevesa, proge, žičnice, spust)
- `components/resort-viewer.tsx`: vmesnik
- `public/data/<slug>.*`: podatki; `.png` ima v R in G 16-bitno višino, v B delež gozda

Podatki: ARSO DMR, CC BY 4.0, prek Mapterhorn; © OpenStreetMap contributors, ODbL 1.0, prek Overture Maps; spremenjeni podatki Copernicus Sentinel 2025–2026. Navedbe morajo ostati v aplikaciji.
