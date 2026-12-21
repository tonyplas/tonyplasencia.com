import { miniature } from "./miniature";
import { angle, atlasWidth, pitch, roofs, townShot } from "./districts";
import { clamp, smooth } from "./route";
import { places } from "./places";
import type { Point } from "./blocks";

export type Aircraft = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  zoom: number;
  orbit: number;
  time: number;
  travel: number;
  chapter: number;
  arc: number;
};

// Both renderers share one orthographic projection for the drone, touch
// targets and camera. The still atlas also allows flight without WebGL.
export function daylight(
  canvas: HTMLCanvasElement,
  repaint: () => void,
  ready: () => void,
  flat: boolean,
) {
  const host = canvas.parentElement!;
  const pins = Array.from(
    host.querySelectorAll<HTMLButtonElement>("[data-beacon]"),
  );
  const gl = flat
    ? null
    : canvas.getContext("webgl", {
        alpha: false,
        antialias: true,
        powerPreference: "low-power",
      });
  const scene = gl ? townShot() : null;
  const model = gl && scene ? miniature(gl, repaint, scene) : null;
  const ctx = model ? null : canvas.getContext("2d", { alpha: false });
  const atlas = new Image();
  if (ctx) {
    atlas.onload = () => repaint();
    atlas.src = "/town/aerial.webp";
  }
  let width = 1,
    height = 1,
    scale = 1;
  let visible = false;
  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    scale = Math.min(
      2,
      Math.max(devicePixelRatio, 1.25),
      Math.sqrt(1900000 / (width * height)),
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  resize();
  let blimp = [0, 0, 0];
  const suggested = new Map<string, number>();
  const pinsByKind = (["Gym", "Project", "Essay"] as const).map((kind) => ({
    kind,
    ids: places.flatMap((p, i) => (p.kind === kind ? [i] : [])),
  }));
  let dots: number[][] = [];
  function draw(
    a: Aircraft,
    selected: number,
    visited: number[],
    reduced: boolean,
  ) {
    const t = a.time,
      compact = 1 - smooth((width / height - 0.61) / 0.83),
      opening = 1 - a.travel;
    const yaw = model
      ? angle + a.orbit + Math.sin(t * 0.27) * 0.055 * opening
      : angle;
    const s = Math.sin(yaw),
      c = Math.cos(yaw),
      sa = Math.sin(pitch),
      ca = Math.cos(pitch);
    const span =
      (Math.max(53, (44 * height) / width) * opening +
        Math.max(34, (26 * height) / width) * a.travel +
        6 * a.arc) *
      a.zoom;
    const units = height / span;
    const dx =
      width *
      (0.5 +
        (1 - compact) *
          (0.143 * opening + (0.065 + 0.11 * a.chapter) * a.travel));
    const startZ = 1 + compact * 2;
    const x = a.x * a.travel,
      z = a.z * a.travel + startZ * opening;
    // Chapter text sits below the subject on phones, to its left on desktop.
    // Ease into that framing during the flight so signs stay above the copy.
    const headroom = Math.max(
      0,
      0.16 * height + Math.max(0, 740 - height) * 0.39 - 5 * ca * units,
    );
    const y =
      (5 - compact * 6) * opening +
      (a.y - 3 - compact * 2) * a.travel -
      (a.chapter * compact * headroom) / (ca * units);
    const project = ([px, py, pz]: Point) => [
      dx + ((px - x) * c - (pz - z) * s) * units,
      height / 2 + (((px - x) * s + (pz - z) * c) * sa - (py - y) * ca) * units,
    ];
    const droneY = a.y + 0.2 * Math.sin(t * 2.8);
    if (scene && model) {
      scene.yaw = yaw;
      scene.subject = [x, y, z];
      scene.width = width / units;
      scene.offset = dx / width - 0.5;
      scene.flight.position = [a.x, droneY, a.z, a.yaw];
      scene.flight.bank = [a.vx / 15, a.vz / 15];
      model.paint(t, 0, true);
    } else if (ctx && atlas.naturalWidth) {
      const [u, v] = project([0, 4, 0]),
        w = atlasWidth * units,
        h = (w * atlas.height) / atlas.width;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      // Extend the bay beyond the atlas on ultrawide screens or at altitude.
      if (w / 2 < Math.max(u, width - u) || h / 2 < Math.max(v, height - v)) {
        const sea = ctx.createLinearGradient(0, v - h / 2, 0, v + h / 2);
        sea.addColorStop(0.12, "#c7ddc8");
        sea.addColorStop(0.25, "#a3d3c6");
        sea.addColorStop(0.39, "#66bdbe");
        sea.addColorStop(0.47, "#40b5bf");
        ctx.fillStyle = sea;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(atlas, u - w / 2, v - h / 2, w, h);
      const [px, py] = project([a.x, droneY, a.z]);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(units, units * 0.69);
      ctx.rotate(yaw - a.yaw);
      drawDrone(ctx, t);
      ctx.restore();
    } else return;
    if (!visible) {
      visible = true;
      ready();
    }
    const blimpTime = model ? t : 0;
    const [bx, by] = project([
      -25 + Math.sin(blimpTime * 0.21) * 4.1,
      15.5 + Math.sin(blimpTime * 0.82) * 0.73,
      -5.5,
    ]);
    blimp = [bx, by, units * 5.7];
    dots = roofs.map(([px, py, pz]) => project([px, py, pz]));
    const stacked =
      (width <= 760 || width / innerHeight <= 0.8) && innerHeight > 520;
    const limit =
      height -
      (stacked
        ? opening > 0.4 || selected >= 0
          ? innerHeight <= 700
            ? 220
            : 334
          : 225
        : 155);
    // Front-row project and gym pins can use the space
    // above the title on phones and to the right of the copy on desktop.
    const fits = (i: number) => {
      const front =
        (places[i].kind === "Gym" || places[i].kind === "Project") &&
        opening > 0.5 &&
        selected < 0;
      const [x, y] = dots[i];
      return (
        x > 18 &&
        x < width - 18 &&
        y > (stacked ? 103 : 116) &&
        y <
          (front
            ? height - (stacked ? (innerHeight <= 700 ? 190 : 252) : 101)
            : limit) &&
        (stacked ||
          front ||
          height < 465 ||
          y < height - 232 ||
          x < width * 0.56) &&
        !(x < width * 0.46 && y > height * 0.54 && opening > 0.5)
      );
    };
    // Reserve a readable pin for each kind before placing the small dots.
    // Keep it anchored as the camera moves, switching only if it no longer fits.
    const labelRadius = 82;
    const labelX = (i: number) =>
      clamp(dots[i][0], labelRadius + 6, width - labelRadius - 6);
    const labels: number[] = [];
    if (selected < 0 && opening > 0.35) {
      for (const { kind, ids } of pinsByKind) {
        const options = ids.filter(
          (i) =>
            fits(i) &&
            labels.every(
              (j) =>
                Math.abs(labelX(i) - labelX(j)) > 2 * labelRadius + 4 ||
                Math.abs(dots[i][1] - dots[j][1]) > 44,
            ),
        );
        if (!options.length) continue;
        const prior = suggested.get(kind);
        const fresh = options.filter((i) => !visited.includes(i));
        const pool = fresh.length ? fresh : options;
        const choice =
          prior !== undefined && options.includes(prior)
            ? prior
            : kind === "Essay"
              ? pool[Math.floor(Math.random() * pool.length)]
              : pool[0];
        suggested.set(kind, choice);
        labels.push(choice);
      }
    }
    const used: number[][] = [];
    const order = [
      ...labels,
      ...pins.map((_, i) => i).filter((i) => !labels.includes(i)),
    ];
    for (const i of order) {
      const pin = pins[i];
      if (!pin) continue;
      const [anchor, py] = dots[i];
      const featured = labels.includes(i);
      const r = featured ? labelRadius : 16;
      const px = featured ? labelX(i) : anchor;
      const show =
        !places[i].stop &&
        selected !== i &&
        fits(i) &&
        used.every(
          ([u, v, radius]) =>
            Math.abs(px - u) > radius + r + 4 || Math.abs(py - v) > 44,
        );
      if (pin.hidden === show) pin.hidden = !show;
      if (!show) continue;
      used.push([px, py, r]);
      pin.style.setProperty("--stem", Math.round(anchor - px) + "px");
      pin.style.transform =
        "translate3d(" +
        Math.round(px) +
        "px," +
        Math.round(py) +
        "px,0) translate(-50%, -100%)";
      if (pin.dataset.lit !== String(featured))
        pin.dataset.lit = String(featured);
    }
    // Billboard centres are separate from the pins above them.
    for (const [i, p] of [
      [0, [0, 8, 15]],
      [1, [14, 6, 15]],
      [2, [-14, 6.8, 17]],
      [3, [14, 11, 2]],
      [4, [0, 14, 2]],
      [5, [0, 17, -11]],
      [15, [28, 5, 15]],
    ] as [number, Point][])
      dots[i] = project(p);
    if (reduced) canvas.style.cursor = "default";
    function drawDrone(g: CanvasRenderingContext2D, time: number) {
      g.lineCap = "round";
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const dx = 1.19 * i,
            dz = 0.91 * j;
          g.strokeStyle = "#15263b";
          g.lineWidth = 0.34;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(dx, dz);
          g.stroke();
          g.fillStyle = j === 1 ? "#ff592a" : "#fff";
          g.beginPath();
          g.arc(dx, dz, 0.25, 0, 7);
          g.fill();
          g.save();
          g.translate(dx, dz);
          g.rotate(time * 28 * i * j);
          g.lineWidth = 0.17;
          g.beginPath();
          g.moveTo(-0.79, 0);
          g.lineTo(0.79, 0);
          g.stroke();
          g.restore();
        }
      g.fillStyle = "#15263b";
      g.beginPath();
      g.roundRect(-0.72, -1, 1.44, 2, 0.45);
      g.fill();
      g.fillStyle = "#ffffef";
      g.fillRect(-0.55, -0.68, 1.1, 1.33);
      g.fillStyle = "#ff592a";
      g.fillRect(-0.22, -0.63, 0.44, 1.2);
      g.fillStyle = "#67ffc1";
      g.fillRect(-0.29, 0.77, 0.58, 0.16);
    }
    radius = units;
  }
  let radius = 1;
  function pick(x: number, y: number) {
    if (Math.hypot(blimp[0] - x, (blimp[1] - y) * 2) < blimp[2]) return -2;
    let best = -1,
      d = Infinity;
    dots.forEach(([u, v], i) => {
      const distance = Math.hypot(x - u, (y - v) * 1.25);
      if (
        distance < d &&
        distance < Math.max(18, (i < 6 || i === 15 ? 4.1 : 2.5) * radius)
      ) {
        d = distance;
        best = i;
      }
    });
    return best;
  }
  return {
    draw,
    pick,
    resize,
    orbit: !!model,
    dispose() {
      model?.dispose();
      atlas.onload = null;
    },
  };
}
