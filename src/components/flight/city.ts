import { avenueDetails, cafe, plaza } from "./avenues";
import { eastSpan, gantry, harbor } from "./coast";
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
const metal = 0x526071;
function bridge(m: Mesh) {
  eastSpan(m);
  const paint = [0x313f54, 0x8b4642, 0xc7cacc, 0x596471, 0x222735, 0xb3a692];
  for (let i = 0; i < 70; i++) {
    const lane = i % 6,
      d = i % 2 ? 1 : -1;
    const x = d * (7.9 + 5.22 * Math.floor(lane / 2));
    const tag: Point = [
      d * (lane < 2 ? 20 : lane < 4 ? 17 : 15),
      (i * 83) % 510,
      7,
    ];
    const c = paint[(Math.floor(i / 6) + i) % paint.length];
    m.box(x, 16.24, -97, 2.33, 0.79, 4.38, c, 0, tag);
    m.box(x, 16.99, -97.16, 2, 0.53, 2.45, 0x243644, 0, tag);
    m.box(x, 17.51, -97.14, 2.01, 0.11, 1.92, c, 0, tag);
    m.box(x, 16.46, -99.21, 0.56, 0.23, 0.09, 0xcad0da, 0, tag);
    for (const s of [-1, 1]) {
      const k = x + s * 0.81;
      for (const end of [-1, 1]) {
        const head = end === d;
        m.box(
          k,
          16.71,
          -97 + end * 2.19,
          0.5,
          0.24,
          0.12,
          head ? white : red,
          0,
          tag,
        );
        m.box(
          x + s * 1.09,
          16.02,
          -97 + 1.36 * end,
          0.22,
          0.59,
          0.75,
          0x0c1219,
          0,
          tag,
        );
      }
      m.light(
        k,
        16.84,
        -99.33,
        d < 0 ? white : red,
        Math.abs(tag[0]),
        7,
        tag[1],
      );
    }
  }
}
function street(m: Mesh, from: number, to: number) {
  for (let z = from; z < to; z += 10) {
    const y = z < 435 ? 16 : Math.max(7, 16 - (z - 430) * 0.15);
    const ny = z < 430 ? 16 : Math.max(7, 16 - (z - 420) * 0.15);
    if (z >= 490) avenueDetails(m, z);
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
        0xedcd9f,
      );
      if (z % 30 === 0) {
        m.beam([x, y, z], [x, y + 6.9, z], 0.23, 0x84919c);
        m.beam([x, y + 6.9, z], [x - dir * 2, y + 7.7, z], 0.19, 0xb1bfd2);
        m.box(x - dir * 2, y + 7.6, z, 1.12, 0.3, 0.4, amber);
        m.light(x - dir * 2, y + 7.6, z, amber, 32);
      }
    }
  }
}
function crane(m: Mesh, x: number, z: number, dir: number) {
  const steel = 0xa4b7c7,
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
        0xb2a998,
      );
    }
    m.box(x + dir * 11, 41, t, 95, 2, 1.8, steel);
    m.box(x + dir * 11, 43, t, 96, 0.3, 0.4, 0xf2d7ae);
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
          r() < 0.67 ? 0x6e9798 : 0xc6a474,
        );
      }
  }
  if (r() > 0.54) m.box(x, h + 4, z - l / 2 - 0.25, w, 0.44, 0.5, 0xd1bb9c);
}
function port(m: Mesh, r: () => number, z: number) {
  for (const d of [-1, 1]) {
    const x = avenue(z) + d * 70;
    m.box(x, 0, z, 108, 5, 40, 0x1d383b);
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
        m.box(w, 5 + h, z + b * 11, 8, 0.16, 9.65, 0x525762);
        for (let y = 8; y < h + 5; y += 3)
          m.box(w, y, z + b * 11, 8.1, 0.22, 9.85, 0x303842);
      }
  }
}
function stops(m: Mesh) {
  const r = generator(88);
  street(m, -110, 0);
  harbor(m);
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 4; i++) crane(m, dir * (182 + i * 76), 293, -dir);
    for (let i = 0; i < 10; i++) {
      const x = dir * (73 + i * 42);
      if (
        towers.some((p) => Math.abs(p.x - x) < 39 && Math.abs(p.z - 380) < 72)
      )
        continue;
      tower(m, x, 380, 11 + r() * 48, 24 + r() * 10, 20, r);
    }
  }
  m.box(32, 4, 426, 24, 57, 23, 0x2b4139, 1);
  m.box(32, 61, 426, 14, 8, 14, metal);
  m.box(32, 69, 426, 1.2, 10, 1.2, metal);
  m.light(32, 79, 426, red, 24);
  gantry(m, 0, 330, 16, 39, 20);
  m.box(0, 38, 327.1, 27.3, 8.35, 1.1, 0x2c3442);
  m.sign(0, 38.4, 326.52, 26.5, 7.55, 6);
  gantry(m, 0, 397, 16, 29, 24);
  m.sign(0, 26, 394.7, 44, 7, 0);
  plaza(m, -31, 593);
  plaza(m, -96, 868);
  plaza(m, 88, 1612);
  plaza(m, -31, 1522);
  // Cafe terrace.
  const c = avenue(627) + 34;
  cafe(m, c);
  for (const d of [-1, 1]) palm(m, c + d * 16, 602, 5, 19);
  // Lower the port sign onto a freight gantry.
  for (const d of [-1, 1]) crane(m, avenue(1257) + d * 71, 1257, -d);
  const u = avenue(1250);
  gantry(m, u, 1243, 5, 33, 24);
  m.box(u, 31, 1240, 39, 9.1, 1.25, 0x2b3240);
  m.sign(u, 31.5, 1239.32, 38, 8.1, 3);
  // A terminal on a high-rise, then an orbital sculpture on the waterfront.
  const g = avenue(1570) - 38;
  m.box(g, 5, 1570, 43, 100, 36, 0x173337, 1);
  m.box(g, 105, 1570, 44, 1.1, 37, 0xc6b7a4);
  m.box(g, 106.12, 1571, 32, 6.4, 25, 0x364459, 1);
  m.box(g, 112.55, 1571, 24, 3, 15, 0x465164);
  m.box(g - 7, 115, 1572, 0.61, 10, 0.74, 0xa6afbc);
  m.light(g - 7, 125, 1572, red, 20);
  m.sign(g, 90, 1551, 42, 13, 4);
  for (const s of [-1, 1])
    m.box(g + 21 * s, 6, 1551.7, 0.41, 98, 0.54, 0x89c6ba);
  const f = avenue(1912);
  m.box(f, 5, 1912, 68, 103, 56, 0x142e38, 1);
  m.box(f, 108, 1912, 69, 1.4, 57, 0x8994ae);
  m.box(f, 109.4, 1912, 56, 8, 45, 0x3a3646, 1);
  m.box(f, 117.4, 1912, 50, 1, 40, 0x9d96b2);
  m.box(f, 118.4, 1912, 38, 3.9, 31, 0x364156);
  m.box(f, 103.9, 1884, 59, 15, 1.7, 0x595275);
  m.sign(f, 105, 1883, 58, 13, 5);
  for (let i = 0; i < 3; i++) {
    const t = i * 1.047;
    const at = (a: number): Point => [
      f + Math.cos(a) * 20 * Math.cos(t) - Math.sin(a) * 9 * Math.sin(t),
      137 + Math.sin(a) * 9 * Math.cos(t) + Math.cos(a) * 20 * Math.sin(t),
      1912 + Math.sin(a) * 16,
    ];
    for (let j = 0; j < 60; j++)
      m.beam(
        at((j * Math.PI) / 30),
        at(((j + 1) * Math.PI) / 30),
        0.48,
        i === 0 ? mint : 0xcbbaff,
        [f, 1912, 8],
      );
  }
  m.light(f, 137, 1912, mint, 69);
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
      if (docks) {
        m.box(0, -1, z, 954, 5.91, 40, 0x263141);
        port(m, r, z);
      } else if (z < 1960) m.box(0, -1, z, 954, 6, 40, 0x0d2428, 0, [0, 0, 13]);
      if (z > 1940) {
        if (z >= 2100) {
          m.box(0, -1, z, 1220, 6, 40, 0x32424e);
          for (let i = -14; i <= 14; i++) {
            const h = 9 + Math.pow(r(), 2.3) * 116;
            m.box(
              41 * i + 7 * r(),
              5,
              z,
              22 + r() * 15,
              h,
              32,
              0x223342,
              r() > 0.42 ? 1 : 2,
            );
            if (h > 70) m.box(41 * i, h + 5, z, 16, 8, 19, 0x2e3b47);
          }
        }
        continue;
      }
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
