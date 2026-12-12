import { getAllPosts } from "@/lib/blog";
import Writing from "@/components/Writing";

export const metadata = {
  title: "Writing",
  description:
    "Essays by Tony Plasencia on agency, distribution, and ownership.",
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
  const posts = getAllPosts()
    .filter((p) => topics[p.slug])
    .map(({ slug, title, date, excerpt, readingTime }) => ({
      slug,
      title,
      date,
      excerpt,
      readingTime,
      topics: topics[slug],
    }));
  return (
    <section className="wrap page narrow">
      <div className="micro kicker">~/writing</div>
      <h1>Writing</h1>
      <p className="intro">
        How people get the tools to act, how products reach them, and who owns
        what we build.
      </p>
      <Writing posts={posts} />
    </section>
  );
}
