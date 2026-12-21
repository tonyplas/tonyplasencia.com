// Locations in the city map are navigation pins. The illustrated covers
// on those pins are miniature sets, not claims about real offices.
export const districts = {
  "/blog": ["newsroom", "Tribune Tower", "Writing"],
  "/projects": ["port", "Port of Oakland", "Tony’s Lab"],
  "/resume": ["downtown", "Downtown Oakland", "Work"],
  "/one-more-roll": ["gym", "10th Planet Oakland", "One More Roll"],
  "/about": ["lake", "Lake Merritt", "Hey, I’m Tony."],
  "/links": ["airship", "San Francisco Bay", "Say hello."],
} as const;
export const editions: Record<string, string> = {
  "who-gets-to-search-yesterday": "watchtower",
  "what-nasa-bought": "launch",
  "the-last-ad-on-the-internet": "delivery",
  "globalization-without-geography": "ferry",
  "the-agency-layer": "departure",
  agency: "foundry",
  "conviction-and-adaptation": "pivot",
  "fueling-the-agent-engine": "engine",
  "thoughts-on-agents-jtbd-trading": "exchange",
};
export const projectSets: Record<string, string> = {
  "dads-shop": "garage",
  vela: "vela",
  cascade: "cascade",
  playbook: "playbook",
  "call-your-clanker": "phone",
  "character-studio": "studio",
  "ad-video-pipeline": "cinema",
};
export const artFor = (slug: string) =>
  slug === "one-more-roll" ? "gym" : (editions[slug] ?? projectSets[slug]);
export const poster = (set: string) => "/oakland/" + set + ".jpg";
export function share(set: string, title: string) {
  const images = [
    {
      url: poster(set),
      width: 1200,
      height: 630,
      alt: title + " · Oakland in miniature",
    },
  ];
  return {
    openGraph: { title, images },
    twitter: {
      card: "summary_large_image" as const,
      creator: "@tonyplasencia3",
      title,
      images,
    },
  };
}
