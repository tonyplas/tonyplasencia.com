import type { Survey } from "./avenues";
import { route, clamp, smooth, last, type Pose } from "./route";
import { renderer } from "./renderer";
import { places, nearestChapter, bearing, bounds, distance } from "./places";
import { overlay, project } from "./hud";

export const atStart = {
  stop: 0,
  miniature: true,
  pov: false,
  auto: false,
  paused: false,
  manual: false,
  reduced: false,
  map: false,
  near: -1,
  headingTo: -1,
  visited: [] as number[],
  position: { x: 0, z: 0, yaw: 0 },
};
export const visitKey = "oakland-rooftops-v1",
  resumeKey = "oakland-return-v1";
const keys = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "a",
  "d",
  "w",
  "s",
  "q",
  "e",
  "r",
  "f",
  "+",
  "=",
  "-",
];
export function pilot(
  canvas: HTMLCanvasElement,
  rail: HTMLElement,
  report: (s: typeof atStart) => void,
  fallback: () => void,
  map: Survey,
  radio: () => void,
) {
  const gpu = renderer(canvas, display, map);
  if (!gpu) {
    fallback();
    return;
  }
  const target = canvas.parentElement!;
  const hud = overlay(target);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { ...atStart, reduced: motion.matches };
  const publish = () => report({ ...state });
  const pose: Pose = {
    z: -65,
    x: 0,
    lift: 0,
    time: 0,
    turn: 0,
    speed: 0,
  };
  type Camera = NonNullable<ReturnType<typeof gpu.paint>>;
  let camera: Camera | undefined;
  type Trip = { from: number; to: number; elapsed: number; duration: number };
  type Approach = {
    x: number;
    y: number;
    z: number;
    yaw: number;
    elapsed: number;
    duration: number;
  };
  let opening = false;
  let trip: Trip | null = null;
  let arrival: Approach | null = null;
  let frame = 0,
    stamp = 0,
    linger = 0,
    visible = true,
    destroyed = false;
  const held = new Set<string>();
  let drag: { id: number; x: number; y: number } | null = null;
  let dx = 0,
    dy = 0,
    vertical = 0,
    strafe = 0,
    desiredHeight = 58,
    muted = -1;
  try {
    const saved = JSON.parse(localStorage.getItem(visitKey) || "[]");
    if (Array.isArray(saved))
      state.visited = saved.filter((i) => Number.isInteger(i) && !!places[i]);
  } catch {}
  function visit(i: number) {
    if (i < 0 || state.visited.includes(i)) return;
    state.visited = [...state.visited, i];
    try {
      localStorage.setItem(visitKey, JSON.stringify(state.visited));
    } catch {}
  }
  function clearControls() {
    held.clear();
    dx = 0;
    dy = 0;
    vertical = 0;
    strafe = 0;
    drag = null;
    hud.stick(0, 0);
  }
  const telemetry = target.querySelector<HTMLElement>("[data-camera]")!;
  function switchScene() {
    canvas.style.cursor = "";
    state.miniature = !state.miniature;
    state.pov = false;
    pose.pov = false;
    if (!state.stop && !state.reduced) {
      opening = !state.miniature;
      trip = opening
        ? { from: -65, to: route[1].at, elapsed: 0, duration: 9 }
        : null;
      pose.z = -65;
    }
    display();
    publish();
    queue();
  }
  function switchView() {
    if (!state.manual) state.miniature = false;
    state.pov = !state.pov;
    pose.pov = state.pov;
    display();
    publish();
  }
  function display() {
    camera = gpu?.paint(
      pose,
      state.miniature && !state.manual ? state.stop : -1,
      state.reduced,
    );
    if (camera && state.pov) {
      const heading = (360 + Math.round((camera.yaw * 180) / Math.PI)) % 360;
      const label =
        "ALT " +
        Math.round(camera.cy) +
        " M  /  HDG " +
        String(heading).padStart(3, "0") +
        "°";
      if (telemetry.textContent !== label) telemetry.textContent = label;
    }
    if (camera && state.manual)
      hud.paint(camera, state.near, state.reduced ? 0 : pose.time);
    const z = state.manual ? route[state.stop].at : pose.z;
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
      !state.map &&
      !destroyed &&
      !state.reduced
    )
      frame = requestAnimationFrame(tick);
  }
  function fly(stop: number, auto = false, instant = false) {
    opening = false;
    clearControls();
    arrival = null;
    muted = -1;
    state.stop = clamp(stop, 0, last);
    state.auto = state.stop > 0 && auto && !state.reduced;
    const fromFree = state.manual;
    if (state.miniature) state.pov = pose.pov = false;
    Object.assign(state, {
      manual: false,
      map: false,
      near: -1,
      headingTo: -1,
      paused: false,
    });
    pose.free = undefined;
    const to = state.stop === 0 ? -65 : route[state.stop].at;
    if (fromFree || Math.abs(to - pose.z) > 420)
      pose.z = state.stop === 0 ? 42 : to - 143;
    const length = Math.abs(to - pose.z);
    linger = 0;
    if (instant || state.reduced || length < 0.5) {
      trip = null;
      Object.assign(pose, { z: to, speed: 0, turn: 0, x: 0, lift: 0 });
      visit(stop - 1);
      display();
    } else
      trip = {
        from: pose.z,
        to,
        duration: state.miniature
          ? 1.48
          : stop === 2 && Math.abs(pose.z - route[1].at) < 1
            ? 8
            : clamp(length / 88, 1.22, 5.8),
        elapsed: 0,
      };
    publish();
    queue();
  }
  function togglePause() {
    if (state.reduced) return;
    state.paused = !state.paused;
    if (state.paused) clearControls();
    stamp = performance.now();
    publish();
    queue();
  }
  function assist() {
    if (state.paused || state.auto) togglePause();
    else if (state.stop === last) fly(0, false, true);
    else fly(state.stop + 1, true);
  }
  function takeControl() {
    canvas.style.cursor = "";
    if (!state.manual || state.paused || arrival || state.map) {
      if (!pose.free && camera) {
        desiredHeight = camera.cy;
        pose.z = camera.z;
        pose.free = {
          x: camera.cx,
          y: camera.cy,
          yaw: camera.yaw,
          pitch: camera.pitch,
        };
      }
      opening = false;
      trip = null;
      arrival = null;
      Object.assign(state, {
        manual: true,
        auto: false,
        paused: false,
        map: false,
        headingTo: -1,
      });
      pose.speed = 0;
      publish();
      queue();
    }
  }
  function setMap(value: boolean) {
    clearControls();
    if (value && camera)
      state.position = { x: camera.cx, z: camera.z, yaw: camera.yaw };
    state.map = value;
    publish();
    stamp = performance.now();
    queue();
  }
  function closeCard() {
    muted = state.near;
    state.near = -1;
    publish();
  }
  function locate() {
    const point = pose.free!;
    const dist = (i: number) => distance(point.x, pose.z, places[i]);
    if (muted >= 0 && dist(muted) > 122) muted = -1;
    let closest = -1,
      best = 104;
    for (let i = 0; i < places.length; i++) {
      if (i === muted) continue;
      const d = dist(i);
      if (d < best && Math.abs(point.y - places[i].roof) < 124) {
        best = d;
        closest = i;
      }
    }
    if (state.near >= 0 && dist(state.near) < (closest < 0 ? 120 : 85))
      closest = state.near;
    let stop = nearestChapter(point.x, pose.z);
    if (closest >= 0 && places[closest].stop) stop = places[closest].stop;
    if (state.near !== closest || state.stop !== stop) {
      state.near = closest;
      state.stop = stop;
      visit(closest);
      publish();
    }
  }
  function landingHeight(index: number) {
    const p = places[index];
    return Math.max(p.roof + 37, gpu!.clearance(p.x, p.z - 78));
  }
  function dock(index: number) {
    const site = places[index];
    pose.z = site.z - 78;
    pose.free = { x: site.x, y: landingHeight(index), yaw: 0, pitch: 0.238 };
    pose.turn = 0;
    pose.lift = 0;
    pose.speed = 0;
    pose.x = 0;
    desiredHeight = pose.free.y;
    arrival = null;
    state.headingTo = -1;
    state.near = index;
    state.stop = nearestChapter(site.x, site.z);
    visit(index);
    publish();
    display();
  }
  function go(index: number, resume = false) {
    if (!places[index]) return;
    if (places[index].stop) {
      fly(places[index].stop);
      return;
    }
    clearControls();
    takeControl();
    muted = -1;
    const from = pose.free!;
    const metres = Math.hypot(
      places[index].x - from.x,
      places[index].z - 78 - pose.z,
    );
    if (resume || state.reduced || metres < 8) {
      dock(index);
      return;
    }
    arrival = {
      ...from,
      z: pose.z,
      elapsed: 0,
      duration: clamp(metres / 126, 1.6, 5.6),
    };
    state.near = -1;
    state.headingTo = index;
    publish();
    queue();
  }
  function approach(dt: number) {
    const a = arrival!,
      c = pose.free!,
      p = places[state.headingTo];
    a.elapsed += dt;
    const u = clamp(a.elapsed / a.duration),
      mix = smooth(u);
    const dir = Math.atan2(p.x - a.x, p.z - 78 - a.z);
    c.x = a.x + (p.x - a.x) * mix;
    pose.z = a.z + (p.z - 78 - a.z) * mix;
    c.yaw = bearing(
      a.yaw +
        bearing(dir - a.yaw) * smooth(u * 3) +
        bearing(-dir) * smooth((u - 0.46) / 0.54),
    );
    const arc = Math.sin(u * Math.PI);
    c.y = Math.max(
      gpu!.clearance(c.x, pose.z),
      a.y +
        (landingHeight(state.headingTo) - a.y) * mix +
        arc * Math.min(104, a.duration * 21),
    );
    c.pitch = 0.238 + arc * 0.287;
    pose.speed = arc * 0.64;
    pose.turn = Math.sin(dir) * arc * 0.38;
    pose.lift = 0;
    if (u === 1) dock(state.headingTo);
  }
  function freeFlight(
    dt: number,
    ease: number,
    steer: number,
    throttle: number,
  ) {
    const c = pose.free!;
    pose.turn += (steer - pose.turn) * ease;
    pose.speed += (throttle - pose.speed) * ease;
    const input = (...names: string[]) =>
      Number(names.some((k) => held.has(k)));
    const side = input("e") - input("q"),
      climb = vertical + input("r", "+", "=") - input("f", "-");
    strafe += (side - strafe) * ease;
    pose.lift += (clamp(climb, -1, 1) - pose.lift) * ease;
    c.yaw = bearing(c.yaw + pose.turn * dt * 1.48);
    const forward = pose.speed * (c.y > 200 ? 229 : 126),
      right = strafe * 75;
    c.x = clamp(
      c.x + dt * (Math.sin(c.yaw) * forward + Math.cos(c.yaw) * right),
      bounds.west,
      bounds.east,
    );
    pose.z = clamp(
      pose.z + dt * (Math.cos(c.yaw) * forward - Math.sin(c.yaw) * right),
      bounds.south,
      bounds.north,
    );
    desiredHeight = clamp(desiredHeight + dt * 78 * pose.lift, 30, 420);
    const safe = gpu!.clearance(c.x, pose.z);
    const lead = gpu!.clearance(
      c.x + Math.sin(c.yaw) * forward * 0.34 + Math.cos(c.yaw) * right * 0.34,
      pose.z +
        Math.cos(c.yaw) * forward * 0.34 -
        Math.sin(c.yaw) * right * 0.34,
    );
    const wanted = Math.max(desiredHeight, lead, safe);
    c.y = Math.max(
      safe,
      c.y + (wanted - c.y) * (1 - Math.exp(-dt * (wanted > c.y ? 4.3 : 1.8))),
    );
    // Keep a nearby rooftop in view as the drone gains or loses altitude.
    let pitch = 0.185 + smooth((c.y - 58) / 179) * 0.53 + 0.021 * pose.speed;
    const selected = places[state.near];
    if (selected) {
      const angle = bearing(
        Math.atan2(selected.x - c.x, selected.z - pose.z) - c.yaw,
      );
      const gaze = Math.atan2(
        c.y - selected.roof - (selected.stop ? 0 : 21),
        Math.max(30, distance(c.x, pose.z, selected)),
      );
      pitch +=
        (clamp(0.19 + gaze, -0.095, 0.7) - pitch) *
        smooth(1 - Math.abs(angle) / 0.64);
    }
    c.pitch += (pitch - c.pitch) * (1 - Math.exp(-dt * 3.3));
    pose.x += (0.34 * pose.turn + strafe * 0.28 - pose.x) * ease;
    locate();
  }
  let slowFrames = 0;
  function tick(ts: number) {
    frame = 0;
    if (
      destroyed ||
      state.paused ||
      state.map ||
      state.reduced ||
      !visible ||
      document.hidden
    )
      return;
    const dt = clamp((ts - (stamp || ts)) / 1000, 0, 0.124);
    if (stamp && dt < (state.miniature && !state.manual ? 0.03 : 0.016)) {
      queue();
      return;
    }
    stamp = ts;
    // Preserve the controls and slow the pixel fill rate on constrained devices.
    slowFrames = dt > 0.049 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames >= 12) {
      gpu!.simplify();
      slowFrames = 0;
    }
    pose.time += dt;
    const ease = 1 - Math.exp(-dt * 6.6);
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
    if (arrival) approach(dt);
    else if (state.manual) freeFlight(dt, ease, steer, throttle);
    else {
      const prev = pose.z;
      if (trip) {
        trip.elapsed += dt;
        pose.z =
          trip.from +
          (trip.to - trip.from) * smooth(trip.elapsed / trip.duration);
        if (opening && pose.z >= 143) {
          opening = false;
          state.stop = 1;
          state.auto = true;
          publish();
        }
        if (trip.elapsed >= trip.duration) {
          trip = null;
          visit(state.stop - 1);
          if (state.stop === last) state.auto = false;
          publish();
        }
      } else if (state.auto) {
        linger += dt;
        if (linger >= 13) fly(state.stop + 1, true);
      }
      pose.x *= 1 - ease;
      pose.turn *= 1 - ease;
      pose.lift *= 1 - ease;
      if (dt > 0) pose.speed = clamp((pose.z - prev) / (dt * 114), -1, 1);
    }
    display();
    queue();
  }
  function roof(e: MouseEvent) {
    if (!state.miniature || state.map || state.manual) return;
    const box = canvas.getBoundingClientRect();
    return gpu?.pick(
      (e.clientX - box.left) / box.width,
      (e.clientY - box.top) / box.height,
    );
  }
  function onDown(e: PointerEvent) {
    if (e.button !== 0 || state.reduced || state.map || drag) return;
    const el = e.currentTarget as HTMLElement;
    if (e.pointerType === "mouse") canvas.focus({ preventScroll: true });
    el.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (el !== canvas) {
      const box = el.getBoundingClientRect();
      drag.x = box.left + box.width / 2;
      drag.y = box.top + box.height / 2;
      onMove(e);
    }
  }
  function onMove(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) {
      if (e.pointerType === "mouse")
        canvas.style.cursor = roof(e) ? "pointer" : "";
      return;
    }
    canvas.style.cursor = "";
    const x = e.clientX - drag.x,
      y = drag.y - e.clientY;
    if (Math.hypot(x, y) < 5 && !state.manual) return;
    takeControl();
    const rad =
      e.currentTarget === canvas
        ? Math.min(125, canvas.clientWidth * 0.224)
        : 36;
    const axis = (v: number) =>
      clamp((Math.sign(v) * Math.max(0, Math.abs(v) - 4)) / rad, -1, 1);
    dx = axis(x);
    dy = axis(y);
    hud.stick(dx, dy);
  }
  function release(e: PointerEvent) {
    if (e.pointerId === drag?.id) {
      dx = 0;
      dy = 0;
      drag = null;
      hud.stick(0, 0);
    }
  }
  function press(e: KeyboardEvent) {
    if (
      document.querySelector("dialog[open]") ||
      !visible ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    )
      return;
    const here = e.target === document.body || e.target === canvas;
    if (!here && !target.contains(e.target as Node)) return;
    if (target.getBoundingClientRect().bottom < window.innerHeight * 0.52)
      return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if ((k === "m" || (k === "Escape" && state.map)) && !e.repeat) {
      setMap(!state.map);
      return;
    }
    if (state.map) return;
    if (keys.includes(k) && !state.reduced) {
      e.preventDefault();
      takeControl();
      held.add(k);
      hud.stick(
        Number(held.has("d") || held.has("ArrowRight")) -
          Number(held.has("a") || held.has("ArrowLeft")),
        Number(held.has("w") || held.has("ArrowUp")) -
          Number(held.has("s") || held.has("ArrowDown")),
      );
    } else if (!e.repeat) {
      if (k === "v") switchView();
      if (/^[0-6]$/.test(k)) fly(Number(k));
      if (k === " " && here) {
        e.preventDefault();
        togglePause();
      }
      if (k === "Escape") document.getElementById("terminal")?.click();
    }
  }
  function up(e: KeyboardEvent) {
    held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (!held.size) hud.stick(0, 0);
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
      stamp = performance.now();
      queue();
    }
  }
  function remember() {
    if (state.near < 0) return;
    const p = places[state.near];
    if (camera && p.kind === "Essay") {
      const box = canvas.getBoundingClientRect();
      const at = project(camera, { ...p, roof: p.roof - 15 });
      if (
        at.range > 0 &&
        at.x > 0 &&
        at.x < box.width &&
        at.y > 0 &&
        at.y < box.height
      ) {
        target.style.setProperty("--rooftop-x", String(at.x + box.left) + "px");
        target.style.setProperty("--rooftop-y", String(at.y + box.top) + "px");
      }
      clearControls();
      pose.speed = pose.turn = pose.lift = 0;
    }
    try {
      sessionStorage.setItem(resumeKey, String(state.near));
    } catch {}
    history.replaceState(history.state, "", "#flight");
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const events = new AbortController(),
    opts = { signal: events.signal };
  const stick = target.querySelector<HTMLElement>("[data-stick]")!;
  for (const el of [canvas as HTMLElement, stick]) {
    el.addEventListener("pointerdown", onDown, opts);
    el.addEventListener("pointermove", onMove, opts);
    for (const type of [
      "lostpointercapture",
      "pointercancel",
      "pointerup",
    ] as const)
      el.addEventListener(type, release, opts);
  }
  canvas.addEventListener(
    "click",
    (e) => {
      const stop = roof(e);
      if (stop === 7) radio();
      else if (stop === 8) go(places.findIndex((p) => p.id === "dads-shop"));
      else if (stop) fly(stop);
    },
    opts,
  );
  canvas.addEventListener("webglcontextlost", fallback, opts);
  window.addEventListener("keydown", press, opts);
  window.addEventListener("keyup", up, opts);
  window.addEventListener("blur", clearControls, opts);
  document.addEventListener("visibilitychange", visibility, opts);
  motion.addEventListener("change", changeMotion, opts);
  size();
  try {
    const saved = sessionStorage.getItem(resumeKey);
    if (
      location.hash === "#flight" &&
      saved !== null &&
      places[Number(saved)]
    ) {
      takeControl();
      dock(Number(saved));
      sessionStorage.removeItem(resumeKey);
    }
  } catch {}
  publish();
  queue();
  return {
    fly,
    go,
    assist,
    switchView,
    switchScene,
    togglePause,
    takeControl,
    setMap,
    closeCard,
    remember,
    changeAltitude(direction: number) {
      if (direction) takeControl();
      vertical = direction;
    },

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
