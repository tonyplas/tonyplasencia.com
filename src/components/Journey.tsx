"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Stamp from "./Stamp";
import styles from "./Journey.module.css";

const chapters = [
  {
    company: "Uber",
    year: "2016",
    scene: "car",
    title: "A car and a free afternoon.",
    story:
      "At Uber, I helped more than a thousand people sign up to drive in San Francisco. I kept thinking about what had changed for each driver. They already had a car and a free afternoon. Now they could find the person who needed a ride.",
  },
  {
    company: "Ritual.co",
    year: "2018",
    scene: "cafe",
    title: "The lunch rush.",
    story:
      "At Ritual.co, I worked with restaurants in San Francisco and helped launch Oakland and San Jose. I learned to see the lunch rush from both sides of the counter. You want to skip the line. The cook still has to make every sandwich in it.",
  },
  {
    company: "Setter",
    year: "2020",
    scene: "house",
    title: "Before the roof leaks.",
    story:
      "At Setter, I sold home services. I started wondering who else had a reason to keep a roof from leaking. That led me to Nationwide and American Family. Could we offer homeowners maintenance through the people who insured their homes?",
  },
  {
    company: "Underdog Protocol",
    year: "2021",
    scene: "cards",
    title: "One API call.",
    story:
      "My cofounder and I built Underdog Protocol so developers could create and send digital assets on Solana with an API call. At our peak, we reached $1M in annual recurring revenue. There was still a catch. You had to know how to code.",
  },
  {
    company: "Griffain",
    year: "2024",
    scene: "terminal",
    title: "What if you could just ask?",
    story:
      "At Griffain, we wanted anyone to be able to type “Swap my SOL for USDC” and have an agent make the trade. We grew to 80,000 signed-in users. Once people could ask software to move their money, I started thinking about when it should say, “Are you sure?”",
  },
  {
    company: "MoonPay Labs",
    year: "Now",
    scene: "moon",
    title: "Who gets to say yes?",
    story:
      "My cofounder and I joined MoonPay, where I’ve worked with the PayBox team to bring payments to AI assistants. I think about the difference between “Find me a flight” and “Book it.” I want an agent that knows exactly which one I asked for.",
  },
] as const;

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
