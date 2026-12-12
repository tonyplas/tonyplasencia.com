"use client";
import { useState } from "react";
import Link from "next/link";
import type { Post } from "@/lib/blog";
type Entry = Omit<Post, "content" | "tags"> & { topics: string[] };
export default function Writing({ posts }: { posts: Entry[] }) {
  const [topic, setTopic] = useState("All");
  return (
    <>
      <div className="choices" aria-label="Filter essays">
        {["All", "Agency", "Distribution", "Ownership"].map((t) => (
          <button
            key={t}
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="directory" aria-live="polite">
        {posts
          .filter((p) => topic === "All" || p.topics.includes(topic))
          .map((p) => (
            <Link key={p.slug} href={"/blog/" + p.slug} className="essay-row">
              <div className="micro">
                {p.date} &nbsp; / &nbsp; {p.readingTime} min read
              </div>
              <h2>
                {p.title} <span className="arrow" aria-hidden="true" />
              </h2>
              <p>{p.excerpt}</p>
            </Link>
          ))}
      </div>
    </>
  );
}
