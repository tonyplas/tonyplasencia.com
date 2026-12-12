import { Mesh, type Point, amber, red, white, tint } from "./geometry";
import { avenue } from "./route";

// Faceted clusters keep the tree line readable from the air without sprites.
function oak(m: Mesh, x: number, z: number, size: number) {
  m.beam([x, 5, z], [x, 8 + size, z], 0.54, 0x413832);
  for (let j = 0; j < 3; j++) {
    const k = j * 2.1 + x,
      dx = x + Math.sin(k) * size * 0.44,
      dz = z + Math.cos(k) * size * 0.49;
    const y = 9 + size + Math.sin(9 * k) * 1.1;
    const color = [0x374934, 0x214135, 0x2a4335][j];
    const edge = (i: number): Point => {
      const a = i * Math.PI * 0.4,
        r = size * (0.79 + 0.13 * Math.sin(3 * a + x));
      return [
        dx + r * Math.cos(a),
        y + Math.sin(a * 2) * 0.73,
        dz + r * Math.sin(a),
      ];
    };
    for (let i = 0; i < 5; i++) {
      m.tri(
        edge(i),
        edge(i + 1),
        [dx, y + size * 0.91, dz],
        tint(color, 1.28 + Math.cos(i) * 0.56),
      );
      m.tri(edge(i + 1), edge(i), [dx, y - size * 0.73, dz], tint(color, 0.57));
    }
  }
}
export function avenueDetails(m: Mesh, z: number) {
  const a = avenue(z),
    b = avenue(z + 10);
  for (const d of [-1, 1]) {
    // Paved shoulders lead onto the sidewalks, with recessed service lanes.
    const at = (dx: number, h: number, far: boolean): Point => [
      (far ? b : a) + dx * d,
      h,
      z + (far ? 10 : 0),
    ];
    m.quad(
      at(14, 7, false),
      at(14, 7, true),
      at(18, 7, true),
      at(18, 7, false),
      0x515360,
    );
    m.quad(
      at(18, 7, false),
      at(18, 7, true),
      at(19, 5, true),
      at(19, 5, false),
      0x454453,
    );
    if (z >= 1050 && z <= 1310) continue;
    if (z % 120 === 50) {
      m.box(a + d * 63, 5.08, z, 90, 0.18, 10.7, 0x303341);
      for (let j = 0; j < 9; j++)
        m.box(a + d * (23 + j * 9), 5.28, z, 3, 0.09, 0.19, 0xdab792);
    } else if (z % 20 === 0 && z < 1750 && !(z >= 570 && z < 650 && d === 1)) {
      oak(m, a + 21 * d, z, 3 + 1.28 * (Math.sin(z * d) + 1));
    }
    if ((z % 40 === 10 && d === -1) || (z % 50 === 0 && d === 1)) {
      const x = a + d * 11.3;
      const heading = d === 1 ? red : white;
      m.box(
        x,
        7.04,
        z,
        2.24,
        0.95,
        4.5,
        [0x868c96, 0x464f62, 0x9e553a, 0x425f72][(z / 10 + 1 + d) % 4],
      );
      m.box(x, 8, z, 1.84, 0.6, 2.62, 0x243746);
      for (const s of [-1, 1]) {
        m.box(x + s * 0.79, 7.47, z - 2.24, 0.52, 0.26, 0.14, heading);
        m.light(x + s * 0.79, 7.6, z - 2.32, heading, 9);
      }
    }
  }
}
export function plaza(m: Mesh, x: number, z: number) {
  // Ground floor shops along the otherwise open corner lots.
  m.box(x, 5, z, 33, 8, 22, 0x785b49, 2);
  m.box(x, 13, z, 34, 0.65, 23, 0x605350);
  m.box(x, 13.7, z, 16, 2, 9, 0x46505e);
  m.box(x, 10.1, z - 12, 32, 1.23, 3.2, 0x4e4443);
  for (let j = -3; j <= 3; j++) {
    m.box(
      x + 4.45 * j,
      5.2,
      z - 11.23,
      4.05,
      4.91,
      0.47,
      j % 3 === 0 ? 0x654839 : 0xb6804d,
    );
    m.light(x + 4.45 * j, 9.97, z - 13, amber, 12);
  }
  for (const d of [-1, 1]) oak(m, x + 14 * d, z - 15, 3.6);
}
export function cafe(m: Mesh, c: number) {
  m.box(c, 5, 627, 32, 20, 32, 0x734a3e, 2);
  m.box(c, 25, 627, 34, 0.84, 34, 0xaa8364);
  m.box(c, 25.85, 627, 30, 0.37, 30, 0x384256);
  m.box(c, 26.23, 630, 16, 3.6, 11, 0x565967);
  m.box(c, 25.8, 611, 31, 8.35, 1.3, 0x272f39);
  m.sign(c, 26.16, 610.22, 30.3, 7.6, 1);
  m.box(c, 5.1, 606, 35, 0.27, 11, 0x80786a);
  for (let j = -3; j <= 3; j++) {
    const x = c + j * 4.4;
    m.box(
      x,
      5.5,
      610.8,
      4.18,
      7.5,
      0.46,
      j === 0 ? 0x443632 : j % 2 ? 0xb3855e : 0x885843,
    );
    m.box(x, 5.8, 610.48, 3.82, 4.7, 0.18, j % 2 ? 0x654336 : 0x91634a);
    m.box(x, 5.5, 610.33, 0.16, 7.43, 0.24, 0x4e3430);
    m.box(x, 10.4, 610.22, 4.15, 0.18, 0.27, 0x3c2923);
    m.box(x, 12.5, 610.2, 4.15, 0.24, 0.3, 0xf7d999);
    m.light(x, 12.13, 609.88, amber, 13);
  }
  for (let j = 0; j < 16; j++) {
    const x = c - 15 + j * 2,
      color = j % 2 ? 0xf8d895 : 0x9b4439;
    m.quad(
      [x - 1, 14.6, 611],
      [x + 1, 14.6, 611],
      [x + 1, 13.4, 607.25],
      [x - 1, 13.4, 607.25],
      color,
    );
    m.box(x, 12.8, 607.25, 2, 0.61, 0.19, color);
  }
  m.sign(c, 8.25, 609.91, 8, 3.4, 2);
  for (const j of [-2, -1, 1, 2]) {
    m.tube(c + j * 5.5, 5.4, 604, 0.18, 1.7, 0x4d4239, 6);
    m.tube(c + j * 5.5, 7.1, 604, 1.18, 0.15, 0xb9956b, 8);
  }
}
