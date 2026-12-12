import { ReadingLink, Emblem } from "@/components/Reading";
import { series } from "@/lib/series";
import { getPost } from "@/lib/blog";
import EssayArt from "./EssayArt";

export default function Series() {
  return (
    <section className="section" id="essays" aria-labelledby="essay-heading">
      <div className="edition">
        <span>
          <Emblem slug={series[0].slug} />
          Oakland, CA
        </span>
        <i /> Vol. 01
      </div>
      <div className="section-top">
        <h2 id="essay-heading">Panopticon essays</h2>
        <ReadingLink href="/blog">All writing →</ReadingLink>
      </div>
      <div className="trilogy">
        {series.map(({ slug, subject }, i) => {
          const post = getPost(slug)!;
          return (
            <ReadingLink key={slug} href={"/blog/" + slug} className="feature">
              <EssayArt index={i} />
              <div className="micro">
                0{i + 1} / {subject} <span>{post.readingTime} min</span>
              </div>
              <h3>
                {post.title} <span className="arrow" aria-hidden="true" />
              </h3>
              <p>{post.excerpt}</p>
            </ReadingLink>
          );
        })}
      </div>
    </section>
  );
}
