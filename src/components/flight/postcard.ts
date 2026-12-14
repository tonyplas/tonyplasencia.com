import { miniature } from "./miniature";
import { setFor } from "./sets";
import { lots } from "./neighborhood";
import type { Point } from "./blocks";

export function project(canvas: HTMLCanvasElement, name: string) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const shot = setFor(name);
  const start: Point = [...shot.subject],
    width = shot.width;
  const model = miniature(gl, () => {}, shot);
  let last = 0;
  return {
    draw(seconds: number, stop: number, snap = false) {
      if (name === "downtown") {
        const mix = snap ? 1 : 1 - Math.exp(-Math.max(0, seconds - last) * 5.4);
        const dest = stop ? lots[stop] : start;
        for (let i = 0; i < 3; i++)
          shot.subject[i] += (dest[i] - shot.subject[i]) * mix;
        shot.width += ((stop ? 38 : width) - shot.width) * mix;
        last = seconds;
      }
      model.paint(seconds, 0, true);
    },
    close() {
      model.dispose();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
