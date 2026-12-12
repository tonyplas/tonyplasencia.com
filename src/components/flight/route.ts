import { chapters } from "@/lib/chapters";

// The tour cursor is a time parameter. Manual flight uses local metres from
// 37.8000, -122.2700, with X east, Z north and azimuth clockwise from north.
export const route = [
  { at: -65, title: "Tony Plasencia", text: "" },
  ...chapters.map((chapter, i) => ({
    at: [255, 550, 850, 1150, 1460, 1780][i],
    title: chapter.company,
    text: chapter.story,
  })),
];
export const last = route.length - 1;
export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));
export function smooth(v: number) {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
}
// East Span, Jack London waterfront, Preservation Park, Fox, Tribune, Lake Merritt.
// Each frame is camera east, north, altitude, heading and depression in degrees.
const frames = [
  [-8041, 1685, 115, 87, 10],
  [-7818, 1844, 103, 167.09, 8],
  [-558, -809, 96, 31, 17],
  [-771, 491, 91, 54, 18],
  [61, 886, 31, -83, 17],
  [-111, 235, 106, 19, 23],
  [1180, 366, 135, -79, 12],
];
export const bearing = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function tour(at: number) {
  let n = 0;
  while (n < last - 1 && at > route[n + 1].at) n++;
  const start = route[n].at;
  const t = clamp((at - start) / (route[n + 1].at - start));
  const a = frames[n],
    b = frames[n + 1],
    arc = Math.sin(t * Math.PI);
  const mix = (i: number) => a[i] + (b[i] - a[i]) * t;
  const deg = Math.PI / 180;
  const u = smooth(t),
    heading = a[3] * deg;
  const transit = [0, 106, 0, 15][n];
  // Ease toward the direction of travel over the longer legs.
  let cx = mix(0) - (n === 0 ? 45 : 0) * arc,
    z = mix(1) + (n === 0 ? 20 : 0) * arc;
  let yaw =
    n === 0
      ? Math.atan2(-7785 - cx, 1700 - z)
      : heading + bearing(b[3] * deg - heading) * u;
  if (n === 1) {
    // A pass over the 7th Street viaduct before banking toward the waterfront.
    const u = t < 0.61 ? t / 0.61 : (t - 0.61) / 0.39;
    const leg =
      t < 0.61 ? [a, [-2250, 365, 83, 6, 21]] : [[-2250, 365, 83, 6, 21], b];
    const ease = smooth(u);
    const at = (i: number) => leg[0][i] + (leg[1][i] - leg[0][i]) * ease;
    const bow = Math.sin(Math.PI * ease);
    cx = at(0);
    z = at(1);
    yaw = at(3) + bow * bow * (t < 0.61 ? 31 : 96);
    return {
      cx,
      z,
      cy: at(2) + bow * (t < 0.61 ? 369 : 239),
      yaw: yaw * deg,
      pitch: (at(4) + bow * 22) * deg,
    };
  }
  return {
    cx,
    z,
    cy: mix(2) + [12, 565, 156, 136, 154, 220][n] * arc,
    yaw:
      n > 0 && n < 4
        ? yaw + bearing(transit * deg - yaw) * arc * arc * 0.83
        : yaw,
    pitch: mix(4) * deg + arc * [0.077, 0.31, 0.38, 0.36, 0.44, 0.38][n],
  };
}
export type Pose = {
  z: number;
  time: number;
  turn: number;
  speed: number;
  pov?: boolean;
  x: number;
  lift: number;
  free?: { x: number; y: number; yaw: number; pitch: number };
};
