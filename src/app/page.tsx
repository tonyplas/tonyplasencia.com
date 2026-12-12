import { ReadingLink } from "@/components/Reading";
import { places } from "@/components/flight/places";
import { getPost } from "@/lib/blog";
import Flight from "@/components/flight/Flight";
import Link from "next/link";
import Terminal from "@/components/Terminal";
import Series from "@/components/Series";
import { RadioLink } from "@/components/MusicDock";
import Journey from "@/components/Journey";
import CityScene from "@/components/CityScene";
import { ProjectCard } from "@/components/ProjectArt";
import { projects } from "@/lib/projects";

export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  const listings = Object.fromEntries(
    places
      .filter((p) => !p.stop)
      .map((place) => {
        if (place.kind === "Project") {
          const project = projects.find((p) => p.slug === place.id)!;
          return [place.id, { title: project.name, blurb: project.summary }];
        }
        const post = getPost(place.id)!;
        return [place.id, { title: post.title, blurb: post.excerpt }];
      }),
  );
  return (
    <>
      <Flight listings={listings} />
      <div className="terminal" id="terminal">
        <Terminal />
        <CityScene />
      </div>
      <div className="wrap">
        <Series />
        <Journey />
        <section className="section">
          <div className="section-top">
            <h2>Lab</h2>
            <Link href="/projects">All projects →</Link>
          </div>
          <div className="projects">
            {projects.slice(0, 2).map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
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
              <ReadingLink href="/blog/who-gets-to-search-yesterday">
                Defense technology and the Panopticon{" "}
                <span className="arrow" aria-hidden="true" />
              </ReadingLink>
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
              <ReadingLink href="/blog/the-agency-layer">
                What should an AI be allowed to do on my behalf?{" "}
                <span className="arrow" aria-hidden="true" />
              </ReadingLink>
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
