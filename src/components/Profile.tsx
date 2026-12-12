"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const time = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
export function Oakland() {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () => setClock(time.format(new Date()));
    tick();
    const interval = window.setInterval(tick, 15000);
    return () => window.clearInterval(interval);
  }, []);
  return (
    <div className="location micro">
      <span className="signal" />
      Oakland, CA {clock && <span> &nbsp;·&nbsp; {clock}</span>}
    </div>
  );
}

const photos = [
  ["/tony-plasencia-2026-11.jpg", "Tony Plasencia"],
  ["/panel.jpg", "Tony speaking on a panel"],
];
export function Portrait() {
  const [photo, setPhoto] = useState(0);
  return (
    <button
      className="portrait"
      aria-label={"Show next portrait. Currently showing " + photos[photo][1]}
      onClick={() => setPhoto(1 - photo)}
    >
      {photos.map(([src, alt], index) => (
        <span
          className="print"
          key={src}
          data-current={photo === index}
          aria-hidden={photo !== index}
        >
          <Image
            src={src}
            alt={alt}
            width={400}
            height={400}
            unoptimized
            loading="eager"
          />
        </span>
      ))}
      <span className="photo-next" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          width="20"
          height="20"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12h15m-6-6 6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}
