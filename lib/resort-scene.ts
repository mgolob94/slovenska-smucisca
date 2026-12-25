import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { pisteColor, type ResortData, type Ride as RidePiste, type Vec3 } from "./pistes";

/** Različica v naslovu prepreči, da bi se nova koda srečala s starimi podatki iz predpomnilnika. */
const dataUrl = (file: string) => `/data/${file}?v=${process.env.DATA_VERSION}`;

export type Layers = { satellite: boolean; trees: boolean; pistes: boolean };
export type RideStatus = { name: string; kmh: number; altitude: number };
type Callbacks = { onRide: (status: RideStatus | null) => void };
type Ride = { name: string; curve: THREE.CatmullRomCurve3; length: number; distance: number; speed: number; started: boolean };

const SKY = 0xa9c9e6;
const AERIAL = new Set(["chair_lift", "gondola", "cable_car"]);
const isNarrow = () => window.innerWidth <= 620;

async function get(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}
async function getImage(url: string, signal: AbortSignal) {
  return createImageBitmap(await (await get(url, signal)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
}

/** Ponovljiv generator, da so drevesa ob vsakem nalaganju na istem mestu. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
}

export class ResortScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(55, 1, 2, 30000);
  private controls: OrbitControls;
  private abort = new AbortController();
  private observer: ResizeObserver;
  /** Ko je 3D prikaz zunaj zaslona, se ne izrisuje. */
  private visibility: IntersectionObserver;
  private visible = true;
  private data?: ResortData;
  private heights = new Float32Array();
  private terrain?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  private snow?: THREE.Texture;
  private satellite?: Promise<THREE.Texture>;
  private trees?: THREE.Object3D;
  private pistes?: THREE.Object3D;
  private labels: { element: HTMLElement; position: THREE.Vector3; width: number; piste: boolean }[] = [];
  private layers: Layers = { satellite: false, trees: true, pistes: true };
  private ride: Ride | null = null;
  private last = 0;
  private lastStatus = 0;
  private width = 1;
  private height = 1;
  private v = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private labelHost: HTMLElement,
    private slug: string,
    private callbacks: Callbacks,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = new THREE.Color(SKY);
    this.scene.fog = new THREE.Fog(SKY, 3000, 16000);
    const sun = new THREE.DirectionalLight(0xfff3dc, 2.6);
    sun.position.set(-0.7, 0.75, 0.55);
    this.scene.add(sun, new THREE.HemisphereLight(0xcfe3f7, 0x8a97a5, 1.5));
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.maxPolarAngle = 1.5;
    this.controls.zoomToCursor = true;
    this.controls.enableDamping = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.updateLoop();
    });
    this.visibility.observe(canvas);
    this.resize();
  }

  async load(): Promise<RidePiste[]> {
    const { signal } = this.abort;
    const [data, heightImage, snow] = await Promise.all([
      get(dataUrl(`${this.slug}.json`), signal).then((r) => r.json() as Promise<ResortData>),
      getImage(dataUrl(`${this.slug}.png`), signal),
      this.texture(dataUrl(`${this.slug}.jpg`)),
    ]);
    signal.throwIfAborted();
    this.data = data;
    this.snow = snow;
    const forest = this.buildTerrain(heightImage);
    this.buildTrees(forest);
    this.buildPistes();
    this.buildLifts();
    this.buildBuildings();
    this.buildLabels();
    this.setLayers(this.layers);
    this.resetCamera();
    this.step(0);
    this.updateLoop();
    return data.rides;
  }

  setLayers(layers: Layers) {
    this.layers = layers;
    if (this.trees) this.trees.visible = layers.trees;
    if (this.pistes) this.pistes.visible = layers.pistes && !this.ride;
    if (!this.terrain || !this.snow) return;
    if (!layers.satellite) return this.setMap(this.snow);
    this.satellite ??= this.texture(dataUrl(`${this.slug}-sat.jpg`));
    this.satellite.then(
      (map) => this.layers.satellite && !this.abort.signal.aborted && this.setMap(map),
      () => (this.satellite = undefined),
    );
  }

  startRide(piste: RidePiste, name: string) {
    const points = piste.p[0][1] < piste.p[piste.p.length - 1][1] ? [...piste.p].reverse() : piste.p;
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], 0, p[2])), false, "centripetal");
    this.ride = { name, curve, length: curve.getLength(), distance: 0, speed: 4, started: false };
    this.lastStatus = 0;
    this.controls.enabled = false;
    this.labelHost.hidden = true;
    if (this.pistes) this.pistes.visible = false;
  }

  endRide() {
    if (!this.ride) return;
    this.ride = null;
    this.controls.enabled = true;
    this.labelHost.hidden = false;
    if (this.pistes) this.pistes.visible = this.layers.pistes;
    this.resetCamera();
    this.callbacks.onRide(null);
  }

  dispose() {
    this.abort.abort();
    this.observer.disconnect();
    this.visibility.disconnect();
    this.renderer.setAnimationLoop(null);
    this.controls.dispose();
    this.scene.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.snow?.dispose();
    this.satellite?.then((t) => t.dispose(), () => {});
    this.labelHost.replaceChildren();
    this.renderer.dispose();
  }

  private updateLoop() {
    if (!this.data || this.abort.signal.aborted) return;
    this.renderer.setAnimationLoop(
      this.visible
        ? (t) => {
            const dt = Math.min(0.05, (t - this.last) / 1000);
            this.last = t;
            this.step(dt);
          }
        : null,
    );
  }

  private async texture(url: string) {
    const texture = new THREE.Texture(await getImage(url, this.abort.signal));
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  }

  private setMap(map: THREE.Texture) {
    if (!this.terrain) return;
    this.terrain.material.map = map;
    this.terrain.material.needsUpdate = true;
  }

  private heightAt(x: number, z: number) {
    const { size, n } = this.data!;
    const u = THREE.MathUtils.clamp((x / size[0] + 0.5) * (n[0] - 1), 0, n[0] - 1.001);
    const v = THREE.MathUtils.clamp((z / size[1] + 0.5) * (n[1] - 1), 0, n[1] - 1.001);
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n[0] + i, h = this.heights;
    return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n[0]] * (1 - a) + h[k + n[0] + 1] * a) * b;
  }

  /** PNG: R in G sta 16-bitna višina, B je delež gozda. */
  private buildTerrain(image: ImageBitmap) {
    const { size, n, min, max } = this.data!;
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = n;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas 2D ni na voljo");
    context.drawImage(image, 0, 0);
    image.close();
    const pixels = context.getImageData(0, 0, n[0], n[1]).data;
    const count = n[0] * n[1];
    this.heights = new Float32Array(count);
    const forest = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      this.heights[i] = min + ((pixels[i * 4] * 256 + pixels[i * 4 + 1]) / 65535) * (max - min);
      forest[i] = pixels[i * 4 + 2];
    }
    const geometry = new THREE.PlaneGeometry(size[0], size[1], n[0] - 1, n[1] - 1);
    geometry.rotateX(-Math.PI / 2);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < count; i++) {
      position.setY(i, this.heights[i]);
      uv.setY(i, 1 - uv.getY(i));
    }
    geometry.computeVertexNormals();
    this.terrain = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map: this.snow }));
    this.scene.add(this.terrain);
    return forest;
  }

  private buildTrees(forest: Uint8Array) {
    const { size: [w, d], n: [nx, ny] } = this.data!;
    const next = random(7);
    const limit = isNarrow() ? 22000 : 60000;
    const spots: [number, number][] = [];
    for (let i = 0; i < limit * 3 && spots.length < limit; i++) {
      const x = (next() - 0.5) * w, z = (next() - 0.5) * d;
      const cell = Math.floor((z / d + 0.5) * (ny - 1)) * nx + Math.floor((x / w + 0.5) * (nx - 1));
      if (forest[cell] > 150) spots.push([x, z]);
    }
    const crown = new THREE.ConeGeometry(0.23, 0.75, 5).translate(0, 0.62, 0);
    const trunk = new THREE.CylinderGeometry(0.03, 0.04, 0.3, 4).translate(0, 0.12, 0);
    const trees = new THREE.InstancedMesh(mergeGeometries([crown, trunk]), new THREE.MeshLambertMaterial(), spots.length);
    const matrix = new THREE.Matrix4(), color = new THREE.Color();
    spots.forEach(([x, z], i) => {
      const y = this.heightAt(x, z);
      const scale = (12 + next() * 12) * (y > 1550 ? 0.6 : 1);
      trees.setMatrixAt(i, matrix.makeScale(scale, scale, scale).setPosition(x, y - 0.5, z));
      trees.setColorAt(i, color.setHSL(0.37 + next() * 0.05, 0.25, 0.17 + next() * 0.1));
    });
    this.trees = trees;
    this.scene.add(trees);
  }

  private ribbon(points: Vec3[], halfWidth: number) {
    const positions: number[] = [], index: number[] = [];
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[2] - a[2], length = Math.hypot(dx, dz) || 1;
      for (const side of [-halfWidth, halfWidth]) {
        const x = p[0] - (dz / length) * side, z = p[2] + (dx / length) * side;
        positions.push(x, this.heightAt(x, z) + 2.2, z);
      }
      if (i) {
        const k = i * 2;
        index.push(k - 2, k - 1, k, k - 1, k + 1, k);
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    return geometry;
  }

  private buildPistes() {
    const group = new THREE.Group();
    const halfWidth = Math.max(3, this.data!.size[0] / 1500);
    for (const piste of this.data!.pistes) {
      const material = new THREE.MeshBasicMaterial({
        color: pisteColor(piste.d), side: THREE.DoubleSide, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -4,
      });
      group.add(new THREE.Mesh(this.ribbon(piste.p, halfWidth), material));
    }
    this.pistes = group;
    this.scene.add(group);
  }

  private buildLifts() {
    const poles: THREE.BufferGeometry[] = [], cable: THREE.Vector3[] = [];
    const cabins: { at: THREE.Vector3; scale: number; angle: number }[] = [];
    for (const lift of this.data!.lifts) {
      const aerial = AERIAL.has(lift.t), carpet = lift.t === "magic_carpet";
      const poleHeight = carpet ? 0.6 : !aerial ? 7 : lift.t === "chair_lift" ? 11 : 16;
      const bottom = lift.p[0], top = lift.p[lift.p.length - 1];
      let supports: Vec3[] = [bottom, ...lift.y, top];
      if (!lift.y.length && !carpet && lift.t !== "cable_car") {
        // OSM nima stebrov: razporedi jih približno na 110 m.
        const count = Math.max(1, Math.round(lift.l / 110));
        supports = Array.from({ length: count + 1 }, (_, i) => [
          bottom[0] + ((top[0] - bottom[0]) * i) / count, 0, bottom[2] + ((top[2] - bottom[2]) * i) / count,
        ]);
      }
      const heads = supports.map(([x, , z], i) => {
        const h = i && i < supports.length - 1 ? poleHeight : Math.min(poleHeight, 6);
        const ground = this.heightAt(x, z);
        poles.push(new THREE.CylinderGeometry(0.5, 0.9, h + 3, 6).translate(x, ground + h / 2 - 1.5, z));
        return new THREE.Vector3(x, ground + h, z);
      });
      for (let i = 1; i < heads.length; i++) {
        const from = heads[i - 1], to = heads[i], span = from.distanceTo(to);
        const direction = to.clone().sub(from).setY(0).normalize();
        const offset = new THREE.Vector3(-direction.z, 0, direction.x).multiplyScalar(aerial ? 2.4 : 0.8);
        const at = (k: number, side: number) => {
          const point = from.clone().lerp(to, k).addScaledVector(offset, side);
          point.y -= span * 0.08 * k * (1 - k);
          return point;
        };
        for (const side of [-1, 1]) {
          for (let k = 0; k < 8; k++) cable.push(at(k / 8, side), at((k + 1) / 8, side));
          if (!aerial || lift.t === "cable_car") continue;
          const spacing = lift.t === "gondola" ? 90 : 32;
          for (let m = spacing / 2; m < span; m += spacing)
            cabins.push({ at: at(m / span, side), scale: lift.t === "gondola" ? 2.1 : 1.5, angle: Math.atan2(direction.x, direction.z) });
        }
      }
    }
    if (!poles.length) return;
    this.scene.add(new THREE.Mesh(mergeGeometries(poles), new THREE.MeshLambertMaterial({ color: 0x56636e })));
    poles.forEach((p) => p.dispose());
    this.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(cable), new THREE.LineBasicMaterial({ color: 0x222a30 })));
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 1, 0.6), new THREE.MeshLambertMaterial({ color: 0xe4572e }), cabins.length);
    const matrix = new THREE.Matrix4();
    cabins.forEach(({ at, scale, angle }, i) =>
      mesh.setMatrixAt(i, matrix.makeRotationY(angle).scale(this.v.setScalar(scale)).setPosition(at.x, at.y - 2.6, at.z)),
    );
    this.scene.add(mesh);
  }

  private buildBuildings() {
    const parts = this.data!.b.map(([base, height, outline]) => {
      const shape = new THREE.Shape();
      for (let i = 0; i < outline.length; i += 2) shape[i ? "lineTo" : "moveTo"](outline[i], -outline[i + 1]);
      return new THREE.ExtrudeGeometry(shape, { depth: height + 3, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, base - 1.5, 0);
    });
    if (!parts.length) return;
    this.scene.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ color: 0xb98f6a })));
    parts.forEach((p) => p.dispose());
  }

  private buildLabels() {
    const { peaks, lifts, rides } = this.data!;
    const items: [string, Vec3, number, string?][] = [
      ...rides.map((r): [string, Vec3, number, string] => [r.n ?? String(r.i), r.p[Math.floor(r.p.length * 0.4)], 8, pisteColor(r.d)]),
      ...peaks.map(([name, p]): [string, Vec3, number] => [`${name} ${Math.round(p[1])} m`, p, 12]),
      ...lifts.filter((l) => l.n && l.l > 300).map((l): [string, Vec3, number] => [l.n!, l.p[Math.floor(l.p.length / 2)], 22]),
    ];
    this.labels = items.map(([text, [x, , z], lift, color]) => {
      const element = document.createElement("span");
      element.textContent = text;
      if (color) {
        element.style.cssText = `background:#fff;border:2px solid ${color};border-radius:4px;padding:0 5px;text-shadow:none;line-height:1.3`;
      }
      this.labelHost.append(element);
      return { element, piste: !!color, width: text.length * 7.5 + (color ? 14 : 0), position: new THREE.Vector3(x, this.heightAt(x, z) + lift, z) };
    });
  }

  private placeLabels() {
    const used: { x: number; y: number; width: number }[] = [];
    for (const { element, position, width, piste } of this.labels) {
      this.v.copy(position).project(this.camera);
      const x = ((this.v.x + 1) / 2) * this.width, y = ((1 - this.v.y) / 2) * this.height;
      const visible = (!piste || this.layers.pistes) && this.v.z < 1 && x > 0 && x < this.width && y > 0 && y < this.height
        && !used.some((u) => Math.abs(u.x - x) < (u.width + width) / 2 && Math.abs(u.y - y) < 24);
      element.style.display = visible ? "" : "none";
      if (!visible) continue;
      used.push({ x, y, width });
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }

  private resetCamera() {
    const { lifts } = this.data!;
    const ends = lifts.flatMap((l) => [l.p[0], l.p[l.p.length - 1]]);
    const cx = ends.reduce((s, p) => s + p[0], 0) / ends.length, cz = ends.reduce((s, p) => s + p[2], 0) / ends.length;
    const main = lifts.reduce((a, b) => (b.l > a.l ? b : a));
    const bottom = main.p[0], top = main.p[main.p.length - 1];
    const dx = bottom[0] - top[0], dz = bottom[2] - top[2], length = Math.hypot(dx, dz) || 1;
    const spread = Math.max(...ends.map((p) => Math.hypot(p[0] - cx, p[2] - cz)));
    const radius = THREE.MathUtils.clamp(spread * 1.35, 900, 3600);
    const x = cx + (dx / length) * radius, z = cz + (dz / length) * radius, y = this.heightAt(cx, cz);
    this.controls.target.set(cx, y, cz);
    this.camera.position.set(x, Math.max(y + radius * 0.62, this.heightAt(x, z) + 80), z);
    this.controls.maxDistance = radius * 5;
    this.controls.update();
  }

  private resize() {
    this.width = this.canvas.clientWidth || 1;
    this.height = this.canvas.clientHeight || 1;
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    // Središče pogleda umakni izpod plošče.
    if (isNarrow()) this.camera.setViewOffset(this.width, this.height, 0, -this.height * 0.2, this.width, this.height);
    else this.camera.setViewOffset(this.width, this.height, -170, 0, this.width, this.height);
  }

  private stepRide(ride: Ride, dt: number) {
    const u = ride.distance / ride.length;
    if (u >= 0.995) return this.endRide();
    const here = ride.curve.getPointAt(u), ahead = ride.curve.getPointAt(Math.min(1, (ride.distance + 30) / ride.length));
    const y = this.heightAt(here.x, here.z), yAhead = this.heightAt(ahead.x, ahead.z);
    const slope = (y - yAhead) / Math.max(1, here.distanceTo(ahead));
    ride.speed += (THREE.MathUtils.clamp(6 + slope * 55, 4, 26) - ride.speed) * Math.min(1, dt * 0.8);
    ride.distance += ride.speed * dt;
    this.camera.position.lerp(this.v.set(here.x, y + 4.2, here.z), ride.started ? Math.min(1, dt * 8) : 1);
    ride.started = true;
    this.camera.lookAt(ahead.x, yAhead + 1.5, ahead.z);
    if (!this.lastStatus || this.last - this.lastStatus > 200) {
      this.lastStatus = this.last || 1;
      this.callbacks.onRide({ name: ride.name, kmh: Math.round(ride.speed * 3.6), altitude: Math.round(y) });
    }
  }

  private step(dt: number) {
    if (this.ride) this.stepRide(this.ride, dt);
    else {
      this.controls.update();
      const { position } = this.camera, { size } = this.data!;
      if (Math.abs(position.x) < size[0] / 2 && Math.abs(position.z) < size[1] / 2)
        position.y = Math.max(position.y, this.heightAt(position.x, position.z) + 4);
      this.placeLabels();
    }
    this.renderer.render(this.scene, this.camera);
  }
}
