import type { pilot } from "./pilot";
import { atStart, visitKey, resumeKey } from "./flightState";
import { clamp, smooth, last } from "./route";
import { places, bearing } from "./places";
import { daylight, type Aircraft } from "./daylight";
import { ballpark } from "./coliseum";
import { hillClearance, observatory } from "./hills";
import { angle, roofs } from "./districts";

export const returnView = "oakland-return-mode";
export function surprise(visited: number[], avoid: number) {
  const candidates = places.map((_, i) => i).filter((i) => i !== avoid);
  const fresh = candidates.filter((i) => !visited.includes(i));
  const pool = fresh.length ? fresh : candidates;
  const previous = places[avoid] ?? places[visited.at(-1) ?? -1];
  const otherKinds = pool.filter((i) => places[i].kind !== previous?.kind);
  const options = otherKinds.length ? otherKinds : pool;
  return options[Math.floor(Math.random() * options.length)];
}

export type FlightControls = NonNullable<ReturnType<typeof pilot>> & {
  intercept?: (on: boolean) => void;
};

export function explorer(
  canvas: HTMLCanvasElement,
  rail: HTMLElement,
  report: (state: typeof atStart) => void,
  radio: () => void,
  ready: () => void,
  flat: boolean,
  fail: () => void,
): FlightControls {
  const host = canvas.parentElement!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = {
    ...atStart,
    miniature: true,
    manual: true,
    reduced: motion.matches,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(visitKey) ?? "[]");
    if (Array.isArray(saved))
      state.visited = [
        ...new Set<number>(
          saved.filter((i) => Number.isInteger(i) && places[i]),
        ),
      ];
  } catch {}
  const publish = () => {
    rail.style.setProperty("--progress", String(state.stop / last));
    report({ ...state });
  };
  function visit(i: number) {
    if (state.visited.includes(i)) return;
    state.visited = [...state.visited, i];
    try {
      localStorage.setItem(visitKey, JSON.stringify(state.visited));
    } catch {}
  }
  const launch: Aircraft = {
    ...ballpark,
    y: 8.5,
    vx: 0,
    vz: 0,
    zoom: 1.09,
    orbit: 0,
    time: 0,
    travel: 1,
    chapter: 1,
    arc: 0,
  };
  const a = { ...launch };
  let departure = 0;
  const view = daylight(canvas, display, ready, flat);
  const input = new AbortController(),
    options = { signal: input.signal };
  const held = new Set<string>();
  const stick = host.querySelector<HTMLElement>("[data-stick]")!;
  const knob = host.querySelector<HTMLElement>("[data-knob]")!;
  let frame = 0,
    stamp = 0,
    active = true,
    visible = true,
    muted = -1,
    dx = 0,
    dy = 0,
    vertical = 0,
    altitude = 0;
  let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
  let trip: { from: Aircraft; t: number; duration: number } | null = null;
  // Keep story playback on the free-flight clock: map, tab visibility,
  // reduced motion, and the pause button all suspend it in the same place.
  let readingTime = 0;
  let interceptTime = -1;
  let wasPaused = false;
  function display() {
    if (active)
      view.draw(a, state.near, state.visited, state.reduced, interceptTime);
  }
  function intercept(on: boolean) {
    clear();
    if (on) wasPaused = state.paused;
    state.paused = on ? false : wasPaused;
    interceptTime = on ? (state.reduced ? 4 : 0) : -1;
    stamp = performance.now();
    publish();
    display();
    queue();
  }
  function queue() {
    if (
      active &&
      !frame &&
      visible &&
      !document.hidden &&
      !state.reduced &&
      !state.paused &&
      !state.map
    )
      frame = requestAnimationFrame(tick);
  }
  function clear() {
    held.clear();
    dx = dy = vertical = 0;
    drag = null;
    knob.style.transform = "";
  }
  function cancel() {
    trip = null;
    state.headingTo = -1;
    a.arc = 0;
  }
  function control() {
    if (!state.flying || trip || state.paused || state.map || state.auto) {
      state.auto = false;
      state.origin = false;
      cancel();
      state.flying = true;
      state.paused = false;
      state.map = false;
      publish();
    }
    queue();
  }
  // Both the home flight and the tour launch over home plate. Steering
  // cancels the departure in place, just like leaving any other rooftop.
  function flyOverHills(u: number) {
    const t = smooth((u - 0.18) / 0.59);
    a.x = ballpark.x + (observatory[0] + 1.8 - ballpark.x) * t;
    a.z = ballpark.z + (observatory[1] + 3 - ballpark.z) * t;
    a.y = launch.y + (20.1 - launch.y) * t + 14 * Math.sin(Math.PI * t);
    a.yaw = angle - Math.sin(Math.PI * t) * 0.5;
    a.orbit = -0.27 * smooth(u);
    a.zoom =
      launch.zoom + (0.78 - launch.zoom) * t + 0.52 * Math.sin(Math.PI * t);
  }
  function flyDowntown(elapsed: number) {
    departure += elapsed;
    const t = smooth((departure - 1.4) / 4);
    const arc = Math.sin(Math.PI * t);
    a.x = ballpark.x + (-7 + Math.sin(a.time * 0.54) * 1.17 - ballpark.x) * t;
    a.z = ballpark.z + (8 + Math.sin(a.time * 0.33) * 1.24 - ballpark.z) * t;
    a.y =
      launch.y +
      (10.6 - launch.y) * t +
      10.5 * arc +
      Math.sin(a.time * 0.56) * 0.43;
    a.yaw = angle + 0.29 * Math.sin(a.time * 0.69);
    a.zoom =
      launch.zoom +
      (1 - launch.zoom) * t +
      0.19 * arc +
      0.016 * Math.sin(a.time * 0.23);
    a.chapter = 1 - t;
    a.travel = 1 - smooth((t - 0.25) / 0.75);
  }
  function reset(origin = false) {
    cancel();
    clear();
    muted = -1;
    altitude = 0;
    Object.assign(a, launch);
    departure = 0;
    if (origin && state.reduced) flyOverHills(1);
    readingTime = 0;
    stamp = performance.now();
    rail.style.setProperty("--read", "0");
    Object.assign(state, {
      origin,
      auto: origin && !state.reduced,
      stop: 0,
      near: -1,
      map: false,
      flying: false,
      paused: false,
    });
    publish();
    display();
    queue();
  }
  function setMap(open: boolean) {
    clear();
    state.map = open;
    state.position = { x: a.x, z: a.z, yaw: a.yaw };
    publish();
    stamp = performance.now();
    queue();
  }
  function togglePause() {
    if (state.reduced) return;
    state.paused = !state.paused;
    clear();
    stamp = performance.now();
    publish();
    queue();
  }
  function closeCard() {
    state.origin = false;
    if (state.auto && state.paused) {
      state.paused = false;
      queue();
    }
    state.auto = false;
    muted = state.near;
    state.near = -1;
    publish();
    display();
  }
  function arrive(i: number) {
    cancel();
    state.near = i;
    state.stop = places[i].stop;
    if (!state.stop || state.stop === last) state.auto = false;
    readingTime = 0;
    rail.style.setProperty("--read", "0");
    visit(i);
    publish();
  }
  function go(i: number, resume = false, follow = false) {
    if (!places[i]) return;
    clear();
    muted = -1;
    altitude = 0;
    Object.assign(state, {
      paused: false,
      map: false,
      headingTo: i,
      origin: false,
      auto: follow && !!places[i].stop && !state.reduced,
      flying: true,
      near: -1,
    });
    const [x, , z] = roofs[i];
    stamp = performance.now();
    trip = {
      from: { ...a },
      t: 0,
      duration:
        places[i].stop && !resume
          ? clamp(Math.hypot(x - a.x, z - a.z) / 17, 1.55, 2.65)
          : clamp(Math.hypot(x - a.x, z - a.z) / 24, 1, 1.95),
    };
    if (state.reduced || resume) approach(4);
    else publish();
    display();
    queue();
  }
  function approach(dt: number) {
    const path = trip!,
      start = path.from,
      i = state.headingTo;
    path.t += dt;
    const u = clamp(path.t / path.duration),
      m = smooth(u),
      arc = Math.sin(Math.PI * u);
    const [x, y, z] = roofs[i],
      yaw = Math.atan2(start.x - x, start.z - z);
    a.arc = arc;
    a.chapter = start.chapter + (Number(!!places[i].stop) - start.chapter) * m;
    a.travel = start.travel + (1 - start.travel) * smooth(u * 1.62);
    a.x = start.x + (x - start.x) * m;
    a.z = start.z + (z - start.z) * m;
    a.y = start.y + (y + 2.55 - start.y) * m + arc * (6 + path.duration * 2.5);
    a.yaw =
      start.yaw +
      bearing(yaw - start.yaw) * smooth(u * 3) +
      bearing(angle - yaw) * smooth((u - 0.55) / 0.45);
    a.vx = ((x - start.x) * arc) / path.duration;
    a.vz = ((z - start.z) * arc) / path.duration;
    a.orbit = start.orbit * (1 - m);
    a.zoom = start.zoom + (1 - start.zoom) * m;
    if (u >= 1) arrive(i);
  }
  const inputAxis = (...keys: string[]) =>
    Number(keys.some((k) => held.has(k)));
  function steer(dt: number) {
    const ease = 1 - Math.exp(-dt * 7);
    const right =
      dx + inputAxis("d", "ArrowRight") - inputAxis("a", "ArrowLeft");
    const down = dy + inputAxis("s", "ArrowDown") - inputAxis("w", "ArrowUp");
    const climb = vertical + inputAxis("r", "+", "=") - inputAxis("f", "-");
    altitude = clamp(altitude + climb * dt * 11, -7, 22);
    a.zoom += (1 + altitude * 0.039 - a.zoom) * ease;
    if (view.orbit)
      a.orbit = bearing(a.orbit + (inputAxis("e") - inputAxis("q")) * dt * 1.1);
    const yaw = angle + a.orbit,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    const speed = (15 * a.zoom) / Math.max(1, Math.hypot(right, down));
    a.vx += ((right * c + down * s) * speed - a.vx) * ease;
    a.vz += ((down * c - right * s) * speed - a.vz) * ease;
    if (Math.hypot(a.vx, a.vz) > 1)
      a.yaw += bearing(Math.atan2(-a.vx, -a.vz) - a.yaw) * ease;
    a.x = clamp(a.x + a.vx * dt, -41, 55);
    a.z = clamp(a.z + a.vz * dt, -54, 64);
    a.travel = clamp(a.travel + dt * 0.91);
    let closest = -1,
      best = 4.7,
      high = 0;
    roofs.forEach(([x, y, z], i) => {
      const d = Math.hypot(a.x - x, a.z - z);
      high = Math.max(high, y * smooth(1 - (d - 3) / 7));
      if (i === muted) {
        if (d > 7) muted = -1;
        else return;
      }
      if (d < best) {
        closest = i;
        best = d;
      }
    });
    if (state.near >= 0) {
      const [x, , z] = roofs[state.near];
      if (Math.hypot(a.x - x, a.z - z) < 6.1) closest = state.near;
    }
    if (closest !== state.near) {
      if (closest < 0) {
        state.near = -1;
        publish();
      } else arrive(closest);
    }
    a.chapter += (Number(!!places[closest]?.stop) - a.chapter) * ease;
    const ridge = hillClearance(a.x, a.z);
    const distance = Math.hypot(a.x - ballpark.x, a.z - ballpark.z);
    const bowl =
      11.65 * smooth((distance - 4) / 6) * smooth((19 - distance) / 4);
    const height = Math.max(high + 2.55, ridge + 2.55, bowl, 7.8 + altitude);
    a.y += (height - a.y) * (1 - Math.exp(-dt * (height > a.y ? 9 : 3.2)));
    a.y = Math.max(a.y, ridge + 1.1, bowl);
  }
  function tick(now: number) {
    frame = 0;
    if (
      !active ||
      !visible ||
      document.hidden ||
      state.map ||
      state.paused ||
      state.reduced
    )
      return;
    // Limit manual steering per frame but keep the cinematic route on real time.
    const elapsed = (now - stamp) / 1000;
    const dt = Math.min(elapsed, 0.16);
    if (dt < 0.026) {
      queue();
      return;
    }
    stamp = now;
    a.time += dt;
    if (interceptTime >= 0) {
      interceptTime += elapsed;
      display();
      queue();
      return;
    }
    if (trip) approach(elapsed);
    else if (state.origin && state.auto) {
      readingTime += elapsed;
      const u = clamp(readingTime / 8);
      rail.style.setProperty("--read", String(u));
      flyOverHills(u);
      if (u === 1) go(0, false, true);
    } else if (state.auto && state.near >= 0) {
      // A longer chapter gets a few more beats before departure.
      const seconds = Math.max(
        7,
        1.9 + places[state.near].blurb.split(/\s+/).length / 3.4,
      );
      readingTime += elapsed;
      const u = clamp(readingTime / seconds);
      rail.style.setProperty("--read", String(u));
      a.orbit = 0.095 * smooth(u);
      a.zoom = 1 - 0.08 * smooth(u);
      if (u === 1) go(state.stop, false, true);
    } else if (state.flying) steer(dt);
    else flyDowntown(elapsed);
    display();
    queue();
  }
  const keys = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "w",
    "a",
    "s",
    "d",
    "r",
    "f",
    "q",
    "e",
    "=",
    "+",
    "-",
  ];
  const name = (e: KeyboardEvent) =>
    e.key.length === 1 ? e.key.toLowerCase() : e.key;
  function press(e: KeyboardEvent) {
    if (
      !visible ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      document.querySelector("dialog[open]") ||
      host.getBoundingClientRect().bottom < innerHeight * 0.5
    )
      return;
    if (e.target !== document.body && !host.contains(e.target as Node)) return;
    const k = name(e);
    if (!e.repeat && (k === "m" || (k === "Escape" && state.map))) {
      setMap(!state.map);
      return;
    }
    if (state.map) return;
    if (keys.includes(k) && !state.reduced) {
      e.preventDefault();
      control();
      held.add(k);
    } else if (!e.repeat) {
      if (/^[0-6]$/.test(k)) {
        if (k === "0") reset();
        else go(Number(k) - 1);
      }
      if (k === " " && (e.target === document.body || e.target === canvas)) {
        e.preventDefault();
        togglePause();
      }
      if (k === "Escape") {
        if (state.origin) reset();
        else if (state.near >= 0) closeCard();
        else if (trip) control();
        else document.getElementById("terminal")?.click();
      }
    }
  }
  function pointer(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) {
      if (e.pointerType === "mouse" && e.currentTarget === canvas) {
        const box = canvas.getBoundingClientRect();
        canvas.style.cursor =
          view.pick(e.clientX - box.left, e.clientY - box.top) !== -1
            ? "pointer"
            : "";
      }
      return;
    }
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (state.reduced || (!drag.moved && Math.hypot(x, y) < 5)) return;
    if (
      !drag.moved &&
      e.currentTarget !== stick &&
      e.currentTarget !== canvas
    ) {
      canvas.setPointerCapture(e.pointerId);
    }
    drag.moved = true;
    control();
    const radius = Math.max(
      e.currentTarget === stick ? 37 : Math.min(95, canvas.clientWidth * 0.18),
      Math.hypot(x, y),
    );
    dx = x / radius;
    dy = y / radius;
    knob.style.transform = "translate(" + dx * 27 + "px," + dy * 27 + "px)";
  }
  // A drag can start on a marker as well as on the city. Transfer a
  // moving pointer to the canvas so release does not activate the link.
  const beacons = host.querySelectorAll<HTMLElement>("[data-beacon]");
  for (const el of [canvas as HTMLElement, stick, ...beacons]) {
    el.addEventListener(
      "pointerdown",
      (e) => {
        if (drag || state.map || e.button !== 0) return;
        if (e.pointerType === "mouse") canvas.focus({ preventScroll: true });
        el.setPointerCapture(e.pointerId);
        const box = el.getBoundingClientRect();
        drag = {
          id: e.pointerId,
          x: el === stick ? box.left + box.width / 2 : e.clientX,
          y: el === stick ? box.top + box.height / 2 : e.clientY,
          moved: false,
        };
        if (el === stick) pointer(e);
      },
      options,
    );
    el.addEventListener("pointermove", pointer, options);
    const end = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (
        e.type === "lostpointercapture" &&
        el !== canvas &&
        canvas.hasPointerCapture(e.pointerId)
      )
        return;
      const tap = !drag.moved && e.type === "pointerup" && el === canvas;
      drag = null;
      dx = dy = 0;
      knob.style.transform = "";
      if (tap) {
        const rect = canvas.getBoundingClientRect();
        const i = view.pick(e.clientX - rect.left, e.clientY - rect.top);
        if (i === -2) radio();
        else if (i >= 0) go(i);
      }
    };
    for (const event of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      el.addEventListener(event, end, options);
  }
  window.addEventListener("keydown", press, options);
  window.addEventListener("keyup", (e) => held.delete(name(e)), options);
  window.addEventListener("blur", clear, options);
  canvas.addEventListener("webglcontextlost", fail, options);
  motion.addEventListener(
    "change",
    () => {
      state.reduced = motion.matches;
      if (state.reduced) {
        state.auto = false;
        if (interceptTime >= 0) interceptTime = 4;
      }
      clear();
      if (state.reduced && trip) approach(4);
      state.paused = false;
      publish();
      display();
      queue();
    },
    options,
  );
  const resize = new ResizeObserver(() => {
    view.resize();
    display();
  });
  resize.observe(canvas);
  const observe = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) clear();
    else {
      stamp = performance.now();
      queue();
    }
  });
  observe.observe(canvas);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) clear();
      else {
        stamp = performance.now();
        queue();
      }
    },
    options,
  );
  display();
  publish();
  queue();
  return {
    fly: (n, follow = false, instant = false) =>
      n ? go(n - 1, instant, follow) : reset(follow),
    go,
    intercept,
    setMap,
    closeCard,
    togglePause,
    takeControl: control,
    assist() {
      if (
        state.reduced ||
        (!state.origin && !state.stop) ||
        state.stop === last
      )
        return;
      if (state.auto) {
        togglePause();
        return;
      }
      state.auto = true;
      state.paused = false;
      stamp = performance.now();
      readingTime = 0;
      rail.style.setProperty("--read", "0");
      publish();
      queue();
    },
    switchView: () => {},
    switchScene: () => {},
    changeAltitude(n) {
      if (n) control();
      vertical = n;
    },
    remember() {
      if (state.near < 0) return;
      try {
        sessionStorage.setItem(resumeKey, String(state.near));
        sessionStorage.setItem(returnView, "explore");
      } catch {}
      history.replaceState(history.state, "", "#flight");
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      input.abort();
      resize.disconnect();
      observe.disconnect();
      view.dispose();
    },
  };
}
