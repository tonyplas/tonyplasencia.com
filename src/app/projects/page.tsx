import Link from "next/link";
import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectArt";
import { projects } from "@/lib/projects";
export const metadata: Metadata = {
  title: "Lab",
  description: "Try small, interactive examples of Tony’s personal projects.",
  alternates: { canonical: "/projects" },
};
export default function Lab() {
  return (
    <div className="wrap page">
      <div className="micro kicker">tony@oakland ~ $ lab</div>
      <h1>Tony’s Lab</h1>
      <p className="intro">
        Small experiments in software, markets and everyday work. Try one. Every
        demo uses simulated data.
      </p>
      <div className="spotlight">
        <ProjectCard project={projects[0]} />
        <div>
          <div className="micro">Featured experiment · Oakland</div>
          <h2>What happens after a missed call?</h2>
          <p>
            Give a driver a time in the right bay, then see whether a supplier’s
            commission can change which part an agent orders.
          </p>
          <div className="choices">
            <Link href="/projects/dads-shop">Book a bay →</Link>
            <Link href="/projects/dads-shop#parts">Pick a supplier →</Link>
          </div>
        </div>
      </div>
      <div className="projects">
        {projects.slice(1).map((p) => (
          <ProjectCard project={p} key={p.slug} />
        ))}
      </div>
    </div>
  );
}
