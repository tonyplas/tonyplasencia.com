import { series } from "@/lib/series";
import { getAllPosts } from "@/lib/blog";
import Writing from "@/components/Writing";

export const metadata = {
  title: "Writing",
  description:
    "Essays by Tony Plasencia on power, markets, defense technology and AI agents.",
  alternates: { canonical: "/blog" },
};
const topics: Record<string, string[]> = {
  "globalization-without-geography": ["Ownership", "Distribution"],
  "the-agency-layer": ["Agency"],
  agency: ["Agency", "Distribution"],
  "conviction-and-adaptation": ["Ownership"],
  "fueling-the-agent-engine": ["Agency", "Distribution"],
  "thoughts-on-agents-jtbd-trading": ["Agency", "Ownership"],
};
export default function Blog() {
  const all = getAllPosts();
  const posts = [
    ...series.map(({ slug }) => all.find((post) => post.slug === slug)!),
    ...all.filter((p) => topics[p.slug]),
  ].map(({ slug, title, date, excerpt, readingTime }) => ({
    slug,
    title,
    date,
    excerpt,
    readingTime,
    topics: topics[slug] ?? ["Panopticon"],
  }));
  return (
    <section className="wrap page narrow">
      <div className="micro kicker">tony@oakland ~ $ writing</div>
      <h1>Writing</h1>
      <p className="intro">
        The Panopticon essays ask who gets to exercise power when technology
        makes it cheap. Earlier pieces cover founders, software, and markets.
      </p>
      <Writing posts={posts} />
    </section>
  );
}
