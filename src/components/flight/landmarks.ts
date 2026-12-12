import { Mesh, type Point, tint } from "./geometry";
import { towers, signs, colors } from "./places";

// Vector drawings for the rooftop lamps, plotted on a 100-unit grid.
const paths: Record<string, string> = {
  eye: "M6 50Q50 0 94 50Q50 100 6 50Z M68 50A18 18 0 1 1 32 50A18 18 0 1 1 68 50 M55 50A5 5 0 1 1 45 50A5 5 0 1 1 55 50",
  orbit:
    "M79 50A29 29 0 1 1 21 50A29 29 0 1 1 79 50 M23 48C-30 89 66 56 88 35 Q100 21 72 31 M39 26Q22 42 68 71",
  coin: "M85 50A35 35 0 1 1 15 50A35 35 0 1 1 85 50 M62 36C47 24 23 44 50 50S58 78 37 63 M50 25V75",
  compass: "M50 8L92 50L50 92L8 50Z M36 64L43 43L64 36L57 57Z M43 43L57 57",
  layers: "M10 32L50 14L90 32L50 51Z M10 49L50 68L90 49 M10 67L50 86L90 67",
  globe:
    "M86 50A36 36 0 1 1 14 50A36 36 0 1 1 86 50 M14 50H86 M22 28H78 M22 72H78 M50 14Q16 50 50 86Q84 50 50 14Z",
  peak: "M7 77L37 24L67 77Z M53 50L67 29L93 77H66 M23 50L34 56L43 44L54 54",
  pulse: "M6 50H27L39 19L57 83L70 35L77 50H93",
  chart: "M13 18V82H90 M24 61L45 42L57 52L84 23H65 M84 23V42",
  garage:
    "M11 77V39L50 16L89 39V77 M25 66V75H75V66L65 48H35Z M25 65H75 M32 76V83 M68 76V83",
  star: "M50 6Q55 44 91 50Q55 56 50 94Q45 56 9 50Q45 44 50 6Z M73 18V32 M66 25H80",
  cascade:
    "M12 33L42 14L72 33L42 52Z M24 54L54 35L84 54L54 73Z M37 72L65 88L92 70",
  play: "M12 77L36 53L55 67L83 29 M62 29H83V50 M34 29A9 9 0 1 1 16 29A9 9 0 1 1 34 29 M73 69L88 84 M88 69L73 84",
  signal:
    "M44 48A6 6 0 1 1 56 48A6 6 0 1 1 44 48 M50 54V84 M32 31Q16 48 32 65 M68 31Q84 48 68 65 M22 20Q-3 48 22 76 M78 20Q103 48 78 76",
  frame:
    "M12 34V12H34 M66 12H88V34 M12 66V88H34 M66 88H88V66 M33 43V49 M67 43V49 M33 62Q50 78 67 62",
  film: "M10 24H90V76H10Z M40 36L63 50L40 64Z M22 24V76 M78 24V76 M10 42H22 M78 42H90 M10 59H22 M78 59H90",
};
export function addGlyphs(ctx: CanvasRenderingContext2D) {
  towers.forEach((p, i) => {
    const x = (i % 4) * 256,
      y = (2 + Math.floor(i / 4)) * 256;
    ctx.save();
    ctx.translate(x + 6, y + 6);
    ctx.scale(2.44, 2.44);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowBlur = 15;
    ctx.strokeStyle = ctx.shadowColor = colors[p.kind];
    const path = new Path2D(paths[p.glyph]);
    ctx.stroke(path);
    ctx.lineWidth = 1.45;
    ctx.strokeStyle = "#fffbe9";
    ctx.stroke(path);
    ctx.restore();
  });
}
export function beacons(m: Mesh) {
  towers.forEach(({ x, z, roof: h, kind }, i) => {
    const color = signs[kind],
      lit = tint(color, 0.74),
      book = kind === "Essay";
    const base = book ? 0x24273d : 0x372c29;
    m.box(x, -1, z, 56, 6, 57, 0x19353c);
    m.box(x, 5, z, 40, 9, 38, base, 2);
    const w = i % 3 === 1 ? 26 : 31;
    m.box(x, 14, z, w, h - 15, w, base, book ? 1 : 2);
    for (const side of [-1, 1]) {
      m.box(x + side * (w * 0.5 + 0.72), 8, z, 2, h - 5, 8, tint(base, 1.38));
      for (const k of [-1, 1]) {
        m.box(
          x + side * (w * 0.5 - 0.3),
          14,
          z + k * (w * 0.5 + 0.1),
          0.54,
          h - 14,
          0.59,
          lit,
        );
        if (book)
          m.box(
            x + side * w * 0.31,
            14,
            z + k * (w * 0.5 + 0.6),
            1.7,
            h - 14,
            1.4,
            tint(base, 1.82),
          );
      }
    }
    for (let r = 0; r < (book ? 3 : Math.floor((h - 17) / 11)); r++) {
      const span = w + (book ? 4 - r : 1);
      m.box(x, h - 2 - r * (book ? 3 : 11), z, span, 0.52, span, lit);
    }
    m.box(x, h - 1, z, w + 5, 1, w + 5, tint(base, 1.57));
    m.tube(x, h, z, 13, 1.7, base, 24);
    m.tube(x, h + 1.7, z, 12, 0.6, color, 24);
    m.tube(x, h + 2.3, z, 11, 0.5, base, 24);
    const at = (a: number, r: number, height: number): Point => [
      x + Math.cos(a) * r,
      h + height,
      z + Math.sin(a) * r,
    ];
    for (let j = 0; j < 48; j++) {
      const a = (j * Math.PI) / 24,
        b = ((j + 1) * Math.PI) / 24;
      m.beam(at(a, 15, 6), at(b, 15, 6), 0.39, lit);
      if (j % 4 === 0) m.beam(at(a, 11, 3), at(a, 11, 5), 0.4, color);
    }
    m.light(x, h + 14, z, lit, 104);
    // The glowing emblem is a camera-facing cutout anchored to the roof.
    const u = (i % 4) * 0.25,
      v = (2 + Math.floor(i / 4)) / 8;
    const tag = (offset: number, vv: number): Point => [offset, v + vv, 9 + u];
    m.quad(
      [x, h + 6, z],
      [x, h + 6, z],
      [x, h + 36, z],
      [x, h + 36, z],
      0xffffff,
      tag(-15, 0.125),
      tag(15, 0.125),
      tag(15, 0),
      tag(-15, 0),
    );
  });
}
