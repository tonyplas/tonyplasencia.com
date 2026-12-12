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

function Postmark() {
  return (
    <svg
      viewBox="0 0 187 110"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="postmark"
      aria-hidden="true"
    >
      <defs>
        <path id="top-arc" d="M92 55a40 40 0 0 1 80 0" />
        <path id="bottom-arc" d="M86 55a46 46 0 0 0 92 0" />
      </defs>
      {[34, 44, 54, 64, 74].map((y) => (
        <path d={"M2 " + y + "c28 -13 49 13 78 0"} key={y} />
      ))}
      <circle cx="132" cy="55" r="51" strokeWidth="2.4" />
      <circle cx="132" cy="55" r="35" />
      <text
        stroke="none"
        fill="currentColor"
        fontSize="12"
        fontWeight="670"
        letterSpacing="3"
      >
        <textPath href="#top-arc" startOffset="50%" textAnchor="middle">
          OAKLAND
        </textPath>
        <textPath href="#bottom-arc" startOffset="50%" textAnchor="middle">
          CALIFORNIA
        </textPath>
      </text>
      <g fill="currentColor">
        <circle cx="89" cy="55" r="1.6" />
        <circle cx="175" cy="55" r="1.6" />
      </g>
      <g strokeLinecap="round">
        <path d="M104 61h56M116 69V43h3v26m26 0V43h3v26M102 58Q114 52 116 44M119 44q13 26 26 0M148 44q3 9 14 14M109 70h46m-40 4h34m-26 4h18" />
        <path
          d="M123 51v10m4-6v6m5-4v4m5-6v6m4-10v10m-29-10v10m39-10v10"
          strokeWidth="1"
        />
        <circle cx="132" cy="39" r="6" fill="currentColor" />
      </g>
    </svg>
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
      <Postmark />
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
