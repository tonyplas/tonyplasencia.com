import { useState, type CSSProperties } from "react";
import { clamp } from "./route";
import {
  landmarks,
  colors,
  places,
  distance,
  type Kind,
  type Listings,
} from "./places";
import Image from "next/image";
import Link from "next/link";
import { Emblem } from "@/components/Reading";
import { chapters } from "@/lib/chapters";
import { artFor, poster } from "@/lib/districts";
import styles from "./Flight.module.css";

// Match the local metre bounds of the north-up Oakland street raster.
const sx = (x: number) => ((x + 8600) * 700) / 12260;
const sy = (z: number) => ((3080 - z) * 292) / 5114;
const line = places
  .slice(0, 6)
  .map((p) => sx(p.x) + "," + sy(p.z))
  .join(" ");
export function ink(kind: Kind) {
  return { "--ink": colors[kind] } as CSSProperties;
}
// Alternate the shelves in All. The individual filters keep their own order.
const shelves = (["Project", "Essay", "Gym", "Story"] as const).map((kind) =>
  places.flatMap((p, i) => (p.kind === kind ? [i] : [])),
);
const discovery = Array.from(
  { length: Math.max(...shelves.map((s) => s.length)) },
  (_, i) => shelves.flatMap((s) => s.slice(i, i + 1)),
).flat();
const label = (kind: Kind) => (kind === "Gym" ? "Jiu-jitsu" : kind);

export function Chart({
  directory = false,
  initial,
  near,
  enter,
  visited,
  go,
  x,
  z,
  yaw,
  listings,
  reduced,
}: {
  directory?: boolean;
  initial: Kind | "All";
  near: number;
  enter: (i: number) => void;
  visited: number[];
  go: (n: number) => void;
  x: number;
  z: number;
  yaw: number;
  listings: Listings;
  reduced: boolean;
}) {
  const [filter, setFilter] = useState<Kind | "All">(initial);
  const nearby = places
    .map((p, i) => ({
      p,
      i,
      d: directory ? discovery.indexOf(i) : Math.round(distance(x, z, p)),
    }))
    .sort((a, b) => a.d - b.d);
  const [choice, choose] = useState(
    initial === "All" && near >= 0
      ? near
      : nearby.find(({ p }) => initial === "All" || p.kind === initial)!.i,
  );
  const current = places[choice];
  const title = listings[current.id]?.title ?? current.title;
  const art = current.stop
    ? "/town/" + current.stop + ".webp"
    : poster(artFor(current.id));
  const action =
    current.id === "dads-shop"
      ? "Try"
      : current.kind === "Essay"
        ? "Read"
        : current.kind === "Gym"
          ? "Enter"
          : "Open";
  const [zoom, setZoom] = useState(0);
  const scale = [1, 3.7, 11][zoom];
  const tx = clamp(350 - sx(current.x) * scale, 700 * (1 - scale), 0);
  const ty = clamp(146 - sy(current.z) * scale, 292 * (1 - scale), 0);
  const mx = (x: number) => sx(x) * scale + tx;
  const my = (z: number) => sy(z) * scale + ty;
  const visible = nearby.filter(
    ({ p }) => filter === "All" || p.kind === filter,
  );
  const groups = new Map<number, number>();
  for (const { i, p } of [...visible].sort(
    (a, b) => Number(b.i === choice) - Number(a.i === choice),
  )) {
    const leader = [...groups.keys()].find(
      (j) =>
        zoom !== 2 &&
        Math.hypot(mx(places[j].x) - mx(p.x), my(places[j].z) - my(p.z)) < 44,
    );
    if (leader === undefined) groups.set(i, 1);
    else groups.set(leader, groups.get(leader)! + 1);
  }
  return (
    <div className={styles.chart} role="region" aria-label="City map">
      <div className={styles.atlas}>
        <div className={styles.postcard} style={ink(current.kind)}>
          <Image key={art} unoptimized src={art} alt="" fill loading="eager" />
          <span>
            {label(current.kind)} · {landmarks[choice]}
          </span>
          <div key={current.id}>
            <strong>{title}</strong>
            <p>{listings[current.id]?.blurb ?? current.blurb}</p>
          </div>
        </div>
        <div className={styles.paper}>
          <svg
            viewBox="0 0 700 292"
            aria-label="Oakland from the Bay Bridge to Lake Merritt, north up"
            role="img"
          >
            <g transform={`translate(${tx} ${ty}) scale(${scale})`}>
              <image
                href="/oak/index.webp"
                width="700"
                height="292"
                preserveAspectRatio="none"
              />
              {(filter === "All" || filter === "Story") && (
                <polyline
                  points={line}
                  fill="none"
                  stroke="#9bffde"
                  strokeOpacity=".65"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </g>
            <g fontSize="13" fill="#abdad2" letterSpacing="2">
              {!zoom && (
                <>
                  <text x="36" y="37">
                    BAY BRIDGE
                  </text>
                  <text x="205" y="162">
                    PORT OF OAKLAND
                  </text>
                  <text x="270" y="257">
                    ALAMEDA
                  </text>
                  <text x="582" y="123">
                    MERRITT
                  </text>
                </>
              )}
              <text x="666" y="44">
                N
              </text>
              <path
                d="M671 27V9l-5 10m5-10 5 10"
                stroke="currentColor"
                fill="none"
              />
            </g>
            {!directory && (
              <g
                transform={`translate(${mx(x)} ${my(z)}) rotate(${(yaw * 180) / Math.PI})`}
              >
                <circle r="19" fill="#defbed23" />
                <path d="M0 -12 7 9 0 5 -7 9Z" fill="white" stroke="#061010" />
              </g>
            )}
          </svg>
          {places.map(
            (p, i) =>
              (filter === "All" || p.kind === filter) && (
                <button
                  key={p.id}
                  hidden={
                    !groups.has(i) ||
                    mx(p.x) < 0 ||
                    mx(p.x) > 700 ||
                    my(p.z) < 0 ||
                    my(p.z) > 292
                  }
                  style={{
                    ...ink(p.kind),
                    left: mx(p.x) / 7 + "%",
                    top: my(p.z) / 2.92 + "%",
                  }}
                  className={styles.dot}
                  data-kind={p.kind}
                  aria-pressed={choice === i}
                  aria-label={
                    (groups.get(i) ?? 0) > 1
                      ? "Zoom to " +
                        groups.get(i) +
                        " destinations near " +
                        landmarks[i]
                      : "Select " + p.short
                  }
                  onClick={() => {
                    choose(i);
                    if ((groups.get(i) ?? 0) > 1)
                      setZoom(Math.min(2, zoom + 1));
                  }}
                >
                  {(groups.get(i) ?? 0) > 1 ? (
                    <strong>{groups.get(i)}</strong>
                  ) : (
                    <b />
                  )}
                </button>
              ),
          )}
          <button
            className={styles.zoom}
            aria-label={zoom ? "Show all of Oakland" : "Zoom to selection"}
            onClick={() => setZoom(zoom ? 0 : 1)}
          >
            {zoom ? "−" : "+"}
          </button>
        </div>
      </div>
      <div className={styles.legend}>
        {(["All", "Story", "Essay", "Project", "Gym"] as const).map((k) => (
          <button
            style={k === "All" ? {} : ink(k)}
            key={k}
            aria-pressed={k === filter}
            onClick={() => {
              setFilter(k);
              setZoom(0);
              if (k !== "All" && k !== current.kind)
                choose(nearby.find(({ p }) => p.kind === k)!.i);
            }}
          >
            {k === "All" || k === "Story"
              ? k
              : k === "Gym"
                ? label(k)
                : k + "s"}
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
            <span className={styles.seal}>
              {visited.includes(i) ? (
                <span aria-label="Visited">✓</span>
              ) : p.stop ? (
                chapters[p.stop - 1].year
              ) : (
                <Emblem slug={p.id} />
              )}
            </span>
            <b>
              {p.id === "dads-shop"
                ? "Dad’s Shop · Dad Test"
                : (listings[p.id]?.title ?? p.title)}
              <small>{landmarks[i]}</small>
            </b>
            <small>
              {directory
                ? label(p.kind)
                : d >= 1000
                  ? (d / 1000).toFixed(1) + " km"
                  : d + " m"}
            </small>
          </button>
        ))}
      </div>
      <div className={styles.selected} style={ink(current.kind)}>
        <Image
          className={styles.mapPreview}
          unoptimized
          src={art}
          alt=""
          width={92}
          height={52}
        />
        <div aria-live="polite">
          <small>
            {label(current.kind)} · {landmarks[choice]}
          </small>
          <strong>{title}</strong>
        </div>
        {current.href && (
          <Link
            aria-label={action + " " + title}
            href={current.href + "#from-city"}
            onNavigate={(event) => {
              event.preventDefault();
              enter(choice);
            }}
          >
            {action} ↗
          </Link>
        )}
        <button onClick={() => go(choice)}>
          {reduced ? "Land here" : "Fly here"}
          <svg
            width="14"
            height="14"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 9 18 2l-7 16-2-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
