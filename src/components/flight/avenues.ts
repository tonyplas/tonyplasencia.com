import { Mesh, type Point, amber, red } from "./geometry";
export type Survey = {
  ground: HTMLImageElement;
  streets: HTMLImageElement;
  downtown: HTMLImageElement;
  airframe: ArrayBuffer;
  data: Int16Array;
};
// Share simultaneous downloads. The browser may reclaim decoded imagery while reading.
let cached: WeakRef<Survey> | undefined;
let request: Promise<Survey> | undefined;
export function survey(): Promise<Survey> {
  const hit = cached?.deref();
  if (hit) return Promise.resolve(hit);
  return (request ??= loadSurvey()
    .then((map) => {
      if (typeof WeakRef !== "undefined") cached = new WeakRef(map);
      return map;
    })
    .finally(() => {
      request = undefined;
    }));
}
async function loadSurvey(): Promise<Survey> {
  async function surface(name: string) {
    const image = new Image();
    image.src = "/oak/" + name + ".webp";
    await image.decode();
    return image;
  }
  const [ground, streets, downtown, airframe, buffer] = await Promise.all([
    surface("ground"),
    surface("streets"),
    surface("downtown"),
    fetch("/oak/airframe.bin").then((r) => {
      if (!r.ok) throw new Error("Missing model");
      return r.arrayBuffer();
    }),
    fetch("/oak/city.bin").then((r) => {
      if (!r.ok) throw new Error("Map unavailable");
      return r.arrayBuffer();
    }),
  ]);
  return { ground, streets, downtown, airframe, data: new Int16Array(buffer) };
}

// One local tangent scale for all scene data. Origin 37.8 N, 122.27 W.
// Samples are ordered west to east in rows starting at the southern edge.
export function elevation(raw: Int16Array) {
  const value = (i: number, j: number) => {
    const h = raw[j * 113 + i],
      x = i * 128 - 9500,
      z = j * 128 - 4608;
    if (x < -4000 && x > -8100) return 0;
    if (x < 1100 && x > -4100 && z < 1860) return 0;
    return Math.max(0, h - 14);
  };
  return (x: number, z: number) => {
    const u = Math.max(0, Math.min(111.999, (x + 9500) / 128)),
      v = Math.max(0, Math.min(71.999, (z + 4608) / 128));
    const a = Math.floor(u),
      b = Math.floor(v),
      dx = u - a,
      dz = v - b;
    return (
      (1 - dz) * ((1 - dx) * value(a, b) + dx * value(a + 1, b)) +
      dz * ((1 - dx) * value(a, b + 1) + dx * value(a + 1, b + 1))
    );
  };
}
export function terrain(ground: (x: number, z: number) => number) {
  const m = new Mesh();
  const point = (i: number, k: number): Point => {
    const x = i * 128 - 9500,
      z = k * 128 - 4608;
    return [x, ground(x, z), z];
  };
  for (let j = 0; j < 72; j++)
    for (let i = 0; i < 112; i++)
      m.quad(
        point(i, j),
        point(i + 1, j),
        point(i + 1, j + 1),
        point(i, j + 1),
        0x354148,
        [0, 0, 13],
      );
  return m;
}
type Batch = (x: number, z: number, far?: boolean) => Mesh;
// Each record is a simplified OSM polygon, roof triangulation, and height interval.
// Missing heights use the OpenMapTiles defaults. Never infer height from a company's identity.
export function footprints(
  raw: Int16Array,
  block: Batch,
  ground: (x: number, z: number) => number,
) {
  let p = 113 * 73 + 768 * 2;
  const n = raw[p++];
  for (let k = 0; k < n; k++) {
    const x = raw[p++],
      z = raw[p++],
      v = raw[p++],
      y = ground(x, z) + 5;
    block(x, z).light(
      x,
      y,
      z,
      k % 11 === 0 ? 0xffede1 : amber,
      v > 210 ? 15 : 9,
    );
  }
  while (p < raw.length) {
    const count = raw[p++],
      indices = raw[p++],
      h = raw[p++],
      base = raw[p++];
    const pts: Point[] = [];
    let x0 = Infinity,
      x1 = -Infinity,
      z0 = Infinity,
      z1 = -Infinity;
    for (let i = 0; i < count; i++) {
      const x = raw[p++] / 2,
        z = raw[p++] / 2;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      z0 = Math.min(z0, z);
      z1 = Math.max(z1, z);
      pts.push([x, 0, z]);
    }
    const x = (x1 + x0) / 2,
      z = (z1 + z0) / 2;
    const y = ground(x, z);
    const top = y + h,
      bottom = base ? y + base : y - 1.5;
    const mesh = block(x, z, h >= 39);
    const seq = Math.abs(Math.round(x * 179 + z * 13));
    const style = h > 29 && seq % 5 !== 2 ? 1 : 2;
    const wall = [
      0x514944, 0x57606a, 0x44535b, 0x494649, 0x8d7969, 0x36414b, 0x665750,
    ][seq % 7];
    const roof = [0x484952, 0x555256, 0x343f4c, 0x55595f, 0x383941][seq % 5];
    for (const pt of pts) pt[1] = top;
    for (let i = 0; i < indices; i += 3)
      mesh.tri(pts[raw[p++]], pts[raw[p++]], pts[raw[p++]], roof, [0, 0, 14]);
    if (h > 12)
      mesh.roofs.push({ x, z, top, w: (x1 - x0) / 2, l: (z1 - z0) / 2 });
    for (let i = 0; i < count; i++) {
      const a = pts[i],
        b = pts[(i + 1) % count],
        dx = b[0] - a[0],
        dz = b[2] - a[2],
        span = Math.hypot(dx, dz);
      const left: Point = [a[0], bottom, a[2]],
        right: Point = [b[0], bottom, b[2]];
      const u = (seq % 147) + i * 5,
        v = Math.max(1, Math.round((top - bottom) / 3.54)),
        s = u + Math.max(1, Math.round(span / (style === 1 ? 2.74 : 3.44)));
      if (h <= 4 || span < 1.4) mesh.quad(left, right, b, a, wall);
      else
        mesh.quad(
          left,
          right,
          b,
          a,
          wall,
          [u, 0, style],
          [s, 0, style],
          [s, v, style],
          [u, v, style],
        );
      if (h > 44 && span > 8) mesh.beam(a, b, 0.5, 0x9f9590);
    }
    if (h > 55 && seq % 3 === 0)
      mesh.light(pts[0][0], top + 0.7, pts[0][2], red, 18);
  }
}
