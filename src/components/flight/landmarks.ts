import { Mesh, type Point, tint } from "./geometry";
import { towers, signs, colors } from "./places";

import { paths } from "./icons";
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
      lit = tint(color, 0.54),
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
      m.beam(at(a, 12, 3.2), at(b, 12, 3.2), 0.28, lit);
      if (j % 4 === 0) m.beam(at(a, 11, 3), at(a, 11, 5), 0.4, color);
    }
    m.light(x, h + 14, z, lit, 52);
    // The glowing emblem is a camera-facing cutout anchored to the roof.
    const u = (i % 4) * 0.25,
      v = (2 + Math.floor(i / 4)) / 8;
    const tag = (offset: number, vv: number): Point => [offset, v + vv, 9 + u];
    m.quad(
      [x, h + 6, z],
      [x, h + 6, z],
      [x, h + 28, z],
      [x, h + 28, z],
      0xffffff,
      tag(-11, 0.125),
      tag(11, 0.125),
      tag(11, 0),
      tag(-11, 0),
    );
  });
}
