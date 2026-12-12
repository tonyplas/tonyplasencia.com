"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

const tracks = [
  {
    title: "Forward Motion",
    artist: "Hot Natured feat. Ali Love",
    slug: "forward-motion-feat-ali-love/1708557516?i=1708557524",
  },
  {
    title: "ID1 · The Warehouse Project",
    artist: "Max Dean, Luke Dean & Joss Dean",
    slug: "id1-from-the-warehouse-project-max-dean-b3b-luke-dean/1895188048?i=6763153869",
  },
];
const TuneIn = createContext<() => void>(() => {});

export function RadioLink() {
  const open = useContext(TuneIn);
  return (
    <button className="text-link" onClick={open}>
      {tracks[0].title} · {tracks[0].artist} <span>↗</span>
    </button>
  );
}

export function RadioProvider({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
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
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [expanded]);

  return (
    <TuneIn.Provider
      value={() => {
        setIdx(0);
        show();
      }}
    >
      {children}
      <aside
        className={"dock" + (expanded ? " expanded" : "")}
        aria-label="Tony.fm"
      >
        <button
          ref={control}
          className="dial"
          aria-controls="station"
          aria-expanded={expanded}
          onClick={expanded ? () => setExpanded(false) : show}
        >
          <span className="eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <strong>tony.fm</strong>
          <span className="track-title">{track.title}</span>
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
        <div id="station" hidden={!expanded}>
          {started && (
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
          <div className="station-label micro">Track history</div>
          {tracks.map((t, n) => (
            <button
              key={t.slug}
              className="song"
              onClick={() => setIdx(n)}
              aria-pressed={n === idx}
            >
              <span className="disc" aria-hidden="true" />
              <span>
                <strong>{t.title}</strong>
                <small>{t.artist}</small>
              </span>
              <span aria-hidden="true">{n === idx ? "●" : "▷"}</span>
            </button>
          ))}
          <a
            className="external"
            href={"https://music.apple.com/us/album/" + track.slug}
            target="_blank"
            rel="noreferrer"
          >
            Open in Apple Music ↗
          </a>
        </div>
      </aside>
    </TuneIn.Provider>
  );
}
