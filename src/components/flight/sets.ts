import { Blocks, type Point } from "./blocks";
import { gym } from "./gym";
import { neighborhood } from "./neighborhood";
import type { Shot } from "./miniature";

const cream = 0xffefca,
  white = 0xfffdf3,
  ink = 0x1c3248,
  blue = 0x3c6990,
  red = 0xf44d2b,
  brass = 0xffb832,
  mint = 0x5ad9ac,
  teal = 0x138987,
  pink = 0xfa9376;
const paint = [white, red, mint, brass, cream, blue, ink];

// Sets for the reader, built from the same solids and marquees as the flight.
// Units are model-town units. The cast numbers map to the vertex motions.
export function setFor(name: string): Shot {
  const m = new Blocks(),
    b = m.box.bind(m),
    t = m.tube.bind(m),
    orb = m.ball.bind(m),
    print = m.print.bind(m);
  const signs: string[] = [];
  const random = () => m.random();
  function shot(
    width: number,
    subject: Point,
    yaw = 0.47,
    pitch = 0.46,
    offset = 0,
    mesh?: Float32Array,
  ): Shot {
    return {
      signs,
      mesh: mesh ?? new Float32Array(m.data),
      width,
      subject,
      yaw,
      pitch,
      offset,
    };
  }
  function sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    id: number,
    col = ink,
  ) {
    b(x, y - 0.09, z, w + 0.22, h + 0.18, 0.23, col);
    print(x, y, z + 0.126, w, h, id);
  }
  function board(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    txt: string,
    color = 0,
  ) {
    const messages: Record<string, string[]> = {
      "LATE EDITION": ["ONE LAST EDIT", "STILL EDITING"],
      "BUY HIGH": ["SELL LOW", "DELETE APP"],
      "ON HOLD": ["ALMOST THERE", "STILL ON HOLD"],
      "TAKE 42": ["ONE MORE", "TAKE 43"],
    };
    // Row eight in the shared sign texture is a rotating, three-frame marquee.
    if (messages[txt]) {
      signs[8] = txt;
      [signs[9], signs[10]] = messages[txt];
      sign(x, y, z, w, h, 28, cream);
      return;
    }
    let i = signs.indexOf(txt);
    if (i === -1) {
      i = signs.length;
      while (i % 4 !== color) i++;
      signs[i] = txt;
    }
    sign(x, y, z, w, h, 20 + i, cream);
  }
  function tree(x: number, z: number, y = 0.26, s = 1) {
    const h = (1.55 + random()) * s;
    b(x, y, z, 0.18 * s, h, 0.18 * s, 0x7b5443);
    const c = m.pick([0x108e6c, 0x50b863, 0x9bc54a, 0x3ec68a, 0x27aa79]);
    if (random() < 0.47)
      t([x, y + h * 0.4, z], [x, y + h * 1.68, z], h * 0.44, c, 0.075, 6);
    else orb(x, y + h, z, h * 0.5, c, h * 0.59, h * 0.5, 6);
  }
  function building(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    c: number,
    window = 0x427494,
  ) {
    b(x, 0.18, z, w, h, d, c);
    const n = Math.max(1, Math.round(h / 1.3));
    for (let j = 0; j < n; j++) {
      b(x, 0.45 + (j * h) / n, z, w + 0.04, (0.57 * h) / n, d + 0.04, window);
      if (j % 3 === 1)
        b(x, 0.34 + (j * h) / n, z, w + 0.24, 0.11, d + 0.24, cream);
    }
    for (let j = 0; j < w; j += 1.26)
      b(x - w / 2 + 0.2 + j, 0.19, z, 0.14, h, d + 0.11, c);
    for (let j = 0; j < d; j += 1.4)
      b(x, 0.19, z - d / 2 + 0.22 + j, w + 0.08, h, 0.17, c);
    b(x, h + 0.17, z, w + 0.41, 0.22, d + 0.41, cream);
    b(x, h + 0.39, z, w - 0.4, 0.07, d - 0.4, 0xadbab7);
    b(x - w * 0.21, h + 0.46, z - 1, w * 0.35, 0.79, d * 0.39, c);
    for (let j = 0; j < 2; j++) {
      b(x + w * 0.23, h + 0.47, z + j * 1.1, 0.97, 0.44, 0.9, 0xdadcd3);
      t(
        [x + w * 0.23, h + 0.91, z + j * 1.1],
        [x + w * 0.23, h + 0.99, z + j * 1.1],
        0.37,
        ink,
      );
    }
    return h + 0.47;
  }
  function water(color: number) {
    b(0, -2, 0, 300, 0.84, 300, color);
    for (let i = 0; i < 410; i++)
      b(
        random() * 120 - 60,
        -1.158,
        random() * 115 - 80,
        0.13 + random() * 1.6,
        0.015,
        0.085,
        m.pick([0x66dfe2, 0xfff1ce, 0x42bad0, 0x74dcdb]),
      );
  }
  function skyline(z: number) {
    b(0, -1.25, z - 8, 150, 1.45, 18, 0xdfcaac);
    for (let i = -7; i < 7; i++) {
      const x = i * 8.8;
      building(
        x,
        z - 9,
        7,
        6,
        4 + random() * 14,
        m.pick([0xf9c490, 0x91abbd, 0xddceba, white]),
      );
      building(
        x,
        z - 3,
        6.1,
        5.1,
        1.2 + random() * 6.3,
        m.pick([0xff9861, 0xb7ced1, 0xf6d697, cream]),
      );
      for (let j = 0; j < 3; j++) tree(x + j * 1.9, z + 0.37, 0.2, 0.7);
    }
  }
  function people(x: number, z: number, c: number, y = 0.26) {
    b(x, y, z, 0.13, 0.36, 0.15, ink);
    b(x + 0.21, y, z, 0.13, 0.36, 0.15, ink);
    b(x + 0.1, y + 0.35, z, 0.45, 0.52, 0.29, c);
    orb(
      x + 0.1,
      y + 1,
      z,
      0.204,
      m.pick([0xb16d47, 0xffba80, 0x744433]),
      0.24,
      0.208,
      6,
    );
    b(x + 0.1, y + 1.12, z, 0.41, 0.14, 0.46, ink);
  }
  function traffic(x: number, z: number, c: number, truck = false) {
    b(x, 0.31, z, 2.69, 0.55, 1.22, c);
    b(x + 0.05, 0.77, z, 1.68, 0.47, 1.1, ink);
    b(x + 0.05, 1.24, z, 1.72, 0.11, 1.15, c);
    if (truck) {
      b(x - 0.74, 0.55, z, 1.96, 1.5, 1.26, c);
      b(x + 1.03, 0.83, z, 0.57, 0.63, 1.16, blue);
      b(x + 1.04, 1.45, z, 0.61, 0.09, 1.15, c);
      b(x - 0.75, 1.12, z + 0.64, 1.61, 0.39, 0.02, brass);
    }
    for (const j of [-0.82, 0.82]) {
      t(
        [x + j, 0.42, z - 0.65],
        [x + j, 0.42, z + 0.65],
        0.317,
        ink,
        0.317,
        10,
      );
      t([x + j, 0.42, z + 0.65], [x + j, 0.42, z + 0.68], 0.17, cream);
    }
    for (const j of [-0.4, 0.4])
      b(x + 1.35, 0.5, z + j, 0.03, 0.17, 0.22, white);
  }
  function street(color = 0x3ebfd0, grass = false) {
    water(color);
    skyline(-32);
    b(0, -1.22, 5, 75, 1.25, 34, 0x6a7a83);
    b(0, 0.03, -2, 74, 0.22, 18, grass ? 0xa2c968 : 0xffe0ab);
    b(0, 0.03, 17, 74, 0.22, 10, 0xf5d7b2);
    for (let i = -16; i <= 16; i++)
      b(i * 2.43, 0.06, 9.5, 1.1, 0.04, 0.11, cream);
    for (const x of [-12, 12])
      for (let z = 7.38; z < 12; z += 0.64)
        b(x, 0.06, z, 1.81, 0.035, 0.36, white);
    for (let x = -26; x <= 26; x += 2.9) {
      tree(x, -9, 0.25, 0.75);
      tree(x, 13, 0.25, 1.1);
      if (Math.abs(x) > 10) tree(x, 5, 0.25, 0.83);
    }
    for (const j of [-1, 1]) {
      building(j * 17, -3, 7.8, 7, 3 + random() * 4, j > 0 ? pink : cream);
      building(j * 27, -4, 8, 8, 5 + random() * 7, j > 0 ? cream : mint);
      for (const x of [j * 11, j * 22]) {
        b(x, 0.25, 6, 0.14, 3.7, 0.14, ink);
        b(x, 3.89, 6.38, 0.11, 0.12, 0.94, ink);
        b(x, 3.8, 6.86, 0.34, 0.27, 0.65, brass);
      }
    }
    for (let i = 0; i < 8; i++)
      people(-8.8 + random() * 18, 5.5 + random(), m.pick(paint));
    for (let i = 0; i < 4; i++) {
      m.motion = 30;
      traffic(i * 13 - 18, 8.15, m.pick(paint), i === 2);
      m.motion = 31;
      traffic(i * 16 - 20, 10.65, m.pick(paint));
    }
    m.motion = 0;
  }
  function crane(x: number, z: number, h: number) {
    for (const i of [-0.62, 0.62]) {
      b(x + i, 0.25, z, 0.21, h, 0.23, brass);
      b(x - 2.1, h + i, z, 12.8, 0.18, 0.24, brass);
    }
    for (let j = 0; j < h - 1; j++)
      t([x - 0.6, j + 0.18, z], [x + 0.6, j + 1.19, z], 0.096, brass);
    for (let j = -8; j < 4; j++)
      t([x + j, h - 0.62, z], [x + j + 0.9, h + 0.62, z], 0.1, brass);
    b(x, h + 0.58, z, 1.48, 1.21, 1.4, brass);
    b(x, h + 0.8, z, 1.53, 0.77, 1.44, ink);
    b(x + 3, h - 1.44, z, 2.5, 1.87, 1.2, 0x9ea5a0);
    for (const d of [-1, 1])
      t([x, h + 2.71, z], [x + (d > 0 ? 4 : -8), h + 0.58, z], 0.052, ink);
    for (const j of [-1, 1])
      b(x - 6 + j * 0.38, h - 3.76, z, 0.05, 3.3, 0.045, ink);
    m.motion = 55;
    b(x - 6, h - 4.33, z, 1.52, 0.63, 0.62, red);
    m.motion = 0;
  }
  function smoke(x: number, y: number, z: number) {
    for (let i = 0; i < 12; i++) {
      m.motion = 40 + i;
      orb(
        x + Math.sin(i * 3) * 0.31,
        y + 0.32 * Math.cos(i * 1.2),
        z + 0.43 * Math.cos(i * 2),
        0.52 + i * 0.035,
        white,
        0.63,
        0.69,
        6,
      );
    }
    m.motion = 0;
  }
  function boat(x: number, z: number, s: number, col: number) {
    const y = -1.06;
    m.motion = 34;
    b(x, y - 0.12, z, 3.46 * s, 0.56 * s, 1.3 * s, col);
    b(x, y + 0.36 * s, z, 3.7 * s, 0.17 * s, 1.38 * s, white);
    t([x, y, z], [x, y + 5 * s, z], 0.042 * s, ink);
    for (const a of [-1, 1]) {
      const top: Point = [x, y + (a > 0 ? 4.8 : 4.1) * s, z];
      m.quad(
        [x, y + 0.79 * s, z],
        [x + a * s * 1.74, y + 0.77 * s, z],
        top,
        top,
        a > 0 ? white : col,
      );
    }
    m.motion = 0;
  }
  function warehouse(x: number, z: number, col: number) {
    b(x, 0.26, z, 14.3, 4, 9, col);
    b(x, 4.24, z, 14.8, 0.27, 9.54, cream);
    for (let j = -4; j <= 4; j++) b(x, 4.53, z + j, 14.5, 0.09, 0.14, 0x8d9999);
    for (const j of [-4.65, 0, 4.65]) {
      b(x + j, 0.27, z + 4.6, 4, 3.3, 0.29, ink);
      for (let k = 0; k < 5; k++)
        b(x + j, 2.1 + k * 0.29, z + 4.78, 3.83, 0.25, 0.12, blue);
      b(x + j, 3.79, z + 4.6, 1.17, 0.19, 0.34, white);
    }
    for (let j = 0; j < 3; j++) {
      b(x - 5 + j, 4.56, z - 2, 0.92, 0.83, 1.48, white);
      t([x - 5 + j, 5.38, z - 2], [x - 5 + j, 5.45, z - 2], 0.4, ink);
    }
  }
  if (name === "gym") {
    street();
    for (const s of [-1, 1]) {
      building(10 * s, -3, 4.8, 8.7, 5.4, s < 0 ? pink : mint);
      tree(8.66 * s, 3, 0.26, 1.4);
      tree(10.23 * s, 2.6);
      b(7.4 * s, 0.24, 4.88, 0.33, 1.09, 0.32, brass);
      b(7.4 * s, 1.11, 4.88, 0.34, 0.12, 0.33, ink);
    }
    gym(m);
    return shot(29, [0, 2.3, 0], 0.36, 0.48, 0.132);
  }
  if (name === "downtown")
    return shot(107, [0, 5.9, 1], 0.55, 0.53, 0.125, neighborhood());
  if (name === "airship")
    return shot(37, [-26, 15.3, -5], 0.19, 0.36, 0.084, neighborhood());
  if (name === "newsroom") {
    // Print balcony overlooking the train and Fox marquee.
    b(-14, 5.98, -9.25, 9, 0.52, 3.8, ink);
    for (const x of [-17, -11]) {
      b(x, 6.42, -8.76, 0.23, 2.12, 0.28, ink);
    }
    board(-14, 7.69, -8.76, 8.84, 1.87, "LATE EDITION", 0);
    for (let i = 0; i < 4; i++) {
      b(-17 + i * 2, 6.52, -8.3, 1.46, 0.47, 0.95, cream);
      b(-17 + i * 2, 6.56, -8.3, 0.15, 0.53, 1, red);
    }
    return shot(44, [-14, 12.5, -14], 0.35, 0.41, 0.127, neighborhood(m));
  }
  if (name === "pivot") {
    crane(10, -5, 17.3);
    for (const x of [4.3, 8.9]) {
      b(x, 0.35, 4, 0.18, 8.5, 0.18, ink);
    }
    board(6.6, 6.52, 4.11, 6.1, 2, "PIVOT →", 3);
    return shot(52, [7, 11.7, 0], 0.37, 0.45, 0, neighborhood(m));
  }

  if (name === "lake" || name === "ferry") {
    water(name === "lake" ? 0x21b2b3 : 0x289cc3);
    skyline(-27);
    if (name === "lake") {
      // Bandstand, light necklace and a pair of sculls.
      b(11, -1.2, -8, 28, 1.57, 13, 0x7dcc72);
      b(11, -0.15, -1.33, 28, 0.62, 0.87, cream);
      for (let i = 0; i < 16; i++) tree(i * 1.7 - 2, -12, 0.37, 1.27);
      for (let i = 0; i < 6; i++) tree(12 + i * 2, -6, 0.37, 1.08);
      t([4, 0.34, -6], [4, 0.86, -6], 4.5, cream, 4.18, 14);
      for (let i = 0; i < 12; i++)
        b(
          4 + 3.45 * Math.sin((i * Math.PI) / 6),
          0.86,
          -6 + 3.45 * Math.cos((i * Math.PI) / 6),
          0.22,
          3.57,
          0.22,
          white,
        );
      t([4, 4.4, -6], [4, 4.71, -6], 4.41, cream, 4.5, 12);
      t([4, 4.71, -6], [4, 7.51, -6], 4.5, 0x197563, 0.23, 12);
      orb(4, 7.66, -6, 0.28, brass);
      for (let i = 0; i < 5; i++) {
        const x = -2 + i * 6;
        b(x, 0.46, -1.38, 0.116, 2.4, 0.12, ink);
        for (let j = 0; j < 7; j++)
          orb(
            x + j * 0.857,
            2.84 - Math.sin((j / 7) * Math.PI) * 0.41,
            -1.38,
            0.138,
            0xfff694,
          );
      }
      boat(-5, 2, 1.43, red);
      boat(11, 7, 0.95, brass);
      boat(-15, -12, 0.83, cream);
      for (let i = 0; i < 2; i++) {
        m.motion = 33;
        b(5 + i * 2, -1, 8.3 + i * 2, 5, 0.19, 0.5, i ? red : brass);
        for (let j = -1; j <= 1; j++) {
          const x = 5 + i * 2 + j * 1.3,
            z = 8.3 + i * 2;
          orb(x, -0.51, z, 0.27, ink, 0.43);
          orb(x, -0.01, z, 0.18, cream);
          t([x - 0.2, -0.31, z - 0.05], [x + 0.3, -1, z + 1.33], 0.05, cream);
        }
      }
      return shot(51, [0.5, 2, -1], 0.36, 0.365, 0.1);
    }
    b(-18, -1.2, -11, 48, 1.41, 10, cream);
    warehouse(-7, -11, teal);
    board(-7, 4.76, -9, 9, 2, "FERRY", 0);
    for (let i = 0; i < 9; i++) tree(-16 + i * 2.3, -15.3);
    for (let i = 0; i < 3; i++)
      b(i * 16 - 19, -1.3, -1, 2.25, 0.67, 11, 0xe6aa66);
    m.motion = 34;
    for (const j of [-1, 1]) b(0, -1.1, 2 + j * 1.62, 13, 1.34, 1.18, blue);
    for (let i = 0; i < 3; i++) {
      b(-i * 0.29, 0.24 + i * 1.35, 2, 14 - 2.65 * i, 0.54, 4.93, white);
      if (i < 2)
        b(-0.28 - 0.35 * i, 0.75 + i * 1.35, 2, 11 - i * 2.45, 0.86, 4.45, ink);
      for (let j = 0; j < 8 && i < 2; j++)
        b(-5.5 + j * 1.34, 0.72 + i * 1.35, 2, 0.15, 1, 4.57, white);
    }
    b(-0.8, 3.49, 2, 4.6, 1, 3.6, blue);
    b(-0.8, 4.49, 2, 5.1, 0.22, 4, brass);
    b(-1, 4.72, 2, 0.12, 2.1, 0.12, ink);
    for (const x of [-3, 3]) orb(x, 1.07, 4.4, 0.39, red);
    m.motion = 0;
    boat(9, -10, 1.32, red);
    boat(19, 5, 1, brass);
    return shot(47, [0, 4.4, 0], 0.55, 0.42);
  }
  if (name === "watchtower") {
    street(0x35a8c8, true);
    building(0, -1, 15, 9, 3.7, 0xf1c8a0, 0x58828d);
    building(0, -1, 8.7, 6.6, 9, cream, blue);
    building(0, -1, 5.3, 5.23, 11.96, 0xffd290, blue);
    b(0, 12.38, -1, 4.64, 3.34, 4.61, 0xab5c45);
    print(0, 12.65, 1.33, 2.72, 2.72, 12);
    print(2.35, 12.65, -1, 2.72, 2.72, 12, Math.PI / 2);
    t([0, 15.72, -1], [0, 17.42, -1], 3.46, 0x357e77, 1.31, 4);
    t([0, 17.4, -1], [0, 19.22, -1], 0.093, ink);
    board(0, 3.02, 3.77, 8, 1.66, "CITY HALL");
    for (let j = -3; j <= 3; j++)
      b(j * 1.21, 0.29, 3.66, 0.23, 2.86, 0.38, white);
    m.motion = 32;
    const y = 11.6,
      z = 7.2;
    b(0, y, z, 2.34, 0.81, 1.54, ink);
    b(0, y + 0.72, z, 1.82, 0.36, 1.5, white);
    for (const j of [-1, 1])
      for (const i of [-1, 1]) {
        const x = 2.85 * j,
          a = z + 2.21 * i;
        t([0.7 * j, y + 0.4, z], [x, y + 0.76, a], 0.159, white);
        t([x, y + 0.39, a], [x, y + 1.22, a], 0.34, red);
        t([x, y + 1.22, a], [x, y + 1.275, a], 1.43, ink, 1.43, 12);
        t([x, y + 1.28, a], [x, y + 1.43, a], 0.18, white);
      }
    orb(0, y - 0.45, z + 0.3, 0.91, ink);
    t([0, y - 0.39, z + 0.92], [0, y - 0.39, z + 1.39], 0.61, red);
    t([0, y - 0.39, z + 1.39], [0, y - 0.39, z + 1.41], 0.38, ink);
    orb(-0.13, y - 0.22, z + 1.43, 0.11, white);
    return shot(55, [0, 9, 0], 0.5, 0.475);
  }
  if (name === "launch") {
    water(0x259ac1);
    b(0, -1.27, 0, 47, 1.48, 21, 0xb3bfae);
    for (let i = -4; i <= 4; i++) {
      b(i * 4, 0.22, 0, 0.1, 0.02, 20, cream);
      b(0, 0.22, i * 2.44, 43, 0.02, 0.075, white);
    }
    warehouse(-14, -4, 0xe84f26);
    board(-14, 1.28, 0.86, 9.22, 2.44, "HANGAR 02");
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        b(-3 + i * 1.34, 0.23, -2 + j * 1.32, 0.37, 15, 0.37, red);
    for (let j = 0; j < 6; j++) {
      b(-3, j * 2.48 + 1, -2, 3.61, 0.32, 3.69, j % 2 ? red : cream);
      t([-4.3, j * 2.48 + 1, -0.63], [-1.6, j * 2.48 + 3.4, -0.63], 0.145, red);
      t([-1.6, j * 2.48 + 1, -0.63], [-4.3, j * 2.48 + 3.4, -0.63], 0.145, red);
    }
    for (const y of [6, 12, 15]) b(-1, y, -1, 4.6, 0.69, 1.28, red);
    b(2, 0.23, 0, 7, 1.32, 6, ink);
    t([2, 1.55, 0], [2, 16, 0], 1.68, white, 1.68, 20);
    t([2, 16, 0], [2, 20.85, 0], 1.68, white, 0.03, 20);
    for (const y of [2.67, 10.2, 14.8])
      t([2, y, 0], [2, y + 0.8, 0], 1.69, ink, 1.69, 20);
    for (const i of [-1, 1]) {
      const x = 2 + i * 2.27;
      t([x, 1.59, 0], [x, 9.54, 0], 0.72, red, 0.72, 12);
      t([x, 9.55, 0], [x, 11.37, 0], 0.72, white, 0, 12);
      for (const y of [2.19, 8.2]) t([x, y, 0], [x, y + 0.53, 0], 0.74, ink);
    }
    t([2, 13, 1.59], [2, 13, 1.7], 0.77, blue, 0.77, 14);
    t([1.19, 12.56, 1.76], [2.77, 13.33, 1.76], 0.078, red);
    for (const i of [-1, 1]) {
      smoke(2 + i * 3.22, 1.6, 1.71);
      traffic(10 + i * 2, 4, brass, true);
      for (let j = 0; j < 4; j++) people(i * 5 + j, 5, white);
    }
    boat(14, -22, 1.34, brass);
    return shot(62, [0, 9.16, 0], 0.435, 0.38);
  }
  if (name === "delivery" || name === "garage" || name === "port") {
    const dock = name === "port";
    street(dock ? 0x18acc1 : 0x56c6c4);
    crane(dock ? 8.55 : -11.4, -7.52, dock ? 12.7 : 9);
    warehouse(0, -2.04, dock ? teal : 0xff8a43);
    if (dock) board(0, 4.87, 1.58, 10, 2.58, "TONY’S LAB", 0);
    else sign(0, 4.77, 1.58, 10.73, 2.61, 14, red);
    for (const x of [-4.4, 4.4]) b(x, 4.52, 1.53, 0.19, 0.48, 0.22, ink);
    for (let j = 0; j < 8; j++) {
      const x = dock ? -10.4 : 10.4;
      b(
        x,
        0.28 + Math.floor(j / 3) * 1.53,
        -5 + (j % 3) * 2,
        5,
        1.47,
        1.94,
        [red, brass, teal, blue][j % 4],
      );
      for (let i = -4; i <= 4; i++)
        b(
          x + i * 0.52,
          0.32 + Math.floor(j / 3) * 1.53,
          -5 + (j % 3) * 2,
          0.12,
          1.36,
          2,
          cream,
        );
    }
    traffic(-4.6, 3.79, red);
    traffic(4.39, 4.16, dock ? brass : teal, true);
    m.motion = 52;
    traffic(0.21, 4.28, white, true);
    m.motion = 0;
    if (!dock) {
      for (const j of [-1, 1]) {
        b(7.91, 0.25, 3.41 + j * 0.58, 0.36, 4.18, 0.29, ink);
        t([7.91, 4.21, 3.4], [7.91, 4.21, 4.01], 1.59, ink, 1.59, 16);
        t([7.91, 4.21, 4.02], [7.91, 4.21, 4.09], 0.9, cream, 0.9, 16);
        t([7.91, 4.21, 4.09], [7.91, 4.21, 4.19], 0.51, brass);
      }
    }
    if (name === "delivery") {
      // A sponsored parts truck, just outside the garage.
      m.motion = 0;
      board(0, 6.73, -2, 9, 2.15, "SPONSORED", 3);
      for (const x of [-2.76, 2.76]) b(x, 4.61, -2, 0.15, 2.09, 0.16, ink);
    }
    return dock
      ? shot(56, [0, 6.1, -1], 0.46, 0.46, 0.118)
      : name === "garage"
        ? shot(35, [0.4, 3.3, 1], 0.36, 0.4)
        : shot(41, [0, 3.8, 1], -0.38, 0.43);
  }

  if (name === "departure") {
    water(0x51c1cc);
    skyline(-26);
    b(0, -1.22, -2, 73, 1.44, 22, 0x667687);
    for (let n = -11; n < 12; n++)
      b(n * 3.26, 0.25, 4, 1.83, 0.035, 0.18, white);
    b(0, 0.24, 0.56, 68, 0.027, 0.12, brass);
    b(0, 0.24, 7.57, 68, 0.027, 0.12, brass);
    warehouse(-14, -7, cream);
    board(-14, 1.4, -2.3, 8, 2, "OAK", 0);
    t([10, 0.22, -6], [10, 9, -6], 1.37, white, 1, 12);
    for (let i = 0; i < 3; i++)
      t(
        [10, 8.9 + i, -6],
        [10, 9.9 + i, -6],
        i === 1 ? 2.71 : 2.93,
        i === 1 ? blue : brass,
        2.85,
        10,
      );
    b(10, 11.9, -6, 0.11, 2, 0.11, red);
    m.motion = 38;
    orb(0, 6.7, 2, 8.45, white, 1.21, 1.17, 20);
    for (const j of [-1, 1]) {
      const r = 2 + j * 8.87;
      m.quad(
        [-1, 6.53, 2],
        [2.54, 6.53, 2],
        [-3.24, 6.93, r],
        [-4.77, 6.93, r],
        0xe8e6d7,
      );
      t([-0.7, 5.96, 2 + j * 3.58], [1.55, 5.96, 2 + j * 3.58], 0.69, red);
      t([1.57, 5.96, 2 + j * 3.58], [1.64, 5.96, 2 + j * 3.58], 0.49, ink);
    }
    m.quad(
      [-7.88, 6.92, 2],
      [-4.12, 6.91, 2],
      [-7, 10.81, 2],
      [-8.33, 10.81, 2],
      red,
    );
    for (let j = -7; j <= 8; j++)
      b(
        j * 0.69,
        6.85,
        2 + 1.16 * Math.sqrt(1 - ((j * 0.69) / 8.45) ** 2),
        0.39,
        0.35,
        0.1,
        ink,
      );
    return shot(47, [0, 6.71, 0.8], 0.62, 0.46);
  }
  const isStudio = name === "studio" || name === "cinema";
  const green = name === "playbook";
  street(isStudio ? 0x7268ad : green ? 0x39bad6 : 0x409fbd, green);
  if (green) {
    // Trading as a stadium scoreboard, with three ways to play.
    for (let j = -6; j <= 6; j++)
      b(j * 1.46, 0.28, -1, 1.46, 0.09, 11, j % 2 ? 0x188d65 : 0x23ab67);
    for (const z of [-6.15, 4.22]) b(0, 0.379, z, 18.42, 0.026, 0.082, white);
    for (const x of [-9, 0, 9]) b(x, 0.379, -1, 0.09, 0.03, 10.48, white);
    for (let j = 0; j < 36; j++) {
      const a = (j * Math.PI) / 18,
        d = a + Math.PI / 18;
      t(
        [Math.cos(a) * 2, 0.395, Math.sin(a) * 2 - 1],
        [Math.cos(d) * 2, 0.395, Math.sin(d) * 2 - 1],
        0.052,
        cream,
      );
    }
    for (const x of [-9, 9]) {
      b(x, 0.41, -1, 0.2, 2.04, 3.54, cream);
      b(x, 0.41, -1, 0.26, 1.94, 3.31, teal);
      b(x * 0.63, 0.25, -7.42, 0.37, 8.5, 0.38, ink);
    }
    board(0, 5.51, -7, 13, 3.4, "PLAYBOOK");
    board(0, 3, -7, 12, 2.31, "1    X    2", 3);
    for (let j = 0; j < 10; j++)
      people(
        (j < 5 ? -1 : 1) * (1 + random() * 7),
        random() * 9 - 5,
        j < 5 ? red : white,
        0.37,
      );
    m.motion = 33;
    orb(0.4, 0.91, 0.2, 0.51, white);
    orb(0.4, 1, 0.56, 0.23, ink);
    return shot(41, [0, 5.3, -1], 0.39, 0.48);
  }
  if (name === "foundry" || name === "engine") {
    const workshop = name === "foundry";
    warehouse(0, -2, workshop ? 0xc84931 : blue);
    for (let i = 0; i < 2; i++) {
      const x = -6 + i * 3;
      t([x, 4.57, -4], [x, 11 - i, -4], 1.21, workshop ? red : teal, 0.88, 12);
      for (let j = 0; j < 3; j++)
        t([x, 7.56 + j - i, -4], [x, 7.86 + j - i, -4], 1.095, white, 1.07, 12);
      smoke(x, 11 - i, -4);
    }
    if (workshop) {
      board(-1, 4.8, 2.34, 11, 2.61, "THE CRUCIBLE");
      crane(9, -6.3, 11);
      m.motion = 55;
      b(3, 6.55, -5.9, 4.2, 0.47, 3, brass);
      for (let j = -1; j <= 1; j++)
        b(3, 7.02, -5.9 + j * 0.61, 3.76, 0.59, 0.55, red);
    } else {
      for (let i = 0; i < 3; i++) {
        const x = 1 + i * 2.33;
        t([x, 4.52, 0], [x, 7.05, 0], 1, ink, 1, 14);
        m.motion = 54;
        t([x, 6.05, 0], [x, 8.21, 0], 0.79, mint, 0.79, 14);
        t([x, 8.2, 0], [x, 8.86, 0], 0.47, cream);
        m.motion = 0;
      }
      board(0, 1.83, 2.98, 10, 2.44, "ENERGY", 3);
    }
    return shot(44, [0, 5.85, -0.72], 0.48, 0.41);
  }
  if (name === "exchange" || name === "cascade") {
    const trade = name === "exchange";
    building(0, -2, 14, 7, 6.6, trade ? 0x84cdba : 0xff9560);
    if (trade) {
      b(0, 4.27, 2, 14, 6.4, 0.62, ink);
      for (let i = -8; i <= 8; i++) {
        const h = 1.1 + (i + 8) * 0.19 + Math.sin(i * 1.63) * 0.8;
        m.motion = 54;
        b(i * 0.72, 5.2, 2.39, 0.5, h, 0.2, i % 3 === 1 ? red : mint);
        b(i * 0.72, 4.79, 2.39, 0.09, h + 1, 0.11, cream);
      }
      m.motion = 0;
      board(0, 1.79, 2.79, 13, 2.61, "BUY HIGH", 1);
    } else {
      for (let i = 0; i < 3; i++) {
        const p: Point = [i * 2 - 3.1, 7.2 + i * 0.61, 0];
        b(...p, 5.84, 2.88, 0.42, [teal, red, cream][i]);
        for (let j = 0; j < 4; j++)
          b(
            p[0] - 0.51,
            p[1] + 0.62 + j * 0.41,
            p[2] + 0.23,
            3.5 - j * 0.43,
            0.17,
            0.08,
            ink,
          );
      }
      board(0, 2.91, 2.06, 9, 2.28, "CASCADE", 0);
      m.motion = 37;
      b(0.42, 1, 2.55, 1.67, 0.97, 0.86, brass);
    }
    return shot(37, [0, 5, -0.38], 0.51, 0.43);
  }
  warehouse(0, -2, name === "vela" ? 0x7662ce : isStudio ? red : mint);
  if (name === "vela") {
    orb(0, 5.6, -1, 4.1, white, 4.3, 4, 14);
    t([-1, 7, -1], [6, 11.42, -1], 1.04, ink, 1.44, 12);
    t([4.8, 10.7, -1], [5.6, 11.2, -1], 1.53, brass, 1.53, 12);
    t([6, 11.42, -1], [6.15, 11.51, -1], 1.18, blue);
    board(0, 3.27, 2.76, 7.6, 2, "VELA");
    m.motion = 35;
    orb(7.7, 12.8, -1, 0.64, brass, 0.92);
  } else if (name === "phone") {
    b(0, 4.59, -1, 9.55, 2.54, 5.5, red);
    t([0, 5.44, 1.8], [0, 5.44, 1.93], 1.37, cream, 1.37, 14);
    for (let i = 0; i < 10; i++)
      orb(Math.sin(i * 0.628), 5.44 + Math.cos(i * 0.628), 1.95, 0.212, ink);
    m.motion = 53;
    b(0, 9, -1, 8.64, 1.42, 2, red);
    for (const x of [-4.85, 4.85]) {
      orb(x, 9, -1, 1.86, red, 1.72, 1.96);
      t([x, 7.66, -1], [x, 8.26, -1], 1.81, ink);
    }
    m.motion = 0;
    board(0, 2.93, 2.84, 11, 2.08, "ON HOLD", 0);
  } else if (name === "studio") {
    board(0, 2.78, 2.78, 10, 2.27, "STAGE 01", 3);
    for (const i of [-1, 0, 1]) {
      const x = i * 4;
      m.motion = i === 0 ? 35 : 36;
      b(x, 5.14, -0.5, 2.25, 1.96, 2, ink);
      b(x, 7, -0.5, 3.26, 2.62, 2.64, [mint, brass, red][i + 1]);
      for (const j of [-1, 1]) {
        b(x + j * 0.67, 7.92, 0.84, 0.48, 0.87, 0.1, ink);
        b(x + j * 1.46, 5.7, -0.5, 0.6, 1.13, 0.86, white);
        b(x + j * 0.71, 4.58, -0.5, 0.71, 0.58, 1.08, ink);
      }
      b(x, 9.6, -0.5, 0.12, 0.88, 0.13, ink);
      orb(x, 10.5, -0.5, 0.36, white);
    }
  } else {
    board(0, 2.75, 2.78, 9, 2.01, "TAKE 42");
    b(0, 4.56, 0, 7, 4.76, 3.54, ink);
    t([3, 6.88, 0], [7.5, 6.88, 0], 0.7, ink, 2.25, 8);
    for (const i of [-1, 1]) {
      const x = i * 2.4;
      t([x, 10.6, -1.07], [x, 10.6, 1.13], 2.21, ink, 2.21, 16);
      for (let j = 0; j < 6; j++)
        orb(
          x + Math.cos(j * 1.047) * 1.37,
          10.6 + Math.sin(j * 1.047) * 1.37,
          1.16,
          0.54,
          cream,
          0.54,
          0.1,
        );
    }
    m.motion = 36;
    orb(2.35, 7.5, 1.87, 0.43, red);
  }
  return shot(41, [0, 5.9, -1], 0.47, 0.44);
}
