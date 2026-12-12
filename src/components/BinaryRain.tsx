"use client";

import { useEffect, useRef } from "react";

export default function BinaryRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 700px)",
    );
    let timer: number | undefined;
    function start() {
      clearInterval(timer);
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      if (reduce.matches || document.hidden || !ctx) return;
      ctx.font = "11px monospace";
      const columns = Array.from(
        { length: Math.ceil(innerWidth / 22) },
        () => Math.random() * innerHeight,
      );
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        columns.forEach((y, index) => {
          const x = index * 22;
          if (Math.abs(x - innerWidth / 2) < 508) return;
          for (let i = 0; i < 12; i++) {
            ctx.fillStyle = "rgba(91,243,163," + (12 - i) / 90 + ")";
            ctx.fillText(
              (i + index + Math.floor(y / 55)) % 3 ? "0" : "1",
              x,
              y - i * 15,
            );
          }
          columns[index] =
            y > innerHeight + 190
              ? -Math.random() * 300
              : y + ((index % 3) + 1) * 2;
        });
      };
      tick();
      timer = window.setInterval(tick, 120);
    }
    start();
    window.addEventListener("resize", start);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", start);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="rain" />;
}
