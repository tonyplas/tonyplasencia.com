"use client";
import { useState } from "react";
import { series } from "@/lib/series";
import { ReadingLink } from "./Reading";
import EssayArt from "./EssayArt";
import type { Post } from "@/lib/blog";
type Entry = Omit<Post, "content" | "tags"> & { topics: string[] };
export default function Writing({ posts }: { posts: Entry[] }) {
  const [topic, set] = useState("All");
  const visible = posts.filter(
    (p) => topic === "All" || p.topics.includes(topic),
  );
  const lead = visible[0];
  return (
    <>
      <ReadingLink
        href={"/blog/" + lead.slug}
        className="essayLead"
        key={lead.slug}
      >
        {series.some((s) => s.slug === lead.slug) && (
          <EssayArt index={series.findIndex((s) => s.slug === lead.slug)} />
        )}
        <div className="micro">
          {topic === "All" ? "Start here · Oakland" : topic} /{" "}
          {lead.readingTime} min read
        </div>
        <h2>
          {lead.title} <span className="arrow" aria-hidden />
        </h2>
        <p>{lead.excerpt}</p>
      </ReadingLink>
      <div className="choices writingChoices" aria-label="Filter essays">
        {["All", "Cities", "Agents", "Founding"].map((t) => (
          <button key={t} onClick={() => set(t)} aria-pressed={topic === t}>
            {t === "All" ? "All " + posts.length : t}
          </button>
        ))}
      </div>
      <div className="directory" aria-live="polite">
        {visible.slice(1).map((post) => {
          const i = series.findIndex((s) => s.slug === post.slug);
          return (
            <ReadingLink
              href={"/blog/" + post.slug}
              key={post.slug}
              className={i >= 0 ? "essay-row featured-row" : "essay-row"}
            >
              {i >= 0 && <EssayArt index={i} />}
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
