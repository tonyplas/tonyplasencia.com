import District from "@/components/District";
import { share } from "@/lib/districts";
import { series } from "@/lib/series";
import { getAllPosts } from "@/lib/blog";
import Writing from "@/components/Writing";

export const metadata = {
  title: "Writing",
  description:
    "Essays by Tony Plasencia on power, markets, defense technology and AI agents.",
  ...share("newsroom", "Writing · Tony Plasencia"),
  alternates: { canonical: "/blog" },
};
const topics: Record<string, string[]> = {
  "who-gets-to-search-yesterday": ["Cities"],
  "what-nasa-bought": ["Founding", "Cities"],
  "the-last-ad-on-the-internet": ["Agents", "Founding"],
  "globalization-without-geography": ["Agents", "Cities"],
  "the-agency-layer": ["Agents"],
  agency: ["Founding", "Cities"],
  "conviction-and-adaptation": ["Founding"],
  "fueling-the-agent-engine": ["Agents", "Founding"],
  "thoughts-on-agents-jtbd-trading": ["Agents"],
};
export default function Blog() {
  const all = getAllPosts();
  const posts = [
    ...series.map(({ slug }) => all.find((post) => post.slug === slug)!),
    ...all.filter(
      (p) => topics[p.slug] && !series.some((s) => s.slug === p.slug),
    ),
  ].map(({ slug, title, date, excerpt, readingTime }) => ({
    slug,
    title,
    date,
    excerpt,
    readingTime,
    topics: topics[slug] ?? ["Panopticon"],
  }));
  return (
    <>
      <District path="/blog" />
      <section className="wrap page writingIndex">
        <Writing posts={posts} />
      </section>
    </>
  );
}
