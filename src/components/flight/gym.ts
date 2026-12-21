import { Blocks, type Point } from "./blocks";

// The same dollhouse fits a waterfront parcel and the close-up over the mat.
export function gym(m: Blocks, lot?: Point) {
  const first = m.data.length;
  const b = m.box.bind(m),
    t = m.tube.bind(m),
    ball = m.ball.bind(m);
  const navy = 0x162b44,
    blue = 0x2377d6,
    chalk = 0xfff5d6,
    brick = 0xf1ecdc,
    gold = 0xffb92c;
  b(0, 0.23, 0, 13.7, 0.38, 9.7, navy);
  b(0, 0.61, -4.6, 13.55, 5.04, 0.38, brick);
  for (const s of [-1, 1]) {
    b(6.55 * s, 0.61, -0.2, 0.39, 5.04, 9.15, brick);
    for (let j = 0; j < 6; j++) {
      const z = -3.64 + j * 1.43;
      b(6.3 * s, 0.65, z, 0.24, 2.12, 1.39, navy);
      b(6.55 * s, 3.22, z, 0.44, 1.85, 1.18, 0x86c9d8);
      b(6.55 * s, 4.37, z, 0.51, 0.075, 1.25, navy);
      b(6.55 * s, 3.2, z, 0.51, 1.91, 0.065, navy);
    }
    b(6.55 * s, 0.28, 4.26, 0.58, 5.4, 0.58, navy);
    b(6.55 * s, 5.56, -0.17, 0.69, 0.28, 9.59, chalk);
    b(6.54 * s, 0.62, 4.57, 0.28, 0.92, 0.09, gold);
    // Caged industrial lights and the channels of the roll-up door.
    b(6.09 * s, 0.64, 4.18, 0.22, 5.1, 0.21, 0x778391);
    b(5.42 * s, 4.21, -4.15, 1.07, 0.48, 0.36, navy);
    b(5.42 * s, 4.27, -3.95, 0.9, 0.29, 0.06, 0xffdf79);
    for (let j = 0; j < 3; j++)
      b((4.04 + j * 0.82) * s, 0.64, -4.2, 0.79, 2.04, 0.37, navy);
  }
  b(0, 5.52, -4.54, 13.77, 0.36, 0.69, chalk);
  b(0, 2.85, -4.24, 9.01, 2.39, 0.42, navy);
  m.print(0, 3.04, -4.01, 8.7, 2.08, 27);
  for (const s of [-1, 1]) {
    b(s * 5.33, 2.91, -4.03, 1.64, 1.64, 0.18, chalk);
    m.print(s * 5.33, 2.94, -3.929, 1.58, 1.58, 26);
  }
  b(0, 2.71, -4.18, 9.17, 0.14, 0.42, gold);
  for (let i = -3; i <= 3; i++)
    b(i * 1.02, 0.62, -4.2, 0.99, 1.9, 0.38, 0x213c5a);
  // Seam lines, taped perimeter and center circle.
  for (let x = 0; x < 8; x++)
    for (let z = 0; z < 6; z++)
      b(
        (x - 3.5) * 1.55,
        0.61,
        (z - 2.5) * 1.44,
        1.54,
        0.09,
        1.429,
        (x + z) % 2 ? blue : 0x297ede,
      );
  for (const s of [-1, 1]) {
    b(5.1 * s, 0.702, 0, 0.082, 0.016, 6.39, chalk);
    b(0, 0.702, 3.17 * s, 10.25, 0.016, 0.082, chalk);
    b(1.44 * s, 0.71, 0.23, 0.09, 0.016, 0.94, s > 0 ? gold : chalk);
  }
  const circle = (a: number): Point => [
    2.63 * Math.cos(a),
    0.72,
    0.14 + 2.63 * Math.sin(a),
  ];
  for (let j = 0; j < 40; j++)
    t(
      circle((j * Math.PI) / 20),
      circle(((j + 1) * Math.PI) / 20),
      0.035,
      chalk,
      0.035,
      4,
    );
  // Two athletes hand fight in a staggered stance. The feet stay planted
  // as both upper bodies change level around the shared collar tie.
  for (const s of [-1, 1]) {
    const skin = s < 0 ? 0xbc7148 : 0xe8a16d,
      shirt = s < 0 ? chalk : navy,
      shorts = s < 0 ? navy : 0xf3542c;
    const hip: Point = [s * 1.01, 2.06, 0.13];
    const shoulder: Point = [s * 0.53, 2.91, 0.1];
    m.motion = s === 1 ? 56 : 57;
    t(hip, shoulder, 0.36, shirt, 0.49, 10);
    ball(...shoulder, 0.4, shirt, 0.35, 0.5);
    t(hip, [s * 0.95, 2.21, 0.13], 0.39, shorts, 0.38);
    ball(s * 0.31, 3.23, 0.07 - s * 0.23, 0.351, skin, 0.413, 0.344, 9);
    ball(s * 0.35, 3.44, 0.07 - s * 0.23, 0.37, 0x201f26, 0.27, 0.36, 9);
    for (const side of [-1, 1]) {
      const lead = s === side;
      const knee: Point = [s * (lead ? 0.47 : 1.41), 1.39, 0.16 + side * 0.51];
      const ankle: Point = [s * (lead ? 0.67 : 1.98), 0.86, 0.16 + side * 0.59];
      const start: Point = [s * 1.02, 2, 0.14 + side * 0.21];
      t(start, knee, 0.23, skin, 0.171);
      t(
        start,
        start.map((v, i) => v * 0.37 + knee[i] * 0.63) as Point,
        0.275,
        shorts,
        0.241,
      );
      ball(...knee, 0.178, skin);
      t(knee, ankle, 0.166, skin, 0.109);
      ball(ankle[0] - 0.088 * s, 0.819, ankle[2], 0.266, skin, 0.105, 0.138);
      const joint: Point = [s * 0.58, 2.93, 0.13 + side * 0.38];
      const elbow: Point = [s * 0.17, lead ? 2.34 : 2.81, 0.1 + side * 0.72];
      const hand: Point = lead
        ? [-s * 0.37, 2.81, 0.13 + side * 0.55]
        : [-s * 0.52, 3.2, 0.1 + side * 0.19];
      t(joint, elbow, 0.18, shirt, 0.143);
      ball(...elbow, 0.15, skin);
      t(elbow, hand, 0.147, skin, 0.098);
      ball(...hand, 0.14, skin, 0.165, 0.124);
    }
    m.motion = 0;
  }
  // A retractable corrugated roof. The shader rolls it toward the back
  // wall as the drone gets close. The still image uses the open pose.
  m.motion = 58;
  b(0, 5.86, 0, 13.94, 0.19, 9.54, 0x286296);
  for (let j = -9; j <= 9; j++)
    b(j * 0.728, 6.04, 0, 0.096, 0.088, 9.52, 0x4789c5);
  b(0, 5.71, 4.72, 13.96, 0.45, 0.23, chalk);
  m.motion = 0;
  if (lot) {
    b(0, 5.77, -4.72, 10.8, 2.75, 0.36, navy);
    m.print(0, 5.83, -4.52, 10.7, 2.64, 27);
    for (let i = first; i < m.data.length; i += 9)
      for (let j = 0; j < 3; j++) m.data[i + j] = m.data[i + j] * 0.35 + lot[j];
  }
}
