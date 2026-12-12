import CityScene from "@/components/CityScene";
import Terminal from "./Terminal";
import "./panopticon.css";

export const metadata = {
  title: "Panopticon",
  description:
    "An interactive portrait of Oakland, with seven drones over the Bay. A terminal for exploring Tony Plasencia’s work, writing and interest in defense technology.",
  alternates: { canonical: "/panopticon" },
};

export default function Panopticon() {
  return (
    <div className="terminal">
      <Terminal />
      <CityScene terminal />
    </div>
  );
}
