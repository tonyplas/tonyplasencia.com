"use client";
import { useRadio } from "@/components/MusicDock";
import Ambient from "./Ambient";
import Terminal from "@/components/Terminal";
import CityScene from "@/components/CityScene";
import { survey } from "./avenues";
import { landmarks, nearestChapter } from "./places";
import { useReader, ReadingLink } from "@/components/Reading";
import Link from "next/link";
import { signs } from "./signage";
import { Chart, ink } from "./Chart";
import { places, type Listings } from "./places";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { chapters } from "@/lib/chapters";
import { route, last } from "./route";
import { guided } from "./guided";
import { clearDeparture } from "./CityBack";
import { artFor } from "@/lib/districts";
import { Still } from "@/components/Miniature";
import { pilot, atStart, resumeKey } from "./pilot";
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
  const { open } = useRadio();
  const radio = useEffectEvent(() => open());
  const [channel, filter] = useState<"All" | "Essay" | "Project">("All");
  function explore(kind: "All" | "Essay" | "Project") {
    filter(kind);
    command((api) => api.setMap(true));
  }
  const shell = useRef<HTMLDialogElement>(null);
  const resumeFlight = useRef(false);
  const [loaded, ready] = useState(false);
  const air = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const controls = useRef<ReturnType<typeof pilot>>(undefined);
  const pending = useRef<
    ((api: NonNullable<ReturnType<typeof pilot>>) => void) | null
  >(null);
  function command(action: NonNullable<typeof pending.current>) {
    if (controls.current) action(controls.current);
    else pending.current = action;
  }
  const [state, update] = useState(atStart);
  const changeView = useEffectEvent((mini: boolean) => {
    if (state.miniature !== mini) controls.current?.switchScene();
  });
  const [available, setAvailable] = useState(true);
  const { stop, auto, manual, paused, reduced, map, near, headingTo, visited } =
    state;
  const site = places[near];
  const cover = site && artFor(site.id);
  const position = state.position;
  const opening = stop === 0;
  const daytime = state.miniature && !manual;
  const chapter = route[stop];
  const scene = manual && site && !site.stop ? "roof" + near : String(stop);
  const pov = available && state.pov;

  function openTerminal() {
    const el = shell.current;
    if (!el || el.open) return;
    resumeFlight.current = !!controls.current && !paused && !reduced;
    if (resumeFlight.current) controls.current?.togglePause();
    el.showModal();
  }
  useEffect(() => {
    if (!rail.current || !air.current) return;
    clearDeparture();
    function drain() {
      const api = controls.current;
      if (!api) return;
      pending.current?.(api);
      pending.current = null;
      if (shell.current?.open) {
        api.togglePause();
        resumeFlight.current = true;
      }
    }
    if (!available && film.current) {
      controls.current = guided(film.current, rail.current, update);
      drain();
      return () => {
        controls.current?.dispose();
        controls.current = undefined;
      };
    }
    let active = true;
    // Keep the rooftop in view while a returning reader's GPU is warming up.
    if (location.hash === "#flight" || location.hash.startsWith("#visit-")) {
      try {
        const i = Number(sessionStorage.getItem(resumeKey));
        if (
          places[i] &&
          !places[i].stop &&
          (location.hash === "#flight" ||
            location.hash === "#visit-" + places[i].id)
        ) {
          queueMicrotask(() => {
            if (active)
              update({
                ...atStart,
                manual: true,
                near: i,
                stop: nearestChapter(places[i].x, places[i].z),
              });
          });
        }
      } catch {}
    }
    const fallback = () => {
      if (active) setAvailable(false);
    };
    const canvas = air.current,
      strip = rail.current;
    if (
      !canvas.getContext("webgl", {
        alpha: false,
        antialias: true,
        powerPreference: "low-power",
      })
    ) {
      queueMicrotask(fallback);
    } else {
      survey()
        .then((data) => {
          if (!active) return;
          controls.current = pilot(canvas, strip, update, fallback, data, () =>
            radio(),
          );
          if (controls.current) {
            drain();
            ready(true);
          }
        })
        .catch(fallback);
    }
    return () => {
      active = false;
      controls.current?.dispose();
      controls.current = undefined;
    };
  }, [available]);

  useEffect(() => {
    function legacy() {
      if (location.hash === "#panopticon") changeView(false);
      else if (location.hash === "#miniature") changeView(true);
      else if (location.hash === "#terminal")
        document.getElementById("terminal")?.click();
      else if (location.hash === "#essays") location.replace("/blog");
      else if (location.hash === "#story") controls.current?.fly(1, true);
      else if (location.hash.startsWith("#visit-")) {
        const id = location.hash.slice(7);
        const i = places.findIndex((p) => p.id === id);
        if (i >= 0 && controls.current) {
          let resume = false;
          try {
            resume = sessionStorage.getItem(resumeKey) === String(i);
            if (resume) sessionStorage.removeItem(resumeKey);
          } catch {}
          controls.current.go(i, resume);
        }
      }
    }
    if (loaded || !available) legacy();
    window.addEventListener("hashchange", legacy);
    return () => window.removeEventListener("hashchange", legacy);
  }, [loaded, available]);
  const jump = (position: number) => command((api) => api.fly(position));
  return (
    <>
      <section
        id="flight"
        className={styles.flight}
        aria-label="Fly through Tony’s story"
        data-opening={opening || manual}
        data-day={daytime}
        data-free={manual}
        data-map={map}
        data-pov={pov}
        data-live={available}
        data-reduced={reduced}
      >
        <h1 className="sr-only">
          Tony Plasencia · Head of GTM at MoonPay Labs
        </h1>
        {available && !loaded && (
          <div
            className={styles.poster}
            style={
              site && !daytime
                ? { backgroundImage: "url(/flight/" + scene + ".webp)" }
                : undefined
            }
            aria-hidden="true"
          />
        )}
        <canvas
          hidden={!available}
          style={{ opacity: loaded ? 1 : 0 }}
          className={styles.sky}
          ref={air}
          tabIndex={reduced ? -1 : 0}
          aria-label={
            daytime
              ? "Miniature Oakland. Choose a building or a year to explore Tony’s story."
              : "A drone flying over Oakland at dusk"
          }
          aria-describedby="controls-help"
        />
        {!available && (
          <>
            <picture
              className={styles.still}
              key={(daytime ? "day" : "night") + scene}
            >
              {!manual && (
                <source
                  media="(max-aspect-ratio: 3/4)"
                  srcSet={
                    (daytime ? "/town/phone" : "/flight/phone") + stop + ".webp"
                  }
                />
              )}
              <img
                src={(daytime ? "/town/" : "/flight/") + scene + ".webp"}
                alt=""
              />
            </picture>
            <video
              ref={film}
              hidden={!opening || manual || daytime}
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
          {map || manual ? (
            <div className={styles.callsign}>
              <i />
              {map ? "City map" : available ? "Free flight" : "Oakland"}{" "}
              <span className={styles.locale}>
                <span>/</span> {visited.length + " of " + places.length}
              </span>
            </div>
          ) : (
            <div
              className={styles.views}
              role="group"
              aria-label="Oakland view"
            >
              <button
                aria-label="Miniature Oakland"
                title="Miniature Oakland"
                aria-pressed={daytime}
                onClick={() => {
                  if (!daytime) command((api) => api.switchScene());
                }}
              >
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4" />
                </svg>
                <span>Miniature</span>
              </button>
              <button
                aria-label="Panopticon at dusk"
                title="Panopticon at dusk"
                aria-pressed={!daytime}
                onClick={() => {
                  if (daytime) command((api) => api.switchScene());
                }}
              >
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                >
                  <path d="M20.9 14A9.2 9.2 0 0 1 10 3a9.15 9.15 0 1 0 10.9 11Z" />
                </svg>
                <span>Panopticon</span>
              </button>
            </div>
          )}
          <div className={styles.utility}>
            {available && !daytime && !map && (manual || pov || !opening) && (
              <button
                className={styles.camera}
                title="Drone camera (V)"
                aria-label="Drone camera"
                aria-pressed={pov}
                onClick={() => command((api) => api.switchView())}
              >
                POV
              </button>
            )}
            <button
              className={styles.mapBtn}
              onClick={() =>
                map ? controls.current?.setMap(false) : explore("All")
              }
              aria-expanded={map}
            >
              {map ? "Close ×" : "Map"}
            </button>
            {!reduced &&
              !map &&
              (available || !daytime) &&
              (available
                ? manual || opening || !auto || stop === last
                : opening && !manual) && (
                <button
                  className={styles.pause}
                  aria-label={paused ? "Resume flight" : "Pause flight"}
                  title={paused ? "Resume flight" : "Pause flight"}
                  onClick={() => command((api) => api.togglePause())}
                >
                  <Play pause={!paused} />
                </button>
              )}
            <button
              className={styles.skip}
              id="terminal"
              aria-haspopup="dialog"
              onClick={openTerminal}
            >
              Terminal <span>›_</span>
            </button>
          </div>
        </div>
        {map && (
          <Chart
            initial={channel}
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
          onClick={() => explore("All")}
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
                    <span>· {landmarks[near]}</span>
                  </div>
                  <button
                    aria-label="Dismiss discovery"
                    className={styles.dismiss}
                    onClick={() => controls.current?.closeCard()}
                  >
                    ×
                  </button>
                  {cover && (
                    <span className="rooftop-shot">
                      <Still name={cover} />
                    </span>
                  )}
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
                        e.preventDefault();
                        read(site.href + "#from-city");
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
                    <button onClick={() => command((api) => api.takeControl())}>
                      Flying to {places[headingTo].short} &nbsp; ×
                    </button>
                  ) : paused ? (
                    <button onClick={() => command((api) => api.togglePause())}>
                      Resume flight ▶
                    </button>
                  ) : (
                    <>
                      <strong>Fly up to a rooftop</strong>
                      <span>Drag to steer or tap a marker.</span>
                      {stop <= 1 && (
                        <button
                          className={styles.firstTrip}
                          onClick={() => controls.current?.go(6)}
                        >
                          Fly to City Hall ↗
                        </button>
                      )}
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
                  <div className={styles.founder}>
                    Co-founder of Underdog Protocol and Griffain
                  </div>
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
                    {daytime
                      ? [
                          "Driver growth",
                          "Merchant growth",
                          "Home services",
                          "Co-founder",
                          "Co-founder",
                          "Head of GTM",
                        ][stop - 1]
                      : signs[stop - 1].district}
                  </div>
                  <h2>{chapter.title}</h2>
                  <p>{chapter.text}</p>
                  {(stop === 4 || stop === 5) && (
                    <ReadingLink
                      className={styles.pivot}
                      href={
                        "/blog/conviction-and-adaptation#from-story-" + stop
                      }
                    >
                      From Underdog to Griffain ↗
                    </ReadingLink>
                  )}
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
                        onClick={() => command((api) => api.takeControl())}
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
                      onClick={() => command((api) => api.fly(1, true))}
                    >
                      <Play />
                      {reduced ? "Read my story" : "My story"}
                    </button>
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
                        onClick={() => command((api) => api.takeControl())}
                      >
                        Free flight
                      </button>
                    )}
                    {!available && stop !== last && (
                      <ReadingLink className={styles.action} href="/blog">
                        Essays ↗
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
                        <ReadingLink className={styles.launch} href="/blog">
                          Essays ↗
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
                  <div
                    className={styles.keys}
                    hidden={daytime}
                    aria-hidden="true"
                  >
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
                          : daytime
                            ? "Pick a building or a year"
                            : "Drag up to fly"}
                  </span>
                </div>
              )}
            </div>
            {opening && (
              <div className={styles.shortcuts}>
                <button onClick={() => explore("Essay")}>
                  <i style={{ color: "#dfb6ff" }}>◆</i>{" "}
                  {places.filter((p) => p.kind === "Essay").length} essays ↗
                </button>
                <button onClick={() => explore("Project")}>
                  <i style={{ color: "#ffb76e" }}>■</i>{" "}
                  {places.filter((p) => p.kind === "Project").length} projects ↗
                </button>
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
                    ? daytime
                      ? "Return to miniature Oakland"
                      : "Return to the bridge"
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
          or arrow keys to fly, Q and E to slide, R and F to change altitude,
          and V for the drone camera and M for the map. Select a year to visit a
          chapter. Use space to pause or Escape for the terminal.
        </p>
        <Ambient paused={paused || map} water={stop <= 2 || stop === last} />
        <a
          className={styles.credits}
          href="/oak/sources.html"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Map and imagery credits. OpenStreetMap, OpenMapTiles, OpenFreeMap and USGS."
        >
          © OpenStreetMap · Map credits
        </a>
      </section>
      <dialog
        ref={shell}
        aria-label="Terminal"
        className={styles.consolePane}
        onClose={() => {
          if (resumeFlight.current) controls.current?.togglePause();
          resumeFlight.current = false;
        }}
      >
        <div className="terminal">
          <button
            className={styles.escape}
            onClick={() => shell.current?.close()}
          >
            ← Back to flight
          </button>
          <Terminal
            resume={() => shell.current?.close()}
            story={() => {
              resumeFlight.current = false;
              shell.current?.close();
              command((api) => api.fly(1, true));
            }}
          />
          <CityScene />
        </div>
      </dialog>
    </>
  );
}
