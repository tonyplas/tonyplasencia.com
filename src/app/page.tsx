import { places } from "@/components/flight/places";
import { getPost } from "@/lib/blog";
import Flight from "@/components/flight/Flight";
import { projects } from "@/lib/projects";
const title = "Tony Plasencia";
const description =
  "Fly from the Oakland Coliseum through the city and up into the hills. Discover my projects, essays and the story of how I went from onboarding drivers at Uber to leading GTM at MoonPay Labs.";
const images = [
  {
    url: "/town/preview.jpg",
    width: 1200,
    height: 630,
    alt: "Tony Plasencia’s miniature Oakland, from the Bay Bridge to the Oakland Hills",
  },
];
export const metadata = {
  alternates: { canonical: "/" },
  openGraph: { title, description, images, type: "website", url: "/" },
  twitter: {
    title,
    description,
    images,
    card: "summary_large_image",
    creator: "@tonyplasencia",
  },
};
export default function Home() {
  const listings = Object.fromEntries(
    places
      .filter((p) => p.kind === "Project" || p.kind === "Essay")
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
