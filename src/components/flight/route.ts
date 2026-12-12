import { chapters } from "@/lib/chapters";

// Distances along an imagined trip across the bay. Buildings, camera and
// navigation use the same coordinate system, including in manual flight.
export const route = [
  { at: 0, title: "Tony Plasencia", text: "" },
  {
    at: 255,
    title: chapters[0].company,
    text: "At 18, I helped people in San Francisco sign up to drive. They already had a car and a free afternoon. What changed was that they could find someone who needed a ride.",
  },
  {
    at: 550,
    title: chapters[1].company,
    text: "I helped launch Oakland and San Jose. Working with restaurants taught me to see both sides of the lunch rush. You get to skip the line. The cook still has to make every sandwich in it.",
  },
  {
    at: 850,
    title: chapters[2].company,
    text: "Selling home services got me thinking about who else cared if a roof leaked. I started talking to insurers about helping homeowners fix things before they broke.",
  },
  {
    at: 1150,
    title: chapters[3].company,
    text: "My cofounder and I built an API so developers could create and send digital assets on Solana. We’d made it easy for anyone who could code. What about everyone else?",
  },
  {
    at: 1460,
    title: chapters[4].company,
    text: "We built Griffain so you could type “Swap my SOL for USDC” and have an agent do it. Once that worked, I got interested in when it should stop and ask you first.",
  },
  {
    at: 1780,
    title: chapters[5].company,
    text: "Today I’m Head of GTM at MoonPay Labs, giving agents access to the operating system for value movement. I want an agent that knows the difference between “Find me a flight” and “Book it.”",
  },
];
export const last = route.length - 1;
export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));
export function smooth(v: number) {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
}
export function avenue(z: number) {
  return (
    46 * Math.sin((z - 375) / 110) * smooth((z - 375) / 235) +
    34 * Math.sin((z - 370) / 65) * smooth((z - 465) / 390)
  );
}
export function altitude(z: number) {
  return (
    52 -
    15 * smooth((z - 30) / 220) +
    11 * smooth((z - 285) / 140) -
    18 * smooth((z - 420) / 132) +
    26 * smooth((z - 590) / 182) -
    19 * smooth((z - 840) / 230) +
    50 * smooth((z - 1130) / 280) +
    23 * smooth((z - 1510) / 260)
  );
}
export type Pose = {
  z: number;
  time: number;
  turn: number;
  speed: number;
  pov?: boolean;
  x: number;
  lift: number;
  free?: { x: number; y: number; yaw: number; pitch: number };
};
