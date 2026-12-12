import { avenue, route } from "./route";

export type Kind = "Story" | "Essay" | "Project";
export type Place = {
  id: string;
  kind: Kind;
  title: string;
  blurb: string;
  short: string;
  x: number;
  z: number;
  roof: number;
  stop: number;
  href: string;
  glyph: string;
};
export const colors = {
  Story: "#68ffbd",
  Essay: "#dbabff",
  Project: "#ffb76e",
};
export const signs = { Story: 0x68ffbd, Essay: 0xcd8cff, Project: 0xffa34c };

// Each pin is attached to the rooftop in world space. The street map,
// camera approach and proximity checks all refer to this same coordinate.
const story: [number, number, number][] = [
  [0, 330, 45],
  [avenue(627) + 34, 627, 27],
  [avenue(914) - 46, 914, 20],
  [avenue(1250), 1243, 39],
  [avenue(1570) - 38, 1570, 107],
  [avenue(1912), 1912, 130],
];
const essays: [string, string, string, number, number, number][] = [
  ["who-gets-to-search-yesterday", "Panopticon", "eye", -100, 312, 68],
  ["what-nasa-bought", "Orbit", "orbit", 180, 516, 94],
  ["the-last-ad-on-the-internet", "The last ad", "coin", -166, 634, 78],
  ["agency", "Agency", "compass", 228, 788, 74],
  ["the-agency-layer", "Agency layer", "layers", -230, 992, 86],
  ["globalization-without-geography", "Globalization", "globe", 198, 1180, 88],
  ["conviction-and-adaptation", "Conviction", "peak", -204, 1418, 119],
  ["fueling-the-agent-engine", "Agent engine", "pulse", 266, 1624, 127],
  ["thoughts-on-agents-jtbd-trading", "Trading", "chart", -237, 1832, 112],
];
const labs: [string, string, string, number, number, number][] = [
  ["dads-shop", "Dad’s Shop", "garage", 101, 317, 55],
  ["vela", "Vela", "star", -213, 426, 92],
  ["cascade", "Cascade", "cascade", 291, 646, 90],
  ["playbook", "Playbook", "play", -144, 832, 56],
  ["call-your-clanker", "Clanker", "signal", 222, 1020, 77],
  ["character-studio", "Studio", "frame", -204, 1216, 85],
  ["ad-video-pipeline", "Video lab", "film", 185, 1430, 115],
];

export const places: Place[] = [
  ...story.map(([x, z, roof], i) => ({
    id: "story-" + (i + 1),
    kind: "Story" as const,
    title: route[i + 1].title,
    blurb: route[i + 1].text,
    short: ["Uber", "Ritual", "Setter", "Underdog", "Griffain", "MoonPay"][i],
    x,
    z,
    roof,
    stop: i + 1,
    href: "",
    glyph: "",
  })),
  ...[...essays, ...labs].map(([id, short, glyph, x, z, roof], i) => {
    const writing = i < essays.length;
    return {
      id,
      title: short,
      kind: writing ? ("Essay" as const) : ("Project" as const),
      blurb: "",
      short,
      glyph,
      x,
      z,
      roof,
      stop: 0,
      href: (writing ? "/blog/" : "/projects/") + id,
    };
  }),
];
export type Listings = Record<string, { title: string; blurb: string }>;
export const towers = places.filter((p) => !p.stop);
export const distance = (x: number, z: number, p: Place) =>
  Math.hypot(x - p.x, z - p.z);
export const bearing = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const bounds = { west: -430, east: 430, south: -115, north: 2050 };
