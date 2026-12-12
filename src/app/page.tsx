import Link from "next/link";
import { Oakland, Portrait } from "@/components/Profile";
import { RadioLink } from "@/components/MusicDock";
import Journey from "@/components/Journey";
import CityScene from "@/components/CityScene";
import { ProjectCard } from "@/components/ProjectArt";
import { projects } from "@/lib/projects";
import { getPost } from "@/lib/blog";

export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <section className="wrap hero">
        <div className="hello">
          <Oakland />
          <h1>
            Tony <em>Plasencia</em>
          </h1>
          <p className="role">
            Head of GTM at <Link href="/resume#moonpay">MoonPay Labs</Link>.
          </p>
          <p>
            I co-founded Griffain and Underdog Protocol. Right now, I’m giving
            agents access to the operating system for value movement.
          </p>
          <div className="actions">
            <a href="#story" className="cta">
              My story <span aria-hidden="true">↓</span>
            </a>
            <Link href="/projects" className="plain">
              Explore the Lab <span className="arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <Portrait />
      </section>
      <CityScene />
      <div className="wrap">
        <Journey />
        <section className="section">
          <div className="section-top">
            <h2>
              From the <em>Lab</em>
            </h2>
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
            <h2>
              Selected <em>writing</em>
            </h2>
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
                  <span className="arrow" aria-hidden="true" />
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
            <dt>Working on</dt>
            <dd>
              <Link href="/resume#moonpay">
                Giving agents access to the operating system for value movement{" "}
                <span className="arrow" aria-hidden="true" />
              </Link>
            </dd>
            <dt>Exploring</dt>
            <dd>
              <Link href="/panopticon">
                Defense technology and the Panopticon{" "}
                <span className="arrow" aria-hidden="true" />
              </Link>
            </dd>
            <dt>Reading</dt>
            <dd>
              <Link href="/about#bookshelf">
                History, markets, and political philosophy{" "}
                <span className="arrow" aria-hidden="true" />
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
                What should an AI be allowed to do on my behalf?{" "}
                <span className="arrow" aria-hidden="true" />
              </Link>
            </dd>
          </dl>
        </section>
        <p className="motto">
          Always buildin’, always scrappin’, always learnin’.
        </p>
      </div>
    </>
  );
}
