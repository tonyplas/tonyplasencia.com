"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Flight.module.css";

// Synthesized ambience is separate from Tony.fm and only starts on a gesture.
function engine() {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const rain = context.createBuffer(
    1,
    context.sampleRate * 6,
    context.sampleRate,
  );
  const samples = rain.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function layer(hz: number, rate: number, pan: number) {
    const src = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      motion = context.createOscillator(),
      lfo = context.createGain(),
      level = context.createGain(),
      stereo = context.createStereoPanner();
    src.buffer = rain;
    src.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = hz;
    motion.frequency.value = rate;
    lfo.gain.value = hz * 0.28;
    motion.connect(lfo).connect(filter.frequency);
    stereo.pan.value = pan;
    level.gain.value = 0.1;
    src.connect(filter).connect(level).connect(stereo).connect(master);
    src.start(0, Math.random() * 4);
    motion.start();
    return level.gain;
  }
  const bay = layer(630, 0.135, -0.42),
    wind = layer(1560, 0.071, 0.41),
    street = layer(260, 0.23, 0);
  return {
    context,
    mix(enabled: boolean, water: boolean) {
      const now = context.currentTime;
      master.gain.setTargetAtTime(enabled ? 0.48 : 0, now, 0.24);
      bay.setTargetAtTime(water ? 0.34 : 0.08, now, 0.89);
      wind.setTargetAtTime(0.09, now, 0.56);
      street.setTargetAtTime(water ? 0.13 : 0.43, now, 0.7);
    },
  };
}
export default function Ambient({
  paused,
  water,
}: {
  paused: boolean;
  water: boolean;
}) {
  const player = useRef<ReturnType<typeof engine> | null>(null);
  const [on, set] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    const change = () =>
      player.current?.mix(on && !paused && !document.hidden, water);
    change();
    document.addEventListener("visibilitychange", change);
    const idle = on
      ? 0
      : window.setTimeout(() => {
          void player.current?.context.close();
          player.current = null;
        }, 1600);
    return () => {
      window.clearTimeout(idle);
      document.removeEventListener("visibilitychange", change);
    };
  }, [on, paused, water]);
  useEffect(
    () => () => {
      void player.current?.context.close();
      player.current = null;
    },
    [],
  );
  return (
    <button
      className={styles.sound}
      aria-label="Oakland ambient sound"
      aria-pressed={on}
      disabled={error}
      onClick={async () => {
        if (on) {
          set(false);
          return;
        }
        try {
          const audio = (player.current ??= engine());
          await audio.context.resume();
          set(true);
        } catch {
          fail(true);
        }
      }}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden
      >
        <path d="M2 7H5L10 3V17L5 13H2Z" />
        <path
          d={
            on ? "M13 6Q17 10 13 14M16 3Q22 10 16 17" : "M13 8L18 13M18 8L13 13"
          }
        />
      </svg>
      {error ? "Unavailable" : on ? "City sound on" : "City sound"}
    </button>
  );
}
