"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { poster } from "@/lib/districts";
import type { project } from "./flight/postcard";

// Keep the first frame in the page HTML, including in text-only, reduced
// motion and WebGL-disabled browsers. Never run a second city under a page.
export function Still({
  name,
  eager = false,
}: {
  name: string;
  eager?: boolean;
}) {
  return (
    <Image
      unoptimized
      src={poster(name)}
      width={1200}
      height={630}
      alt=""
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}

export function Miniature({
  name,
  detail = false,
  chapter = 0,
}: {
  name: string;
  detail?: boolean;
  chapter?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);
  const focus = useRef(0);
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    focus.current = chapter;
    refresh.current();
  }, [chapter]);
  const control = useRef<() => void>(() => {});
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = true,
      visible = false,
      busy = false,
      frame = 0,
      elapsed = 0,
      last = 0,
      stopAt = 8;
    let model: ReturnType<typeof project>;
    const reveal = (enabled: boolean) => {
      node.style.opacity = enabled ? "1" : "0";
      setLive(enabled);
    };
    function draw(now: number) {
      if (!model || !active) return;
      if (now - last >= 1000 / 24 - 1) {
        elapsed += Math.min(0.09, (now - last) / 1000);
        last = now;
        model.draw(elapsed, focus.current);
        if (detail && elapsed >= stopAt) {
          pause.current = true;
          setPaused(true);
          return;
        }
      }
      frame = requestAnimationFrame(draw);
    }
    async function run() {
      cancelAnimationFrame(frame);
      if (!active) return;
      if (reduced.matches) {
        reveal(false);
        return;
      }
      if (!visible || document.hidden || pause.current || busy) return;
      if (!model) {
        busy = true;
        try {
          const { project } = await import("./flight/postcard");
          if (!active || !visible || reduced.matches) return;
          const width = Math.max(
            node!.clientWidth,
            (node!.clientHeight * 1200) / 630,
          );
          const w = Math.min(
            1920,
            Math.ceil(width * Math.min(Math.max(devicePixelRatio, 1.5), 2)),
          );
          node!.width = w;
          node!.height = Math.round((w * 630) / 1200);
          model = project(node!, name);
          if (!model) return;
          model.draw(0, focus.current, true);
          reveal(true);
        } catch {
          reveal(false);
          return;
        } finally {
          busy = false;
        }
      } else reveal(true);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible =
          entry.isIntersecting && entry.intersectionRatio > (detail ? 0.66 : 0);
        void run();
      },
      { threshold: [0, 0.66] },
    );
    watch.observe(node);
    const lost = () => {
      cancelAnimationFrame(frame);
      reveal(false);
    };
    node.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", run);
    reduced.addEventListener("change", run);
    refresh.current = () => {
      if (pause.current) model?.draw(elapsed, focus.current, true);
    };
    control.current = () => {
      pause.current = !pause.current;
      setPaused(pause.current);
      if (detail && !pause.current) stopAt = elapsed + 8;
      void run();
    };
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", run);
      reduced.removeEventListener("change", run);
      node.removeEventListener("webglcontextlost", lost);
      model?.close();
    };
  }, [name, detail]);
  return (
    <>
      <span className="town-image" aria-hidden="true">
        {chapter && !live ? (
          <Image
            src={"/town/" + chapter + ".webp"}
            alt=""
            unoptimized
            width={1200}
            height={630}
          />
        ) : (
          <Still name={name} eager />
        )}
        <canvas ref={canvas} />
      </span>
      {live && (
        <button
          className="town-motion"
          type="button"
          onClick={() => control.current()}
          aria-label={paused ? "Play scene" : "Pause scene"}
          title={paused ? "Play scene" : "Pause scene"}
        >
          <svg
            viewBox="0 0 16 16"
            height="14"
            width="14"
            fill="currentColor"
            aria-hidden
          >
            <path
              d={paused ? "M3 1L15 8 3 15Z" : "M3 2h3v12H3zm7 0h3v12h-3z"}
            />
          </svg>
        </button>
      )}
    </>
  );
}
