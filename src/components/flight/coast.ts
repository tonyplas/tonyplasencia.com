import { Mesh, type Point, amber, red, white } from "./geometry";
const steel = 0x899ba9,
  pearl = 0xe4ded1,
  navy = 0x27394b;

// Four slightly splayed steel shafts and the east span's self-anchored cable.
// The suspender lines lean out to the edge of the deck.
export function eastSpan(m: Mesh) {
  const z0 = 136;
  // Splayed tower clearance for a pilot passing on either side of the shaft.
  m.roofs.push({ x: 0, z: z0, top: 135, w: 3.3, l: 4.5 });
  m.box(0, -2, z0, 23, 8, 26, 0x677989);
  m.box(0, 6, z0, 16, 7, 21, steel);
  for (const d of [-1, 1]) {
    for (const side of [-1, 1]) {
      const foot: Point = [d * 4.6, 6, z0 + side * 5.5],
        head: Point = [d * 1.7, 134, z0 + side * 1.75];
      m.beam(foot, head, 3.04, pearl);
      m.beam(
        [foot[0] + d * 1.5, 6, foot[2]],
        [head[0] + d * 1.5, 134, head[2]],
        0.21,
        white,
      );
    }
    for (let h = 17; h < 126; h += 9) {
      const dx = d * (4.8 - h * 0.023);
      m.box(dx, h, z0, 1.78, 1.16, 11.7 - h * 0.052, steel);
      m.box(0, h, z0 + dx, Math.abs(dx) * 2, 1.04, 1.48, steel);
    }
    m.box(0, 129, z0, 7.4, 2.6, 8, steel);
    m.box(0, 133, z0, 7.75, 1.2, 8.7, pearl);
    m.box(2.5 * d, 134.2, z0, 0.69, 0.78, 0.69, red);
    m.light(2.5 * d, 134.7, z0, red, 26);
    const cable = (z: number): Point => {
      const t = Math.min(1, Math.abs(z - z0) / (z < z0 ? 224 : 256));
      const k = (1 - t) ** 2;
      return [d * (23 - 20.2 * k), 17.2 + 115 * k, z];
    };
    for (let z = -88; z < 392; z += 4) {
      const p = cable(z),
        q = cable(z + 4);
      m.beam(p, q, 0.82, pearl);
      if (z % 8 === 0 && z !== z0) {
        m.beam(p, [22.6 * d, 15.8, z], 0.176, 0xbac4ca);
        m.box(p[0], p[1] + 0.34, z, 0.41, 0.35, 0.52, white);
        m.light(p[0], p[1] + 0.6, z, 0xffd18a, 11);
      }
    }
    m.box(12.3 * d, 11.8, 158, 21.65, 4.14, 544, 0x596878);
    m.box(22.7 * d, 14.25, 158, 1.52, 1.51, 544, pearl);
    m.box(22.7 * d, 15.86, 158, 1.84, 0.36, 544, steel);
    m.box(1.95 * d, 15.9, 158, 0.62, 1.16, 544, 0xbec9c8);
    for (const z of [-82, -42, 330, 371, 411]) {
      m.box(d * 13, -2, z, 4.6, 13, 5.7, steel);
      m.box(d * 13, 10, z, 19.1, 1.8, 4.9, pearl);
    }
  }
}

export function gantry(
  m: Mesh,
  x: number,
  z: number,
  base: number,
  top: number,
  span: number,
) {
  for (const d of [-1, 1]) {
    const foot = x + d * span;
    for (const k of [-1, 1]) {
      m.box(foot, base, z + 2 * k, 1.2, top - base + 2, 1.2, steel);
      m.box(foot, base, z + 2 * k, 2.4, 2, 2.4, navy);
      m.beam(
        [foot, top - 7, z + 2 * k],
        [foot - d * 6, top, z + 2 * k],
        0.61,
        steel,
      );
    }
    for (let h = base; h < top - 3; h += 4)
      m.beam([foot, h, z + d * 2], [foot, h + 4, z - d * 2], 0.4, steel);
    for (const y of [top, top + 2.3])
      m.box(x, y, z + d * 2, span * 2 + 1.2, 0.49, 0.55, steel);
    for (let j = -span; j < span; j += 4)
      m.beam(
        [x + j, top, z + d * 2],
        [x + j + 4, top + 2.3, z + d * 2],
        0.32,
        steel,
      );
    m.light(foot, top + 3, z, amber, 12);
  }
}

export function harbor(m: Mesh) {
  for (const d of [-1, 1]) {
    m.box(d * 271, -1, 335, 427, 5.95, 130, 0x465562, 0, [0, 0, 13]);
    m.box(d * 271, 1.4, 270, 427, 3.42, 1.3, 0x60646d);
    for (let i = 0; i < 25; i++) {
      const x = d * (62 + i * 17);
      m.box(x, 0, 269, 1.2, 5.8, 1.4, navy);
      if (i % 2 === 0) {
        m.box(x, 5.1, 270, 0.22, 7.4, 0.22, steel);
        m.box(x, 12.2, 270, 0.85, 0.39, 0.85, amber);
        m.light(x, 12.4, 270, amber, 20);
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = d * (182 + i * 79);
      m.box(x, 4.95, 347, 68, 11, 37, 0x574949, 2);
      m.box(x, 15.9, 347, 70, 1.1, 39, 0x797c80);
      for (let j = -3; j <= 3; j++)
        m.box(x + j * 8, 17.05, 347, 1.3, 0.42, 37, steel);
    }
  }
  m.box(0, -2, 395, 116, 6.96, 10, 0x4a5761);
  // Tug crossing beneath the viaduct. All vertices share the same motion.
  const tug: Point = [-3.3, 498, 12];
  m.box(0, -1, 69, 21, 2.56, 7.6, 0xa24737, 0, tug);
  m.box(0, 1.52, 69, 22, 0.78, 8, navy, 0, tug);
  m.box(-2, 2.3, 69, 11, 2.6, 6, 0xd4c0a8, 0, tug);
  m.box(-4, 4.9, 69, 6.6, 1.85, 6.45, navy, 0, tug);
  for (let j = -1; j < 2; j++)
    m.box(-4 + j * 1.94, 5.37, 65.75, 1.72, 0.86, 0.16, 0xffcc85, 0, tug);
  m.box(-4, 6.75, 69, 7.21, 0.52, 7.1, pearl, 0, tug);
  m.box(-3, 7, 69, 0.24, 4, 0.21, steel, 0, tug);
  m.box(-3, 11, 69, 0.42, 0.43, 0.42, white, 0, tug);
  for (const k of [-1, 1])
    m.box(5, 2, 69 + k * 2, 1.84, 3.9, 1.37, navy, 0, tug);
  // Container vessel, with a tapered bow, bridge and stacks of reefers.
  const x = -143,
    z = 212;
  m.box(x, -2, z, 104, 9, 24, 0x853831);
  m.box(x, 6.6, z, 104, 4.3, 24, navy);
  for (const k of [-1, 1]) {
    m.quad(
      [x + 52, -1, z + k * 12],
      [x + 52, 11, z + k * 12],
      [x + 68, 11, z],
      [x + 60, -1, z],
      navy,
    );
    m.tri([x + 52, 11, z + k * 12], [x + 68, 11, z], [x + 52, 11, z], steel);
    m.box(x, 10.8, z + k * 11.9, 104, 0.39, 0.47, pearl);
  }
  m.box(x - 38, 11, z, 12.5, 13, 18, pearl, 2);
  m.box(x - 38, 24, z, 14, 2.72, 23, 0x3f5161);
  m.box(x - 38, 26.72, z, 15, 0.68, 24, pearl);
  m.box(x - 38, 27, z, 0.53, 8, 0.6, steel);
  m.light(x - 38, 35, z, red, 21);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const h = 2 + ((i + j) % 3);
      for (let k = 0; k < h; k++)
        m.box(
          x + i * 11 - 23,
          11 + k * 3,
          z + j * 5.4 - 8,
          10.85,
          2.85,
          5.2,
          [0x953d33, 0x296588, 0x986045, 0xb0ac98, 0x295462][
            (i + k * 3 + 2 * j) % 5
          ],
        );
    }
}
