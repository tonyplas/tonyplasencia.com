import { Blocks, type Point } from "./blocks";
import { neighborhood } from "./neighborhood";
import type { Shot } from "./miniature";
import { places } from "./places";

// Pins in the miniature refer to the same destinations as their geographic
// counterparts. These are model coordinates (east, height, south).
const sites: Record<string, Point> = {
  "story-1": [0, 9.5, 14],
  "story-2": [14, 7.4, 14],
  "story-3": [-14, 8, 14],
  "story-4": [14, 13, 0],
  "story-5": [0, 18.4, 0],
  "story-6": [0, 22.2, -14],
  "who-gets-to-search-yesterday": [-14, 21.3, -14],
  "what-nasa-bought": [25.7, 12, -1.75],
  "the-last-ad-on-the-internet": [25.7, 8, 26.25],
  agency: [-14, 13, 1],
  "the-agency-layer": [14, 5, -14],
  "globalization-without-geography": [-24.95, 7, 21],
  "conviction-and-adaptation": [21.1, 10, -10],
  "fueling-the-agent-engine": [25.7, 9, -15.75],
  "thoughts-on-agents-jtbd-trading": [11.7, 5.3, 26.25],
  "dads-shop": [28, 6.5, 14],
  vela: [11.7, 9, -29.75],
  cascade: [-2.3, 9, -29.75],
  playbook: [-2.3, 5.4, 26.25],
  "call-your-clanker": [-16.3, 5.1, 26.25],
  "character-studio": [-16.3, 9, -29.75],
  "one-more-roll": [16.6, 7.2, 28.4],
  "ad-video-pipeline": [25.7, 9, -29.75],
};
export const roofs = places.map((p) => sites[p.id]);
export const angle = 0.48,
  pitch = 0.576,
  atlasWidth = 168;
export function townShot(
  withDrone = true,
): Shot & { flight: NonNullable<Shot["flight"]> } {
  const b = new Blocks();
  const ink = 0x14273b,
    white = 0xfffdf4,
    orange = 0xff592a;
  if (withDrone) {
    b.motion = 60;
    b.ball(0, 0, 0, 0.78, ink, 0.38, 0.88, 10);
    b.box(0, 0.04, 0, 1.15, 0.36, 1.27, white);
    b.box(0, 0.41, 0, 0.44, 0.05, 1.16, orange);
    b.box(0, 0.42, 0.28, 0.29, 0.08, 0.27, ink);
    b.box(0, 0, 0.76, 0.51, 0.16, 0.14, 0x29ffad);
    b.tube([0, -0.19, -0.52], [0, -0.19, -0.98], 0.25, ink, 0.22, 10);
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        const x = i * 1.19,
          z = j * 0.91;
        b.motion = 60;
        b.tube([0, 0, 0], [x, 0.13, z], 0.16, ink, 0.11);
        b.tube(
          [x, -0.12, z],
          [x, 0.29, z],
          0.228,
          j === 1 ? orange : white,
          0.23,
          10,
        );
        b.tube([x, 0.29, z], [x, 0.48, z], 0.12, ink);
        b.motion = (i < 0 ? 61 : 63) + (j > 0 ? 1 : 0);
        b.box(x, 0.42, z, 1.64, 0.065, 0.158, ink);
        for (const k of [-1, 1])
          b.box(x + k * 0.77, 0.43, z, 0.15, 0.065, 0.16, white);
      }
    }
    b.motion = 0;
  }
  const droneVertices = b.data.length / 9;
  // A little launchpad on the museum block.
  b.box(25.7, 7.46, -1.75, 5.65, 0.41, 5.85, ink);
  b.tube([25.7, 7.86, -1.75], [25.7, 10.59, -1.75], 0.64, white, 0.61, 12);
  b.tube([25.7, 10.59, -1.75], [25.7, 11.94, -1.75], 0.61, orange, 0.03, 12);
  b.tube([25.7, 9.38, -1.75], [25.7, 9.71, -1.75], 0.68, ink, 0.68, 12);
  for (const x of [24.93, 26.47])
    b.box(x, 7.79, -1.75, 0.39, 1.39, 0.82, orange);
  return {
    mesh: neighborhood(b),
    width: atlasWidth,
    subject: [0, 4, 0],
    yaw: angle,
    pitch,
    offset: 0,
    signs: [],
    flight: {
      position: [0, 0, 0, 0],
      bank: [0, 0],
      droneVertices,
      watchers: [],
    },
  };
}
