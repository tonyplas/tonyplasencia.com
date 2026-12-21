import type { Blocks, Point } from "./blocks";
import { smooth } from "./route";

// The miniature compresses the east ridge around the back of the town.
// Use the same surface for the mesh, streets, houses and flight clearance.
export const observatory = [9, -48] as const;
const yard = (x: number, z: number) =>
  Math.hypot(x - observatory[0], z - observatory[1]);
export function ground(x: number, z: number) {
  const d = Math.hypot(Math.max(x - 34, 0), Math.max(-z - 33, 0));
  if (d <= 0 || d > 32) return 0;
  const edge =
    smooth((x + 5) / 11) * smooth((40 - z) / 12) * smooth((32 - d) / 10);
  const ridge =
    12.7 +
    2.1 * Math.sin(0.26 * x + 0.16 * z) +
    1.5 * Math.sin(0.45 * z - 0.13 * x) +
    1.3 * Math.cos(0.42 * x + 0.34 * z);
  const rise =
    smooth((d + 1.5) / 21) * ridge + 1.1 * Math.sin(d * 0.64) * smooth(d / 7);
  return edge * (rise + (12 - rise) * smooth((9 - yard(x, z)) / 4));
}

export function hillClearance(x: number, z: number) {
  if (x < 30 && z > -29) return 0;
  const level = ground(x, z);
  const top = Math.max(
    level,
    ground(x + 2, z),
    ground(x, z - 2),
    ground(x - 2, z),
    ground(x, z + 2),
  );
  return top > 0.1 ? top + (yard(x, z) < 6 ? 6 : 4.2) : 0;
}

export function hills(m: Blocks) {
  m.motion = 0;
  const point = (x: number, z: number): Point => [x, ground(x, z) - 0.04, z];
  const box = m.box.bind(m),
    tube = m.tube.bind(m);
  for (let x = -6; x < 66; x += 2)
    for (let z = -66; z < 40; z += 2) {
      const a = point(x, z),
        b = point(x + 2, z),
        c = point(x + 2, z + 2),
        d = point(x, z + 2);
      const h = (a[1] + b[1] + c[1] + d[1]) / 4;
      if (h <= -0.039) continue;
      const color =
        h < 1.8 ? 0xbfc86d : h < 5.2 ? 0x93b55f : h < 9 ? 0x65a862 : 0x458b69;
      const tint = (s: number) =>
        0.97 + Math.max(-0.22, Math.min(0.21, s * 0.14)) + 0.065 * m.random();
      m.quad(a, b, c, a, color, tint(b[1] - c[1] + 0.45 * (b[1] - a[1])));
      m.quad(a, c, d, a, color, tint(a[1] - d[1] + 0.45 * (c[1] - d[1])));
    }

  // Skyline Boulevard bends around the shoulder of the ridge.
  const path: Point[] = [];
  function road(x: number, z: number) {
    const next: Point = [x, ground(x, z) + 0.26, z];
    const prev = path.at(-1);
    if (prev) {
      const dx = x - prev[0],
        dz = z - prev[2],
        r = 0.69 / Math.hypot(dx, dz);
      const side = (p: Point, w: number): Point => [
        p[0] + dz * r * w,
        p[1],
        p[2] - dx * r * w,
      ];
      for (const k of [1, -1]) {
        m.quad(side(prev, k), side(next, k), next, prev, 0x54605e);
        tube(side(prev, k), side(next, k), 0.065, 0xffdfa2, 0.065, 4);
      }
      if (path.length % 2) tube(prev, next, 0.038, 0xffca5a, 0.038, 3);
    }
    path.push(next);
  }
  for (let x = 0; x <= 32; x++) road(x, -41.6 + 1.12 * Math.sin(x * 0.32));
  for (let i = 1; i <= 17; i++) {
    const theta = (i * Math.PI) / 34;
    road(32 + 11 * Math.sin(theta), -31.45 - 10.96 * Math.cos(theta));
  }
  for (let z = -31; z <= 35; z++)
    road(43 + 1.55 * Math.sin((z + 31) * 0.29), z);
  // Layer the wooded ridges behind the domes, receding into the bay haze.
  for (let i = 0; i < 13; i++) {
    const x = i * 5.5,
      z = -72 - 6 * Math.sin(0.42 * i);
    m.ball(x, -3, z, 18, 0x619588, 14 + 5 * Math.sin(0.77 * i), 16, 9);
    m.ball(x, -2, z + 6, 11, 0x418462, 10 + 4 * Math.cos(1.1 * i), 11, 8);
  }
  const homes: Point[] = [];
  const nextToRoad = (x: number, z: number, r: number) =>
    path.some(([u, , v]) => Math.hypot(x - u, z - v) < r);
  for (let i = 0; i < 500; i++) {
    const x = m.random() * 56,
      z = m.random() * 86 - 56,
      h = ground(x, z);
    if (
      h < 1 ||
      h > 10 ||
      yard(x, z) < 7 ||
      nextToRoad(x, z, 2.15) ||
      homes.some(([u, , v]) => Math.hypot(x - u, z - v) < 3.25)
    )
      continue;
    homes.push([x, h, z]);
    const roof = m.pick([0xb65436, 0xe07846, 0x415a6c, 0x945039]);
    box(
      x,
      h - 1.05,
      z,
      2.26,
      2.56,
      1.8,
      m.pick([0xffedbd, 0xffdfae, 0xfffbdd, 0xf0bd78]),
    );
    box(x, h + 0.87, z + 0.912, 1.52, 0.46, 0.04, 0x395867);
    box(x - 1.135, h + 0.87, z, 0.04, 0.46, 0.98, 0x37586a);
    for (const k of [-1, 1]) {
      const a = z + 1.09 * k;
      m.quad(
        [x - 1.31, h + 1.48, a],
        [x + 1.31, h + 1.48, a],
        [x + 1.31, h + 2, z],
        [x - 1.31, h + 2, z],
        roof,
        k < 0 ? 0.82 : 1,
      );
    }
  }
  for (let i = 0; i < 1140; i++) {
    const x = m.random() * 66 - 3,
      z = m.random() * 96 - 62,
      h = ground(x, z);
    if (
      h < 0.62 ||
      yard(x, z) < 5.8 ||
      nextToRoad(x, z, 1.3) ||
      homes.some(([u, , v]) => Math.hypot(u - x, v - z) < 1.9)
    )
      continue;
    const size = 0.49 + 0.67 * m.random();
    const green = m.pick([0x246958, 0x258055, 0x459c60, 0x1c6354, 0x427b47]);
    if (i % 5 === 0) {
      m.ball(x, h + 0.71, z, size, 0x7fab48, size * 1.22, size, 4);
    } else {
      tube(
        [x, h - 0.55, z],
        [x, h + 3.15 * size, z],
        0.88 * size,
        green,
        0.025,
        5,
      );
      tube(
        [x, h + 1.05 * size, z],
        [x, h + 3.92 * size, z],
        0.64 * size,
        green,
        0.02,
        5,
      );
    }
  }
  // White telescope domes rise above the redwoods at Chabot.
  const [x, z] = observatory;
  tube([x, 9, z], [x, 12.3, z], 5.66, 0xc19f68, 5.12, 14);
  tube([x, 12.28, z], [x, 12.43, z], 5.16, 0xeedeb2, 5.16, 14);
  box(x, 12.4, z, 6.7, 1.34, 3.25, 0x5d8789);
  for (const [dx, dz, r] of [
    [-1.8, 0.78, 2.02],
    [2.05, -1.09, 1.52],
  ]) {
    const mid: Point = [x + dx, 14.88, z + dz];
    tube([mid[0], 12.45, mid[2]], mid, r, 0xe6e0c6, r, 16);
    m.ball(...mid, r, 0xfcffff, r, r, 16);
    tube(
      [mid[0], 14.82, mid[2]],
      [mid[0], 15.08, mid[2]],
      r + 0.06,
      0x387780,
      r + 0.06,
      16,
    );
    for (let i = 0; i < 8; i++) {
      const tip = (j: number): Point => [
        mid[0],
        mid[1] + Math.sin(j * 0.38) * r,
        mid[2] + Math.cos(j * 0.38) * r,
      ];
      tube(tip(i), tip(i + 1), 0.17, 0x2e495c, 0.17, 5);
    }
  }
  box(x, 12.38, z + 3.08, 5.7, 1.29, 0.29, 0x143247);
  m.print(x, 12.43, z + 3.24, 5.55, 1.21, 28);
}
