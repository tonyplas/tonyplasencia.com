import Link from "next/link";
import { Oakland, Portrait } from "@/components/Profile";
import { RadioLink } from "@/components/MusicDock";
import CityScene from "@/components/CityScene";
import { ProjectCard } from "@/components/ProjectArt";
import { projects } from "@/lib/projects";
import { getPost } from "@/lib/blog";

export const metadata = { alternates: { canonical: "/" } };
const work = [
  [
    "Underdog Protocol",
    "$1M peak ARR",
    "underdog",
    "M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  ],
  [
    "Griffain",
    "80K signed-in users",
    "griffain",
    "M9 3H4v5M15 3h5v5M4 16v5h5M20 16v5h-5M8 10v4m8-4v4",
  ],
  [
    "MoonPay Labs",
    "Go-to-market lead",
    "moonpay",
    "M20 16A9 9 0 1 1 10 3a9 9 0 0 0 10 13ZM17 3v6m-3-3h6",
  ],
];

export default function Home() {
  return (
    <>
      <section className="wrap hero">
        <div className="hello">
          <Oakland />
          <h1>
            Tony Plasencia<span className="cursor">_</span>
          </h1>
          <p>
            I’m a founder and operator. I lead go-to-market at{" "}
            <Link href="/resume#moonpay">MoonPay Labs</Link>.
          </p>
          <p>
            I got my start onboarding drivers at Uber, then co-founded Underdog
            Protocol and Griffain. I’m interested in what one person can do with
            better tools.
          </p>
          <div className="actions">
            <Link href="/projects" className="cta">
              Explore the Lab <span>→</span>
            </Link>
            <Link href="/about" className="plain">
              More about me ↗
            </Link>
          </div>
        </div>
        <Portrait />
      </section>
      <CityScene />
      <div className="wrap">
        <nav aria-label="Selected work" className="achievements">
          {work.map(([name, metric, id, d]) => (
            <Link key={name} href={"/resume#" + id}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={d} />
              </svg>
              <div>
                <strong>{name}</strong>
                <span>{metric}</span>
              </div>
              <span className="arrow">↗</span>
            </Link>
          ))}
        </nav>
        <section className="section">
          <div className="section-top">
            <h2>From the Lab</h2>
            <Link href="/projects">All projects →</Link>
          </div>
          <div className="projects">
            {projects.slice(0, 2).map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
        <section className="section">
          <div className="section-top">
            <h2>Selected writing</h2>
            <Link href="/blog">All writing →</Link>
          </div>
          <div className="directory">
            {[
              "the-agency-layer",
              "conviction-and-adaptation",
              "globalization-without-geography",
            ].map((slug) => {
              const p = getPost(slug)!;
              return (
                <Link key={slug} href={"/blog/" + slug} className="line-link">
                  <strong>{p.title}</strong>
                  <span>{p.readingTime} min</span>
                  <span className="arrow">↗</span>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="section now" id="currently">
          <div>
            <h2>Currently</h2>
            <p className="micro">
              <span className="signal" />
              Oakland, CA
            </p>
          </div>
          <dl>
            <dt>Building</dt>
            <dd>
              <Link href="/projects/dads-shop">
                An AI assistant for my dad’s auto shop ↗
              </Link>
            </dd>
            <dt>Reading</dt>
            <dd>
              <Link href="/about#bookshelf">
                History, markets, and political philosophy ↗
              </Link>
            </dd>
            <dt>Listening</dt>
            <dd>
              <RadioLink />
            </dd>
            <dt>Training</dt>
            <dd>Brazilian jiu-jitsu at 10th Planet Oakland</dd>
            <dt>Thinking</dt>
            <dd>
              <Link href="/blog/the-agency-layer">
                What should an AI be allowed to do on my behalf? ↗
              </Link>
            </dd>
          </dl>
        </section>
        <p className="motto">
          Always buildin’, always scrappin’, always learnin’<span>_</span>
        </p>
      </div>
    </>
  );
}
