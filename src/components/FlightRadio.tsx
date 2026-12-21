"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Controller = {
  play: () => void;
  pause: () => void;
  destroy: () => void;
  addListener: (
    name: string,
    fn: (event: {
      data: {
        isPaused: boolean;
        isBuffering: boolean;
        position?: number;
        duration?: number;
      };
    }) => void,
  ) => void;
};
type PlayerAPI = {
  createController: (
    node: HTMLElement,
    settings: { uri: string; width: string; height: number },
    onLoad: (controller: Controller) => void,
  ) => void;
};
const uri = "spotify:track:5IJxVMUORBy0KzqXAoQD1S";
let sdk: Promise<PlayerAPI> | undefined;
function getSdk() {
  if (!sdk)
    sdk = new Promise<PlayerAPI>((resolve, reject) => {
      const win = window as Window & {
        onSpotifyIframeApiReady?: (api: PlayerAPI) => void;
      };
      win.onSpotifyIframeApiReady = resolve;
      const script = document.createElement("script");
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  return sdk;
}
export function useFlightRadio(enabled: boolean, open: () => void) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<Controller | null>(null);
  const didPlay = useRef(false);
  const automatic = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const path = usePathname();
  const onFlight = path === "/";
  const [loaded, setLoaded] = useState(onFlight);
  const fallback = useRef(0);
  const idle = useRef(0);
  const position = useRef(-1);
  const pauseAt = useRef(-Infinity);
  useEffect(() => {
    if (!onFlight) return;
    const id = requestAnimationFrame(() => setLoaded(true));
    return () => cancelAnimationFrame(id);
  }, [onFlight]);
  useEffect(() => {
    const element = host.current;
    if (!loaded || !element) return;
    let active = true;
    let attempted = -Infinity;
    const offer = () => {
      if (
        performance.now() - attempted < 125 ||
        !automatic.current ||
        didPlay.current ||
        document.hidden ||
        !document.getElementById("flight") ||
        window.scrollY > innerHeight * 0.45
      )
        return;
      if (player.current) attempted = performance.now();
      player.current?.play();
    };
    const retry = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (
          e.repeat ||
          !/^([wasdqerf0-6]|Arrow(Up|Right|Down|Left))$/i.test(e.key)
        )
          return;
      } else if (
        !(e.target instanceof Element) ||
        !e.target.closest("#flight") ||
        e.target.closest("a,[aria-label='Pause flight']")
      )
        return;
      offer();
    };
    getSdk()
      .then((api) => {
        if (!active) return;
        const node = document.createElement("div");
        element.replaceChildren(node);
        api.createController(node, { uri, width: "100%", height: 152 }, (c) => {
          if (!active) {
            c.destroy();
            return;
          }
          player.current = c;
          const frame = element.querySelector("iframe");
          if (frame) {
            frame.loading = "eager";
            if (!frame.allow.includes("autoplay")) {
              frame.allow = [frame.allow, "autoplay"]
                .filter(Boolean)
                .join("; ");
            }
            frame.title = "Spotify · Isis by Hot Natured";
          }
          c.addListener("ready", offer);
          c.addListener("playback_update", (e) => {
            if (!active || !e.data) return;
            const { isPaused, isBuffering, position: ms, duration } = e.data;
            const ended =
              ms !== undefined &&
              duration !== undefined &&
              duration > 0 &&
              ms >= duration - 50;
            if (isPaused || isBuffering || ended) {
              window.clearTimeout(idle.current);
              position.current = -1;
              setPlaying(false);
              return;
            }
            // The preview can leave the embed at the Spotify prompt with
            // no final pause event. Only fresh progress keeps the EQ live.
            if (
              performance.now() - pauseAt.current < 500 ||
              (ms !== undefined && ms === position.current)
            )
              return;
            window.clearTimeout(fallback.current);
            window.clearTimeout(idle.current);
            position.current = ms ?? -1;
            didPlay.current = true;
            automatic.current = false;
            setPlaying(true);
            idle.current = window.setTimeout(() => {
              if (active) setPlaying(false);
            }, 4000);
          });
        });
      })
      .catch(() => {
        if (active) setUnavailable(true);
      });
    document.addEventListener("click", retry, true);
    document.addEventListener("pointerdown", retry, true);
    document.addEventListener("pointerup", retry, true);
    document.addEventListener("visibilitychange", offer);
    document.addEventListener("keydown", retry, true);
    return () => {
      active = false;
      document.removeEventListener("click", retry, true);
      document.removeEventListener("pointerdown", retry, true);
      document.removeEventListener("pointerup", retry, true);
      document.removeEventListener("visibilitychange", offer);
      document.removeEventListener("keydown", retry, true);
      window.clearTimeout(fallback.current);
      window.clearTimeout(idle.current);
      player.current?.destroy();
      player.current = null;
    };
  }, [loaded]);
  function stop() {
    automatic.current = false;
    window.clearTimeout(fallback.current);
    window.clearTimeout(idle.current);
    position.current = -1;
    pauseAt.current = performance.now();
    setPlaying(false);
    player.current?.pause();
  }
  function toggle() {
    if (playing) {
      stop();
      return;
    }
    automatic.current = false;
    if (!player.current || !enabled || unavailable) {
      open();
      return;
    }
    position.current = -1;
    pauseAt.current = -Infinity;
    player.current.play();
    window.clearTimeout(fallback.current);
    fallback.current = window.setTimeout(open, 1450);
  }
  const button =
    (onFlight || (loaded && !unavailable)) && enabled ? (
      <button
        type="button"
        className="flight-tune"
        onClick={toggle}
        aria-label={(playing ? "Pause" : "Play") + " Isis by Hot Natured"}
        aria-pressed={playing}
      >
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          <path
            d={playing ? "M3 2h3v12H3zm7 0h3v12h-3z" : "M3 1.4 14 8 3 14.6Z"}
          />
        </svg>
        <span>
          Isis<span className="tune-artist"> · Hot Natured</span>
        </span>
      </button>
    ) : null;
  return { host, playing, button, stop, available: loaded && !unavailable };
}
