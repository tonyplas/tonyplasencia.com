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
        Personal experiments in software, markets, and everyday work. Pick a
        project to try a small interactive example.
      </p>
      <div className="projects">
        {projects.map((p) => (
          <ProjectCard project={p} key={p.slug} />
        ))}
      </div>
    </div>
  );
}
