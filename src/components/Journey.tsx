"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Stamp from "./Stamp";
import styles from "./Journey.module.css";

import { chapters } from "@/lib/chapters";

export default function Journey() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const chapter = chapters[index];
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const advance = (n: number) => (n + chapters.length) % chapters.length;

  return (
    <section
      id="story"
      className={styles.journey}
      aria-labelledby="story-title"
      onTouchStart={(e) => {
        const point = e.touches[0];
        swipe.current =
          e.touches.length === 1
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchCancel={() => {
        swipe.current = null;
      }}
      onTouchEnd={(e) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - start.x,
          dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 2)
          setIndex(advance(index + (dx < 0 ? 1 : -1)));
      }}
    >
      <div className="section-top">
        <h2 id="story-title">My story</h2>
        <Link href="/resume">
          Work history <span className="arrow" aria-hidden="true" />
        </Link>
      </div>
      <div
        className={styles.stamps}
        role="tablist"
        aria-label="Chapters of my story"
      >
        {chapters.map((c, i) => (
          <button
            role="tab"
            id={"chapter-" + c.scene}
            key={c.scene}
            aria-selected={i === index}
            aria-controls="chapter"
            aria-label={c.company + ", " + c.year}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            onKeyDown={(e) => {
              const keys: Record<string, number> = {
                ArrowLeft: advance(i - 1),
                ArrowRight: advance(i + 1),
                Home: 0,
                End: chapters.length - 1,
              };
              const target = keys[e.key];
              if (target === undefined) return;
              e.preventDefault();
              setIndex(target);
              tabs.current[target]?.focus({ preventScroll: true });
            }}
          >
            <span className={styles.frame}>
              <Stamp scene={c.scene} />
            </span>
            <span className={styles.employer}>{c.company}</span>
            <span className={styles.year}>{c.year}</span>
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        id="chapter"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={"chapter-" + chapter.scene}
      >
        <div className={styles.step}>
          <span className="micro">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(chapters.length).padStart(2, "0")} &nbsp; · &nbsp;{" "}
            {chapter.company}
          </span>
          <div>
            <button
              onClick={() => setIndex(advance(index - 1))}
              aria-label="Previous chapter"
            >
              ←
            </button>
            <button
              onClick={() => setIndex(advance(index + 1))}
              aria-label="Next chapter"
            >
              →
            </button>
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className={styles.story} key={chapter.scene}>
            <h3>{chapter.title}</h3>
            <p>{chapter.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
