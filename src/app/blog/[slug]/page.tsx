import { ReadingLink } from "@/components/Reading";
import Parts from "@/components/Parts";
import { Cover, NextStop } from "@/components/Location";
import { editions, poster } from "@/lib/districts";

import { series } from "@/lib/series";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPost, getAllPosts } from "@/lib/blog";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Not Found" };
  const cover = editions[slug] && poster(editions[slug]);
  const images = cover
    ? [{ url: cover, width: 1200, height: 630, alt: post.title }]
    : ["/tony-plasencia-2026-11.jpg"];
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      authors: ["Tony Plasencia"],
      images,
      publishedTime: post.date,
      url: `/blog/${post.slug}`,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      creator: "@tonyplasencia3",
      images,
    },
  };
}

function renderMarkdown(content: string) {
  const blocks: { type: string; text: string }[] = [];
  const lines = content.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // blank line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      blocks.push({
        type: `h${headingMatch[1].length}`,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    if (line.trim() === "---") {
      blocks.push({ type: "hr", text: "" });
      i++;
      continue;
    }

    // blockquote
    if (line.startsWith(">")) {
      let quote = "";
      while (
        i < lines.length &&
        (lines[i].startsWith(">") || (lines[i].trim() !== "" && quote))
      ) {
        const qLine = lines[i].startsWith(">")
          ? lines[i].replace(/^>\s?/, "")
          : lines[i];
        quote += (quote ? " " : "") + qLine;
        i++;
        if (i < lines.length && lines[i].trim() === "") break;
      }
      blocks.push({ type: "blockquote", text: quote });
      continue;
    }

    // italic line (starts with *)
    if (line.startsWith("*") && line.endsWith("*") && !line.startsWith("**")) {
      blocks.push({ type: "italic", text: line.slice(1, -1) });
      i++;
      continue;
    }

    // paragraph — collect consecutive non-blank, non-special lines
    let para = line;
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith(">")
    ) {
      para += " " + lines[i];
      i++;
    }
    if (/^(?:- |1\. )/.test(para)) {
      blocks.push({ type: para.startsWith("- ") ? "ul" : "ol", text: para });
    } else blocks.push({ type: "p", text: para });
  }

  return blocks;
}

function InlineText({ text }: { text: string }) {
  const parts = text.split(
    /(\[[^\]]+\]\(https:\/\/[^)\s]+\)|\*\*.*?\*\*|\*.*?\*)/g,
  );
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
        if (link)
          return (
            <a key={i} href={link[2]} target="_blank" rel="noreferrer">
              {link[1]}
            </a>
          );
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="text-foreground font-bold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*")) {
          return (
            <em key={i} className="italic">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default async function BlogPost({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const blocks = renderMarkdown(post.content);
  const index = series.findIndex((item) => item.slug === slug);
  const archive = Object.keys(editions);
  const next = editions[slug]
    ? getPost(archive[(archive.indexOf(slug) + 1) % archive.length])
    : null;

  return (
    <article className="essay-shell wrap page narrow">
      {editions[slug] ? (
        <Cover
          slug={slug}
          section={index >= 0 ? "Panopticon 0" + (index + 1) : ""}
        />
      ) : (
        <ReadingLink href="/blog" className="micro kicker">
          ← Writing
        </ReadingLink>
      )}
      <header className="essay-header">
        <h1 className="essay-title">{post.title}</h1>
        <p className="essay-dek">{post.excerpt}</p>
        <div className="essay-meta">
          <span>Tony Plasencia</span>
          <span>{post.date}</span>
          <span>{post.readingTime} min read</span>
          {post.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
      </header>
      <div className="essay-body">
        {post.date.startsWith("2020") && (
          <aside className="student">
            College paper · San Francisco State · {post.date.slice(0, 4)}
            <br />I wrote this as an undergraduate. I’ve kept the original
            argument here as a record of what I was thinking at the time.
          </aside>
        )}
        {blocks.map((block, i) => {
          if (block.type === "ul" || block.type === "ol") {
            const Tag = block.type;
            return (
              <Tag key={i}>
                {block.text
                  .split(Tag === "ul" ? /(?:^| )- / : /(?:^| )\d+\. /)
                  .filter(Boolean)
                  .map((x, j) => (
                    <li key={j}>
                      <InlineText text={x} />
                    </li>
                  ))}
              </Tag>
            );
          }
          if (block.type === "h2") {
            return (
              <h2 id={block.text === "Notes" ? "notes" : undefined} key={i}>
                {block.text}
              </h2>
            );
          }
          if (block.type === "h3") {
            return <h3 key={i}>{block.text}</h3>;
          }
          if (block.type === "blockquote") {
            return (
              <blockquote key={i}>
                <InlineText text={block.text} />
              </blockquote>
            );
          }
          if (block.type === "hr") return <hr key={i} />;
          if (block.type === "italic") {
            return (
              <p key={i} className="italic">
                <InlineText text={block.text} />
              </p>
            );
          }
          return (
            <div key={i}>
              <p>
                <InlineText text={block.text} />
              </p>
              {slug === "the-last-ad-on-the-internet" &&
                block.text.startsWith("Both suppliers") && (
                  <div className="demo partsInset">
                    <Parts compact />
                    <ReadingLink href="/projects/dads-shop#parts">
                      Open the full parts desk →
                    </ReadingLink>
                  </div>
                )}
              {slug === "what-nasa-bought" && block.text === "Four months." && (
                <aside className="months">
                  <div>
                    <small>2006</small>NASA signs the original agreements
                  </div>
                  <div>
                    <small>Oct 2007</small>Rocketplane Kistler agreement ends
                  </div>
                  <div>
                    <small>Feb 2008</small>Orbital Sciences gets the next award
                  </div>
                </aside>
              )}
              {slug === "the-agency-layer" &&
                block.text.startsWith("I find a") && (
                  <ReadingLink className="tryLink" href="/projects/vela">
                    Try a one-time approval in Vela →
                  </ReadingLink>
                )}
            </div>
          );
        })}
      </div>
      <nav className="related" aria-label="Explore this idea">
        {slug === "the-last-ad-on-the-internet" && (
          <ReadingLink href="/projects/dads-shop#parts">
            Test the commission in Dad’s Shop →
          </ReadingLink>
        )}
        {slug === "globalization-without-geography" && (
          <ReadingLink href="/projects/dads-shop">
            Try booking a repair at Dad’s Shop →
          </ReadingLink>
        )}
        {index === series.length - 1 && (
          <ReadingLink href={"/blog/" + series[0].slug}>
            Back to Panopticon 01 →
          </ReadingLink>
        )}
        {slug === "conviction-and-adaptation" && (
          <ReadingLink href="/resume#griffain">
            See the two companies on my timeline →
          </ReadingLink>
        )}
        {slug === "agency" && (
          <ReadingLink href="/blog/conviction-and-adaptation">
            Why we changed course at Underdog →
          </ReadingLink>
        )}
        {slug === "fueling-the-agent-engine" && (
          <ReadingLink href="/projects/vela">
            Place the second order in Vela →
          </ReadingLink>
        )}
      </nav>
      {next && (
        <NextStop
          slug={next.slug}
          title={next.title}
          label={
            index >= 0 && index < series.length - 1
              ? "Next in Panopticon"
              : "Next essay"
          }
        />
      )}
      <div className="endlinks">
        <ReadingLink href="/blog">← All writing</ReadingLink>
        {slug === "the-agency-layer" && (
          <ReadingLink href="/projects/vela">Try Vela →</ReadingLink>
        )}
        {slug === "thoughts-on-agents-jtbd-trading" && (
          <ReadingLink href="/projects/playbook">Try Playbook →</ReadingLink>
        )}
      </div>
    </article>
  );
}
