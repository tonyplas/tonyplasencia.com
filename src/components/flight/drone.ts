import { Mesh, type Point, mint, white, red } from "./geometry";

// The near model has its own short-range projection so the chase camera can
// follow a banking turn without clipping through a rotor.
export function airframe(source: ArrayBuffer) {
  // The beveled shell is baked by scripts/airframe.py. Only the rotors and
  // running lights need to be evaluated at runtime.
  const m = new Mesh(),
    model = new DataView(source);
  for (let j = 0; j < model.byteLength; j += 9) {
    m.tris.push(
      model.getInt16(j, true) / 8192,
      model.getInt16(j + 2, true) / 8192,
      model.getInt16(j + 4, true) / 8192,
      model.getUint8(j + 6) / 255,
      model.getUint8(j + 7) / 255,
      model.getUint8(j + 8) / 255,
      0,
      0,
      0,
    );
  }
  m.light(0, 0.067, -0.86, white, 26);
  m.light(0, 0.068, -0.86, mint, 49);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * 1.18,
        z = sz * 0.87,
        y = 0.15 + sz * 0.055,
        lamp = sz < 0 ? red : mint;
      m.light(x, y - 0.07, z - 0.12, lamp, 39);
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
          0x9db4ba,
        );
        if (j % 28 < 13)
          m.quad(
            arc(a, 0.677),
            arc(b, 0.677),
            arc(b, 0.635),
            arc(a, 0.635),
            0xc5cecf,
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
