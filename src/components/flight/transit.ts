import { Mesh, type Point, white, amber, red } from "./geometry";
import streets from "./streets.json";

// Local metres along the West Oakland aerial alignment from the portal to downtown.
// The two tracks share a centreline. Each car follows the bend independently.
function line(points: number[][]) {
  const segments = points
    .slice(1)
    .map(([x, z], i) => {
      const [east, north] = points[i],
        dx = x - east,
        dz = z - north,
        length = Math.hypot(dx, dz);
      return { east, north, u: dx / length, v: dz / length, length };
    })
    .filter((a) => a.length > 0);
  const length = segments.reduce((sum, s) => sum + s.length, 0);
  function at(d: number) {
    d = ((d % length) + length) % length;
    for (const s of segments) {
      if (d <= s.length)
        return { ...s, x: s.east + s.u * d, z: s.north + s.v * d };
      d -= s.length;
    }
    return { ...segments[0], x: points[0][0], z: points[0][1] };
  }
  return { length, at };
}
const rail = line([
  [-4050, 978],
  [-3902, 961],
  [-3248, 878],
  [-3067, 838],
  [-2591, 705],
  [-2445, 659],
  [-1827, 350],
  [-1749, 321],
  [-1327, 199],
  [-1233, 164],
  [-1139, 115],
  [-876, -46],
  [-659, -163],
]);
const roads = streets.drive.map(line);
const station = 1896;
function level(d: number) {
  return (
    1 +
    11 * Math.min(1, Math.max(0, d / 165), Math.max(0, (rail.length - d) / 250))
  );
}
export function waterfront(m: Mesh) {
  const p = (d: number, w: number, h: number): Point => {
    const a = rail.at(d);
    return [a.x + w * a.v, level(d) + h, a.z - w * a.u];
  };
  for (let d = 0; d < rail.length - 1; d += 19) {
    const next = Math.min(rail.length - 0.1, d + 19);
    for (const side of [-1, 1]) {
      const offset = side * 2.65;
      m.beam(p(d, offset, -1.65), p(next, offset, -1.65), 3.9, 0x797677);
      for (const w of [-0.85, 0.85])
        m.beam(
          p(d, offset + w, 0.32),
          p(next, offset + w, 0.32),
          0.16,
          0xb4bbbf,
        );
      if (Math.abs(d - station) < 92) {
        m.beam(
          p(d, side * 6.9, -0.05),
          p(next, side * 6.9, -0.05),
          3.5,
          0xb8af9f,
        );
        m.beam(p(d, side * 7, 1.6), p(d, side * 7, 5.8), 0.36, 0x639195);
        m.quad(
          p(d, side * 4.7, 6),
          p(d, side * 10, 5.4),
          p(next, side * 10, 5.4),
          p(next, side * 4.7, 6),
          0xb6cbd1,
        );
        m.light(...p(d, side * 6, 5), 0xffeaca, 15);
      }
    }
    if (d % 38 === 0) {
      const [x, y, z] = p(d, 0, 0);
      m.box(x, -0.5, z, 2.2, y, 2.2, 0x716d69);
      m.beam(p(d, -4, -3), p(d, 4, -3), 1.6, 0x958982);
    }
  }
  const shore = line(streets.lake);
  for (let d = 0; d < shore.length; d += 8) {
    const { x, z } = shore.at(d);
    m.light(x, 4.1, z, 0xffc878, 11);
    if (d % 32 === 0) m.box(x, 0, z, 0.19, 4.3, 0.19, 0x624e42);
  }
  // The wharves on the north bank of the Inner Harbor.
  for (const [x, z] of [
    [-4650, -165],
    [-4460, -222],
    [-4260, -297],
    [-4050, -364],
    [-3750, -461],
    [-3400, -575],
    [-3050, -669],
  ]) {
    for (const u of [-10, 10]) {
      const pt = (h: number, n: number): Point => [
        x + u + n * 0.29,
        h,
        z + n - u * 0.29,
      ];
      for (const d of [-14, 14]) {
        m.beam(pt(0, d), pt(54, d * 0.7), 3.1, 0x83a5b6);
        m.beam(pt(6, d), pt(42, -d * 0.75), 1.1, 0x6892a9);
      }
      m.beam(pt(50, -86), pt(50, 40), 2.5, 0xadc6ca);
      m.beam(pt(50, -10), pt(89, -12), 2.4, 0x88acbe);
      for (const arm of [-84, -54, 35])
        m.beam(pt(88, -12), pt(51, arm), 0.6, 0xbacabf);
      m.light(...pt(89, -12), red, 20);
      m.light(...pt(50, -85), amber, 14);
    }
    m.box(x, 46, z, 25, 6, 14, 0x517386);
  }
}
function car() {
  const m = new Mesh();
  m.box(0, 0.68, 0, 3.18, 3.26, 21.8, 0xcbdae4);
  m.box(0, 3.9, 0, 2.58, 0.26, 17.8, 0x859398);
  for (const s of [-1, 1]) {
    m.box(0, 2.1, s * 10.92, 2.62, 1.17, 0.12, 0x1e4056);
    m.box(s * 1.6, 1.44, 0, 0.1, 0.34, 21.8, 0x23a4df);
    for (let i = -4; i <= 4; i++)
      m.box(
        s * 1.6,
        2.12,
        i * 2.23,
        0.11,
        1.09,
        1.9,
        i % 3 === 0 ? 0x3cb4d9 : 0xfce8bf,
      );
    for (const n of [-6, 6]) m.light(s * 1.6, 2.6, n, 0xfee3b3, 9);
  }
  return m;
}
const coach = car();
const sedan = new Mesh();
sedan.box(0, 0.33, 0, 1.85, 0.85, 4.45, 0x677687);
sedan.box(0, 1.17, -0.18, 1.65, 0.54, 2.1, 0x303a50);
sedan.light(0, 0.94, 2.25, white, 17);
sedan.light(0, 0.93, -2.25, red, 15);
export function movers() {
  const tris = new Float32Array(
    12 * coach.tris.length + 256 * sedan.tris.length,
  );
  const lamps = new Float32Array(
    12 * coach.lights.length + 256 * sedan.lights.length + 9 * 12,
  );
  return (t: number, x: number, z: number) => {
    let tri = 0,
      light = 0;
    function stamp(
      model: Mesh,
      road: ReturnType<typeof line>,
      d: number,
      s: number,
      w: number,
      y: number,
    ) {
      const a = road.at(d),
        X = a.x + w * a.v,
        Z = a.z - w * a.u;
      function put(out: Float32Array, at: number, input: number[]) {
        out.set(input, at);
        for (let j = 0; j < input.length; j += 9) {
          out[at + j] = X + s * (input[j] * a.v + input[j + 2] * a.u);
          out[at + j + 1] = y + input[j + 1];
          out[at + j + 2] = Z + s * (input[j + 2] * a.v - input[j] * a.u);
        }
        return at + input.length;
      }
      tri = put(tris, tri, model.tris);
      light = put(lamps, light, model.lights);
    }
    if (x > -5800 && x < 1100)
      for (const s of [1, -1]) {
        // Coast to a halt, dwell at the platform, then accelerate away.
        const r = ((t + (s > 0 ? 47 : 68)) % 168) - 79,
          a = Math.abs(r);
        const travel =
          Math.sign(r) *
          (a < 5
            ? 0
            : a < 19
              ? (a - 5) ** 2 * 0.97
              : 190.12 + (a - 19) * 27.16);
        for (let n = 0; n < 6; n++) {
          const d = station + s * (travel + 56 - 22.5 * n);
          if (d < 12 || d > rail.length - 12) continue;
          stamp(coach, rail, d, s, 2.65 * s, level(d));
          if (n === 0 || n === 5) {
            const p = rail.at(d + (n === 0 ? 11 : -11) * s);
            lamps.set(
              [
                p.x + 2.65 * s * p.v,
                level(d) + 2,
                p.z - 2.65 * s * p.u,
                1,
                n === 0 ? 0.96 : 0.07,
                n === 0 ? 0.82 : 0.03,
                28,
                0,
                0,
              ],
              light,
            );
            light += 9;
          }
        }
      }
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      for (let j = 0; j < 3; j++) {
        const s = (i + j) % 2 === 0 ? -1 : 1;
        const d = i * 217.12 + (j * r.length) / 3 + t * s * (8 + (i % 6));
        const pt = r.at(d);
        if (Math.abs(pt.x - x) > 1400 || Math.abs(pt.z - z) > 1400) continue;
        stamp(sedan, r, d, s, 1.9 * s, 0.18);
      }
    }
    return [tris.subarray(0, tri), lamps.subarray(0, light)];
  };
}
