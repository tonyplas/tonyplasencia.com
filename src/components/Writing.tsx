"use client";
import { useState } from "react";
import { series } from "@/lib/series";
import { ReadingLink } from "./Reading";
import { Still } from "./Miniature";
import { editions } from "@/lib/districts";
import type { Post } from "@/lib/blog";
type Entry = Omit<Post, "content" | "tags"> & { topics: string[] };

export default function Writing({ posts }: { posts: Entry[] }) {
  const [topic, set] = useState("All");
  const visible = posts.filter(
    (p) => topic === "All" || p.topics.includes(topic),
  );
  return (
    <>
      <div
        className="choices writingChoices"
        role="group"
        aria-label="Filter essays"
      >
        {["All", "Cities", "Agents", "Founding"].map((t) => (
          <button key={t} onClick={() => set(t)} aria-pressed={topic === t}>
            {t === "All" ? "All " + posts.length : t}
          </button>
        ))}
        <span className="micro">Tribune Tower · {visible.length} essays</span>
      </div>
      <div className="gazette" aria-live="polite">
        {visible.map((post, n) => {
          const i = series.findIndex((s) => s.slug === post.slug);
          return (
            <ReadingLink
              key={post.slug}
              className="story-tile"
              href={"/blog/" + post.slug}
            >
              <span className="district-tile">
                <Still name={editions[post.slug]} eager={!n} />
              </span>
              <div>
                <div className="micro">
                  {i >= 0 ? "Panopticon 0" + (i + 1) : post.date} /{" "}
                  {post.readingTime} min read
                </div>
                <h2>
                  {post.title} <span className="arrow" aria-hidden />
                </h2>
                <p>{post.excerpt}</p>
              </div>
            </ReadingLink>
          );
        })}
      </div>
    </>
  );
}
