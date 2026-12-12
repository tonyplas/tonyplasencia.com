import { Mesh, type Point, white, red, amber } from "./geometry";
// The two I-80 decks span the channel between Yerba Buena and Oakland.
// Station 0 is the tower. Tangent and bend points follow the mapped carriageways.
const alignment = [
  [-781, -8290, 1247, 65],
  [-572, -8146, 1406, 65],
  [-391, -8106, 1452, 64],
  [-209, -7955, 1577, 62],
  [0, -7785, 1700, 60],
  [401, -7460, 1935, 56],
  [656, -7234, 2055, 50],
  [796, -7100, 2101, 46],
  [1417, -6487, 2214, 34],
  [2398, -5520, 2393, 16],
  [2845, -5080, 2451, 10],
  [3040, -4887, 2470, 7],
];
function point(x: number, y: number, d: number): Point {
  const i = alignment.findIndex((v) => v[0] > d),
    b = alignment[i],
    a = alignment[i - 1];
  const t = (d - a[0]) / (b[0] - a[0]),
    angle = Math.atan2(b[1] - a[1], b[2] - a[2]);
  return [
    a[1] + t * (b[1] - a[1]) + x * Math.cos(angle),
    a[3] + (b[3] - a[3]) * t + y,
    a[2] + t * (b[2] - a[2]) - x * Math.sin(angle),
  ];
}
export function eastSpan(m: Mesh) {
  const steel = 0xbfc7ca,
    pearl = 0xf8f0df;
  const shaft = (x: number, y: number, z: number): Point => [
    x * 0.586 + z * 0.81 - 7785,
    y,
    1700 + z * 0.586 - x * 0.81,
  ];
  m.roofs.push({ x: -7785, z: 1700, w: 6, l: 6, top: 160 });
  for (const side of [-1, 1]) {
    for (let z = -560; z < 3000; z += 20) {
      const l = side * 5,
        r = side * 35;
      const a = point(l, 0, z),
        b = point(r, 0, z),
        c = point(r, 0, z + 20),
        d = point(l, 0, z + 20);
      const s = z * 0.2;
      m.quad(
        a,
        b,
        c,
        d,
        0x4a5362,
        [0, s, 4],
        [1, s, 4],
        [1, s + 4, 4],
        [0, s + 4, 4],
      );
      for (const w of [l, r]) {
        m.quad(
          point(w, -5, z),
          point(w, -5, z + 20),
          point(w, 0.94, z + 20),
          point(w, 0.94, z),
          0xa7b1ba,
        );
        m.beam(point(w - 0.1, 1, z), point(w - 0.1, 1, z + 20), 0.43, pearl);
      }
      if (z % 60 === 0) {
        const p = point(side * 32, 10, z);
        m.beam(point(r, 0, z), point(r, 9, z), 0.28, steel);
        m.beam(point(r, 9, z), p, 0.23, steel);
        m.light(...p, amber, 26);
      }
      if ((z > 399 || z < -180) && z % 120 === 0) {
        const p = point(20 * side, -5, z);
        m.beam([p[0], -2, p[2]], p, 6, steel);
        m.beam(point(8 * side, -6, z), point(32 * side, -6, z), 4, steel);
      }
    }
    for (const d of [-1, 1]) {
      const a = shaft(5 * side, 0, 6 * d),
        b = shaft(2 * side, 160, 2 * d);
      m.beam(a, b, 3.94, pearl);
      m.beam(
        shaft(6.92 * side, 0, 6 * d),
        shaft(3.94 * side, 160, 2 * d),
        0.21,
        white,
      );
    }
    for (let j = 11; j <= 157; j += 8) {
      const dx = side * (5 - (3 * j) / 160);
      m.beam(
        shaft(dx, j, 6 - j * 0.024),
        shaft(dx, j, -6 + j * 0.024),
        1.89,
        steel,
      );
      m.beam(shaft(-dx, j, dx), shaft(dx, j, dx), 1.89, steel);
    }
    m.light(...shaft(2 * side, 161, 0), red, 32);
    const wire = (z: number) => {
      const k = (1 - Math.min(1, Math.abs(z) / (z < 0 ? 180 : 400))) ** 2;
      return point(side * (35 - 32 * k), 1.6 + 97 * k, z);
    };
    for (let z = -180; z < 400; z += 5) {
      const p = wire(z);
      m.beam(p, wire(z + 5), 1.02, pearl);
      if (z % 10 === 0 && z !== 0) {
        m.beam(p, point(35 * side, 0, z), 0.204, steel);
        m.light(...p, 0xffebca, 10);
      }
    }
    // Moving traffic in the straight section, with a tucked-away turnaround.
    for (let j = 0; j < 69; j++) {
      const x = side * (10 + (j % 5) * 5.05);
      const v = side * (25 - (j % 5) * 1.75),
        tag: Point = [v, (j * 97) % 555, 7];
      const where = (k: number, offset: number) => point(x + k, offset, -184);
      m.beam(
        where(0, 1),
        point(x, 1, -179.5),
        1.7,
        [0x647289, 0xc5c4c3, 0x263644, 0x8d483a][j % 4],
        tag,
      );
      for (const s of [-1, 1]) {
        const lamp = where(s * 0.72, 1.1);
        m.box(
          lamp[0],
          lamp[1],
          lamp[2],
          0.38,
          0.33,
          0.38,
          side < 0 ? white : red,
          0,
          tag,
        );
        m.light(...lamp, side < 0 ? white : red, v, 7, tag[1]);
      }
    }
  }
  m.box(-7785, -2, 1700, 26, 10, 25, 0x656b75);
  m.box(-7785, 157, 1700, 8.5, 3, 8.5, pearl);
}
