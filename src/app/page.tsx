import { places } from "@/components/flight/places";
import { getPost } from "@/lib/blog";
import Flight from "@/components/flight/Flight";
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
  return <Flight listings={listings} />;
}
