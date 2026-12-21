import District from "@/components/District";
import { share } from "@/lib/districts";
import { ReadingLink } from "@/components/Reading";
import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectArt";
import { projects } from "@/lib/projects";
export const metadata: Metadata = {
  title: "Lab",
  description: "Try small, interactive examples of Tony’s personal projects.",
  ...share("port", "Tony’s Lab · Tony Plasencia"),
  alternates: { canonical: "/projects" },
};
export default function Lab() {
  return (
    <>
      <District path="/projects" />
      <div className="wrap page lab-index">
        <p className="intro">
          Small experiments in software, markets and everyday work. Try one.
          Every demo uses simulated data.
        </p>
        <div className="spotlight">
          <ProjectCard project={projects[0]} />
          <div>
            <div className="micro">Featured experiment · Oakland</div>
            <h2>Would I let an agent spend my dad’s money?</h2>
            <p>
              Fit a repair around a mobile job, then see whether a supplier’s
              commission can change which part an agent orders.
            </p>
            <div className="choices">
              <ReadingLink href="/projects/dads-shop">
                Book a repair →
              </ReadingLink>
              <ReadingLink href="/projects/dads-shop#parts">
                Take the Dad Test →
              </ReadingLink>
            </div>
          </div>
        </div>
        <div className="projects">
          {projects.slice(1).map((p) => (
            <ProjectCard project={p} key={p.slug} />
          ))}
        </div>
      </div>
    </>
  );
}
