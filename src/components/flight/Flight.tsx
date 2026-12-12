"use client";
import { useReader, ReadingLink } from "@/components/Reading";
import Link from "next/link";
import { signs } from "./signage";
import { Chart, ink } from "./Chart";
import { places, type Listings } from "./places";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/lib/chapters";
import { route, last } from "./route";
import { guided } from "./guided";
import { pilot, atStart } from "./pilot";
import styles from "./Flight.module.css";

function Play({ pause = false }: { pause?: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={pause ? "M3 2h3v12H3zm7 0h3v12h-3z" : "M3 1.4 14 8 3 14.6Z"} />
    </svg>
  );
}
function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      style={back ? { transform: "rotate(180deg)" } : undefined}
    >
      <path d="M2 10h15m-6-6 6 6-6 6" />
    </svg>
  );
}
export default function Flight({ listings }: { listings: Listings }) {
  const read = useReader();
  const air = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const controls = useRef<ReturnType<typeof pilot>>(undefined);
  const [state, update] = useState(atStart);
  const [available, setAvailable] = useState(true);
  const { stop, auto, manual, paused, reduced, map, near, headingTo, visited } =
    state;
  const site = places[near];
  const position = state.position;
  const opening = stop === 0;
  const chapter = route[stop];
  const scene = manual && site && !site.stop ? "roof" + near : String(stop);
  const pov = available && state.pov;

  useEffect(() => {
    if (!rail.current || !air.current) return;
    if (!available && film.current) {
      controls.current = guided(film.current, rail.current, update);
      return () => controls.current?.dispose();
    }
    const fallback = () => setAvailable(false);
    try {
      controls.current = pilot(air.current, rail.current, update, fallback);
    } catch {
      fallback();
    }
    return () => controls.current?.dispose();
  }, [available]);

  const jump = (position: number) => controls.current?.fly(position);
  return (
    <section
      id="flight"
      className={styles.flight}
      aria-label="Fly through Tony’s story"
      data-opening={opening || manual}
      data-free={manual}
      data-map={map}
      data-pov={pov}
      data-live={available}
      data-reduced={reduced}
    >
      <canvas
        hidden={!available}
        className={styles.sky}
        ref={air}
        tabIndex={reduced ? -1 : 0}
        aria-label="A drone flying over an imagined Oakland at dusk"
        aria-describedby="controls-help"
      />
      {!available && (
        <>
          <picture className={styles.still} key={scene}>
            {!manual && (
              <source
                media="(max-aspect-ratio: 3/4)"
                srcSet={"/flight/phone" + stop + ".webp"}
              />
            )}
            <img src={"/flight/" + scene + ".webp"} alt="" />
          </picture>
          <video
            ref={film}
            hidden={!opening || manual}
            muted
            playsInline
            className={styles.recording}
            poster="/flight/0.webp"
            src="/flight/bridge.mp4"
            aria-label="Flying across the Bay Bridge into Oakland"
          />
        </>
      )}
      <div className={styles.shade} />
      <div
        className={styles.viewfinder}
        aria-hidden="true"
        hidden={!pov || map}
      >
        <span data-camera />
        <svg
          width="76"
          height="48"
          viewBox="0 0 76 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M12 1H1V12M64 1h11v11M1 36v11h11M75 36v11H64M33 24h10M38 19v10" />
        </svg>
      </div>
      <div
        className={styles.markers}
        hidden={!available || !manual || map || headingTo >= 0 || reduced}
      >
        {places.map((p, i) => (
          <button
            data-pin={p.id}
            style={ink(p.kind)}
            key={p.id}
            className={styles.pin}
            aria-label={"Approach " + p.short}
            onClick={() => controls.current?.go(i)}
          >
            <b>{p.short}</b>
            <small />
          </button>
        ))}
      </div>
      <div className={styles.top}>
        <div className={styles.callsign}>
          <i />
          {map
            ? "City map"
            : manual
              ? available
                ? "Free flight"
                : "Oakland"
              : "Panopticon"}{" "}
          <span className={styles.locale}>
            <span>/</span>{" "}
            {manual || map
              ? visited.length + " of " + places.length
              : "Oakland, CA"}
          </span>
        </div>
        <div className={styles.utility}>
          {available && !map && (
            <button
              className={styles.camera}
              title="Drone camera (V)"
              aria-label="Drone camera"
              aria-pressed={pov}
              onClick={() => controls.current?.switchView()}
            >
              POV
            </button>
          )}
          <button
            className={styles.mapBtn}
            onClick={() => controls.current?.setMap(!map)}
            aria-expanded={map}
          >
            {map ? "Close ×" : "Map"}
          </button>
          {!reduced &&
            !map &&
            (available
              ? manual || opening || !auto || stop === last
              : opening && !manual) && (
              <button
                className={styles.pause}
                aria-label={paused ? "Resume flight" : "Pause flight"}
                title={paused ? "Resume flight" : "Pause flight"}
                onClick={() => controls.current?.togglePause()}
              >
                <Play pause={!paused} />
              </button>
            )}
          <a className={styles.skip} href="#terminal">
            Terminal <span>↓</span>
          </a>
        </div>
      </div>
      {map && (
        <Chart
          {...position}
          visited={visited}
          listings={listings}
          reduced={reduced || !available}
          go={(i) => controls.current?.go(i)}
        />
      )}
      <button
        hidden={!available || !manual || map}
        className={styles.scope}
        onClick={() => controls.current?.setMap(true)}
        aria-label="Open city map"
      >
        <canvas data-radar width="216" height="216" />
        <span data-altitude />
      </button>
      <div className={styles.lower}>
        <div hidden={map || !manual} className={styles.freePanel}>
          <div aria-live="polite">
            {site ? (
              <div
                key={site.id}
                style={ink(site.kind)}
                className={styles.arrival}
              >
                <div className={styles.kind}>
                  {site.kind}{" "}
                  {site.stop ? " / " + chapters[site.stop - 1].year : ""}{" "}
                  <span>· Discovered</span>
                </div>
                <button
                  aria-label="Dismiss discovery"
                  className={styles.dismiss}
                  onClick={() => controls.current?.closeCard()}
                >
                  ×
                </button>
                <h2>{listings[site.id]?.title ?? site.title}</h2>
                <p>{listings[site.id]?.blurb ?? site.blurb}</p>
                {site.stop ? (
                  <button
                    className={styles.enter}
                    onClick={() => jump(site.stop)}
                  >
                    Join story tour →
                  </button>
                ) : (
                  <Link
                    className={styles.enter}
                    onNavigate={(e) => {
                      controls.current?.remember();
                      if (site.kind === "Essay") {
                        e.preventDefault();
                        read(site.href + "#from-city");
                      }
                    }}
                    href={site.href + "#from-city"}
                  >
                    {site.kind === "Essay" ? "Read essay" : "Try project"} ↗
                  </Link>
                )}
              </div>
            ) : (
              <div className={styles.advice}>
                {headingTo >= 0 ? (
                  <button onClick={() => controls.current?.takeControl()}>
                    Flying to {places[headingTo].short} &nbsp; ×
                  </button>
                ) : paused ? (
                  <button onClick={() => controls.current?.togglePause()}>
                    Resume flight ▶
                  </button>
                ) : (
                  <>
                    <strong>Fly up to a rooftop</strong>
                    <span>Drag to steer or tap a marker.</span>
                  </>
                )}
              </div>
            )}
          </div>
          <div className={styles.controls} hidden={reduced || !available}>
            <div
              data-stick
              className={styles.stick}
              aria-label="Drag to turn and fly"
            >
              <i data-knob />
            </div>
            <div className={styles.keyGuide}>
              W S · Fly &nbsp; A D · Turn
              <br />Q E · Slide &nbsp; R F · Height
            </div>
            <div className={styles.lift}>
              {[1, -1].map((direction) => (
                <button
                  key={direction}
                  aria-label={direction === 1 ? "Climb" : "Descend"}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    controls.current?.changeAltitude(direction);
                  }}
                  onLostPointerCapture={() =>
                    controls.current?.changeAltitude(0)
                  }
                  onClick={(e) => {
                    if (!e.detail) {
                      controls.current?.changeAltitude(direction);
                      setTimeout(
                        () => controls.current?.changeAltitude(0),
                        190,
                      );
                    }
                  }}
                >
                  {direction === 1 ? "+" : "−"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div hidden={map || manual}>
          <div className={styles.words} aria-live="polite" aria-atomic="true">
            {opening ? (
              <div key="intro" className={styles.intro}>
                <h2>
                  <span>Tony</span> Plasencia
                </h2>
                <p>Head of GTM at MoonPay Labs</p>
              </div>
            ) : (
              <div key={stop} className={styles.chapter}>
                <div className={styles.meta}>
                  <span
                    className={styles.brand}
                    data-mark={signs[stop - 1].key}
                    style={{
                      backgroundColor: signs[stop - 1].paper,
                      backgroundImage:
                        "url(/marks/" + signs[stop - 1].key + ".svg)",
                    }}
                    aria-hidden="true"
                  />
                  {chapters[stop - 1].year} &nbsp;·&nbsp;{" "}
                  {signs[stop - 1].district}
                </div>
                <h2>{chapter.title}</h2>
                <p>{chapter.text}</p>
              </div>
            )}
          </div>
          <div className={styles.row}>
            <div className={styles.actions}>
              {opening ? (
                <>
                  {!reduced && available && (
                    <button
                      className={styles.launch}
                      onClick={() => controls.current?.takeControl()}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="17"
                        height="17"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="m21 3-6 18-4-8-8-4Z" />
                      </svg>
                      Free flight
                    </button>
                  )}
                  <button
                    className={
                      reduced || !available ? styles.launch : styles.action
                    }
                    onClick={() => controls.current?.fly(1, true)}
                  >
                    <Play />
                    {reduced ? "Read my story" : "My story"}
                  </button>
                  {!available && (
                    <ReadingLink className={styles.action} href="#essays">
                      Essays ↓
                    </ReadingLink>
                  )}
                </>
              ) : (
                <>
                  <button
                    className={styles.step}
                    aria-label="Previous stop"
                    onClick={() => jump(stop - 1)}
                  >
                    <Arrow back />
                  </button>
                  {!reduced && available && (
                    <button
                      className={styles.action}
                      onClick={() => controls.current?.takeControl()}
                    >
                      Free flight
                    </button>
                  )}
                  {!available && stop !== last && (
                    <ReadingLink className={styles.action} href="#essays">
                      Essays ↓
                    </ReadingLink>
                  )}
                  {stop === last ? (
                    <>
                      <button
                        className={styles.action}
                        onClick={() => controls.current?.fly(0, false, true)}
                      >
                        Restart
                      </button>
                      <ReadingLink className={styles.launch} href="#essays">
                        Essays ↓
                      </ReadingLink>
                    </>
                  ) : (
                    <>
                      {!reduced && (
                        <button
                          className={styles.action}
                          onClick={() => controls.current?.assist()}
                        >
                          <Play pause={auto && !paused} />
                          {paused
                            ? "Resume"
                            : auto
                              ? "Pause tour"
                              : "Autopilot"}
                        </button>
                      )}
                      <button
                        className={styles.step}
                        aria-label="Next stop"
                        onClick={() => jump(stop + 1)}
                      >
                        <Arrow />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
            {available && !reduced && (
              <div className={styles.hints}>
                <div className={styles.keys} aria-hidden="true">
                  <kbd>←</kbd>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd>
                  <kbd>→</kbd>
                </div>
                <span>
                  {paused
                    ? "Paused"
                    : manual
                      ? "Manual flight"
                      : auto
                        ? "Autopilot"
                        : "Drag up to fly"}
                </span>
              </div>
            )}
          </div>
        </div>
        <div
          className={styles.rail}
          role="group"
          aria-label="Select a chapter"
          ref={rail}
        >
          {route.map(({ title }, i) => (
            <button
              key={title}
              className={styles.station}
              data-past={i <= stop}
              onClick={() => jump(i)}
              aria-current={i === stop ? "step" : undefined}
              title={title}
              aria-label={
                i === 0
                  ? "Return to the bridge"
                  : "Fly to " + title + ", " + chapters[i - 1].year
              }
            >
              <span>{i ? chapters[i - 1].year : "Start"}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" id="controls-help">
        Drag up to advance or down to reverse. Drag sideways to turn. Use WASD
        or arrow keys to fly, Q and E to slide, R and F to change altitude, and
        V for the drone camera and M for the map. Select a year to visit a
        chapter. Use space to pause or Escape for the terminal.
      </p>
    </section>
  );
}
