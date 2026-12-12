import CityBack from "@/components/flight/CityBack";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/projects";
import { ProjectArt } from "@/components/ProjectArt";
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
      images: ["/lab/" + p.slug + ".jpg"],
      url: "/projects/" + p.slug,
    },
    twitter: {
      card: "summary_large_image",
      title: p.name + " · Tony’s Lab",
      description: p.summary,
      images: ["/lab/" + p.slug + ".jpg"],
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
      <CityBack />
      <Link href="/projects" className="micro kicker">
        ← Lab &nbsp; / &nbsp; {p.status}
      </Link>
      <h1>{p.name}</h1>
      <p className="intro">{p.idea}</p>
      <div className="experiment">
        {p.slug !== "dads-shop" &&
          p.slug !== "vela" &&
          p.slug !== "ad-video-pipeline" && <ProjectArt slug={p.slug} />}
        <Demo slug={p.slug} />
      </div>
      <h2>Design note</h2>
      <p className="intro">{p.lesson}</p>
      {post && (
        <Link href={"/blog/" + post.slug} className="text-link">
          Read “{post.title}” →
        </Link>
      )}
      {"repo" in p && (
        <a className="text-link" href={p.repo} target="_blank" rel="noreferrer">
          View the code on GitHub <span className="arrow" aria-hidden="true" />
        </a>
      )}
      <div className="endlinks">
        <Link href="/projects">← All projects</Link>
        <Link href={"/projects/" + next.slug}>{next.name} →</Link>
      </div>
    </article>
  );
}
