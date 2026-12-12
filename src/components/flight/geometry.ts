export type Point = [number, number, number];
const colorCache = new Map<number, Point>();
function rgb(hex: number): Point {
  if (!colorCache.has(hex))
    colorCache.set(hex, [
      (hex >> 16) / 255,
      ((hex >> 8) & 255) / 255,
      (hex & 255) / 255,
    ]);
  return colorCache.get(hex)!;
}
export function tint(c: number, k: number) {
  const color = rgb(c);
  return color.reduce(
    (res, x) => res * 256 + Math.min(255, Math.round(x * k * 255)),
    0,
  );
}
const none: Point = [0, 0, 0];
function cross(a: Point, b: Point): Point {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function unit(a: Point, s: number): Point {
  const len = Math.hypot(...a) || 1;
  return [(a[0] * s) / len, (a[1] * s) / len, (a[2] * s) / len];
}
function add(a: Point, b: Point, s = 1): Point {
  return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
}
export const mint = 0x63ffc1,
  amber = 0xffbc68,
  red = 0xff4d35,
  white = 0xecfff1;
export class Mesh {
  tris: number[] = [];
  lights: number[] = [];
  // A shared vertex format batches the facades, road markings and solid colors.
  tri(
    a: Point,
    b: Point,
    c: Point,
    color: number,
    ta = none,
    tb = ta,
    tc = ta,
  ) {
    const rgbValue = rgb(color);
    this.tris.push(
      ...a,
      ...rgbValue,
      ...ta,
      ...b,
      ...rgbValue,
      ...tb,
      ...c,
      ...rgbValue,
      ...tc,
    );
  }
  quad(
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    color: number,
    ta = none,
    tb = ta,
    tc = ta,
    td = ta,
  ) {
    this.tri(a, b, c, color, ta, tb, tc);
    this.tri(a, c, d, color, ta, tc, td);
  }
  // Use the rendered footprints to ease a pilot over the roofline.
  roofs: { x: number; z: number; top: number; w: number; l: number }[] = [];
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    color: number,
    style = 0,
    tag: Point = none,
  ) {
    if (
      !(z < 410 && w > 35 && l < 12) &&
      y + h > 16 &&
      w >= 1.5 &&
      l >= 1.5 &&
      tag[2] === 0
    )
      this.roofs.push({ x, z, top: y + h, w: w / 2, l: l / 2 });
    const a: Point = [x - w / 2, y, z - l / 2],
      b: Point = [x + w / 2, y, z - l / 2],
      c: Point = [x + w / 2, y, z + l / 2],
      d: Point = [x - w / 2, y, z + l / 2];
    const v: Point = [0, h, 0],
      e = add(a, v),
      f = add(b, v),
      g = add(c, v),
      i = add(d, v);
    const side = (
      a: Point,
      b: Point,
      c: Point,
      d: Point,
      shade: number,
      size: number,
    ) => {
      if (style) {
        const u = Math.round(z + x),
          v = Math.round(h / 3.1),
          s = u + Math.round(size / (style === 1 ? 2.4 : 3.3));
        this.quad(
          a,
          b,
          c,
          d,
          shade,
          [u, 0, style],
          [s, 0, style],
          [s, v, style],
          [u, v, style],
        );
      } else this.quad(a, b, c, d, shade, tag);
    };
    side(a, b, f, e, color, w);
    side(b, c, g, f, tint(color, 0.66), l);
    side(d, a, e, i, tint(color, 1.25), l);
    this.quad(e, f, g, i, tint(color, 1.58), tag);
    side(c, d, i, g, tint(color, 0.84), w);
    if (!style) {
      this.quad(a, d, c, b, tint(color, 0.48), tag);
    }
  }
  beam(a: Point, b: Point, w: number, color: number, tag: Point = none) {
    const axis = unit(add(b, a, -1), 1);
    const n = unit(
      cross(axis, Math.abs(axis[1]) > 0.96 ? [1, 0, 0] : [0, 1, 0]),
      w * 0.5,
    );
    const m = cross(axis, n);
    const corners = (o: Point) => [
      add(add(o, n), m),
      add(add(o, n, -1), m),
      add(add(o, n, -1), m, -1),
      add(add(o, n), m, -1),
    ];
    const s = corners(a),
      t = corners(b);
    for (let j = 0; j < 4; j++)
      this.quad(
        s[j],
        s[(j + 1) % 4],
        t[(j + 1) % 4],
        t[j],
        tint(color, [1.36, 1, 0.66, 0.86][j]),
        tag,
      );
  }
  tube(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    count = 12,
  ) {
    const coord = (j: number, d: number): Point => [
      x + Math.sin((j * 2 * Math.PI) / count) * r,
      y + d,
      z + Math.cos((j * 2 * Math.PI) / count) * r,
    ];
    for (let j = 0; j < count; j++) {
      const a = coord(j, h),
        b = coord(j + 1, h);
      this.quad(
        coord(j, 0),
        coord(j + 1, 0),
        b,
        a,
        tint(c, 0.91 + 0.28 * Math.sin(((j + 2) * 2 * Math.PI) / count)),
      );
      this.tri(a, b, [x, y + h, z], tint(c, 1.4));
    }
  }
  light(
    x: number,
    y: number,
    z: number,
    color: number,
    size: number,
    tag = 0,
    phase = 0,
  ) {
    this.lights.push(x, y, z, ...rgb(color), size, phase, tag);
  }
  sign(x: number, y: number, z: number, w: number, h: number, id: number) {
    const v = Math.floor(id / 2) / 16,
      b = v + 1 / 16,
      u = (id % 2) / 2;
    this.quad(
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
      0xffffff,
      [u, b, 3],
      [u + 0.5, b, 3],
      [u + 0.5, v, 3],
      [u, v, 3],
    );
  }
}

export function atlas() {
  const tex = document.createElement("canvas");
  tex.width = 1024;
  tex.height = 2048;
  const ctx = tex.getContext("2d")!;
  [
    "O A K L A N D",
    "COFFEE",
    "OPEN",
    "UNDERDOG",
    ">_ GRIFFAIN",
    "MOONPAY",
    "BAY  AREA",
    "T P",
  ].forEach((label, i) => {
    const color = [
      "#ff815d",
      "#ffd094",
      "#ffaf7c",
      "#a7ffce",
      "#64ffbe",
      "#cdbeff",
      "#aaffdb",
      "#caffee",
    ][i];
    ctx.save();
    ctx.translate((i % 2) * 512, Math.floor(i / 2) * 128);
    ctx.scale(0.5, 0.5);
    ctx.fillStyle = "#08191b";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.save();
    ctx.translate(512, 128);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.shadowBlur = 17;
    ctx.shadowColor = color;
    ctx.strokeRect(-496, -112, 992, 224);
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.font = "bold 177px monospace";
    ctx.fillText(label, 0, 8, 925);
    ctx.restore();
    ctx.restore();
  });
  return tex;
}
