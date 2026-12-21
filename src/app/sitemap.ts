import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { projects } from "@/lib/projects";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/about",
    "/one-more-roll",
    "/blog",
    "/projects",
    "/resume",
    "/links",
    ...getAllPosts()
      .filter((p) => !p.date.startsWith("2020"))
      .map((p) => "/blog/" + p.slug),
    ...projects.map((p) => "/projects/" + p.slug),
  ].map((path) => ({ url: "https://tonyplasencia.com" + path }));
}
