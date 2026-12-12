import { places, colors, bearing, distance, type Place } from "./places";
import type { renderer } from "./renderer";
import { clamp } from "./route";

type Camera = NonNullable<
  ReturnType<NonNullable<ReturnType<typeof renderer>>["paint"]>
>;
export function project(c: Camera, p: Place) {
  const { cx, cy, yaw, z, roll, pitch, width, height, f } = c;
  const dx = p.x - cx,
    dz = p.z - z,
    dy = p.roof + (p.stop ? 8 : 36) - cy;
  const x = dx * Math.cos(yaw) - dz * Math.sin(yaw),
    depth = dx * Math.sin(yaw) + dz * Math.cos(yaw);
  const y = dy * Math.cos(pitch) + depth * Math.sin(pitch);
  const range = depth * Math.cos(pitch) - dy * Math.sin(pitch);
  return {
    x:
      width / 2 +
      (height * f * (x * Math.cos(roll) - y * Math.sin(roll))) / range,
    y:
      height / 2 -
      (height * f * (x * Math.sin(roll) + y * Math.cos(roll))) / range,
    range,
  };
}
export function drawRadar(ctx: CanvasRenderingContext2D, c: Camera) {
  const { cx, cy, z, yaw } = c;
  ctx.clearRect(0, 0, 216, 216);
  ctx.save();
  ctx.translate(108, 108);
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#031516e6";
  ctx.fillRect(-108, -108, 216, 216);
  ctx.fillStyle = "#56ffb118";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 104, -2.13, -1.01);
  ctx.closePath();
  ctx.fill();
  for (let r = 34; r <= 104; r += 35) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = r === 104 ? "#8ef4ccae" : "#a3eac533";
    ctx.stroke();
  }
  ctx.rotate(-yaw);
  ctx.strokeStyle = "#86d2b04a";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(-104, 0);
  ctx.lineTo(104, 0);
  ctx.moveTo(0, -104);
  ctx.lineTo(0, 104);
  ctx.stroke();
  ctx.font = "bold 18px monospace";
  ctx.fillStyle = "#cceee4";
  ctx.textAlign = "center";
  ctx.fillText("N", 0, -79);
  for (const p of places) {
    const x = (p.x - cx) * 0.046,
      y = (z - p.z) * 0.046;
    if (Math.hypot(x, y) > 101) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = colors[p.kind];
    if (p.kind === "Essay") ctx.rotate(Math.PI / 4);
    if (p.stop) {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    } else ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  ctx.rotate(yaw);
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(10, 10);
  ctx.lineTo(0, 5);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.restore();
  ctx.canvas.dataset.position = [cx, cy, z, (yaw * 180) / Math.PI]
    .map(Math.round)
    .join(",");
}

export function overlay(root: HTMLElement) {
  const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-pin]"));
  const scope = root
    .querySelector<HTMLCanvasElement>("[data-radar]")
    ?.getContext("2d");
  const alt = root.querySelector<HTMLElement>("[data-altitude]");
  const knob = root.querySelector<HTMLElement>("[data-knob]");
  let lastRadar = -1;
  return {
    stick(dx: number, dy: number) {
      if (knob)
        knob.style.transform =
          "translate(" + dx * 24 + "px," + -dy * 24 + "px)";
    },
    paint(c: Camera, active: number, t: number) {
      if (scope && (t - lastRadar > 0.072 || lastRadar > t || t === 0)) {
        drawRadar(scope, c);
        lastRadar = t;
        if (alt) alt.textContent = Math.round(c.cy) + " m";
      }
      const occupied: { x: number; y: number }[] = [];
      const sorted = places
        .map((p, i) => ({ p, i, d: distance(c.cx, c.z, p) }))
        .sort((a, b) => a.d - b.d);
      for (const { p, i, d } of sorted) {
        const el = buttons[i];
        if (!el) continue;
        const pt = project(c, p);
        const offset = bearing(Math.atan2(p.x - c.cx, p.z - c.z) - c.yaw);
        const blocked =
          i === active ||
          (active >= 0 &&
            Math.abs(pt.x - c.width / 2) < Math.min(158, c.width * 0.32)) ||
          d > (active === -1 ? 2650 : 550) ||
          pt.range < 22 ||
          Math.abs(offset) > 1.3 ||
          pt.x < 15 ||
          pt.x > c.width - 15 ||
          pt.y < 26 ||
          pt.y > c.height * 0.72;
        const px = clamp(pt.x, 51, c.width - 51);
        const compact = c.width < 770 || c.width < c.height;
        const nearScope = px < (compact ? 120 : 202);
        const py = clamp(
          pt.y - 32,
          nearScope ? (compact ? 188 : 258) : 85,
          c.height * 0.61,
        );
        const skip =
          blocked ||
          occupied.length >= 4 ||
          occupied.some(
            (a) => Math.abs(a.x - px) < 107 && Math.abs(a.y - py) < 59,
          ) ||
          (nearScope && py > pt.y + 31);
        el.hidden = skip;
        if (skip) continue;
        occupied.push({ x: px, y: py });
        el.style.transform =
          "translate3d(" +
          Math.round(px) +
          "px," +
          Math.round(py) +
          "px,0) translate(-50%,-50%)";
        el.lastElementChild!.textContent = Math.round(d) + " m";
      }
    },
  };
}
