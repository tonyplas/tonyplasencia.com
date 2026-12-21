export const atStart = {
  stop: 0,
  origin: false,
  flying: false,
  miniature: true,
  pov: false,
  auto: false,
  paused: false,
  manual: false,
  reduced: false,
  map: false,
  near: -1,
  headingTo: -1,
  visited: [] as number[],
  position: { x: 0, z: 0, yaw: 0 },
};
export const visitKey = "oakland-rooftops-v1",
  resumeKey = "oakland-return-v1";
