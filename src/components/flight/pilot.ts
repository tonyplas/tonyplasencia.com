import { route, clamp, smooth, last, type Pose } from "./route";
import { renderer } from "./renderer";

export type FlightState = {
  stop: number;
  auto: boolean;
  paused: boolean;
  manual: boolean;
  reduced: boolean;
};

export const atStart: FlightState = {
  stop: 0,
  auto: false,
  paused: false,
  manual: false,
  reduced: false,
};
const keyMap = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "a",
  "d",
  "w",
  "s",
];
const now = () => performance.now();
export function pilot(
  canvas: HTMLCanvasElement,
  rail: HTMLElement,
  report: (state: FlightState) => void,
  fallback: () => void,
) {
  const gpu = renderer(canvas);
  if (!gpu) {
    fallback();
    return;
  }
  const target = canvas.parentElement!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { ...atStart, reduced: motion.matches };
  const publish = () => report({ ...state });
  const pose: Pose = {
    z: motion.matches ? 0 : -37,
    x: 0,
    lift: 0,
    time: 0,
    turn: 0,
    speed: 0,
  };
  type Trip = { from: number; to: number; elapsed: number; duration: number };
  const opening = (): Trip => ({ from: -37, to: 0, elapsed: 0, duration: 7.5 });
  let trip: Trip | null = state.reduced ? null : opening();
  let frame = 0,
    stamp = 0,
    linger = 0,
    visible = true,
    destroyed = false;
  const held = new Set<string>();
  let drag: { id: number; x: number; y: number } | null = null;
  let dx = 0,
    dy = 0;

  function clearControls() {
    held.clear();
    dx = 0;
    dy = 0;
    drag = null;
  }
  function display() {
    gpu?.paint(pose);
    const z = Math.max(0, pose.z);
    let segment = 0;
    while (segment < last - 1 && route[segment + 1].at < z) segment++;
    const progress =
      (segment +
        clamp(
          (z - route[segment].at) / (route[segment + 1].at - route[segment].at),
        )) /
      last;
    rail.style.setProperty("--progress", String(progress));
  }
  function queue() {
    if (
      !frame &&
      visible &&
      !document.hidden &&
      !state.paused &&
      !destroyed &&
      !state.reduced
    )
      frame = requestAnimationFrame(tick);
  }
  function fly(stop: number, auto = false, instant = false) {
    clearControls();
    state.stop = clamp(stop, 0, last);
    state.auto = state.stop > 0 && auto && !state.reduced;
    state.manual = false;
    state.paused = false;
    const to = route[state.stop].at;
    // For a nonadjacent destination, cut to the approach. Traversing
    // several districts in one transition is disorienting on a small screen.
    if (Math.abs(to - pose.z) > 420) {
      pose.z = to === 0 ? -37 : to - 143;
    }
    const length = Math.abs(to - pose.z);
    linger = 0;
    if (instant || state.reduced || length < 0.5) {
      trip = null;
      Object.assign(pose, { z: to, speed: 0, turn: 0, x: 0, lift: 0 });
      display();
    } else {
      trip = {
        from: pose.z,
        to,
        duration: clamp(length / 88, 1.22, 5.8),
        elapsed: 0,
      };
    }
    publish();
    queue();
  }
  function togglePause() {
    if (state.reduced) return;
    state.paused = !state.paused;
    if (state.paused) clearControls();
    stamp = now();
    publish();
    queue();
  }
  function assist() {
    if (state.paused) {
      togglePause();
      return;
    }
    if (state.auto) {
      togglePause();
    } else if (state.stop === last) {
      fly(0, false, true);
    } else fly(state.stop + 1, true);
  }
  function takeControl() {
    if (state.reduced) return;
    if (!state.manual || state.paused) {
      trip = null;
      state.manual = true;
      state.auto = false;
      state.paused = false;
      publish();
      queue();
    }
  }
  function tick(ts: number) {
    frame = 0;
    if (
      destroyed ||
      state.paused ||
      state.reduced ||
      !visible ||
      document.hidden
    )
      return;
    const dt = Math.max(0, Math.min((ts - (stamp || ts)) / 1000, 0.124));
    // Bound the refresh rate on high-DPI displays.
    if (stamp && dt < 0.016) {
      queue();
      return;
    }
    stamp = ts;
    pose.time += dt;
    const prevZ = pose.z,
      prevX = pose.x;
    const key = (a: string, b: string) => Number(held.has(a) || held.has(b));
    const steer = clamp(
      dx + key("ArrowRight", "d") - key("ArrowLeft", "a"),
      -1,
      1,
    );
    const throttle = clamp(
      dy + key("ArrowUp", "w") - key("ArrowDown", "s"),
      -1,
      1,
    );
    const ease = 1 - Math.exp(-dt * 4.8);
    if (trip) {
      trip.elapsed += dt;
      pose.z =
        trip.from +
        (trip.to - trip.from) * smooth(trip.elapsed / trip.duration);
      if (trip.elapsed >= trip.duration) {
        trip = null;
        if (state.stop === last) {
          state.auto = false;
          publish();
        }
      }
    } else if (state.manual) {
      const velocity = pose.speed + (throttle - pose.speed) * ease;
      pose.z = clamp(pose.z + velocity * dt * 114, -37, route[last].at);
      let i = 0;
      while (i < last && pose.z > (route[i].at + route[i + 1].at) * 0.5) i++;
      if (state.stop !== i) {
        state.stop = i;
        publish();
      }
    } else if (state.auto) {
      linger += dt;
      if (linger >= 13) fly(state.stop + 1, true);
    }
    pose.x += (steer - pose.x) * ease;
    pose.lift += (throttle - pose.lift) * ease;
    pose.turn +=
      (steer * 0.67 +
        clamp(((pose.x - prevX) / Math.max(0.01, dt)) * 0.18, -0.58, 0.58) -
        pose.turn) *
      ease;
    if (dt > 0) pose.speed = clamp((pose.z - prevZ) / (dt * 114), -1, 1);
    display();
    queue();
  }
  function onDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || state.reduced) return;
    if (e.pointerType === "mouse") canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  function onMove(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const x = e.clientX - drag.x,
      y = drag.y - e.clientY;
    if (Math.hypot(x, y) < 5 && !state.manual) return;
    takeControl();
    const rad = Math.min(115, canvas.clientWidth * 0.215);
    dx = clamp(x / rad, -1, 1);
    dy = clamp((Math.sign(y) * Math.max(0, Math.abs(y) - 6)) / rad, -1, 1);
  }
  function release(e: PointerEvent) {
    if (e.pointerId === drag?.id) {
      dx = 0;
      dy = 0;
      drag = null;
    }
  }
  function press(e: KeyboardEvent) {
    if (!visible || e.ctrlKey || e.altKey || e.metaKey) return;
    const here = e.target === document.body || e.target === canvas;
    if (!here && !target.contains(e.target as Node)) return;
    if (target.getBoundingClientRect().bottom < window.innerHeight * 0.52)
      return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (keyMap.includes(k) && !state.reduced) {
      e.preventDefault();
      takeControl();
      held.add(k);
    } else if (!e.repeat) {
      if (/^[0-6]$/.test(k)) fly(Number(k));
      if (k === " " && here) {
        e.preventDefault();
        togglePause();
      }
      if (k === "Escape") document.getElementById("terminal")?.scrollIntoView();
    }
  }
  function up(e: KeyboardEvent) {
    held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  }
  function size() {
    gpu?.resize();
    display();
  }
  function changeMotion() {
    state.reduced = motion.matches;
    fly(state.stop, false, true);
  }
  function visibility() {
    if (!visible || document.hidden) {
      clearControls();
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      stamp = now();
      queue();
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const events = new AbortController();
  const opts = { signal: events.signal };
  canvas.addEventListener("pointerdown", onDown, opts);
  canvas.addEventListener("pointermove", onMove, opts);
  canvas.addEventListener("lostpointercapture", release, opts);
  canvas.addEventListener("pointercancel", release, opts);
  canvas.addEventListener("pointerup", release, opts);
  canvas.addEventListener("webglcontextlost", fallback, opts);
  window.addEventListener("keydown", press, opts);
  window.addEventListener("keyup", up, opts);
  window.addEventListener("blur", clearControls, opts);
  document.addEventListener("visibilitychange", visibility, opts);
  motion.addEventListener("change", changeMotion, opts);
  size();
  publish();
  queue();
  return {
    fly,
    assist,
    togglePause,
    dispose() {
      destroyed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      events.abort();
      gpu.dispose();
    },
  };
}
