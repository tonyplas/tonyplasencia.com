import { Mesh, type Point, mint, white, red } from "./geometry";

// The near model has its own short-range projection so the chase camera can
// follow a banking turn without clipping through a rotor.
export function airframe() {
  const m = new Mesh(),
    carbon = 0x14262d,
    edge = 0x558582;
  const body = (
    half: number,
    y: number,
    tail: number,
    nose: number,
  ): Point[] => [
    [-half * 0.66, y, tail],
    [half * 0.66, y, tail],
    [half, y, tail + 0.26],
    [half, y, nose - 0.32],
    [half * 0.54, y, nose],
    [-half * 0.54, y, nose],
    [-half, y, nose - 0.32],
    [-half, y, tail + 0.26],
  ];
  const levels = [
    body(0.315, -0.19, -0.59, 0.54),
    body(0.472, 0.014, -0.73, 0.68),
    body(0.408, 0.169, -0.64, 0.63),
    body(0.268, 0.259, -0.45, 0.48),
  ];
  const tones = [
    [0x0a161f, 0x142329, 0x182829],
    [0x17292c, 0x385b59, 0x658a82],
    [0x7eada1, 0x93cfb0, 0x345558],
  ];
  levels.forEach((points, i) => {
    points.forEach((pt, j) => {
      const k = (j + 1) % 8;
      if (i < 3)
        m.quad(
          pt,
          points[k],
          levels[i + 1][k],
          levels[i + 1][j],
          tones[i][(j % 4) % 3],
        );
      else m.tri(pt, points[k], [0, 0.26, 0], 0x295552);
    });
  });
  m.box(0, 0.027, -0.725, 0.41, 0.071, 0.057, carbon);
  m.box(0, 0.041, -0.759, 0.318, 0.043, 0.018, mint);
  m.box(0, 0.045, -0.771, 0.18, 0.023, 0.008, white);
  m.light(0, 0.062, -0.785, mint, 68);
  m.box(0, 0.25, 0.008, 0.19, 0.02, 0.48, 0x2b5451);
  m.box(0, 0.268, 0.01, 0.05, 0.013, 0.42, mint);
  m.tube(0, -0.304, -0.18, 0.24, 0.126, carbon);
  m.tube(0, -0.367, -0.18, 0.178, 0.079, edge);
  m.tube(0, -0.397, -0.18, 0.127, 0.035, mint);
  for (const sx of [-1, 1]) {
    m.beam([sx * 0.31, -0.04, -0.35], [sx * 0.51, -0.425, -0.49], 0.065, edge);
    m.beam([sx * 0.34, -0.05, 0.36], [sx * 0.51, -0.425, 0.18], 0.062, carbon);
    m.box(sx * 0.51, -0.439, -0.139, 0.082, 0.064, 0.863, carbon);
    m.box(sx * 0.51, -0.421, -0.552, 0.086, 0.046, 0.053, mint);
    m.beam(
      [sx * 0.23, 0.157, -0.424],
      [sx * 0.32, 0.416, -0.61],
      0.025,
      carbon,
    );
    for (const sz of [-1, 1]) {
      const x = sx * 1.18,
        z = sz * 0.87,
        y = sz > 0 ? 0.208 : 0.096;
      const lamp = sz < 0 ? red : mint;
      m.beam([sx * 0.33, 0, sz * 0.18], [x, y, z], 0.17, 0x264849);
      m.beam([sx * 0.38, 0.08, sz * 0.17], [x, y + 0.094, z], 0.039, 0x99ceb7);
      m.beam(
        [sx * 0.535, 0.061, sz * 0.349],
        [sx * 0.94, y * 0.94, sz * 0.68],
        0.027,
        mint,
      );
      m.tube(x, y - 0.147, z, 0.123, 0.097, carbon);
      m.tube(x, y - 0.094, z, 0.138, 0.039, lamp);
      m.tube(x, y - 0.051, z, 0.144, 0.148, 0x294143);
      m.tube(x, y + 0.093, z, 0.117, 0.076, edge);
      m.tube(x, y + 0.163, z, 0.089, 0.045, carbon);
      m.light(x, y - 0.07, z - 0.12, lamp, 51);
      const spin: Point = [0, 0, 6];
      for (const s of [-1, 1]) {
        m.quad(
          [x, y + 0.18, z],
          [x + s * 0.673, y + 0.171, z - 0.058],
          [x + s * 0.69, y + 0.17, z + 0.025],
          [x, y + 0.188, z + 0.069],
          0xb3eedb,
          spin,
        );
      }
      const arc = (a: number, r: number): Point => [
        x + Math.cos(a) * r,
        y + 0.182,
        z + Math.sin(a) * r,
      ];
      for (let j = 0; j < 56; j++) {
        const a = (j * Math.PI) / 28,
          b = ((j + 1) * Math.PI) / 28;
        m.quad(
          arc(a, 0.709),
          arc(b, 0.709),
          arc(b, 0.681),
          arc(a, 0.681),
          0xbfffea,
        );
        if (j % 28 < 13)
          m.quad(
            arc(a, 0.677),
            arc(b, 0.677),
            arc(b, 0.635),
            arc(a, 0.635),
            0xa0ffda,
            spin,
          );
        if (j % 28 < 17)
          m.quad(
            arc(a, 0.54),
            arc(b, 0.54),
            arc(b, 0.487),
            arc(a, 0.487),
            0x46746d,
            spin,
          );
      }
    }
  }
  return m;
}
