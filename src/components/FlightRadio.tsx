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
const singles = [
  { title: "Forward Motion", uri: "spotify:track:4wrrjT0SKCv2Edoqj6M74K" },
  { title: "Isis", uri: "spotify:track:5IJxVMUORBy0KzqXAoQD1S" },
];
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

// Two Hot Natured embeds lead into an original,
// self-hosted 64-bar track. A buffer loop doesn't restart at route changes.
export const mixIndex = -1;
const initial = {
  idx: 0,
  playing: false,
  waiting: false,
  unavailable: false,
  error: false,
};
type Status = typeof initial;

function station(hosts: HTMLElement[], render: (status: Status) => void) {
  let state = initial;
  let active = true,
    automatic = true,
    connected = false;
  const players: (Controller | undefined)[] = [];
  let context: AudioContext | undefined;
  let song: Promise<AudioBuffer | null> | undefined;
  let source: AudioBufferSourceNode | undefined;
  let offset = 0,
    start = 0,
    request = 0,
    timer = 0;
  let last = -1,
    pauseAt = -Infinity;
  const abort = new AbortController();
  function publish(next: Partial<Status>) {
    if (!active) return;
    state = { ...state, ...next };
    render(state);
  }

  // Unlock audio during a real tap, before the embedded track ends.
  function prepare() {
    try {
      const ctx = (context ??= new AudioContext());
      const unlocked =
        ctx.state === "running" ? undefined : ctx.resume().catch(() => {});
      song ??= fetch("/radio/east-bay.mp3", { signal: abort.signal })
        .then((response) => {
          if (!response.ok) throw Error("Track unavailable");
          return response.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => {
          song = undefined;
          return null;
        });
      return unlocked;
    } catch {
      // Keep the full-track link usable on devices without Web Audio.
    }
  }
  function stop() {
    automatic = false;
    request++;
    window.clearTimeout(timer);
    pauseAt = performance.now();
    last = -1;
    if (state.waiting || state.playing) players[state.idx]?.pause();
    if (source && context) {
      offset = (context.currentTime - start) % source.buffer!.duration;
      source.stop();
      source.disconnect();
      source = undefined;
    }
    publish({ playing: false, waiting: false });
  }
  async function playMix() {
    stop();
    const id = request;
    publish({ idx: mixIndex, waiting: true, error: false });
    const unlocked = prepare();
    const buffer = await song;
    if (unlocked && context?.state !== "running") {
      await Promise.race([
        unlocked,
        new Promise((resolve) => window.setTimeout(resolve, 800)),
      ]);
    }
    if (!active || id !== request) return;
    if (!context || !buffer) {
      publish({ waiting: false, error: true });
      return;
    }
    if (context.state !== "running") {
      // An autoplay restriction can leave resume() pending until the next tap.
      publish({ waiting: false });
      return;
    }
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.5, context.currentTime + 0.08);
    gain.connect(context.destination);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    start = context.currentTime - offset;
    source.start(0, offset);
    publish({ playing: true, waiting: false });
  }
  function advance() {
    if (state.idx === 0 && !state.unavailable) select(1);
    else void playMix();
  }
  function update(
    index: number,
    {
      isPaused,
      isBuffering,
      position,
      duration,
    }: {
      isPaused: boolean;
      isBuffering: boolean;
      position?: number;
      duration?: number;
    },
  ) {
    if (!active) return;
    if (state.idx !== index || performance.now() - pauseAt < 500) {
      if (!isPaused && !isBuffering && position) players[index]?.pause();
      return;
    }
    const ms = position ?? 0;
    // Some Spotify clients report a reset to zero, others report the end
    // position. Only advance from a real playback session.
    const done =
      duration && duration > 0 && ms >= duration - (isPaused ? 400 : 60);
    const reset =
      isPaused &&
      ms === 0 &&
      (last >= 27500 || (duration && last >= duration - 1100));
    if (state.playing && (done || reset)) {
      advance();
      return;
    }
    if (isPaused) {
      if (state.playing) {
        window.clearTimeout(timer);
        last = -1;
        publish({ playing: false, waiting: false });
      }
      return;
    }
    if (isBuffering || ms === last || !ms) return;
    window.clearTimeout(timer);
    last = ms;
    automatic = false;
    if (!state.playing) {
      prepare();
      publish({ playing: true, waiting: false });
    }
    // A preview sometimes shows a sign-in prompt without sending a final
    // event. Only a stalled playhead can trigger this, never a running song.
    const tail =
      (duration && duration - ms <= 1200) || (ms >= 27500 && ms <= 30500);
    timer = window.setTimeout(
      () => {
        if (!active || !state.playing || state.idx !== index) return;
        if (tail) advance();
        else publish({ playing: false });
      },
      tail ? 1900 : 6000,
    );
  }

  function connect() {
    if (connected) return;
    connected = true;
    getSdk()
      .then((api) => {
        if (!active) return;
        hosts.forEach((host, i) => {
          const { title, uri } = singles[i];
          const node = document.createElement("div");
          host.replaceChildren(node);
          api.createController(
            node,
            { uri, width: "100%", height: 152 },
            (c) => {
              if (!active) {
                c.destroy();
                return;
              }
              players[i] = c;
              const frame = host.querySelector("iframe");
              if (frame) {
                frame.loading = "eager";
                frame.title = "Spotify · " + title + " by Hot Natured";
              }
              c.addListener("ready", () => {
                if (!active || state.idx !== i) return;
                if (
                  state.waiting ||
                  (automatic &&
                    !document.hidden &&
                    document.getElementById("flight"))
                )
                  c.play();
              });
              c.addListener("playback_update", (e) => {
                if (e.data) update(i, e.data);
              });
            },
          );
        });
      })
      .catch(() => {
        if (!active) return;
        publish({ unavailable: true, ...(automatic ? { idx: mixIndex } : {}) });
        if (state.waiting && state.idx >= 0) void playMix();
      });
  }
  function select(idx: number) {
    if (idx === mixIndex) {
      void playMix();
      return;
    }
    stop();
    offset = 0;
    publish({ idx, error: false });
    if (!singles[idx] || state.unavailable) return;
    pauseAt = -Infinity;
    prepare();
    connect();
    publish({ waiting: true });
    timer = window.setTimeout(advance, 2400);
    players[idx]?.play();
  }
  function gesture(e: Event) {
    if (!document.getElementById("flight") || document.hidden) return;
    if (e instanceof KeyboardEvent) {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        !/^([wasdqerf0-6]|Arrow(Up|Right|Down|Left))$/i.test(e.key)
      )
        return;
    } else if (
      !(e.target instanceof Element) ||
      !e.target.closest("#flight") ||
      e.target.closest(
        "a,[aria-label='Pause flight'],[aria-label='Oakland ambient sound']",
      )
    )
      return;
    if (automatic) {
      if (state.unavailable) void playMix();
      else select(0);
    } else if (state.playing && context?.state === "suspended") prepare();
  }
  for (const event of ["click", "pointerup", "keydown"]) {
    document.addEventListener(event, gesture, {
      capture: true,
      signal: abort.signal,
    });
  }
  return {
    connect,
    select,
    stop,
    dispose() {
      active = false;
      abort.abort();
      window.clearTimeout(timer);
      source?.stop();
      void context?.close();
      players.forEach((p) => p?.destroy());
    },
  };
}

export function useFlightRadio(expanded: boolean) {
  const host = useRef<HTMLDivElement>(null);
  const followUp = useRef<HTMLDivElement>(null);
  const radio = useRef<ReturnType<typeof station> | null>(null);
  const [state, render] = useState(initial);
  const home = usePathname() === "/";
  const { idx, playing, waiting, unavailable } = state;
  const mix = idx === mixIndex;
  const title = mix ? "East Bay" : singles[idx]?.title;
  const artist = mix ? "Tony.fm" : "Hot Natured";
  const engaged = playing || waiting;
  useEffect(() => {
    if (!host.current || !followUp.current) return;
    const session = station([host.current, followUp.current], render);
    radio.current = session;
    return () => {
      session.dispose();
      radio.current = null;
    };
  }, []);
  useEffect(() => {
    if (home || expanded) radio.current?.connect();
  }, [home, expanded]);
  const select = (n: number) => radio.current?.select(n);
  const toggle = () => (engaged ? radio.current?.stop() : select(idx));
  const button =
    mix || (singles[idx] && !unavailable) ? (
      <button
        type="button"
        className="flight-tune"
        data-long={title === "Forward Motion"}
        onClick={toggle}
        aria-label={
          (engaged ? "Pause" : "Play") + " " + title + " by " + artist
        }
        aria-pressed={engaged}
      >
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          <path
            d={engaged ? "M3 2h3v12H3zm7 0h3v12h-3z" : "M3 1.4 14 8 3 14.6Z"}
          />
        </svg>
        <span>
          {title}
          <span className="tune-artist"> · {artist}</span>
        </span>
      </button>
    ) : null;
  return { ...state, host, followUp, button, select, toggle, mix, engaged };
}
