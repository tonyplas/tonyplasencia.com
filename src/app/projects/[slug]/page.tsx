import { Cover, NextStop } from "@/components/Location";
import { poster, projectSets } from "@/lib/districts";
import { ReadingLink } from "@/components/Reading";
import { notFound } from "next/navigation";
import { projects } from "@/lib/projects";

import Demo from "@/components/Demo";
import { getPost } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
async function lookup({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await lookup(props);
  return {
    title: p.name + " · Lab",
    openGraph: {
      title: p.name + " · Tony’s Lab",
      description: p.summary,
      images: [poster(projectSets[p.slug])],
      url: "/projects/" + p.slug,
    },
    twitter: {
      card: "summary_large_image",
      title: p.name + " · Tony’s Lab",
      description: p.summary,
      images: [poster(projectSets[p.slug])],
    },
    description: p.summary,
    alternates: { canonical: "/projects/" + p.slug },
  };
}
export default async function ProjectPage(props: Props) {
  const p = await lookup(props);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const post = "note" in p ? getPost(p.note) : null;
  return (
    <article className="wrap page narrow experimentPage">
      <Cover slug={p.slug} section={p.status} />
      <h1>{p.name}</h1>
      <p className="intro">{p.idea}</p>
      <div
        className="experiment"
        id={p.slug === "dads-shop" ? "parts" : undefined}
      >
        <Demo slug={p.slug} />
      </div>
      <h2>Design note</h2>
      <p className="intro">{p.lesson}</p>
      {post && (
        <ReadingLink href={"/blog/" + post.slug} className="text-link">
          Read “{post.title}” →
        </ReadingLink>
      )}
      {"repo" in p && (
        <a className="text-link" href={p.repo} target="_blank" rel="noreferrer">
          View the code on GitHub <span className="arrow" aria-hidden="true" />
        </a>
      )}
      <NextStop slug={next.slug} title={next.name} label="Next experiment" />
      <div className="endlinks">
        <ReadingLink href="/projects">← All projects</ReadingLink>
      </div>
    </article>
  );
}
