"use client";
import { ReadingLink } from "@/components/Reading";
import { useState } from "react";
import { series } from "@/lib/series";
import EssayArt from "./EssayArt";
import type { Post } from "@/lib/blog";
type Entry = Omit<Post, "content" | "tags"> & { topics: string[] };
export default function Writing({ posts }: { posts: Entry[] }) {
  const [topic, setTopic] = useState("All");
  return (
    <>
      <div className="choices" aria-label="Filter essays">
        {["All", "Panopticon", "Agency", "Distribution", "Ownership"].map(
          (t) => (
            <button
              key={t}
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      <div className="directory" aria-live="polite">
        {posts
          .filter((p) => topic === "All" || p.topics.includes(topic))
          .map((p) => {
            const idx = series.findIndex((e) => e.slug === p.slug);
            return (
              <ReadingLink
                key={p.slug}
                href={"/blog/" + p.slug}
                className={idx >= 0 ? "essay-row featured-row" : "essay-row"}
              >
                {idx >= 0 && <EssayArt index={idx} />}
                <div>
                  <div className="micro">
                    {idx >= 0 ? (
                      <span>Panopticon 0{idx + 1} / </span>
                    ) : (
                      p.date + " / "
                    )}
                    {p.readingTime} min read
                  </div>
                  <h2>
                    {p.title} <span className="arrow" aria-hidden="true" />
                  </h2>
                  <p>{p.excerpt}</p>
                </div>
              </ReadingLink>
            );
          })}
      </div>
    </>
  );
}
