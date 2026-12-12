import { atStart, type pilot, visitKey, resumeKey } from "./pilot";
import { places, nearestChapter } from "./places";
import { route, last, tour } from "./route";

// Browsers without a GPU get a recording of the same flight. All the
// years, destinations, discovery links and reading transitions still work.
export function guided(
  video: HTMLVideoElement,
  rail: HTMLElement,
  report: (s: typeof atStart) => void,
): NonNullable<ReturnType<typeof pilot>> {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const position = (at: number) => {
    const p = tour(at);
    return { x: p.cx, z: p.z, yaw: p.yaw };
  };
  const state = {
    ...atStart,
    position: position(-65),
    reduced: motion.matches,
  };
  const controller = new AbortController();
  const opts = { signal: controller.signal };
  let timer = 0;
  let visible = true;
  let active = true;
  const sync = () => {
    if (!active) return;
    window.clearTimeout(timer);
    if (
      state.paused ||
      state.map ||
      state.manual ||
      state.reduced ||
      !visible ||
      document.hidden
    ) {
      video.pause();
    } else if (!state.stop && !state.miniature) {
      video.play().catch(() => {
        if (
          active &&
          video.paused &&
          !state.paused &&
          !state.map &&
          !state.manual &&
          !state.stop &&
          visible
        ) {
          state.paused = true;
          report({ ...state });
        }
      });
    } else {
      video.pause();
      if (state.auto)
        timer = window.setTimeout(() => fly(state.stop + 1, true), 13000);
    }
    rail.style.setProperty("--progress", String(state.stop / last));
    report({ ...state });
  };
  function visit(i: number) {
    if (i < 0 || state.visited.includes(i)) return;
    state.visited = [...state.visited, i];
    try {
      localStorage.setItem(visitKey, JSON.stringify(state.visited));
    } catch {}
  }
  function fly(stop: number, auto = false) {
    if (!route[stop]) return;
    const z = route[stop].at;
    Object.assign(state, {
      stop,
      manual: false,
      near: -1,
      map: false,
      paused: false,
      auto: auto && stop < last && !state.reduced,
      position: position(z),
    });
    if (!stop) video.currentTime = 0;
    visit(stop - 1);
    sync();
  }
  function setMap(value: boolean) {
    state.map = value;
    sync();
  }
  function go(i: number) {
    const p = places[i];
    if (!p) return;
    if (p.stop) {
      fly(p.stop);
      return;
    }
    const stop = nearestChapter(p.x, p.z);
    Object.assign(state, {
      manual: true,
      map: false,
      stop,
      near: i,
      auto: false,
      position: { x: p.x, z: p.z, yaw: 0 },
    });
    visit(i);
    sync();
  }
  function togglePause() {
    state.paused = !state.paused;
    sync();
  }
  function remember() {
    if (state.near === -1) return;
    try {
      sessionStorage.setItem(resumeKey, String(state.near));
    } catch {}
    history.replaceState(history.state, "", "#flight");
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(rail.parentElement!.parentElement!);
  video.addEventListener("ended", () => fly(1, true), opts);
  // Keep the opening useful if video playback or its codec is unavailable.
  video.addEventListener(
    "error",
    () => {
      if (active && !state.miniature && !state.stop && !state.manual)
        fly(1, true);
    },
    opts,
  );
  document.addEventListener("visibilitychange", sync, opts);
  motion.addEventListener(
    "change",
    () => {
      state.reduced = motion.matches;
      sync();
    },
    opts,
  );
  try {
    const saved = JSON.parse(localStorage.getItem(visitKey) || "[]");
    if (Array.isArray(saved))
      state.visited = saved.filter((i) => Number.isInteger(i) && !!places[i]);
    const resume = sessionStorage.getItem(resumeKey);
    if (location.hash === "#flight" && resume !== null) {
      go(Number(resume));
      sessionStorage.removeItem(resumeKey);
    }
  } catch {}
  sync();
  return {
    fly,
    go,
    setMap,
    remember,
    togglePause,
    closeCard() {
      setMap(true);
    },
    assist() {
      if (state.auto || state.paused) togglePause();
      else fly(state.stop + 1, true);
    },
    takeControl() {
      setMap(true);
    },
    switchView() {},
    switchScene() {
      state.miniature = !state.miniature;
      sync();
    },
    changeAltitude() {},
    dispose() {
      active = false;
      observer.disconnect();
      controller.abort();
      clearTimeout(timer);
      video.pause();
    },
  };
}
