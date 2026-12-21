import type { Blocks, Point } from "./blocks";

// On the southeast edge of the miniature, with home plate facing the bay.
export const ballpark = { x: 19, z: 50, yaw: 0.48 };
const tau = 2 * Math.PI;
const green = 0x005241,
  gold = 0xffbd22,
  white = 0xfff9e3;
const concrete = 0xdbc9ad,
  steel = 0x49636a;

export function coliseum(m: Blocks) {
  const box = m.box.bind(m),
    post = m.tube.bind(m);
  const { x, z, yaw } = ballpark;
  m.motion = 0;
  // Parking aisles and ramps set the bowl into the existing street grid.
  box(x, -1.63, z, 34, 1.65, 32, 0x788186);
  for (const side of [-1, 1]) {
    box(x + side * 16.5, 0.03, z, 0.52, 0.1, 31.8, concrete);
    for (let i = 0; i < 19; i++) {
      const px = x + side * 15.05,
        pz = z - 14.4 + 1.58 * i;
      box(px, 0.04, pz, 2.06, 0.024, 0.043, white);
      if (i % 4 === 0) continue;
      box(
        px,
        0.07,
        pz + 0.7,
        1.55,
        0.43,
        0.81,
        m.pick([green, white, 0x456075, 0xec6b47, gold]),
      );
      box(px, 0.48, pz + 0.7, 0.85, 0.31, 0.75, 0x4b6878);
    }
    for (let i = 0; i < 6; i++) {
      const px = x + side * (2.4 + i * 2.3);
      box(px, 0.03, z + 14.55, 0.12, 1.95, 0.12, steel);
      m.ball(px, 2, z + 14.55, 1.03, 0x5eaa59, 1.23, 1, 5);
    }
  }
  // Work in field coordinates. Rotate the entire stadium as one object.
  const start = m.data.length;
  const polar = (r: number, y: number, a: number): Point => [
    Math.sin(a) * r,
    y,
    -Math.cos(a) * r,
  ];
  const strip = (
    r: number,
    h: number,
    r2: number,
    h2: number,
    color: number,
    from = 0,
    to = 48,
  ) => {
    for (let i = from; i < to; i++) {
      const a = (i * tau) / 48,
        b = ((i + 1) * tau) / 48;
      m.quad(
        polar(r, h, a),
        polar(r, h, b),
        polar(r2, h2, b),
        polar(r2, h2, a),
        color,
        h === h2 ? 1 : 0.9 + 0.11 * Math.cos(a + 2),
      );
    }
  };
  const disk = (
    px: number,
    pz: number,
    r: number,
    h: number,
    col: number,
    n = 24,
  ) => {
    for (let i = 0; i < n; i++) {
      const pt = (j: number): Point => [
        px + Math.sin((j * tau) / n) * r,
        h,
        pz + Math.cos((j * tau) / n) * r,
      ];
      m.quad([px, h, pz], pt(i), pt(i + 1), [px, h, pz], col);
    }
  };
  // Warning track, mown turf, dirt arc, chalk and the four bases.
  disk(0, 0, 8.6, 0.08, 0xc88757, 48);
  for (let i = -9; i < 9; i++) {
    const left = i * 0.89,
      right = left + 0.89;
    const field = (u: number) => Math.sqrt(Math.max(0, 8.01 ** 2 - u * u));
    m.quad(
      [left, 0.1, -field(left)],
      [right, 0.1, -field(right)],
      [right, 0.1, field(right)],
      [left, 0.1, field(left)],
      i % 2 ? 0x6bae4b : 0x80c450,
    );
  }
  const dirt = 0xd29563;
  const plate: Point = [0, 0.18, 4.7];
  for (let i = -10; i < 10; i++) {
    const arc = (k: number): Point => [
      5.98 * Math.sin(k * 0.086),
      0.117,
      4.7 - 5.98 * Math.cos(k * 0.086),
    ];
    m.quad([0, 0.117, 4.7], arc(i), arc(i + 1), [0, 0.117, 4.7], dirt);
  }
  m.quad(
    [0, 0.135, 4.18],
    [1.96, 0.135, 2.22],
    [0, 0.135, 0.26],
    [-1.96, 0.135, 2.22],
    0x68ae43,
  );
  disk(0, 2.22, 0.63, 0.15, dirt);
  disk(0, 4.7, 0.68, 0.16, dirt);
  box(0, 0.17, 2.22, 0.34, 0.035, 0.1, white);
  for (const [px, pz] of [
    [0, 4.7],
    [2.48, 2.22],
    [0, -0.26],
    [-2.48, 2.22],
  ]) {
    m.quad(
      [px - 0.24, 0.19, pz],
      [px, 0.19, pz - 0.24],
      [px + 0.24, 0.19, pz],
      [px, 0.19, pz + 0.24],
      white,
    );
  }
  for (const k of [-1, 1]) {
    const pole: Point = [k * 7.68, 0.18, -2.98];
    post(plate, pole, 0.049, white, 0.049, 4);
    post(pole, [pole[0], 5.32, pole[2]], 0.083, gold, 0.07, 6);
    box(5.68 * k, 0.2, 5.91, 2.52, 0.63, 1.28, green);
  }

  // A continuous concrete ring, two green seating decks and a higher
  // outfield grandstand, broken into wedges by radial stair aisles.
  strip(8.49, 0.07, 8.49, 1.04, green);
  strip(8.48, 1.04, 8.67, 1.04, gold);
  strip(12.57, 0.05, 12.57, 3.86, concrete);
  strip(11.26, 3.86, 12.8, 3.86, concrete);
  strip(10.6, 2.34, 10.6, 3.08, steel);
  strip(10.56, 3.07, 11.26, 3.07, white);
  strip(10.57, 2.44, 10.57, 2.66, green);
  for (const [r, y, rows] of [
    [8.63, 1.02, 6],
    [10.63, 3.11, 5],
  ]) {
    for (let j = 0; j < rows; j++) {
      const inner = r + j * 0.36,
        h = y + j * 0.235;
      strip(inner, h, inner + 0.36, h + 0.235, j % 2 ? 0x126649 : 0x248457);
      strip(inner, h, inner, h + 0.073, j % 3 === 1 ? 0xb4cba5 : green);
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32;
      post(
        polar(r, y + 0.047, a),
        polar(r + rows * 0.36, y + rows * 0.235 + 0.047, a),
        0.077,
        concrete,
        0.092,
        4,
      );
    }
  }
  strip(12.35, 4.3, 12.83, 4.3, white);
  strip(12.82, 3.76, 12.82, 4.27, green);
  strip(12.84, 4.27, 12.84, 4.37, gold);
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40;
    post(polar(12.65, 0.05, a), polar(12.65, 3.98, a), 0.22, concrete, 0.19, 5);
    post(polar(10.68, 2.3, a), polar(10.68, 3.13, a), 0.08, white, 0.08, 4);
  }
  strip(11.9, 4, 11.9, 5.46, 0x2c5150, -7, 7);
  strip(11.87, 4.77, 11.87, 5.04, white, -7, 7);
  strip(11.88, 5.45, 13.52, 6.85, 0x2b715f, -7, 7);
  strip(13.52, 6.85, 13.52, 0.05, concrete, -7, 7);
  strip(13.53, 6.85, 11.64, 6.85, white, -7, 7);
  strip(11.64, 6.55, 11.64, 6.87, green, -7, 7);
  for (let i = -7; i <= 7; i++)
    post(
      polar(11.87, 5.14, (i * tau) / 48),
      polar(11.87, 6.85, (i * tau) / 48),
      0.085,
      concrete,
      0.085,
      4,
    );

  // Center-field sign and the open trusses behind the light banks.
  box(0, 3.27, -9.98, 8.12, 4.23, 0.46, green);
  for (const y of [3.28, 7.48]) box(0, y, -9.96, 8.29, 0.17, 0.53, gold);
  m.print(0, 5.26, -9.72, 7.77, 2.08, 29);
  m.print(0, 3.5, -9.71, 7.36, 1.73, 30);
  for (const k of [-1, 1]) {
    for (const [lx, lz, base] of [
      [8.24, -9.8, 6.75],
      [12.12, 2, 4.18],
    ]) {
      const xx = k * lx;
      for (const v of [-1, 1]) {
        post(
          [xx + v * 1.06, base, lz],
          [xx + v * 0.74, base + 2.28, lz],
          0.104,
          steel,
        );
        post(
          [xx + v * 1.06, base, lz],
          [xx - v * 0.74, base + 2.28, lz],
          0.065,
          steel,
        );
      }
      box(xx, base + 2.22, lz, 3.81, 1.29, 0.28, steel);
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 2; j++)
          box(
            xx + i * 0.5,
            base + 2.36 + j * 0.55,
            lz + 0.18,
            0.39,
            0.42,
            0.18,
            white,
          );
    }
  }
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  for (let i = start; i < m.data.length; i += 9) {
    const u = m.data[i],
      v = m.data[i + 2];
    m.data[i] = x + u * c + v * s;
    m.data[i + 2] = z - u * s + v * c;
  }
}
