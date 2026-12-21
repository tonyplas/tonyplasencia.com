import { route } from "./route";

export type Kind = "Story" | "Essay" | "Project" | "Gym";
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
  Gym: "#79c2ff",
};
export const signs = {
  Story: 0x68ffbd,
  Essay: 0xcd8cff,
  Project: 0xffa34c,
  Gym: 0x79c2ff,
};

// Each pin is attached to the rooftop in world space. The street map,
// camera approach and proximity checks all refer to this same coordinate.
// These landmarks locate chapters, not employers' offices. Coordinates are
// snapped to the corresponding OpenStreetMap feature, in local metres.
export const landmarks = [
  "East Span",
  "Jack London Square",
  "Preservation Park",
  "Fox Theater",
  "Tribune Tower",
  "Lake Chalet",
  "Oakland City Hall",
  "Oakland Museum of California",
  "Prescott Market Hall",
  "The Crucible",
  "Oakland Ice Center",
  "Oakland Ferry Terminal",
  "Grand Lake Theatre",
  "Pacific Pipe",
  "Oakland Convention Center",
  "West Oakland Library",
  "Cathedral of Christ the Light",
  "Laney College Library",
  "Jack London Aquatic Center",
  "Oakland Asian Cultural Center",
  "Paramount Theatre",
  "Oakland High School",
  "10th Planet Oakland",
];
const story: [number, number, number][] = [
  [-7785, 1700, 160],
  [-421, -586, 20],
  [-622, 624, 9],
  [-14, 890, 25],
  [-77, 350, 102],
  [742, 249, 8],
];
const essays: [string, string, string, number, number, number][] = [
  ["who-gets-to-search-yesterday", "Panopticon", "eye", -227, 592, 98],
  ["what-nasa-bought", "Orbit", "orbit", 562, -154, 18],
  ["the-last-ad-on-the-internet", "The last ad", "coin", -1962, 1625, 12],
  ["agency", "Agency", "compass", -1816, 560, 15],
  ["the-agency-layer", "Agency layer", "layers", -125, 832, 14],
  ["globalization-without-geography", "Globalization", "globe", -897, -611, 9],
  ["conviction-and-adaptation", "Conviction", "peak", 1993, 1291, 14],
  ["fueling-the-agent-engine", "Agent engine", "pulse", -1649, 1779, 25],
  ["thoughts-on-agents-jtbd-trading", "Trading", "chart", -420, 305, 22],
];
const labs: [string, string, string, number, number, number][] = [
  ["dads-shop", "Dad’s Shop", "garage", -1349, 1447, 12],
  ["vela", "Vela", "star", 593, 1132, 43],
  ["cascade", "Cascade", "cascade", 650, -370, 15],
  ["playbook", "Playbook", "play", 350, -1056, 12],
  ["call-your-clanker", "Clanker", "signal", -76, 72, 16],
  ["character-studio", "Studio", "frame", 117, 1099, 27],
  ["ad-video-pipeline", "Video lab", "film", 2977, 472, 21],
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
  // 930 Alice St, mapped from 37.7992184, -122.2683448. Keep discovery
  // indices stable for returning pilots and the six career chapters.
  {
    id: "one-more-roll",
    title: "One More Roll",
    short: "One More Roll",
    kind: "Gym",
    glyph: "belt",
    blurb:
      "I train here. Watch a round with me or follow my jiu-jitsu story from white belt to blue.",
    x: 145,
    z: -87,
    roof: 12,
    stop: 0,
    href: "/one-more-roll",
  },
];
export type Listings = Record<string, { title: string; blurb: string }>;
export const towers = places.filter((p) => !p.stop);
export const distance = (x: number, z: number, p: Place) =>
  Math.hypot(x - p.x, z - p.z);
export const bearing = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const bounds = { west: -8490, east: 3460, south: -1830, north: 2950 };
export function nearestChapter(x: number, z: number) {
  let index = 0;
  for (let i = 1; i < story.length; i++)
    if (distance(x, z, places[i]) < distance(x, z, places[index])) index = i;
  return index + 1;
}
