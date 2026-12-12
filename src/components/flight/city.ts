import { waterfront } from "./transit";
import { Mesh } from "./geometry";
import { eastSpan } from "./coast";
import { beacons } from "./landmarks";
import { oakland } from "./oakland";
import { footprints, terrain } from "./avenues";

export function city(
  raw: Int16Array,
  ground: (x: number, z: number) => number,
) {
  const grid = new Map<
    string,
    { x: number; z: number; radius: number; mesh: Mesh }
  >();
  const cell = (x: number, z: number, far = false) => {
    const a = Math.floor(x / 512) * 512 + 256,
      b = Math.floor(z / 512) * 512 + 256;
    const key = [a, b, far].join(",");
    let tile = grid.get(key);
    if (!tile) {
      tile = { x: a, z: b, radius: far ? 11600 : 2390, mesh: new Mesh() };
      grid.set(key, tile);
    }
    return tile.mesh;
  };
  footprints(raw, cell, ground);
  const bridge = new Mesh();
  eastSpan(bridge);
  const port = new Mesh();
  waterfront(port);
  const center = new Mesh();
  oakland(center);
  beacons(center);
  return [
    { x: 0, z: 0, radius: 30000, mesh: terrain(ground) },
    { x: -2200, z: 440, radius: 12040, mesh: port },
    { x: -7010, z: 1700, radius: 11300, mesh: bridge },
    { x: 0, z: 300, radius: 12200, mesh: center },
    ...grid.values(),
  ];
}
