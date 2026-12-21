// Coordinates in the model town are local to the miniature, with Y up.
// Batch the solids, rooftop lettering and animated props into one vertex buffer.
export type Point = [number, number, number];
const tau = 2 * Math.PI;
export class Blocks {
  // Write interleaved vertices directly in the GPU upload format.
  private buffer = new Float32Array(32768);
  private used = 0;
  get data() {
    return this.buffer.subarray(0, this.used);
  }
  motion = 0;
  private seed = 942170;
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  pick<T>(a: T[]) {
    return a[Math.floor(this.random() * a.length)];
  }
  private vertex(p: Point, col: number, k: number, u = -1, v = 0) {
    const i = this.used;
    if (i + 9 > this.buffer.length) {
      const larger = new Float32Array(this.buffer.length * 2);
      larger.set(this.buffer);
      this.buffer = larger;
    }
    const out = this.buffer;
    out[i] = p[0];
    out[i + 1] = p[1];
    out[i + 2] = p[2];
    out[i + 3] = ((col >> 16) * k) / 255;
    out[i + 4] = (((col >> 8) & 255) * k) / 255;
    out[i + 5] = ((col & 255) * k) / 255;
    out[i + 6] = u;
    out[i + 7] = v;
    out[i + 8] = this.motion;
    this.used = i + 9;
  }
  quad(a: Point, b: Point, c: Point, d: Point, col: number, k = 1) {
    for (const p of [a, b, c, a, c, d]) this.vertex(p, col, k);
  }
  // 4 by 8 atlas, sign specified by its bottom edge.
  print(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    id: number,
    angle = 0,
  ) {
    const dx = (Math.cos(angle) * w) / 2,
      dz = (-Math.sin(angle) * w) / 2;
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      this.vertex(
        [x + dx * (2 * i - 1), y + j * h, z + dz * (2 * i - 1)],
        0xffffff,
        1,
        ((id % 4) + 0.005 + i * 0.99) / 4,
        (Math.floor(id / 4) + 0.012 + (1 - j) * 0.976) / 8,
      );
    }
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: number,
  ) {
    const l = x - w / 2,
      r = x + w / 2,
      a = z - d / 2,
      b = z + d / 2,
      t = y + h;
    this.quad([l, t, a], [r, t, a], [r, t, b], [l, t, b], col, 1.07);
    this.quad([l, y, b], [r, y, b], [r, t, b], [l, t, b], col, 0.945);
    this.quad([r, y, a], [r, y, b], [r, t, b], [r, t, a], col, 0.745);
    this.quad([l, y, a], [r, y, a], [r, t, a], [l, t, a], col, 0.7);
    this.quad([l, y, a], [l, y, b], [l, t, b], [l, t, a], col, 0.98);
    if (y > 1.5)
      this.quad([l, y, a], [r, y, a], [r, y, b], [l, y, b], col, 0.54);
  }
  tube(a: Point, b: Point, r: number, col: number, rt = r, n = 8) {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      z = b[2] - a[2],
      d = Math.hypot(x, z),
      h = Math.hypot(x, y, z) || 1;
    const i = d ? z / d : 1,
      j = d ? -x / d : 0;
    const ring = (p: Point, t: number, w: number): Point => {
      const c = w * Math.cos(t),
        s = w * Math.sin(t);
      return [
        p[0] + c * i + (s * j * y) / h,
        p[1] + (s * (z * i - x * j)) / h,
        p[2] + c * j - (s * i * y) / h,
      ];
    };
    for (let v = 0; v < n; v++) {
      const t = (v * tau) / n,
        f = ((v + 1) * tau) / n;
      const l = ring(a, t, r),
        m = ring(a, f, r),
        u = ring(b, t, rt),
        o = ring(b, f, rt);
      this.quad(l, m, o, u, col, 0.85 - 0.16 * Math.cos(t + 0.75));
      if (rt) for (const p of [u, o, b]) this.vertex(p, col, 1.065);
      if (a[1] > 1.4 && r > 0.14)
        for (const p of [l, m, a]) this.vertex(p, col, 0.65);
    }
  }
  ball(
    x: number,
    y: number,
    z: number,
    r: number,
    col: number,
    h = r,
    d = r,
    n = 8,
  ) {
    const ring = (t: number, f: number): Point => [
      x + r * Math.cos(f) * Math.cos(t),
      y + h * Math.sin(f),
      z + d * Math.cos(f) * Math.sin(t),
    ];
    const m = Math.ceil(n * 0.55);
    for (let j = 0; j < m; j++)
      for (let v = 0; v < n; v++) {
        const f = Math.PI * (j / m - 0.5),
          g = f + Math.PI / m,
          t = (tau * v) / n,
          u = t + tau / n;
        const a = (t + u) / 2,
          b = (f + g) / 2;
        this.quad(
          ring(t, f),
          ring(t, g),
          ring(u, g),
          ring(u, f),
          col,
          0.87 + 0.22 * Math.sin(b) - 0.17 * Math.cos(a + 0.52) * Math.cos(b),
        );
      }
  }
}
