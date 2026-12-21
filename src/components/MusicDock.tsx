"use client";

import { mixIndex, useFlightRadio } from "./FlightRadio";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const tracks = [
  {
    title: "Forward Motion",
    artist: "Hot Natured feat. Ali Love",
    slug: "forward-motion-feat-ali-love/1708557516?i=1708557524",
  },
  {
    title: "Isis",
    artist: "Hot Natured feat. The Egyptian Lover",
    slug: "isis-feat-the-egyptian-lover/924570848?i=924570882",
  },
  {
    title: "Reckless (With Your Love)",
    artist: "Azari & III",
    slug: "reckless-with-your-love/1125557557?i=1125557652",
  },
  {
    title: "Impulse",
    artist: "Rooléh",
    slug: "impulse/1822985611?i=1822985615",
  },
  {
    title: "ID1 · The Warehouse Project",
    artist: "Max Dean, Luke Dean & Joss Dean",
    slug: "id1-from-the-warehouse-project-max-dean-b3b-luke-dean/1895188048?i=6763153869",
  },
];
const TuneIn = createContext({ open: () => {}, dock: null as React.ReactNode });
export function useRadio() {
  return useContext(TuneIn);
}

export function MusicDock() {
  return useRadio().dock;
}

export function RadioLink() {
  const { open } = useRadio();
  return (
    <button className="text-link" onClick={open}>
      {tracks[0].title} · {tracks[0].artist}{" "}
      <span className="arrow" aria-hidden="true" />
    </button>
  );
}

export function RadioProvider({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false);
  const {
    button,
    idx,
    playing,
    unavailable,
    host,
    followUp,
    select,
    toggle,
    mix,
    engaged,
    error,
  } = useFlightRadio(expanded);
  const track = tracks[idx];
  const control = useRef<HTMLButtonElement>(null);
  function show() {
    setStarted(true);
    setExpanded(true);
    control.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!expanded) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
        control.current?.focus({ preventScroll: true });
      }
    };
    function dismiss(e: PointerEvent) {
      if (e.target instanceof Element && !e.target.closest(".dock"))
        setExpanded(false);
    }
    window.addEventListener("keydown", close);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [expanded]);

  const dock = (
    <aside
      className={"dock" + (expanded ? " expanded" : "")}
      aria-label="Tony.fm"
    >
      {button}
      <button
        ref={control}
        className="dial"
        aria-controls="station"
        aria-expanded={expanded}
        onClick={expanded ? () => setExpanded(false) : show}
      >
        <span className="eq" data-playing={playing} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <strong>tony.fm</strong>
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d={expanded ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"} />
        </svg>
      </button>
      <div id="station" hidden={!expanded}>
        <div className="radio-mix">
          <button
            type="button"
            aria-pressed={mix && engaged}
            aria-label={
              (mix && engaged ? "Pause" : "Play") + " East Bay continuous mix"
            }
            onClick={mix ? toggle : () => select(mixIndex)}
          >
            <span className="mix-icon" aria-hidden>
              {mix && engaged ? "Ⅱ" : "▶"}
            </span>
            <span>
              <strong>East Bay</strong>
              <small>Continuous house mix</small>
            </span>
            <span className="mix-duration">
              2:08 <span aria-hidden>↻</span>
            </span>
          </button>
          {error && (
            <a href="/radio/east-bay.mp3" target="_blank" rel="noreferrer">
              Open the track directly ↗
            </a>
          )}
        </div>
        <div ref={host} hidden={idx !== 0 || unavailable} className="stream" />
        <div
          ref={followUp}
          hidden={idx !== 1 || unavailable}
          className="stream"
        />
        {started && !mix && (idx > 1 || unavailable) && (
          <iframe
            title={"Apple Music · " + track.title}
            height="150"
            width="100%"
            allow="autoplay *; encrypted-media *;"
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
            src={
              "https://embed.music.apple.com/us/album/" +
              track.slug +
              "&app=music"
            }
          />
        )}
        <div className="station-label micro" aria-live="polite">
          {idx === 0 && !unavailable
            ? "Up next · " + tracks[1].title
            : idx === 1 && !unavailable
              ? "Up next · East Bay"
              : "Tony’s picks"}
        </div>
        {tracks.map((t, n) => (
          <button
            key={t.slug}
            className="song"
            onClick={() => {
              if (n !== idx) select(n);
              else if (n <= 1 && !unavailable) toggle();
            }}
            aria-pressed={n === idx}
          >
            <span className="rank" aria-hidden="true">
              {String(n + 1).padStart(2, "0")}
            </span>
            <span className="disc" aria-hidden="true" />
            <span>
              <strong>{t.title}</strong>
              <small>{t.artist}</small>
            </span>
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.4"
            >
              <path d={n === idx ? "m2 8 4 4 8-9" : "M4 2l9 6-9 6z"} />
            </svg>
          </button>
        ))}
        {!mix && (
          <a
            className="external"
            href={"https://music.apple.com/us/album/" + track.slug}
            target="_blank"
            rel="noreferrer"
          >
            Open in Apple Music <span className="arrow" aria-hidden="true" />
          </a>
        )}
      </div>
    </aside>
  );
  return (
    <TuneIn.Provider value={{ open: show, dock }}>{children}</TuneIn.Provider>
  );
}
