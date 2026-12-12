"use client";
import { ReadingLink } from "@/components/Reading";
import { useState } from "react";
import { Oakland } from "./Profile";

export default function Skyline({ children }: { children: React.ReactNode }) {
  const [still, setStill] = useState(false);
  return (
    <div className="panorama" data-still={still}>
      <div
        className="panoptic-city"
        role="img"
        aria-label="Seven drones cast moving pools of light over an imagined Oakland waterfront."
      >
        {children}
      </div>
      <div className="wrap city-caption">
        <ReadingLink className="to-essays" href="#essays">
          Panopticon <span aria-hidden="true">↓</span>
        </ReadingLink>
        <Oakland />
      </div>
      <button
        className="pause-sky"
        title={still ? "Resume animation" : "Pause animation"}
        aria-label={still ? "Resume animation" : "Pause animation"}
        onClick={() => setStill(!still)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          <path d={still ? "M4 2l10 6-10 6z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
        </svg>
      </button>
    </div>
  );
}
