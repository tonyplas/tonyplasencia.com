import { oakland, reserved } from "./oakland";
import { beacons } from "./landmarks";
import { places, towers } from "./places";
import { Mesh, type Point, amber, mint, red, white, tint } from "./geometry";
import { avenue } from "./route";

function generator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const metal = 0x194242;
function bridge(m: Mesh) {
  const start = 112,
    end = 332;
  for (const side of [-1, 1]) {
    const x = side * 26;
    for (const z of [start, end]) {
      m.box(x, -1, z, 10, 8, 16, 0x173233);
      m.box(x, 6, z, 7, 9, 11, 0x102324);
      m.box(x, 13, z, 4.6, 72, 6, metal);
      m.box(x, 14, z - 3.03, 2.52, 69, 0.09, 0x0d2428);
      m.box(x - side * 2.21, 14, z - 3.1, 0.205, 70, 0.16, 0x5ebfa0);
      for (let k = 0; k < 9; k++) {
        m.box(x, 15 + k * 8, z, 5, 0.75, 6.55, 0x305851);
      }
      m.box(x, 85, z, 3.5, 2.35, 4.75, 0x489276);
      m.box(x, 87, z, 0.87, 0.84, 1, red);
      m.light(x, 87.55, z - 1, red, 43);
      if (side === 1) {
        for (const h of [67, 75, 82]) {
          m.box(0, h, z, 51, 2.4, 5, metal);
          m.box(0, h + 2.36, z - 2.5, 52, 0.2, 0.33, 0x73cfad);
          if (h > 16 && h < 82)
            for (let j = -24; j < 24; j += 8) {
              m.beam([j, h + 2, z], [j + 8, h + 8, z], 0.94, metal);
              m.beam([j, h + 8, z], [j + 8, h + 2, z], 0.94, 0x214441);
            }
        }
      }
    }
    const height = (z: number) =>
      z < start
        ? 20 + 64 * Math.pow(z / start, 1.6)
        : z > end
          ? 21 + 63 * Math.pow(Math.max(0, (446 - z) / 114), 1.6)
          : 28 + 56 * ((z - 222) / 110) ** 2;
    for (let z = 0; z < 442; z += 4) {
      const y = height(z);
      m.beam([x, y, z], [x, height(z + 4), z + 4], 0.71, 0x214548);
      m.beam(
        [x, y + 0.39, z],
        [x, height(z + 4) + 0.39, z + 4],
        0.145,
        0x91e0c2,
      );
      if (z % 8 === 0) {
        m.beam([x, y, z], [x, 16, z], 0.136, 0x407672);
        m.light(x, y + 0.62, z, amber, 10);
        m.box(x, y + 0.55, z, 0.38, 0.28, 0.37, white);
      }
    }
    m.box(x, 12, 187, 2, 4, 486, 0x102326);
    for (let z = 0; z < 444; z += 12) {
      m.beam([x, 12, z], [x, 16, z + 12], 0.59, metal);
      m.beam([x, 16, z], [x, 12, z + 12], 0.59, metal);
    }
  }
  m.box(0, 12, 187, 54, 3.99, 486, 0x0b1b20);
  m.box(0, 16.1, 187, 1, 0.62, 486, 0x284246);
  for (let i = 0; i < 50; i++) {
    const x = (i % 2 ? 1 : -1) * (i % 4 < 2 ? 5.5 : 13),
      v = x < 0 ? -16 : 15;
    for (const s of [-1, 1]) {
      const tag: Point = [v, (i * 71) % 310, 7];
      const k = x + s * 0.79;
      m.box(k, 16.68, 45, 0.45, 0.38, 0.3, x < 0 ? white : red, 0, tag);
    }
    m.box(x, 16.16, 47, 2.31, 0.83, 3.86, i % 3 ? 0x204547 : 0x70988b, 0, [
      v,
      (i * 71) % 310,
      7,
    ]);
    m.box(x, 16.98, 47, 2, 0.65, 2.28, 0x19343a, 0, [v, (i * 71) % 310, 7]);
  }
}
function street(m: Mesh, from: number, to: number) {
  for (let z = from; z < to; z += 10) {
    const y = z < 435 ? 16 : Math.max(7, 16 - (z - 430) * 0.15);
    const ny = z < 430 ? 16 : Math.max(7, 16 - (z - 420) * 0.15);
    const w = z < 440 ? 21 : 14;
    const a = avenue(z),
      b = avenue(z + 10);
    m.quad(
      [a - w, y, z],
      [a + w, y, z],
      [b + w, ny, z + 10],
      [b - w, ny, z + 10],
      0x0c2026,
      [-1, z * 0.2, 4],
      [1, z * 0.2, 4],
      [1, z * 0.2 + 2, 4],
      [-1, z * 0.2 + 2, 4],
    );
    for (const dir of [-1, 1]) {
      const x = a + dir * w;
      m.beam([x, y + 0.2, z], [b + dir * w, ny + 0.2, z + 10], 0.67, metal);
      m.beam(
        [x - dir * 0.45, y + 0.42, z],
        [b + dir * (w - 0.45), ny + 0.42, z + 10],
        0.11,
        0x82d8bd,
      );
      if (z % 30 === 0) {
        m.beam([x, y, z], [x, y + 6.9, z], 0.23, 0x315052);
        m.beam([x, y + 6.9, z], [x - dir * 2, y + 7.7, z], 0.19, 0x466f64);
        m.box(x - dir * 2, y + 7.6, z, 1.12, 0.3, 0.4, amber);
        m.light(x - dir * 2, y + 7.6, z, amber, 32);
      }
    }
  }
}
function crane(m: Mesh, x: number, z: number, dir: number) {
  const steel = 0x367871,
    base = 6;
  for (const j of [-1, 1]) {
    const t = z + j * 7;
    for (const i of [-1, 1]) {
      m.beam([x + i * 13, base, t], [x + i * 9, 42, t], 2.2, steel);
      m.beam([x + i * 9, 42, t], [x - dir * 7, 65, t], 1.35, steel);
      m.beam(
        [x - dir * 7, 65, t],
        [x + dir * (i === 1 ? 47 : -33), 43, t],
        0.43,
        0x498475,
      );
    }
    m.box(x + dir * 11, 41, t, 95, 2, 1.8, steel);
    m.box(x + dir * 11, 43, t, 96, 0.3, 0.4, 0x84d8b5);
  }
  m.box(x - dir * 29, 40, z, 12, 6, 16, 0x1e4d47);
  m.box(x + dir * 16, 37.5, z, 7, 4.3, 13, 0x385849);
  m.light(x - dir * 7, 65, z, red, 30);
  m.light(x + dir * 58, 42, z, red, 18);
  for (const j of [-1, 1])
    m.beam(
      [x + dir * 16, 39, z + j * 4],
      [x + dir * 16, 19, z + j * 4],
      0.36,
      steel,
    );
  m.box(x + dir * 16, 17, z, 5, 2, 13, amber);
}
function palm(m: Mesh, x: number, z: number, y: number, h: number) {
  m.beam([x, y, z], [x + 1, y + h, z], 0.57, 0x142728);
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4,
      p: Point = [x + 1, y + h, z],
      end: Point = [
        x + 1 + Math.cos(a) * 6,
        y + h - 2 + (j % 3),
        z + Math.sin(a) * 6,
      ];
    const mid = (d: number): Point => [
      (end[0] + p[0]) * 0.5 + d * Math.sin(a),
      y + h + 1.5 + (j % 3) * 0.5,
      (end[2] + z) * 0.5 - d * Math.cos(a),
    ];
    m.quad(p, mid(0.98), end, mid(-0.98), j % 2 ? 0x184439 : 0x0a302a);
  }
}
function house(m: Mesh, x: number, z: number, r: () => number) {
  const h = 6 + r() * 7,
    c = [0x2a5548, 0x435b52, 0x446568, 0x6b6651][Math.floor(r() * 4)];
  m.box(x, 5, z, 16, h, 16, c, 2);
  const top = 5 + h;
  m.tri(
    [x - 8, top, z - 8],
    [x + 8, top, z - 8],
    [x, top + 5, z - 8],
    tint(c, 1.25),
  );
  for (const s of [-1, 1]) {
    m.quad(
      [x, top + 5, z - 9],
      [x + 9 * s, top - 0.4, z - 9],
      [x + 9 * s, top - 0.4, z + 9],
      [x, top + 5, z + 9],
      s > 0 ? 0x342e2c : 0x795144,
    );
    m.beam([x, top + 5, z - 9], [x + 9 * s, top - 0.4, z - 9], 0.51, 0x86a59a);
  }
  m.box(x, 5, z - 8.12, 2.2, 3.7, 0.5, 0x193b31);
  m.light(x + 1, 8, z - 8.72, amber, 10);
  palm(m, x - 9, z - 8, 5, 11 + r() * 9);
}
function tower(
  m: Mesh,
  x: number,
  z: number,
  h: number,
  w: number,
  l: number,
  r: () => number,
) {
  const c = [0x133339, 0x194143, 0x0b242a, 0x10252f, 0x194247, 0x132c34][
    Math.floor(r() * 6)
  ];
  m.box(x, 4.96, z, w, h, l, c, r() > 0.45 ? 2 : 1);
  m.box(x, h + 5, z, w + 0.55, 0.6, l + 0.45, 0x27504d);
  m.box(x, h + 5.55, z, w * 0.48, 2.5, l * 0.47, c);
  for (let i = 0; i < 3; i++)
    m.box(
      x - w * 0.28 + i * w * 0.15,
      h + 5.58,
      z - l * 0.35,
      w * 0.09,
      1.1,
      l * 0.14,
      0x345957,
    );
  if (h > 57) {
    m.box(x, h + 7, z, 0.53, 9, 0.53, 0x43827c);
    m.light(x, h + 16, z, red, 18);
    m.box(x, h + 15.83, z, 0.72, 0.65, 0.75, red);
    if (r() < 0.61)
      for (const d of [-1, 1]) {
        m.box(
          x + d * w * 0.48,
          5,
          z - l / 2 - 0.22,
          0.33,
          h,
          0.3,
          r() < 0.67 ? 0x44c394 : 0xffab60,
        );
      }
  }
  if (r() > 0.54) m.box(x, h + 4, z - l / 2 - 0.25, w, 0.44, 0.5, 0x7ddfbd);
}
function port(m: Mesh, r: () => number, z: number) {
  for (const d of [-1, 1]) {
    const x = avenue(z) + d * 70;
    m.box(x, 0, z, 96, 5, 40, 0x1d383b);
    for (let a = 0; a < 6; a++)
      for (let b = -1; b < 2; b++) {
        const w = x + d * (a * 10 - 38),
          h = 3 * (1 + Math.floor(r() * 4));
        m.box(
          w,
          5,
          z + b * 11,
          8,
          h,
          9.7,
          [0xaa483c, 0x27776b, 0x274652, 0xb88353, 0x235963][
            Math.floor(r() * 5)
          ],
        );
        m.box(w, 5 + h, z + b * 11, 8, 0.16, 9.65, 0x345958);
      }
  }
}
function stops(m: Mesh) {
  const r = generator(88);
  street(m, -60, 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 8; j++) {
        const x = side * (124 + i * 46),
          z = -16 + j * 31;
        m.box(x, -1, z, 46, 6, 31, 0x143b3b);
        tower(m, x, z, 12 + r() * 56, 23 + 9 * r(), 19 + 9 * r(), r);
      }
    }
    for (let i = 0; i < 22; i++) {
      const x = side * (78 + i * 24);
      if (
        towers.some((p) => Math.abs(p.x - x) < 39 && Math.abs(p.z - 396) < 72)
      )
        continue;
      tower(m, x, 396, 19 + 95 * r(), 17 + 9 * r(), 18, r);
    }
  }
  // Port of Oakland and the illuminated blade at the end of the bridge.
  for (const dir of [-1, 1]) {
    m.box(dir * 169, 0, 314, 113, 5, 174, 0x183834);
    for (let i = 0; i < 3; i++)
      crane(m, dir * (138 + 15 * i), 248 + i * 63, -dir);
  }
  m.box(32, 4, 426, 24, 57, 23, 0x2b4139, 1);
  m.box(32, 61, 426, 14, 8, 14, metal);
  m.box(32, 69, 426, 1.2, 10, 1.2, metal);
  m.light(32, 79, 426, red, 24);
  // Overhead rideshare board, suspended from the eastern truss.
  for (const d of [-1, 1]) m.box(d * 14, 58, 330, 0.55, 10, 0.6, metal);
  m.sign(0, 49, 329.6, 36, 10, 6);
  m.sign(0, 26, 396, 54, 8, 0);
  for (const d of [-1, 1])
    m.beam([d * 25, 16, 397], [d * 25, 33, 397], 0.82, metal);
  // Cafe terrace.
  const c = avenue(627) + 34;
  m.box(c, 5, 627, 32, 20, 32, 0x5b3f32, 2);
  m.box(c, 25, 627, 34, 1, 34, 0x214043);
  m.sign(c, 26, 611, 32, 8, 1);
  m.sign(c, 10, 610.76, 10, 4, 2);
  for (let j = 0; j < 16; j++)
    m.box(c - 15 + j * 2, 14, 609, 2, 0.64, 4, j % 2 ? 0xf8d895 : 0xc55742);
  for (let j = 0; j < 8; j++) m.light(c - 14 + j * 4, 14, 606, amber, 14);
  for (const d of [-1, 1]) palm(m, c + d * 16, 602, 5, 19);
  // The port. An open cube sits above the stacks.
  for (const d of [-1, 1]) crane(m, avenue(1257) + d * 71, 1257, -d);
  const u = avenue(1250);
  for (const i of [-1, 1])
    for (const k of [-1, 1]) {
      const tag: Point = [u, 1250, 8];
      m.beam(
        [u + i * 11, 41, 1250 + k * 11],
        [u + i * 11, 63, 1250 + k * 11],
        0.75,
        mint,
        tag,
      );
      m.beam(
        [u + k * 11, 52 + i * 11, 1239],
        [u + k * 11, 52 + i * 11, 1261],
        0.75,
        mint,
        tag,
      );
      m.beam(
        [u - 11, 52 + i * 11, 1250 + k * 11],
        [u + 11, 52 + i * 11, 1250 + k * 11],
        0.75,
        mint,
        tag,
      );
    }
  m.sign(u, 34, 1234, 41, 9, 3);
  // A terminal on a high-rise, then an orbital sculpture on the waterfront.
  const g = avenue(1570) - 38;
  m.box(g, 5, 1570, 43, 100, 36, 0x173337, 1);
  m.sign(g, 90, 1551, 45, 13, 4);
  for (const s of [-1, 1]) m.box(g + 22 * s, 6, 1551, 0.65, 98, 0.62, mint);
  const f = avenue(1912);
  m.box(f, 5, 1912, 68, 103, 56, 0x142e38, 1);
  m.sign(f, 105, 1883, 58, 13, 5);
  for (let i = 0; i < 3; i++) {
    const t = i * 1.047;
    const at = (a: number): Point => [
      f + Math.cos(a) * 29 * Math.cos(t) - Math.sin(a) * 13 * Math.sin(t),
      133 + Math.sin(a) * 13 * Math.cos(t) + Math.cos(a) * 29 * Math.sin(t),
      1912 + Math.sin(a) * 25,
    ];
    for (let j = 0; j < 60; j++)
      m.beam(
        at((j * Math.PI) / 30),
        at(((j + 1) * Math.PI) / 30),
        0.77,
        i === 0 ? mint : 0xcbbaff,
        [f, 1912, 8],
      );
  }
  m.light(f, 133, 1912, mint, 135);
}
export function city() {
  const world: { z: number; mesh: Mesh }[] = [];
  const r = generator(425106);
  const specials = new Mesh();
  bridge(specials);
  stops(specials);
  beacons(specials);
  oakland(specials);
  // A clock tower on the hill marks the home services chapter.
  const sx = avenue(914) - 46;
  specials.box(sx, 5, 914, 25, 18, 24, 0x335849, 2);
  specials.box(sx, 23, 914, 11, 7, 11, 0x3e7261);
  specials.tube(sx, 30, 914, 6, 0.7, mint);
  specials.tube(sx, 30.7, 914, 4, 4, 0x193930);
  specials.light(sx, 35, 914, mint, 28);
  for (const dir of [-1, 1])
    specials.box(sx + dir * 10, 22, 902, 0.52, 10, 0.52, metal);
  specials.sign(sx, 25, 901, 29, 8, 7);
  world.push({ z: -1, mesh: specials });
  for (let start = 0; start < 2200; start += 200) {
    const m = new Mesh();
    world.push({ z: start, mesh: m });
    street(m, start, Math.min(start + 200, 1880));
    for (let z = start + 20; z < start + 200; z += 40) {
      if (z < 400) continue;
      const docks = z >= 1060 && z <= 1300;
      if (docks) port(m, r, z);
      else if (z < 1960) m.box(0, -1, z, 954, 6, 40, 0x0d2428);
      if (z > 1940) continue;
      for (const dir of [-1, 1]) {
        const base = avenue(z);
        for (let i = 0; i < 9; i++) {
          const x = base + dir * (47 + 43 * i);
          if (
            reserved(x, z) ||
            places.some(
              (p) =>
                Math.abs(p.x - x) < (p.stop ? 28 : 43) &&
                z > p.z - 124 &&
                z < p.z + (p.stop ? 10 : 42),
            )
          )
            continue;
          if (
            (docks && i < 3) ||
            (z === 420 && dir === 1 && i === 0) ||
            (z === 620 && dir === 1 && i === 0) ||
            (z === 1580 && dir === -1 && i === 0) ||
            (z >= 1860 && i < 2)
          )
            continue;
          if (z >= 740 && z <= 1020 && i < 4) {
            for (const dx of [-10, 10])
              for (const dz of [-10, 10])
                if (
                  Math.abs(x + dx - (avenue(914) - 46)) > 22 ||
                  Math.abs(z + dz - 914) > 23
                )
                  house(m, x + dx, z + dz, r);
            continue;
          }
          const max = z > 1320 ? 139 : z < 740 ? 84 : 49;
          const h = 8 + Math.pow(r(), 1.6) * max * (i === 0 ? 0.76 : 1);
          tower(m, x, z, h, 22 + r() * 14, 21 + r() * 13, r);
        }
        if (z < 1870 && !docks) {
          if (z < 1050 && r() > 0.43) {
            const t = base + dir * 9;
            m.box(t, 7.17, z, 2.1, 0.91, 4.3, r() > 0.5 ? 0x548887 : 0x214644);
            m.box(t, 8.07, z, 1.97, 0.56, 2.36, 0x19343a);
            for (const s of [-1, 1])
              m.light(t + s * 0.79, 7.8, z - 2.3, dir === 1 ? red : white, 7);
          }
          for (let i = 0; i < 4; i++) {
            if (z > 1640 && dir < 0) continue;
            m.box(
              base + dir * (21 + 57 * i),
              5.06,
              z - 19,
              4.6,
              0.12,
              39,
              0x152829,
            );
            m.light(base + dir * (23 + 57 * i), 9, z, amber, 15);
          }
        }
      }
    }
  }
  return world;
}
