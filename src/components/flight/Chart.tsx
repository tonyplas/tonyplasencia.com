import { useState, type CSSProperties } from "react";
import { avenue } from "./route";
import { colors, places, distance, type Kind, type Listings } from "./places";
import styles from "./Flight.module.css";

const sx = (z: number) => 26 + (z + 100) * 0.309,
  sy = (x: number) => 148 + x * 0.31;
const line = Array.from(
  { length: 97 },
  (_, i) => sx(i * 20) + "," + sy(avenue(i * 20)),
).join(" ");
export function ink(kind: Kind) {
  return { "--ink": colors[kind] } as CSSProperties;
}
export function Chart({
  visited,
  go,
  x,
  z,
  yaw,
  listings,
  reduced,
}: {
  visited: number[];
  go: (n: number) => void;
  x: number;
  z: number;
  yaw: number;
  listings: Listings;
  reduced: boolean;
}) {
  const [filter, setFilter] = useState<Kind | "All">("All");
  const nearby = places
    .map((p, i) => ({ p, i, d: Math.round(distance(x, z, p)) }))
    .sort((a, b) => a.d - b.d);
  const [choice, choose] = useState(nearby[0].i);
  const current = places[choice];
  const visible = nearby.filter(
    ({ p }) => filter === "All" || p.kind === filter,
  );
  return (
    <div className={styles.chart} role="region" aria-label="City map">
      <div className={styles.paper}>
        <svg
          viewBox="0 0 700 292"
          aria-label="Waterfront, central avenue and rooftops"
          role="img"
        >
          <defs>
            <pattern
              id="blocks"
              width="13"
              height="15"
              patternUnits="userSpaceOnUse"
            >
              <rect width="10" height="12" fill="#19443e" rx=".7" />
            </pattern>
          </defs>
          <path
            d="M38 80H120V97H179V69H45ZM40 219H121V202H179V238H40ZM179 23H380V50H398V94H450V54H470V23H644V270H470V228H452V202H395V246H380V270H179Z"
            fill="url(#blocks)"
            stroke="#36736a"
          />
          <path
            d="M583 113Q569 78 602 77Q621 54 651 92L640 124Q630 128 618 114T583 113"
            fill="#0e3438"
            stroke="#f4bd70"
            strokeDasharray="1 3"
            strokeWidth="2.2"
          />
          <g stroke="#346359" fill="none" strokeWidth="2">
            <path d="M48 139H180M48 157H180M91 130V164M151 130V164" />
            <polyline points={line} strokeWidth="9" stroke="#081c19" />
            <polyline points={line} stroke="#58877a" strokeDasharray="4 4" />
          </g>
          <g fontSize="15" fill="#86bcb1" letterSpacing="2">
            <text x="60" y="36">
              BAY BRIDGE
            </text>
            <text x="212" y="63">
              UPTOWN
            </text>
            <text x="487" y="245">
              DOWNTOWN
            </text>
            <text x="517" y="53">
              LAKE MERRITT
            </text>
            <text x="395" y="33">
              PORT
            </text>
            <text x="668" y="155">
              N
            </text>
            <path d="M659 132h26l-9-7" stroke="#83b3a4" fill="none" />
          </g>
          <g
            transform={`translate(${sx(z)} ${sy(x)}) rotate(${(yaw * 180) / Math.PI})`}
          >
            <circle r="19" fill="#defbed23" />
            <path d="M14 0L-10 10L-6 0L-10-10Z" fill="white" />
          </g>
        </svg>
        {places.map(
          (p, i) =>
            (filter === "All" || p.kind === filter) && (
              <button
                key={p.id}
                style={{
                  ...ink(p.kind),
                  left: sx(p.z) / 7 + "%",
                  top: sy(p.x) / 2.92 + "%",
                }}
                className={styles.dot}
                data-kind={p.kind}
                aria-pressed={choice === i}
                aria-label={"Select " + p.short}
                onClick={() => choose(i)}
              >
                <b />
              </button>
            ),
        )}
      </div>
      <div className={styles.legend}>
        {(["All", "Story", "Essay", "Project"] as const).map((k) => (
          <button
            style={k === "All" ? {} : ink(k)}
            key={k}
            aria-pressed={k === filter}
            onClick={() => {
              setFilter(k);
              if (k !== "All" && k !== current.kind)
                choose(nearby.find(({ p }) => p.kind === k)!.i);
            }}
          >
            {k === "All" ? "All" : k === "Story" ? "Story" : k + "s"}
          </button>
        ))}
      </div>
      <div className={styles.list} key={filter}>
        {visible.map(({ p, i, d }) => (
          <button
            key={p.id}
            style={ink(p.kind)}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
          >
            <span>
              {visited.includes(i)
                ? "✓"
                : p.kind === "Story"
                  ? "●"
                  : p.kind === "Essay"
                    ? "◆"
                    : "■"}
            </span>
            <b>{listings[p.id]?.title ?? p.title}</b>
            <small>{d} m</small>
          </button>
        ))}
      </div>
      <div className={styles.selected} style={ink(current.kind)}>
        <div>
          <small>
            {current.kind} · {visited.length} / {places.length} found
          </small>
          <strong>{listings[current.id]?.title ?? current.title}</strong>
        </div>
        <button onClick={() => go(choice)}>
          {reduced ? "Visit" : "Fly here"} ↗
        </button>
      </div>
    </div>
  );
}
