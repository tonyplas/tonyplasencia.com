"use client";

import { createContext, useContext, useState } from "react";
import { Oakland } from "./Profile";

const Light = createContext({ night: false, toggle: () => {} });

// One shared sky, including when moving between the homepage and an essay.
export function LightProvider({ children }: { children: React.ReactNode }) {
  const [night, setNight] = useState(false);
  return (
    <Light.Provider value={{ night, toggle: () => setNight((n) => !n) }}>
      <div className="site" data-night={night}>
        {children}
      </div>
    </Light.Provider>
  );
}

export function LightSwitch() {
  const { night, toggle } = useContext(Light);
  const title = night ? "Switch to day mode" : "Switch to night mode";
  return (
    <button
      className="light-switch"
      title={title}
      aria-label={title}
      onClick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {night ? (
          <>
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5" />
          </>
        ) : (
          <path d="M21 13.2A9.1 9.1 0 0 1 10.8 3 9.1 9.1 0 1 0 21 13.2Z" />
        )}
      </svg>
    </button>
  );
}

export default function SkySwitch({
  children,
  terminal,
}: {
  children: React.ReactNode;
  terminal: boolean;
}) {
  const { night, toggle } = useContext(Light);
  const [still, setStill] = useState(false);
  const title = night
    ? "Switch Oakland to golden hour"
    : "Switch Oakland to night";
  return (
    <div className="panorama" data-still={still}>
      {terminal ? (
        <>
          <div
            className="panoptic-city"
            role="img"
            aria-label="Seven drones cast moving pools of light over an imagined Oakland waterfront."
          >
            {children}
          </div>
          <div className="wrap city-caption">
            <span>Panopticon</span>
            <Oakland />
          </div>
        </>
      ) : (
        <button
          className="sky-switch"
          aria-label={title}
          title={title}
          onClick={toggle}
        >
          {children}
        </button>
      )}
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
