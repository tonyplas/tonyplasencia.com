"use client";

import { useState, useEffect } from "react";
import styles from "./mat.module.css";

const round = 300;
export default function RoundClock() {
  const [seconds, setSeconds] = useState(round);
  const [until, setUntil] = useState(0);
  useEffect(() => {
    if (!until) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setSeconds(left);
      if (!left) setUntil(0);
    }, 250);
    return () => window.clearInterval(timer);
  }, [until]);
  return (
    <div className={styles.clock}>
      <button
        aria-label={until ? "Pause round timer" : "Start round timer"}
        onClick={() => {
          setUntil(until ? 0 : Date.now() + (seconds || round) * 1000);
          if (!seconds) setSeconds(round);
        }}
      >
        <span>{!seconds ? "Time’s up" : "Round timer"}</span>
        <span role="timer">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:
          {String(seconds % 60).padStart(2, "0")}
        </span>
        <svg
          width="12"
          height="12"
          fill="currentColor"
          viewBox="0 0 12 12"
          aria-hidden
        >
          <path
            d={until ? "M1 1h3.5v10H1zm6.5 0H11v10H7.5z" : "M2 0L12 6L2 12Z"}
          />
        </svg>
      </button>
      <button
        aria-label="Reset round timer"
        onClick={() => {
          setUntil(0);
          setSeconds(round);
        }}
      >
        ↺
      </button>
    </div>
  );
}
