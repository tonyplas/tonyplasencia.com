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
      Oakland, CA {clock && <span> / &nbsp;{clock}</span>}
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
      aria-label="Show next portrait"
      onClick={() => setPhoto(1 - photo)}
    >
      <Image
        src={photos[photo][0]}
        alt={photos[photo][1]}
        width={400}
        height={400}
        unoptimized
      />
      <span className="frame" aria-hidden="true" />
      <span className="photo-num" aria-live="polite">
        0{photo + 1} / 02 &nbsp; →
      </span>
    </button>
  );
}
