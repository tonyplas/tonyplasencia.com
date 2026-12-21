"use client";
import { useRadio } from "@/components/MusicDock";
import {
  explorer,
  returnView,
  surprise,
  type FlightControls,
} from "./explorer";
import Ambient from "./Ambient";
import Terminal from "@/components/Terminal";
import CityScene from "@/components/CityScene";
import { landmarks } from "./places";
import { useReader, ReadingLink, Emblem } from "@/components/Reading";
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
import type { pilot } from "./pilot";
import { atStart, resumeKey } from "./flightState";
import styles from "./Flight.module.css";
import signal from "./Signal.module.css";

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
const cityHall = places.findIndex(
  (p) => p.id === "who-gets-to-search-yesterday",
);
type Mode = "explore" | "bridge" | "panopticon";
function entry(hash: string): Mode {
  if (hash === "#panopticon" || hash === "#city-hall") return "panopticon";
  if (hash === "#bridge") return "bridge";
  if (hash === "#flight" || hash.startsWith("#visit-")) {
    try {
      const i = sessionStorage.getItem(resumeKey);
      if (
        i !== null &&
        sessionStorage.getItem(returnView) === "panopticon" &&
        (hash === "#flight" || hash === "#visit-" + places[Number(i)]?.id)
      )
        return "panopticon";
    } catch {}
  }
  return "explore";
}
export default function Flight({ listings }: { listings: Listings }) {
  const [hash, setHash] = useState("");
  const [sequence, restart] = useState(0);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function navigate(next: string) {
    history.replaceState(history.state, "", next);
    setHash(next);
    restart((n) => n + 1);
  }
  return (
    <Session
      key={hash + "-" + sequence}
      hash={hash}
      navigate={navigate}
      listings={listings}
    />
  );
}
function Session({
  listings,
  hash,
  navigate,
}: {
  listings: Listings;
  hash: string;
  navigate: (s: string) => void;
}) {
  const [mode] = useState(() => entry(hash));
  const daytime = mode === "explore";
  const [flat, setFlat] = useState(false);
  const read = useReader();
  const { open } = useRadio();
  const radio = useEffectEvent(() => open());
  const [channel, filter] = useState<"All" | "Essay" | "Project">("All");
  function explore(kind: "All" | "Essay" | "Project") {
    filter(kind);
    command((api) => api.setMap(true));
  }
  const shell = useRef<HTMLDialogElement>(null);
  const receiver = useRef<HTMLDialogElement>(null);
  const resumeFlight = useRef(false);
  const [loaded, ready] = useState(false);
  const air = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const controls = useRef<FlightControls | undefined>(undefined);
  const pending = useRef<
    ((api: NonNullable<ReturnType<typeof pilot>>) => void) | null
  >(null);
  function command(action: NonNullable<typeof pending.current>) {
    if (controls.current) action(controls.current);
    else pending.current = action;
  }
  const [state, update] = useState({
    ...atStart,
    // Show City Hall and its essay immediately while the night map streams in.
    near: hash === "#city-hall" ? cityHall : -1,
    manual: mode !== "bridge",
    miniature: daytime,
  });
  const [available, setAvailable] = useState(true);
  const { stop, auto, manual, paused, reduced, map, near, headingTo, visited } =
    state;
  const site = places[near];
  const cover = site && artFor(site.id);
  const position = state.position;
  const opening = stop === 0;
  const activeMode = daytime ? "explore" : manual ? "panopticon" : "bridge";
  const begin = (next: Mode | "story") => {
    if (daytime && next === "story") {
      command((api) => api.fly(0, true));
      return;
    }
    if (daytime && next === "explore") {
      command((api) => api.fly(0));
      return;
    }
    navigate("#" + next);
  };
  function enterPlace(i: number) {
    // Opening from the map should return to the same roof as a flight.
    if (i !== near) controls.current?.go(i, true);
    controls.current?.remember();
    try {
      if (!controls.current) {
        sessionStorage.setItem(resumeKey, String(i));
        history.replaceState(history.state, "", "#flight");
      }
      sessionStorage.setItem(returnView, activeMode);
    } catch {}
    read(places[i].href + "#from-city");
  }
  const surpriseMe = () =>
    command((api) =>
      api.go(surprise(visited, headingTo >= 0 ? headingTo : near)),
    );
  const afterWork = stop === last && (
    <button
      className={styles.founderNote}
      onClick={() =>
        command((api) =>
          api.go(places.findIndex((p) => p.id === "one-more-roll")),
        )
      }
    >
      After work · Fly to 10th Planet →
    </button>
  );
  const chapter = route[stop];
  const career = chapters[stop - 1];
  const outcome = career && "outcome" in career && (
    <div className="career-outcome">{career.outcome}</div>
  );
  const scene = manual && site && !site.stop ? "roof" + near : String(stop);
  const fallback =
    site?.kind === "Gym"
      ? "/oakland/gym.jpg"
      : (daytime ? "/town/" : "/flight/") + scene + ".webp";
  const pov = available && state.pov;

  function openTerminal() {
    const el = shell.current;
    if (!el || el.open) return;
    resumeFlight.current = !!controls.current && !paused && !reduced;
    if (resumeFlight.current) controls.current?.togglePause();
    el.showModal();
  }
  useEffect(() => {
    const strip = rail.current,
      canvas = air.current;
    if (!strip || !canvas) return;
    clearDeparture();
    let active = true;
    function attach(api: FlightControls | undefined) {
      if (!api || !active) return;
      controls.current = api;
      if (!daytime) {
        api.switchScene(mode === "panopticon");
        if (hash === "#city-hall") api.go(cityHall, true);
        if (
          hash === "#bridge" &&
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          api.fly(1, false, true);
      }
      if (hash === "#story") api.fly(0, true);
      else if (hash.startsWith("#visit-") || hash === "#flight") {
        let saved = -1;
        try {
          const prior = sessionStorage.getItem(resumeKey);
          if (prior !== null) saved = Number(prior);
          sessionStorage.removeItem(resumeKey);
          sessionStorage.removeItem(returnView);
        } catch {}
        const i =
          hash === "#flight"
            ? saved
            : places.findIndex((p) => p.id === hash.slice(7));
        if (places[i]) api.go(i, i === saved);
      } else if (hash === "#terminal" && !shell.current?.open)
        document.getElementById("terminal")?.click();
      pending.current?.(api);
      pending.current = null;
      if (shell.current?.open) {
        api.togglePause();
        resumeFlight.current = true;
      }
    }
    // Build only the model being flown. The large geographic survey and
    // night renderer aren't needed to get the daytime drone off the ground.
    const show = () => {
      if (active) ready(true);
    };
    const fallback = () => {
      if (active) setAvailable(false);
    };
    const retryFlat = () => {
      if (active) setFlat(true);
    };
    queueMicrotask(() => {
      if (!active) return;
      if (daytime) {
        try {
          attach(
            explorer(
              canvas,
              strip,
              update,
              () => radio(),
              show,
              flat,
              retryFlat,
            ),
          );
        } catch (e) {
          if (!flat) retryFlat();
          else throw e;
        }
      } else if (!available && film.current)
        attach(guided(film.current, strip, update));
      else if (
        !canvas.getContext("webgl", {
          alpha: false,
          antialias: true,
          powerPreference: "low-power",
        })
      )
        fallback();
      else
        Promise.all([
          import("./avenues").then(({ survey }) => survey()),
          import("./pilot"),
        ]).then(([data, { pilot }]) => {
            if (!active) return;
            const api = pilot(canvas, strip, update, fallback, data, () =>
              radio(),
            );
            attach(api);
            if (api) show();
          })
          .catch(fallback);
    });
    return () => {
      active = false;
      controls.current?.dispose();
      controls.current = undefined;
    };
  }, [available, daytime, mode, hash, flat]);
  useEffect(() => {
    if (hash === "#essays") location.replace("/blog");
  }, [hash]);
  const jump = (position: number) => command((api) => api.fly(position));
  return (
    <>
      <section
        id="flight"
        className={styles.flight}
        aria-label="Fly through Tony’s Oakland"
        data-opening={opening || manual}
        data-day={daytime}
        data-mode={activeMode}
        data-touring={daytime && auto}
        data-chapter={daytime && (!!site?.stop || state.origin)}
        data-moving={state.flying}
        data-focus={!!site}
        data-flat={flat}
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
                ? { backgroundImage: "url(" + fallback + ")" }
                : undefined
            }
            aria-hidden="true"
          />
        )}
        <canvas
          key={flat ? "flat" : "model"}
          hidden={!available}
          style={{ opacity: loaded ? 1 : 0 }}
          className={styles.sky}
          ref={air}
          tabIndex={reduced ? -1 : 0}
          aria-label={
            daytime
              ? "Fly from the Oakland Coliseum. Choose a building or year to explore Tony’s story."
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
              <img src={fallback} alt="" />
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
          hidden={
            daytime || !available || !manual || map || headingTo >= 0 || reduced
          }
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
        {daytime && (
          <div
            className={styles.beacons}
            hidden={map || headingTo >= 0 || !!site?.stop || state.origin}
            aria-label="Rooftops"
          >
            {places.map((p, i) => (
              <button
                key={p.id}
                data-beacon={p.id}
                title={
                  (p.kind === "Gym" ? "Jiu-jitsu" : p.kind) +
                  " · " +
                  (listings[p.id]?.title ?? p.title)
                }
                className={styles.beacon}
                style={ink(p.kind)}
                onClick={() => command((api) => api.go(i))}
                aria-label={
                  "Fly to " +
                  (listings[p.id]?.title ?? p.title) +
                  (p.id === "dads-shop" ? " · Dad Test" : "")
                }
              >
                <i />
                <b>
                  <Emblem slug={p.id} />
                  {p.id === "dads-shop"
                    ? "Dad Test"
                    : p.kind === "Gym"
                      ? "Jiu-jitsu"
                      : p.short}
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 12 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M2 10 10 2M2 2h8v8" />
                  </svg>
                </b>
              </button>
            ))}
          </div>
        )}
        {daytime && (
          <dialog
            className={signal.receiver}
            ref={receiver}
            aria-labelledby="transmission"
            onClose={() => controls.current?.intercept?.(false)}
          >
            <div className={signal.raster} aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={signal.target} data-contact>
                  {i === 0 ? "YOU" : "0" + i}
                </span>
              ))}
            </div>
            <div className={signal.feed}>
              <span>Oakland / Panopticon</span>
              <button
                aria-label="Close transmission"
                onClick={() => receiver.current?.close()}
              >
                ×
              </button>
            </div>
            <div className={signal.caption}>
              <small>Signal intercepted</small>
              <h2 id="transmission">
                You’ve been watching the city.
                <br />
                Who’s been watching you?
              </h2>
              <div>
                <button onClick={() => navigate("#city-hall")}>
                  Night flight to City Hall <Arrow />
                </button>
                <button onClick={() => receiver.current?.close()}>
                  Back to flight
                </button>
              </div>
            </div>
          </dialog>
        )}
        <div className={styles.top}>
          {map ? (
            <div className={styles.callsign}>
              <i />
              City map{" "}
              <span>
                {visited.length} / {places.length}
              </span>
            </div>
          ) : daytime &&
            visited.length >= 3 &&
            !auto &&
            headingTo < 0 &&
            !state.origin ? (
            <button
              className={signal.incoming}
              aria-label="Receive signal"
              aria-haspopup="dialog"
              onClick={() => {
                receiver.current?.showModal();
                controls.current?.intercept?.(true);
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2 10h3l2-6 4 13 2-10 2 3h3" />
              </svg>
              <span>Signal</span>
            </button>
          ) : daytime ? (
            <div className={styles.location}>
              <i /> Oakland, CA
              {!state.flying &&
                !reduced &&
                !site &&
                !state.origin &&
                headingTo < 0 && (
                  <span className={styles.swipe}>Drag to fly</span>
                )}
            </div>
          ) : (
            <button onClick={() => begin("explore")}>← Oakland</button>
          )}
          <div className={styles.utility}>
            {map && daytime && (
              <button
                className={styles.afterDark}
                onClick={() => begin("panopticon")}
              >
                Night flight ↗
              </button>
            )}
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
              title={
                map
                  ? "Close city map"
                  : "Explore Oakland · " +
                    visited.length +
                    " of " +
                    places.length +
                    " places found"
              }
              aria-expanded={map}
            >
              {map ? (
                "Close ×"
              ) : (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5" />
                  </svg>
                  Explore
                  <span className={styles.tally} aria-hidden="true">
                    {visited.length ? visited.length + "/" : ""}
                    {places.length}
                  </span>
                </>
              )}
            </button>
            {!reduced &&
              !map &&
              !(daytime && auto && (site || state.origin)) &&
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
              data-in-map={map}
              id="terminal"
              aria-label="Terminal"
              aria-haspopup="dialog"
              onClick={openTerminal}
            >
              <b>Terminal</b> <span>›_</span>
            </button>
          </div>
        </div>
        {map && (
          <Chart
            initial={channel}
            enter={enterPlace}
            near={near}
            directory={daytime}
            {...position}
            visited={visited}
            listings={listings}
            reduced={reduced || !available}
            go={(i) => controls.current?.go(i)}
          />
        )}
        <button
          hidden={daytime || !available || !manual || map}
          className={styles.scope}
          onClick={() => explore("All")}
          aria-label="Open city map"
        >
          <canvas data-radar width="216" height="216" />
          <span data-altitude />
        </button>
        <div className={styles.lower}>
          <div hidden={map || !manual} className={styles.freePanel}>
            <div
              aria-live="polite"
              className={daytime ? styles.pilotCopy : undefined}
            >
              {daytime && state.origin ? (
                <article className={styles.storyCard} key="oakland">
                  <button
                    className={styles.dismiss}
                    aria-label="Dismiss story"
                    onClick={() => begin("explore")}
                  >
                    ×
                  </button>
                  <div className={styles.storyDate}>
                    Coliseum <span>→</span> Oakland Hills
                  </div>
                  <h2>Born and raised in Oakland.</h2>
                  <p>
                    I went to De La Salle, then studied political science at SF
                    State. I’m still asking the same question I asked in class.
                    Who gets to decide?
                  </p>
                  <div className={styles.storyActions}>
                    <button
                      className={styles.nextChapter}
                      onClick={() =>
                        command((api) => api.fly(1, auto && !paused))
                      }
                    >
                      Next · Uber <Arrow />
                    </button>
                    {!reduced && (
                      <button
                        aria-label={paused ? "Resume story" : "Pause story"}
                        onClick={() => command((api) => api.assist())}
                      >
                        <Play pause={auto && !paused} />
                        {paused ? "Resume" : "Pause"}
                      </button>
                    )}
                  </div>
                </article>
              ) : daytime && site?.stop ? (
                <article className={styles.storyCard} key={site.id}>
                  <button
                    className={styles.dismiss}
                    aria-label="Dismiss discovery"
                    onClick={() => command((api) => api.closeCard())}
                  >
                    ×
                  </button>
                  <div className={styles.storyDate}>
                    {chapters[stop - 1].year} <span> / </span>{" "}
                    {stop === last
                      ? "Head of GTM"
                      : stop >= 4
                        ? "Co-founder"
                        : ["Driver growth", "Merchant growth", "Home services"][
                            stop - 1
                          ]}
                  </div>
                  <h2>{site.title}</h2>
                  {outcome}
                  <p>{site.blurb}</p>
                  <div className={styles.storyActions}>
                    {stop === last ? (
                      <button
                        className={styles.nextChapter}
                        onClick={() => begin("explore")}
                      >
                        Back to Oakland <Arrow />
                      </button>
                    ) : (
                      <button
                        className={styles.nextChapter}
                        onClick={() =>
                          command((api) => api.fly(stop + 1, auto && !paused))
                        }
                      >
                        Next · {places[stop].short} <Arrow />
                      </button>
                    )}
                    {!reduced && stop < last && (
                      <button
                        aria-label={
                          !auto
                            ? "Play story from here"
                            : paused
                              ? "Resume story"
                              : "Pause story"
                        }
                        onClick={() => command((api) => api.assist())}
                      >
                        <Play pause={auto && !paused} />
                        {!auto ? "Play" : paused ? "Resume" : "Pause"}
                      </button>
                    )}
                    {stop === last && <Link href="/links">Contact ↗</Link>}
                  </div>
                  {stop === last && (
                    <ReadingLink
                      href="/blog/agency#from-story-6"
                      className={styles.founderNote}
                    >
                      When should an agent ask first? ↗
                    </ReadingLink>
                  )}
                  {afterWork}
                  {(stop === 4 || stop === 5) && (
                    <ReadingLink
                      className={styles.founderNote}
                      href={
                        "/blog/conviction-and-adaptation#from-story-" + stop
                      }
                    >
                      From Underdog to Griffain ↗
                    </ReadingLink>
                  )}
                </article>
              ) : site ? (
                <div
                  key={site.id}
                  style={ink(site.kind)}
                  className={styles.arrival}
                >
                  <div className={styles.kind}>
                    {site.kind === "Gym" ? "Jiu-jitsu" : site.kind}{" "}
                    {site.stop ? " / " + chapters[site.stop - 1].year : ""}{" "}
                    <span>· {landmarks[near]}</span>
                  </div>
                  <button
                    aria-label="Dismiss discovery"
                    className={styles.dismiss}
                    onClick={() => command((api) => api.closeCard())}
                  >
                    ×
                  </button>
                  {cover && (
                    <span className="rooftop-shot">
                      <Still name={cover} />
                    </span>
                  )}
                  <h2>{listings[site.id]?.title ?? site.title}</h2>
                  <p>
                    {site.id === "who-gets-to-search-yesterday" && !daytime
                      ? "I gave you control of the drone over Oakland. If it recorded your street, who should be able to search the footage ten years from now?"
                      : site.id === "dads-shop"
                        ? "My dad’s under a car. Two suppliers have the part he needs. Who should his agent buy from?"
                        : (listings[site.id]?.blurb ?? site.blurb)}
                  </p>
                  {site.stop ? (
                    <button
                      className={styles.enter}
                      onClick={() => navigate("#visit-" + site.id)}
                    >
                      Follow my story →
                    </button>
                  ) : (
                    <Link
                      className={styles.enter}
                      onNavigate={(e) => {
                        e.preventDefault();
                        enterPlace(near);
                      }}
                      href={site.href + "#from-city"}
                    >
                      {site.id === "dads-shop"
                        ? "Take the Dad Test"
                        : site.kind === "Gym"
                          ? "Enter gym"
                          : site.kind === "Essay"
                            ? "Read essay"
                            : "Try project"}{" "}
                      ↗
                    </Link>
                  )}
                  <button className={styles.nextRandom} onClick={surpriseMe}>
                    Surprise me ↗
                  </button>
                </div>
              ) : daytime ? (
                <div className={styles.welcome}>
                  {headingTo >= 0 ? (
                    <button
                      onClick={() => command((api) => api.takeControl())}
                      className={styles.destination}
                    >
                      Flying to {places[headingTo].short} ×
                    </button>
                  ) : (
                    <>
                      {!state.flying && (
                        <div className={styles.intro}>
                          <h2>
                            <span>Tony</span> Plasencia
                          </h2>
                          <p className={styles.thesis}>
                            Who gets to act when software can spend your money?
                          </p>
                          <div className={styles.role}>
                            Head of GTM at MoonPay Labs
                          </div>
                          <div className={styles.founder}>
                            Co-founder of Underdog Protocol and Griffain
                          </div>
                        </div>
                      )}
                      {state.flying && (
                        <div className={styles.discovered}>
                          {paused ? "Paused" : "Oakland"} · {visited.length} /{" "}
                          {places.length} found
                        </div>
                      )}
                      <div className={styles.choices}>
                        <button
                          className={styles.startStory}
                          onClick={() => begin("story")}
                        >
                          {reduced ? <Arrow /> : <Play />}
                          {reduced ? "My story" : "My story · 60 sec"}
                        </button>
                        <button className={styles.shuffle} onClick={surpriseMe}>
                          <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                          >
                            <path d="M3 5h2c6 0 8 14 14 14h2m-4-4 4 4-4 4M3 19h2c2 0 3-1 5-4M14 9c1.5-3 3-4 5-4h2m-4-4 4 4-4 4" />
                          </svg>
                          Surprise me
                        </button>
                        {!state.flying && !reduced && (
                          <span className={styles.flyHint}>
                            Drag to fly<span> · WASD</span>
                          </span>
                        )}
                      </div>
                    </>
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
                      <button className={styles.firstTrip} onClick={surpriseMe}>
                        Surprise me ↗
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            <div
              className={styles.controls}
              hidden={
                reduced ||
                !available ||
                (daytime && (!state.flying || !!site?.stop || headingTo >= 0))
              }
            >
              <div
                data-stick
                className={styles.stick}
                aria-label="Drag to turn and fly"
              >
                <i data-knob />
              </div>
              <div className={styles.keyGuide}>
                {daytime ? (
                  <>
                    <strong>{paused ? "Paused" : "Free flight"}</strong>
                    <br />
                    Drag to fly<span> · WASD</span>
                  </>
                ) : (
                  <>
                    W S · Fly &nbsp; A D · Turn
                    <br />Q E · Slide &nbsp; R F · Height
                  </>
                )}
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
          {!daytime && (
            <div hidden={map || manual}>
              <div
                className={styles.words}
                aria-live="polite"
                aria-atomic="true"
              >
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
                    {outcome}
                    <p>{chapter.text}</p>
                    {afterWork}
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
                      <button
                        className={styles.launch}
                        onClick={() => command((api) => api.fly(1, true))}
                      >
                        <Play /> Start in 2016
                      </button>
                      <button
                        className={styles.action}
                        onClick={() => begin("explore")}
                      >
                        Explore ↗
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
                          onClick={() => begin("explore")}
                        >
                          Explore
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
                            onClick={() =>
                              controls.current?.fly(0, false, true)
                            }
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
                    {places.filter((p) => p.kind === "Project").length} projects
                    ↗
                  </button>
                </div>
              )}
            </div>
          )}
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
                data-reading={
                  daytime && auto && i === stop && (near >= 0 || state.origin)
                }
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
          {daytime
            ? "Drag to fly. Choose a marker or a building to land."
            : "Drag up to advance or down to reverse. Drag sideways to turn."}{" "}
          Use WASD or arrow keys to fly, R and F to change altitude, M for the
          map.{" "}
          {daytime
            ? "Q and E rotate the 3D model."
            : "Use V for the drone camera."}{" "}
          Select a year to visit a chapter. Use space to pause or Escape for the
          terminal.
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
            flyTo={navigate}
            story={() => {
              resumeFlight.current = false;
              shell.current?.close();
              begin("story");
            }}
          />
          <CityScene />
        </div>
      </dialog>
    </>
  );
}
