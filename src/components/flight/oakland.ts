import { Mesh, type Point, amber, red, white } from "./geometry";

const gold = 0xffb046,
  cream = 0xffecaf,
  bronze = 0x925739,
  copper = 0xff7041;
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

// Place local models at the mapped lot centroids and align their fronts to
// Telegraph and 13th. The sign and clock details are illustrative.
export function oakland(mesh: Mesh) {
  function model(
    make: typeof fox,
    x: number,
    z: number,
    angle: number,
    w: number,
    h: number,
  ) {
    const m = new Mesh();
    make(m, 0, 0);
    for (const [values, out] of [
      [m.tris, mesh.tris],
      [m.lights, mesh.lights],
    ]) {
      for (let j = 0; j < values.length; j += 9) {
        const u = values[j] * w,
          v = values[j + 2] * w;
        out.push(
          x + u * Math.cos(angle) + v * Math.sin(angle),
          (values[j + 1] - 5) * h,
          z + v * Math.cos(angle) - u * Math.sin(angle),
          ...values.slice(j + 3, j + 9),
        );
      }
    }
  }
  model(fox, -26, 892, -1.48, 0.87, 0.453);
  model(tribune, -76.7, 350.2, 0.36, 0.65, 0.682);
  mesh.roofs.push({ x: -76.7, z: 350.2, w: 11, l: 10, top: 103 });
  mesh.roofs.push({ x: -23, z: 892, w: 18, l: 15, top: 28 });
}
