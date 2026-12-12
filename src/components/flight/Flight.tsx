"use client";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/lib/chapters";
import { route, last } from "./route";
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
export default function Flight() {
  const air = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const controls = useRef<ReturnType<typeof pilot>>(undefined);
  const [state, update] = useState(atStart);
  const [available, setAvailable] = useState(true);
  const { stop, auto, manual, paused, reduced } = state;
  const opening = stop === 0;
  const chapter = route[stop];

  useEffect(() => {
    if (!air.current || !rail.current || !available) return;
    const fallback = () => setAvailable(false);
    try {
      controls.current = pilot(air.current, rail.current, update, fallback);
    } catch {
      fallback();
    }
    return () => controls.current?.dispose();
  }, [available]);

  if (!available) return null;
  const jump = (position: number) => controls.current?.fly(position);
  return (
    <section
      id="flight"
      className={styles.flight}
      aria-label="Fly through Tony’s story"
      data-opening={opening}
      data-reduced={reduced}
    >
      <canvas
        className={styles.sky}
        ref={air}
        tabIndex={reduced ? -1 : 0}
        aria-label="A drone flying over an imagined Oakland at night"
        aria-describedby="controls-help"
      />
      <div className={styles.shade} />
      <div className={styles.top}>
        <div className={styles.callsign}>
          <i />
          Panopticon <span>/</span> Oakland, CA
        </div>
        <div className={styles.utility}>
          {!reduced && (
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
      <div className={styles.lower}>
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
                0{stop} / 06 &nbsp;·&nbsp; {chapters[stop - 1].year}
              </div>
              <h2>{chapter.title}</h2>
              <p>{chapter.text}</p>
            </div>
          )}
        </div>
        <div className={styles.row}>
          <div className={styles.actions}>
            {opening ? (
              <button
                className={styles.launch}
                onClick={() => controls.current?.fly(1, true)}
              >
                <Play />
                {reduced ? "Read my story" : "Fly my story"}
              </button>
            ) : (
              <>
                <button
                  className={styles.step}
                  aria-label="Previous stop"
                  onClick={() => jump(stop - 1)}
                >
                  <Arrow back />
                </button>
                {stop === last ? (
                  <>
                    <button
                      className={styles.action}
                      onClick={() => controls.current?.fly(0, false, true)}
                    >
                      Restart
                    </button>
                    <a className={styles.launch} href="#essays">
                      Essays ↓
                    </a>
                  </>
                ) : (
                  <>
                    {!reduced && (
                      <button
                        className={styles.action}
                        onClick={() => controls.current?.assist()}
                      >
                        <Play pause={auto && !paused} />
                        {paused ? "Resume" : auto ? "Pause tour" : "Autopilot"}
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
          {!reduced && (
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
        Drag up to advance or down to reverse. Drag sideways to bank. Arrow keys
        and WASD also work. Select a year to visit a chapter. Use space to pause
        or Escape for the terminal.
      </p>
    </section>
  );
}
