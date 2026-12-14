import { artFor } from "@/lib/districts";
import { landmarks, places } from "./flight/places";
import { ReadingLink } from "./Reading";
import { Still, Miniature } from "./Miniature";
import CityBack from "./flight/CityBack";

export function Cover({ slug, section }: { slug: string; section: string }) {
  const name = artFor(slug);
  if (!name) return null;
  const place = places.findIndex((p) => p.id === slug);
  const lab = places[place].kind === "Project";
  return (
    <>
      <nav className="reader-route" aria-label="Location">
        <ReadingLink href={lab ? "/projects" : "/blog"}>
          ← {lab ? "Lab" : "Writing"}
          {section && <span> / {section}</span>}
        </ReadingLink>
        <CityBack />
      </nav>
      <div className="reader-set" data-name={name}>
        <Miniature key={slug} name={name} detail />
        <ReadingLink href={"/#visit-" + slug} className="pin">
          <span aria-hidden>{lab ? "■" : "◆"}</span>
          {landmarks[place]} ↗
        </ReadingLink>
      </div>
    </>
  );
}

export function NextStop({
  slug,
  label,
  title,
}: {
  slug: string;
  label: string;
  title: string;
}) {
  const i = places.findIndex((p) => p.id === slug);
  if (i < 0) return null;
  return (
    <nav className="next-town" aria-label="Next destination">
      <ReadingLink className="next-card" href={places[i].href}>
        <span className="district-tile">
          <Still name={artFor(slug)} />
        </span>
        <span className="next-caption">
          <span className="micro">{label}</span>
          <strong>{title}&nbsp;→</strong>
        </span>
      </ReadingLink>
      <div className="landings">
        <CityBack />
        <ReadingLink href={"/#visit-" + slug}>
          Fly to {landmarks[i]}&nbsp;↗
        </ReadingLink>
      </div>
    </nav>
  );
}
