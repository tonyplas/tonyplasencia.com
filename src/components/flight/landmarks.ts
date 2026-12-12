import { Mesh, type Point } from "./geometry";
import { towers, colors } from "./places";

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
    // Discovery marks are UI in the air, never invented real estate.
    void kind;
    // The glowing emblem is a camera-facing cutout anchored to the roof.
    const u = (i % 4) * 0.25,
      v = (2 + Math.floor(i / 4)) / 8;
    const tag = (offset: number, vv: number): Point => [offset, v + vv, 9 + u];
    m.quad(
      [x, h + 12, z],
      [x, h + 12, z],
      [x, h + 34, z],
      [x, h + 34, z],
      0xffffff,
      tag(-11, 0.125),
      tag(11, 0.125),
      tag(11, 0),
      tag(-11, 0),
    );
  });
}
