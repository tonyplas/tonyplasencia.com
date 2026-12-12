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
const TuneIn = createContext({ open: () => {}, dock: null as React.ReactNode });
export function MusicDock() {
  return useContext(TuneIn).dock;
}

export function RadioLink() {
  const { open } = useContext(TuneIn);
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
          Open in Apple Music <span className="arrow" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
  function open() {
    setIdx(0);
    show();
  }
  return <TuneIn.Provider value={{ open, dock }}>{children}</TuneIn.Provider>;
}
