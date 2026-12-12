"use client";

import { useState } from "react";

export default function SkySwitch({ children }: { children: React.ReactNode }) {
  const [golden, setGolden] = useState(false);
  const [still, setStill] = useState(false);
  const title = golden
    ? "Switch Oakland to night"
    : "Switch Oakland to golden hour";
  return (
    <div className="panorama" data-golden={golden} data-still={still}>
      <button
        className="sky-switch"
        aria-label={title}
        title={title}
        onClick={() => setGolden(!golden)}
      >
        {children}
        <span className="sky-hint">{golden ? "Night" : "Golden hour"} ↗</span>
      </button>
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
