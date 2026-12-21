import { Blocks, type Point } from "./blocks";
import { gym } from "./gym";
import { hills } from "./hills";
import { coliseum } from "./coliseum";
import { port } from "./port";

// The real tour uses the geographic map. Here the six chapters are
// neighbors, arranged for silhouettes, with a sight line to each roof.
export const lots: Point[] = [
  [0, 0, 0],
  [0, 6.4, 14],
  [14, 4.8, 14],
  [-14, 5, 14],
  [14, 8.5, 0],
  [0, 11.8, 0],
  [0, 14.6, -14],
];
const cream = 0xfff1d2,
  ink = 0x243749,
  red = 0xf4583b,
  glass = 0x436582,
  dark = 0x284461,
  yellow = 0xffb739,
  white = 0xfffdf4;
const leaves = [0x3ab490, 0x76c16c, 0xabc84e, 0x32a277, 0x64bf7d, 0x88c765];
export function neighborhood(m = new Blocks()) {
  const box = m.box.bind(m),
    tube = m.tube.bind(m),
    ball = m.ball.bind(m),
    print = m.print.bind(m);
  const rand = () => m.random();
  function tree(x: number, z: number, scale = 1) {
    const h = (1.12 + rand() * 0.7) * scale;
    box(x, 0.12, z, 0.14, h, 0.14, 0x965535);
    if (rand() < 0.6)
      ball(x, h, z, h * 0.46, m.pick(leaves), h * 0.55, h * 0.46, 5);
    else
      tube(
        [x, h * 0.48, z],
        [x, h * 1.93, z],
        h * 0.46,
        m.pick(leaves),
        0.05,
        6,
      );
  }
  function block(x: number, z: number, park = false) {
    box(x, -0.85, z, 11.72, 1.06, 11.72, 0xebdfc5);
    box(x, 0.208, z, 11.18, 0.056, 11.18, park ? 0xbace78 : 0xf8ebd4);
    for (const a of [-4.94, 4.94])
      for (const b of [-4.87, 4.87]) {
        if (rand() > 0.15) tree(x + a, z + b, 0.68 + rand() * 0.4);
      }
  }
  function tower(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    tint: number,
    style = 0,
  ) {
    const top = h + 0.27;
    box(x, 0.26, z, w, h, d, tint);
    const nf = Math.max(2, Math.round(h / 1.28));
    const pane = m.pick([0x39718b, 0x538da0, 0x55799a, 0x355478, 0x6996a2]);
    for (let j = 0; j < nf; j++) {
      const floor = 0.27 + ((j + 0.22) * h) / nf,
        b = (0.57 * h) / nf;
      const shade = j % 4 === 2 ? glass : pane;
      box(x, floor, z, w + 0.045, b, d + 0.045, shade);
      if (style === 2 || j === 0)
        box(x, floor - 0.12, z, w + 0.24, 0.135, d + 0.24, tint);
    }
    if (style !== 2) {
      const n = style ? Math.round(w / 1.6) : Math.round(w / 0.9);
      for (let i = 0; i <= n; i++)
        box(x + w * (i / n - 0.5) * 0.97, 0.26, z, 0.17, h, d + 0.09, tint);
      const nz = Math.floor(d / 1.18);
      for (let i = 0; i <= nz; i++)
        box(x, 0.26, z + d * (i / nz - 0.5) * 0.97, w + 0.105, h, 0.17, tint);
    }
    box(x, top, z, w + 0.33, 0.23, d + 0.33, cream);
    box(x, top + 0.22, z, w - 0.39, 0.04, d - 0.39, 0xc0bdad);
    box(
      x - w * 0.21,
      top + 0.245,
      z - d * 0.19,
      w * 0.33,
      0.64,
      d * 0.36,
      tint,
    );
    box(
      x - w * 0.21,
      top + 0.88,
      z - d * 0.19,
      w * 0.35,
      0.12,
      d * 0.38,
      cream,
    );
    for (let i = 0; i < 2; i++) {
      box(
        x + w * 0.27,
        top + 0.26,
        z - d * 0.32 + i * 0.95,
        0.82,
        0.42,
        0.76,
        0xe4dfda,
      );
      box(
        x + w * 0.27,
        top + 0.68,
        z - d * 0.32 + i * 0.95,
        0.51,
        0.04,
        0.48,
        ink,
      );
    }
    return top + 0.27;
  }
  function truss(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    id: number,
    bg = ink,
  ) {
    for (const s of [-1, 1])
      box(x + s * w * 0.36, y, z, 0.165, 1.15, 0.19, ink);
    tube([x - w * 0.36, y, z], [x + w * 0.36, y + 1, z], 0.065, ink);
    tube([x + w * 0.36, y, z], [x - w * 0.36, y + 1, z], 0.065, ink);
    box(x, y + 0.89, z, w + 0.28, h + 0.25, 0.28, bg);
    print(x, y + 1, z + 0.155, w, h, id);
  }
  // Palms on the waterfront.
  function palm(x: number, z: number, h: number) {
    tube([x, 0.26, z], [x, h, z], 0.16, 0x845637, 0.102);
    for (let j = 0; j < 8; j++) {
      const a = j * 0.79,
        dx = Math.cos(a),
        dz = Math.sin(a),
        w = 1.29 + (j % 2) * 0.4;
      const tip: Point = [x + dx * w, h - 0.33, z + w * dz];
      const p: Point = [x + dx * 0.88, h + 0.31, z + 0.88 * dz];
      const side: Point = [p[0] - dz * 0.44, p[1] - 0.1, p[2] + dx * 0.44];
      const edge: Point = [p[0] + dz * 0.44, p[1] - 0.1, p[2] - dx * 0.44];
      m.quad([x, h, z], side, tip, p, 0x70b247);
      m.quad([x, h, z], p, tip, edge, 0x39a260);
    }
  }
  for (const z of [-19, -11, -3, 3, 11, 16, 19])
    palm(-20.17, z, 3.79 + z * 0.029);
  for (const x of [-8.7, 4.8, 9.3, 19.74, 24.07, 32.17]) palm(x, 19.1, 4.16);
  // Warm concrete, painted curbs and little streets around the center.
  box(7, -1.35, -6, 56, 1.39, 56, 0x676e76);
  box(7, -1.34, 31, 56, 1.36, 14, 0x777679);
  for (let i = -1; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const x = i * 14,
        z = j * 14;
      block(x, z, (i === -1 && j === 1) || (i === 1 && j === -1));
      if (i === 2 || j === -2 || j === 2) {
        if (i === 2 && j === 1) continue;
        const h = j === 2 ? 2.6 : 3 + rand() * 5;
        tower(
          x - 2.3,
          z - 1.75,
          5.1,
          5.2,
          i === 2 && j === 0 ? 7.2 : h,
          m.pick([0xf2b090, 0xe9ddc6, 0xf2d295, 0xe88160, 0x7fc6bd]),
          1,
        );
        if (i === 1 && j === 2) {
          // Advance the two facade swatches to preserve the rest of town.
          rand();
          rand();
          gym(m, [16.6, 0.2, 28.4]);
        } else
          tower(
            x + 2.57,
            z + 1.5,
            3.8,
            5,
            h * 0.77,
            m.pick([white, 0x71b8c1, yellow]),
            2,
          );
        for (let k = 0; k < 3; k++) tree(x - 3 + k * 1.55, z + 3, 0.76);
      }
    }
  for (let i = -1; i <= 2; i++) {
    const a = i * 14 - 7;
    for (let j = -20; j <= 34; j += 2) {
      if (a > -21) box(a, 0.055, j, 0.062, 0.012, 0.79, cream);
      box(j, 0.055, a, 0.79, 0.012, 0.062, cream);
    }
    if (a === -21) continue;
    for (let j = -1; j < 3; j++) {
      const z = j * 14 - 7;
      for (let t = -2; t <= 2; t++)
        for (const s of [-1, 1]) {
          box(a + t * 0.37, 0.073, z + s * 1.54, 0.21, 0.01, 0.54, cream);
          box(a + s * 1.54, 0.073, z + t * 0.37, 0.54, 0.01, 0.21, cream);
        }
      if (z > -21) {
        box(a - 1.49, 0.24, z - 1.44, 0.09, 1.85, 0.09, ink);
        box(a - 1.49, 1.76, z - 1.44, 0.29, 0.68, 0.22, 0xec9b32);
        box(a - 1.49, 1.85, z - 1.32, 0.17, 0.18, 0.03, 0x3bdd9c);
      }
    }
  }
  // Uber: a black and white parking structure with a rooftop car.
  m.motion = 21;
  const garage = tower(0, 13, 8.35, 6.55, 5.2, 0xe4e0cf, 2);
  truss(0, garage, 15.15, 8.3, 2.73, 0, ink);
  box(0, 0.28, 16.21, 8.55, 1.7, 0.47, ink);
  for (const x of [-2.62, 0, 2.62]) {
    box(x, 0.3, 16.48, 2.25, 1.26, 0.12, 0x121f26);
    box(x, 1.62, 16.49, 1.6, 0.11, 0.05, 0x64eb9c);
  }
  function car(x: number, y: number, z: number, col: number) {
    box(x, y + 0.16, z, 1.58, 0.344, 0.79, col);
    box(x - 0.1, y + 0.49, z, 0.91, 0.28, 0.705, dark);
    box(x - 0.1, y + 0.77, z, 0.89, 0.084, 0.73, col);
    for (const s of [-1, 1])
      box(x + s * 0.49, y + 0.045, z, 0.32, 0.32, 0.83, ink);
    box(x + 0.79, y + 0.31, z, 0.025, 0.1, 0.7, cream);
  }
  for (let i = 0; i < 4; i++)
    car(i * 2.22 - 3.42, 0.26, 18.25, [white, ink, white, ink][i]);
  car(-0.3, garage, 12, ink);
  // Ritual: striped market hall, tables, coffee cup and rising steam.
  m.motion = 22;
  const cafe = tower(14, 13, 8.2, 6.65, 3.5, 0xffb277, 2);
  for (let i = 0; i < 13; i++) {
    box(
      14 + (i - 6) * 0.66,
      1.95,
      16.73,
      0.66,
      0.25,
      1.66,
      i % 2 ? cream : 0xef593a,
    );
    box(
      14 + (i - 6) * 0.66,
      1.66,
      17.5,
      0.66,
      0.31,
      0.17,
      i % 2 ? cream : 0xef593a,
    );
  }
  truss(14, cafe, 15, 8.6, 2.32, 1, white);
  tube([13.2, cafe, 12.3], [13.2, cafe + 3.7, 12.3], 1.43, 0x12add7, 1.88, 16);
  tube(
    [13.2, cafe + 1.4, 12.3],
    [13.2, cafe + 2.55, 12.3],
    1.68,
    white,
    1.81,
    16,
  );
  tube([13.2, cafe + 3.62, 12.3], [13.2, cafe + 3.96, 12.3], 2, cream, 2, 16);
  tube(
    [13.2, cafe + 3.97, 12.3],
    [13.2, cafe + 4.02, 12.3],
    1.52,
    0x764131,
    1.52,
    16,
  );
  for (let i = 0; i < 3; i++) {
    m.motion = 12 + i;
    ball(13.2 + Math.sin(i * 4) * 0.7, cafe + 4.22, 12.4, 0.29, white, 0.38);
    m.motion = 0;
  }
  for (const a of [-2.6, 0, 2.6]) {
    tube([14 + a, 0.26, 18.42], [14 + a, 1.55, 18.42], 0.057, ink);
    tube([14 + a, 1.55, 18.42], [14 + a, 1.94, 18.42], 0.84, red, 0.08);
  }
  // Setter: painted East Bay houses. The pitched roofs have chimneys and dormers.
  function house(
    x: number,
    z: number,
    base: number,
    col: number,
    roof: number,
    w: number,
  ) {
    const h = w * 0.89,
      d = w * 0.93;
    box(x, 0.27, z, w, h, d, col);
    for (const a of [-1, 1]) {
      const e = x + a * w * 0.589;
      m.quad(
        [e, h + 0.22, z - d * 0.56],
        [x, h + base, z - d * 0.56],
        [x, h + base, z + d * 0.56],
        [e, h + 0.22, z + d * 0.56],
        roof,
        a === 1 ? 0.84 : 1.08,
      );
      m.quad(
        [e, h + 0.22, z + d * 0.557],
        [x, h + base, z + d * 0.557],
        [x, h + 0.22, z + d * 0.557],
        [e, h + 0.22, z + d * 0.557],
        cream,
      );
      for (let j = 0; j < 2; j++) {
        box(
          x + a * w * 0.265,
          0.49 + j * h * 0.47,
          z + d * 0.5,
          w * 0.229,
          h * 0.35,
          0.15,
          cream,
        );
        box(
          x + a * w * 0.265,
          0.6 + j * h * 0.47,
          z + d * 0.5,
          w * 0.17,
          h * 0.291,
          0.18,
          dark,
        );
      }
      box(x + a * w * 0.39, 0.26, z + d * 0.65, 0.15, h * 0.45, 0.15, white);
    }
    box(x, 0.26, z + d * 0.5, w * 0.17, h * 0.37, 0.24, red);
    box(x, h * 0.48, z + d * 0.585, w * 0.98, 0.2, w * 0.29, cream);
    box(x + w * 0.24, h * 0.92, z - d * 0.2, 0.51, base * 0.89, 0.58, 0xb64f34);
  }
  m.motion = 23;
  house(-14, 13.5, 3.8, 0x58b8c2, 0x285885, 6.02);
  house(-18, 10.5, 1.8, 0xf9af46, 0xc6543a, 3.1);
  truss(-13.86, 4.71, 16.96, 6.38, 2.1, 2, 0xffffff);
  for (const x of [-18, -10])
    for (let j = 0; j < 4; j++) tree(x, 14 + j * 1.16, 1.02);
  // Underdog's roof garden and a crane lowering its sign.
  m.motion = 24;
  const lab = tower(14, -0.6, 8.55, 7.85, 7.9, 0x72d9a5, 1);
  box(14, lab, -0.6, 7.19, 0.31, 6.42, 0x86b967);
  for (let j = 0; j < 6; j++)
    ball(11 + j * 1.13, lab + 0.38, -2, 0.72, 0x38b889, 0.76);
  truss(14, lab + 0.3, 2, 10.2, 2.58, 3);
  box(14, lab + 0.4, -0.75, 4.55, 4.48, 1.35, 0x1b2441);
  print(14, lab + 0.44, -0.055, 4.37, 4.37, 6);
  // Griffain: black glass, stacked circuit boards, and a physical pixel G.
  m.motion = 25;
  const engine = tower(0, 0, 7, 6, 10.72, 0x2b4050, 2);
  for (let i = 0; i < 4; i++) {
    box(
      0,
      engine + i * 0.56,
      0,
      6.33 - i * 0.3,
      0.44,
      5.32 - i * 0.3,
      i % 2 ? 0x132131 : 0x92fa6a,
    );
  }
  truss(0, engine, 2.6, 8.12, 2.34, 4, 0x081812);
  box(0, engine + 2.18, -0.3, 4.85, 4.85, 1.44, 0x101d21);
  print(0, engine + 2.19, 0.432, 4.82, 4.82, 7);
  // MoonPay by the water, with a pair of oversized white spheres.
  m.motion = 26;
  const moon = tower(0, -14, 8.65, 8.2, 14.3, 0x6947cf, 2);
  for (let i = 0; i < 4; i++)
    box(-4.28 + i * 0.17, 0.27, -14, 0.14, 14.45, 8.56, 0xb788fc);
  truss(0, moon, -10.85, 10.53, 2.9, 5, 0x7533e8);
  tube([0, moon, -14.79], [0, moon + 2.28, -14.79], 2.48, 0x7440e3, 2.48, 18);
  ball(-0.75, moon + 4.14, -14.59, 2.34, 0xfffcfa, 2.34, 2.34, 16);
  ball(1.95, moon + 6.29, -14.59, 1.07, 0xffffff, 1.07, 1.07, 12);
  m.motion = 0;
  // Fox Theater.
  tower(-14, -1, 8.59, 6.3, 3.88, 0xe28a4f, 1);
  box(-14, 3, -0.6, 5.42, 3.24, 4.73, 0xd96132);
  box(-14, 6.17, -0.6, 5.76, 0.32, 5, 0xfcbf65);
  box(-14, 3.74, 2.85, 2.66, 8.94, 1.88, 0xd84729);
  box(-14, 4, 3.81, 2.31, 8.38, 0.14, 0xffb82c);
  for (let j = 0; j < 3; j++)
    print(-14, 9.55 - j * 2.61, 3.9, 2.09, 2.54, 8 + j);
  for (let i = 0; i < 3; i++)
    box(
      -14,
      2.38 + i * 0.48,
      3.53,
      9.33 - i * 0.48,
      0.48,
      3.16 - i * 0.17,
      i === 1 ? 0xdb4825 : yellow,
    );
  print(-14, 2.62, 5.141, 8.11, 1.12, 11);
  // The stepped Tribune clock tower.
  tower(-14, -14, 8.1, 7.4, 5.5, 0xd9a07d);
  const clock = tower(-14, -14, 4.95, 4.82, 11.62, cream, 1);
  box(-14, clock, -14, 4.66, 4.17, 4.66, 0xdb8956);
  print(-14, clock + 0.41, -11.64, 3.5, 3.5, 12);
  print(-11.64, clock + 0.41, -14, 3.5, 3.5, 12, Math.PI / 2);
  print(-14, clock - 1.58, -11.37, 5.9, 1.39, 13);
  box(-14, clock + 4.07, -14, 5.22, 0.55, 5.22, cream);
  tube(
    [-14, clock + 4.6, -14],
    [-14, clock + 7.55, -14],
    3.39,
    0xce5a37,
    0.41,
    4,
  );
  tube([-14, clock + 7, -14], [-14, clock + 9.42, -14], 0.099, ink);
  // Lake Merritt shore and bandstand.
  for (let i = 0; i < 12; i++)
    tree(
      14 + Math.sin(i * 0.525) * 4.68,
      -14 + Math.cos(i * 0.525) * 4.5,
      0.72,
    );
  tube([14, 0.31, -14], [14, 0.48, -14], 3.8, cream, 3.8, 12);
  for (let i = 0; i < 10; i++)
    box(
      14 + Math.sin(i * 0.628) * 2.63,
      0.46,
      -14 + Math.cos(i * 0.628) * 2.63,
      0.21,
      2.41,
      0.21,
      cream,
    );
  tube([14, 2.8, -14], [14, 4.22, -14], 3.41, 0x348476, 0.085, 10);
  // Local garage and its sign.
  tower(28, 14, 8, 7, 2.6, 0xeaab6d, 1);
  truss(28, 3.18, 15.2, 7.72, 1.87, 14, red);
  for (const x of [26, 30]) box(x, 0.3, 17.5, 3.21, 2, 0.18, glass);
  car(28, 0.3, 18.43, red);
  // The approach from the east.
  truss(28, 4.05, 29.91, 9, 2.25, 19);
  for (const z of [-24, -16, -10, -2, 10, 16, 25, 30])
    for (const x of [-19.76, 33.23]) tree(x, z, 1.3);
  for (const x of [-18, -11, -4, 2, 10, 17, 24, 31])
    for (const z of [-26, 33.5]) tree(x, z, 1.17);
  for (let j = 0; j < 3; j++) {
    const z = 7 - j * 14;
    for (let i = 0; i < 9; i++) {
      m.motion = 1 + j;
      car(
        i * 6.1 - 19,
        0.085,
        z + 0.53,
        m.pick([cream, red, ink, white, yellow, 0x159b94]),
      );
      m.motion = 4 + j;
      car(
        i * 6.1 - 22,
        0.085,
        z - 0.52,
        m.pick([white, ink, 0x509aba, yellow, red]),
      );
    }
  }
  m.motion = 0;
  port(m);
  hills(m);
  coliseum(m);
  return m.data;
}
