import { Mesh, type Point, amber, red, white } from "./geometry";

const gold = 0xffb046,
  cream = 0xffecaf,
  bronze = 0x925739,
  copper = 0xff7041;
// Compress Oakland into a few blocks, reserving sight lines for the tour.
export function reserved(x: number, z: number) {
  return (
    (z >= 460 && z < 705 && x > -80 && x < 19) ||
    (z >= 500 && z < 615 && x > 35 && x < 100) ||
    (z > 930 && z < 1055 && x > -5 && x < 75) ||
    (z > 1300 && z < 1720 && x > -40 && x < 75) ||
    (z >= 1650 && z < 1960 && x > -213 && x < 0) ||
    (z >= 1680 && z < 1940 && x > 40 && x < 160)
  );
}
function fox(m: Mesh, x: number, z: number) {
  const russet = 0x663935;
  m.box(x, 5, z, 48, 26, 34, russet, 2);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const s = x + d * (16 + j * 3);
      m.box(s, 5, z - 17, 2.4, 33 - j * 3, 3.2, bronze);
      m.box(s, 6, z - 18.65, 0.48, 32 - j * 3, 0.48, gold);
    }
    m.tube(x + d * 16, 37, z - 16, 3, 2.3, bronze);
    m.tube(x + d * 16, 39, z - 16, 1.8, 2.2, gold);
    m.box(x + d * 16, 41, z - 16, 0.44, 4, 0.44, copper);
  }
  for (let j = 0; j < 4; j++)
    m.box(x, 31 + j * 1.8, z - 13, 29 - j * 4, 1.75, 7, bronze);
  for (const y of [14, 16, 22, 24]) {
    m.box(x, y, z - 20, 33, 0.53, 10, gold);
    for (let i = -16; i <= 16; i += 2) m.light(x + i, y, z - 25, amber, 9);
  }
  m.sign(x, 16.4, z - 25.12, 32, 5.5, 26);
  for (let j = 0; j < 3; j++) {
    m.box(
      x,
      25,
      z - 21,
      12 - j * 3,
      37 + j * 4,
      2 + j * 2,
      j === 1 ? gold : russet,
    );
  }
  const at = (u: number, v: number): Point => [u, v, 3];
  // Vertical blade with the three letters stacked upright.
  for (let i = 0; i < 3; i++) {
    const l = x - 5,
      r = x + 5,
      b = 48 - i * 10,
      top = b + 10;
    const u = i * 0.125,
      w = 0.125;
    m.quad(
      [l, b, z - 24.3],
      [r, b, z - 24.3],
      [r, top, z - 24.3],
      [l, top, z - 24.3],
      white,
      at(u, 1 - 0.003),
      at(u + w, 1 - 0.003),
      at(u + w, 15 / 16 + 0.003),
      at(u, 15 / 16 + 0.003),
    );
    m.light(x, b + 6, z - 25, copper, 46);
  }
  for (const side of [-1, 1]) {
    m.box(x + side * 5.45, 25, z - 24, 0.7, 36, 0.7, gold);
    for (let i = 0; i < 14; i++)
      m.box(x + side * 5.5, 26 + i * 2.5, z - 24.38, 0.45, 0.45, 0.4, white);
  }
  m.sign(x, 23.8, z - 25, 20, 4.5, 25);
  m.light(x, 64, z - 21, copper, 31);
}
function tribune(m: Mesh, x: number, z: number) {
  const stone = 0x8a6749;
  m.box(x, 5, z, 51, 30, 40, 0x5a4841, 2);
  m.box(x, 34, z, 53, 1, 42, stone);
  m.box(x, 34, z, 25, 73, 25, 0x685a48, 2);
  for (const d of [-1, 1])
    for (const k of [-1, 1]) {
      m.box(x + 12 * d, 34, z + 12 * k, 2.2, 75, 2.2, stone);
      m.box(x + 12 * d, 35, z + 13.19 * k, 0.36, 69, 0.36, amber);
    }
  for (const y of [35, 41, 89, 92, 105, 109, 128]) {
    m.box(x, y, z, 28, 1.6, 28, bronze);
    m.box(x, y + 1.4, z, 28.2, 0.38, 28.2, gold);
  }
  m.box(x, 110, z, 23, 18, 23, 0x69503c);
  for (let side = 0; side < 4; side++) {
    const t = (side * Math.PI) / 2;
    const point = (u: number, v: number, w: number): Point => [
      x + u * Math.cos(t) + w * Math.sin(t),
      119 + v,
      z + u * Math.sin(t) - w * Math.cos(t),
    ];
    const rim = (i: number, r: number, w = 11.6) =>
      point(
        r * Math.sin((i * Math.PI) / 24),
        r * Math.cos((i * Math.PI) / 24),
        w,
      );
    for (let j = 0; j < 48; j++) {
      m.tri(point(0, 0, 11.6), rim(j, 7.65), rim(j + 1, 7.65), cream);
      m.beam(rim(j, 7.6), rim(j + 1, 7.6), 0.43, copper);
      if (j % 4 === 0)
        m.beam(rim(j, 5.8, 11.8), rim(j, 6.85, 11.8), 0.59, 0x3f2d24);
    }
    for (const j of [40, 8])
      m.beam(
        point(0, 0, 11.9),
        rim(j, j === 40 ? 3.7 : 5.7, 11.9),
        0.82,
        0x211515,
      );
    m.light(...point(0, 0, 12.3), gold, 48);
  }
  m.sign(x, 95, z - 13.31, 27, 8.5, 24);
  for (let j = 0; j < 5; j++)
    m.box(
      x,
      130 + j * 1.9,
      z,
      21 - 3 * j,
      2,
      21 - 3 * j,
      j === 4 ? amber : bronze,
    );
  m.box(x, 139, z, 0.75, 17, 0.75, 0xffd797);
  m.light(x, 156, z, red, 28);
}
function lake(m: Mesh) {
  // Necklace of Lights, banded water reflections and the lakeside pergola.
  const shore = (i: number, offset = 0): Point => {
    const a = (i * Math.PI) / 60;
    const r = 1 + 0.105 * Math.sin(3 * a) + 0.074 * Math.sin(5 * a);
    return [
      -99 + Math.sin(a) * (77 * r + offset),
      5.45,
      1809 + Math.cos(a) * (114 * r + offset),
    ];
  };
  for (let i = 0; i < 120; i++) {
    const a = shore(i),
      b = shore(i + 1);
    m.tri(
      [-99, 5.45, 1809],
      a,
      b,
      0x10444e,
      [-99, 1809, 11],
      [a[0], a[2], 11],
      [b[0], b[2], 11],
    );
    m.quad(a, b, shore(i + 1, 7), shore(i, 7), 0x466353);
    m.beam(a, b, 0.67, 0xdeb98a);
    const [x, , z] = a;
    if (i % 4 === 0) m.box(x, 5.45, z, 0.42, 5.3, 0.42, 0x384d41);
    const w = i % 4 === 0 ? 1 : 0.67;
    m.box(x, 10 + Math.cos((i * Math.PI) / 2) * 0.6, z, w, w, w, cream);
    m.light(x, 10.5, z, gold, 19);
  }
  const x = -50,
    z = 1885;
  m.box(x, 5.6, z, 41, 1.2, 11, 0xb7b492);
  for (let i = -4; i <= 4; i++)
    for (const d of [-1, 1]) {
      m.tube(x + i * 4.7, 6.8, z + d * 4, 0.77, 8.2, 0xecdab5);
      m.light(x + i * 4.7, 7, z + d * 4.6, gold, 17);
    }
  for (const d of [-1, 1]) m.box(x, 15, z + d * 4, 41, 1.4, 2, cream);
  for (let i = -11; i <= 11; i++)
    m.box(x + i * 1.84, 16.4, z, 0.75, 0.66, 13, 0xffd990);
  m.sign(x, 17, z - 4, 38, 6.6, 28);
  for (const [x, z, h] of [
    [-105, 1795, 15],
    [-75, 1840, 11],
    [-137, 1822, 9],
  ]) {
    m.box(x, 5.51, z, 8, 1.4, 3, 0xd9925c);
    m.tri([x - 3, 7, z], [x + 0.6, 7, z], [x + 0.6, 7 + h, z], cream);
    m.tri([x + 1, 7, z], [x + 3.6, 7, z], [x + 1, 6 + h, z], 0x81c3bd);
    m.light(x, 7 + h, z, white, 12);
  }
}
function train(m: Mesh, z: number) {
  for (let i = -400; i <= 400; i += 40) m.box(i, 4, z, 2, 14, 4, 0x325153);
  m.box(0, 18, z, 880, 2, 8, 0x4b7170);
  m.box(0, 19, z - 4, 880, 0.31, 0.38, 0xa7d4bc);
  const ride: Point = [0, 0, 10];
  for (let i = 0; i < 6; i++) {
    const x = i * 23 - 58;
    m.box(x, 20, z, 22, 4.6, 5.5, 0xd9e3dc, 0, ride);
    m.box(x, 20.7, z, 22, 0.64, 5.65, 0x2789d5, 0, ride);
    for (let j = -4; j <= 4; j++)
      m.box(
        x + j * 2.3,
        21.8,
        z,
        1.86,
        1.65,
        5.73,
        j % 3 === 0 ? 0xffd187 : 0x12383b,
        0,
        ride,
      );
    m.box(x, 24.6, z, 12, 0.55, 4, 0x648989, 0, ride);
  }
}
export function oakland(m: Mesh) {
  fox(m, -37, 670);
  tribune(m, 13, 1660);
  lake(m);
  train(m, 488);
  m.box(29, 5, 1012, 56, 20, 27, 0x6c453b, 2);
  m.box(29, 25, 1012, 58, 1.2, 29, 0x886644);
  m.sign(29, 26, 999, 52, 8, 27);
  m.sign(2, 19, 1200, 48, 8, 29);
  for (const dir of [-1, 1])
    m.box(2 + dir * 21, 5, 1201, 0.65, 18, 0.72, 0x446464);
}
