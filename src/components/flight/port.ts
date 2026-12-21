import { Blocks } from "./blocks";
const ink = 0x233b50,
  red = 0xf65437,
  white = 0xfff9e2,
  grey = 0xbfc6bf,
  blue = 0x1382a8,
  gold = 0xffaa26;
export function port(m: Blocks) {
  const b = m.box.bind(m),
    t = m.tube.bind(m),
    sphere = m.ball.bind(m);
  // Bay, quays and cut blocks at the shore.
  b(0, -2, 0, 360, 0.84, 360, 0x37b9cb);
  for (let i = 0; i < 390; i++) {
    const x = m.random() * 178 - 89,
      z = m.random() * 142 - 71;
    if (Math.abs(x - 7) < 28 && Math.abs(z - 1) < 36) continue;
    b(
      x,
      -1.154,
      z,
      m.random() * 1.6 + 0.24,
      0.015,
      0.12,
      m.pick([0x75dcdc, 0x63d7dc, 0x36afc8, 0x32a9c7]),
    );
  }
  for (let i = 0; i < 14; i++) {
    b(-22.7, -1.3, i * 3.55 - 26, 4, 0.98, 2.1, 0x906653);
    b(-24.3, -1.28, i * 3.55 - 26, 0.32, 1.35, 0.31, ink);
  }
  // East Span tower, asymmetrical fan of stays and twin carriageways.
  b(-53, 2.94, 7, 66, 0.58, 4.9, white);
  b(-53, 3.5, 7, 66, 0.07, 4.4, 0x6d7980);
  for (let j = 0; j < 2; j++) {
    const z = 5.55 + j * 2.9;
    for (let i = 0; i < 14; i++)
      b(-21.33 - i * 4, 3.56, z, 2.4, 0.03, 0.09, white);
    for (let i = 0; i < 6; i++) {
      b(-26 - i * 9, -1.22, z, 0.92, 4.24, 0.95, grey);
      b(-26 - i * 9, -1.22, z, 1.42, 1.16, 1.54, white);
    }
  }
  b(-36, -1.2, 7, 3.6, 4.21, 6, grey);
  for (const i of [-1, 1]) {
    t([-36, 2, 7 + i * 2.44], [-36, 21, 7 + i * 0.37], 0.68, white, 0.32, 4);
    for (let j = 1; j <= 10; j++) {
      t(
        [-36, 20.72 - j * 0.59, 7 + i * 0.5],
        [-36 - j * 2.58, 3.6, 7 + i * 2.38],
        0.07,
        white,
        0.07,
        5,
      );
      t(
        [-36, 20.72 - j * 0.59, 7 + i * 0.5],
        [-36 + j * 1.54, 3.6, 7 + i * 2.38],
        0.062,
        white,
        0.062,
        5,
      );
    }
  }
  b(-36, 21, 7, 0.65, 0.48, 1.54, white);
  b(-36, 21.46, 7, 0.28, 0.38, 0.27, red);
  b(-24, -1.2, -49, 42, 1.41, 10, 0xabbcba);
  for (let i = 0; i < 15; i++) {
    const x = -43 + i * 2.78;
    for (let j = 0; j < 3; j++) {
      const count = 1 + Math.floor(m.random() * 3);
      for (let k = 0; k < count; k++)
        b(
          x,
          0.226 + k * 0.67,
          -46 - j * 1.35,
          2.65,
          0.66,
          1.3,
          m.pick([ink, red, blue, white, gold]),
        );
    }
  }
  // A pair of station entrances conceal the ends of the rail.
  for (const x of [-24.95, 35]) {
    b(x, 3.3, 21, 3.52, 3.01, 3.05, 0x2b5360);
    b(x, 6.3, 21, 3.77, 0.38, 3.35, white);
    b(x, -1.23, 21, 3.4, 4.64, 2.7, grey);
    b(x, 4.55, 22.54, 3.33, 0.83, 0.04, blue);
  }
  // Port gantries.
  for (const x of [-37, -24, -11]) {
    for (const a of [-1, 1]) {
      t([x + a * 2.28, 0.05, -46], [x + a * 1.3, 8, -46], 0.26, red);
      t([x + a * 2.28, 0.05, -50], [x + a * 1.3, 8, -46], 0.26, red);
      t([x + a * 1.3, 8, -46], [x + a * 1.3, 13, -48], 0.19, red);
      t([x + a * 1.3, 13, -48], [x + a * 1.3, 7.61, -37], 0.082, ink);
      t([x + a * 1.3, 13, -48], [x + a * 1.3, 7.61, -51], 0.082, ink);
      b(x + a * 1.3, 7.42, -44, 0.48, 0.44, 15, red);
    }
    b(x, 7.32, -48, 3.21, 0.88, 3.45, white);
    b(x, 12.83, -48, 3.12, 0.56, 0.51, red);
  }
  // Passenger rail with a moving six-car consist.
  for (let i = -3; i <= 4; i++) {
    b(i * 8, -1.25, 21, 0.87, 4.61, 1, grey);
    b(i * 8, 2.95, 21, 1.38, 0.42, 2.23, white);
  }
  b(5, 3.32, 21, 64, 0.44, 2.03, grey);
  for (const z of [20.42, 21.59]) b(5, 3.76, z, 64, 0.11, 0.1, ink);
  m.motion = 7;
  for (let i = 0; i < 6; i++) {
    const x = i * 4.28;
    b(x, 3.84, 21, 3.74, 0.34, 1.57, ink);
    b(x, 4.04, 21, 4.14, 1.45, 1.72, white);
    b(x, 4.34, 21, 4.17, 0.21, 1.74, blue);
    b(x, 4.63, 21, 4.16, 0.66, 1.75, ink);
    for (let j = 0; j < 5; j++)
      b(x - 1.78 + j * 0.89, 4.6, 21, 0.09, 0.72, 1.79, white);
    b(x, 5.5, 21, 2.52, 0.14, 1.37, grey);
  }
  m.motion = 0;
  // Construction, East Bay.
  const x = 21.1,
    z = -18.2;
  for (const l of [-1, 1])
    for (const s of [-1, 1])
      b(x + l * 0.42, 0, z + s * 0.43, 0.19, 18, 0.18, gold);
  for (let j = 0; j < 17; j++)
    t([x - 0.42, j, z + 0.42], [x + 0.42, j + 1, z + 0.42], 0.082, gold);
  b(x, 16.81, z, 2.16, 1.18, 1.99, white);
  b(x, 17.09, z, 2.17, 0.52, 2.01, ink);
  b(x, 17.91, z, 1.01, 0.42, 19, gold);
  b(x, 18.35, z - 0.5, 0.53, 3.33, 0.56, gold);
  t([x, 21.6, z - 0.5], [x, 18.26, z + 8.91], 0.072, ink);
  t([x, 21.6, z - 0.5], [x, 18.26, z - 8.91], 0.072, ink);
  b(x, 17.07, z - 8, 1.36, 1.39, 2, grey);
  m.motion = 15;
  b(x, 10.7, z + 8, 0.09, 7.44, 0.092, ink);
  b(x, 10.1, z + 8, 0.65, 0.68, 0.68, red);
  b(x, 7.68, z + 8, 8.34, 2.52, 0.3, ink);
  m.print(x, 7.81, z + 8.18, 8.1, 2.22, 15);
  m.motion = 0;
  // Radio blimp crossing the waterfront.
  m.motion = 8;
  sphere(0, 21.5, -23, 6.51, 0xf45e35, 2.29, 2.29, 14);
  b(-0.35, 18.55, -23, 2.15, 0.91, 1.24, white);
  b(-0.35, 18.83, -23, 1.76, 0.46, 1.25, ink);
  b(-5.6, 19.1, -23, 1.31, 5.12, 0.32, red);
  b(-5.6, 21.47, -23, 1.44, 0.34, 6, red);
  m.print(0.05, 20.41, -20.69, 7.33, 2.03, 16);
  // Two parcel drones. Struts, propellers, flashing running lights and parcels.
  for (let k = 0; k < 2; k++) {
    m.motion = 9 + k;
    const q = k ? 0.66 : 1,
      y = k ? 12 : 10.8;
    const color = k ? red : 0xf3f5f4;
    b(0, y, 0, 1.58 * q, 0.68 * q, 1.39 * q, color);
    b(0, y + 0.07 * q, 0, 1.61 * q, 0.33 * q, 1.42 * q, ink);
    b(0, y + 0.13 * q, 0.724 * q, 0.52 * q, 0.16 * q, 0.08 * q, 0x50ffbb);
    b(0, y - 1.54 * q, 0, 1.48 * q, 1.28 * q, 1.25 * q, 0xed983d);
    b(0, y - 1.55 * q, 0, 0.24 * q, 1.31 * q, 1.28 * q, 0xffd983);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        t(
          [0, y + 0.24 * q, 0],
          [i * 1.44 * q, y + 0.62 * q, j * 1.17 * q],
          0.117 * q,
          ink,
        );
        t(
          [i * 1.44 * q, y + 0.56 * q, j * 1.17 * q],
          [i * 1.44 * q, y + q, j * 1.17 * q],
          0.214 * q,
          color,
        );
        t(
          [i * 1.44 * q, y + q, j * 1.17 * q],
          [i * 1.44 * q, y + 1.043 * q, j * 1.17 * q],
          0.884 * q,
          0x395168,
          0.884 * q,
          12,
        );
      }
  }
  m.motion = 11;
  b(0, -0.73, -39, 8.1, 1.08, 2.69, red);
  b(-1, 0.365, -39, 4, 1.54, 2.4, white);
  b(-1, 0.76, -39, 4.03, 0.54, 2.43, ink);
  b(-1, 1.9, -39, 0.71, 1.31, 0.71, red);
  m.motion = 0;
  // Bridge lanes and ferry slips.
  for (let i = 0; i < 11; i++) {
    const col = m.pick([red, gold, ink, white, blue]),
      u = i * 5.5;
    for (let lane = 0; lane < 2; lane++) {
      const z = lane ? 8.35 : 5.65,
        start = -80.25 + u;
      m.motion = 16 + lane;
      b(start, 3.64, z, 1.62, 0.43, 0.8, col);
      b(start, 4.07, z, 0.88, 0.27, 0.7, ink);
      b(start, 4.34, z, 0.85, 0.08, 0.73, col);
    }
  }
  m.motion = 0;
  // Painted sailboats at anchor.
  for (const [x, z, j] of [
    [-37, -12, 1],
    [-44, -10, 0],
    [-34, 24, 2],
    [38, -9, 1],
    [42, 8, 1],
    [-30, -28, 0],
    [6, 47, 2],
  ]) {
    b(x, -1.18, z, 3.4, 0.66, 1.23, white);
    b(x, -0.92, z, 3.44, 0.17, 1.26, red);
    b(x, -0.57, z, 0.078, 4.12, 0.078, ink);
    m.quad(
      [x - 0.1, -0.23, z],
      [x - 0.1, 3.4, z],
      [x - 1.7, -0.25, z],
      [x - 1.7, -0.25, z],
      white,
    );
    m.quad(
      [x + 0.1, -0.24, z],
      [x + 0.1, 2.56, z],
      [x + 1.39, -0.24, z],
      [x + 1.39, -0.24, z],
      [red, white, gold][j],
    );
  }
  for (let i = 0; i < 55; i++) {
    const x = i * 3.37 - 86,
      z = -65 - m.random() * 19;
    const h = 2 + m.random() * 10;
    const tint = m.pick([0xc8dad9, 0xb4bbbf, 0xf4dcd0]);
    // Keep the distant blocks across the water, west of the hills.
    if (x < -8) b(x, -1.22, z, 4, h, 6, tint);
    if (i % 2 === 0)
      sphere(x, -3, z - 32, 31, 0x8cafa1, 7 + m.random() * 12, 24, 7);
  }
}
