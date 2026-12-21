"use client";
import { useState } from "react";
import { chapters } from "@/lib/chapters";
import { districts } from "@/lib/districts";
import { Miniature } from "./Miniature";
import CityBack from "./flight/CityBack";
import { useRadio } from "./MusicDock";
import { ReadingLink } from "./Reading";

export default function District({ path }: { path: keyof typeof districts }) {
  const [set, place, title] = districts[path];
  const [stop, select] = useState(0);
  const work = path === "/resume";
  const radio = useRadio();
  const company = chapters[stop - 1];
  return (
    <header className="district" data-scene={set}>
      <Miniature name={set} chapter={stop} />
      {path === "/links" && (
        <button
          className="blimp"
          aria-label="Tune in to tony.fm"
          title="Tune in to tony.fm"
          onClick={radio.open}
        />
      )}
      <div className="district-label">
        <span className="signal" />
        {place}
      </div>
      <div className="district-heading">
        <div className="micro kicker">
          tony@oakland ~ ${" "}
          {
            {
              "/blog": "writing",
              "/projects": "lab",
              "/resume": "work",
              "/about": "about",
              "/links": "contact",
              "/one-more-roll": "roll",
            }[path]
          }
        </div>
        <h1>{title}</h1>
        <div className="town-route">
          {work && company ? (
            <ReadingLink href={"/#visit-story-" + stop}>
              Fly to {company.company} ↗
            </ReadingLink>
          ) : (
            <CityBack />
          )}
          {path === "/one-more-roll" && (
            <a href="#competition-log">Competition log ↓</a>
          )}
          {path === "/links" && (
            <button className="airwave" onClick={radio.open}>
              ♫ tony.fm
            </button>
          )}
        </div>
      </div>
      {work && (
        <nav aria-label="Preview a career chapter" className="chronology">
          {["Start", ...chapters.map((c) => c.year)].map((year, i) => (
            <button
              key={year}
              aria-pressed={i === stop}
              onClick={() => select(i)}
              title={i ? chapters[i - 1].company : "Downtown"}
              aria-label={
                i
                  ? "Preview " + chapters[i - 1].company + ", " + year
                  : "Show all six buildings"
              }
            >
              <i />
              {year}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
