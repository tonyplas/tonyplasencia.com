import District from "@/components/District";
import { share } from "@/lib/districts";
import Image from "next/image";
import { ReadingLink } from "@/components/Reading";
import { chapters } from "@/lib/chapters";
import { signs } from "@/components/flight/signage";
export const metadata = {
  title: "Work",
  ...share("downtown", "Work · Tony Plasencia"),
  alternates: { canonical: "/resume" },
  description:
    "From onboarding West Coast drivers at Uber to co-founding Underdog Protocol and Griffain and leading GTM at MoonPay Labs.",
};
const jobs = [
  [
    "Aug 2016 – Aug 2018",
    "Growth · Special projects",
    "I also helped launch an in-person sign-up model that expanded nationally.",
  ],
  [
    "Aug 2018 – Jan 2020",
    "Merchant growth",
    "I worked on merchant acquisition and helped restaurants use online orders to bring customers through the door.",
  ],
  [
    "Jan 2020 – Jun 2021",
    "Business development · Partnerships",
    "I opened conversations with Nationwide and American Family Insurance about preventive home maintenance.",
  ],
  [
    "2021 – 2024",
    "Co-founder · GTM & product",
    "A developer could use our API to send a digital asset to a customer without first building a blockchain integration. My co-founder and I built Underdog and Griffain together at Edith Labs.",
  ],
  [
    "2024 – 2025",
    "Co-founder · GTM & product",
    "I led partnerships as we moved from selling an API to developers at Underdog to putting its capabilities directly in traders’ hands at Griffain.",
  ],
  [
    "Oct 2025 – Present",
    "Head of GTM",
    "My co-founder and I joined MoonPay after Griffain. I worked with the PayBox team to bring payments to AI assistants including ChatGPT and Claude.",
  ],
];
export default function Work() {
  return (
    <>
      <District path="/resume" />
      <div className="wrap page worklog">
        <p className="intro">
          I’m Head of GTM at MoonPay Labs. I joined with my Griffain co-founder
          after we built Underdog Protocol and Griffain together.
        </p>
        <div className="career">
          <div>
            <div className="micro jobKey">Six chapters · Most recent first</div>
            {chapters
              .map((c, i) => {
                const mark = signs[i],
                  job = jobs[i];
                return (
                  <section className="chapterRow" key={c.year} id={mark.key}>
                    <div className="rowname">
                      <Image
                        width={38}
                        height={38}
                        unoptimized
                        alt=""
                        src={"/marks/" + mark.key + ".svg"}
                        style={{ background: mark.paper }}
                      />
                      <h2>{c.company}</h2>
                      <ReadingLink
                        aria-label={"Fly to " + c.company}
                        href={"/#visit-story-" + (i + 1)}
                      >
                        {c.year} ↗
                      </ReadingLink>
                    </div>
                    {"outcome" in c && (
                      <div className="career-outcome">{c.outcome}</div>
                    )}
                    <p>
                      {i === 5
                        ? "I’m giving agents access to the operating system for value movement."
                        : c.story}
                    </p>
                    {i === 5 && (
                      <aside>
                        With the PayBox team ·{" "}
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href="https://x.com/moonpay/status/2124527657706492252"
                        >
                          MoonPay reported
                        </a>{" "}
                        that more than 575,000 people used PayBox in its first
                        100 days.
                      </aside>
                    )}
                    <details>
                      <summary>
                        {job[1]} <span>{job[0]}</span>
                      </summary>
                      <p>{job[2]}</p>
                      {i === 4 && (
                        <a
                          href="https://youtu.be/OTkDBtChRRs"
                          className="text-link"
                        >
                          Watch the Griffain conversation ↗
                        </a>
                      )}
                      {i === 3 && (
                        <ReadingLink
                          className="text-link"
                          href="/blog/conviction-and-adaptation"
                        >
                          Read about the pivot →
                        </ReadingLink>
                      )}
                    </details>
                    {i === 5 && (
                      <ReadingLink className="text-link" href="/blog/agency">
                        When should an agent ask first? →
                      </ReadingLink>
                    )}
                    {i === 4 && (
                      <ReadingLink
                        className="pivotMobile"
                        href="/blog/conviction-and-adaptation"
                      >
                        What changed between the two companies? →
                      </ReadingLink>
                    )}
                  </section>
                );
              })
              .reverse()}
            <div className="school">
              <small>Born and raised in Oakland</small>
              <p>De La Salle High School</p>
            </div>
            <div className="school">
              <small>San Francisco State University</small>
              <p>BA in Political Science · Three-year rugby starter</p>
            </div>
          </div>
          <aside className="turning">
            <figure>
              <Image
                src="/fox.jpg"
                width={600}
                height={604}
                alt="The Fox marquee lighting up Telegraph Avenue at night"
                unoptimized
              />
              <figcaption>
                <a href="https://commons.wikimedia.org/wiki/File:Fox_Theater_night.jpg">
                  Fox Theater · Scott Ehardt ↗
                </a>
              </figcaption>
            </figure>
            <div className="micro">Underdog → Griffain</div>
            <h2>Who should have to learn the API?</h2>
            <p>
              At Underdog, my customer was the developer. At Griffain, it was
              the person waiting for that developer to build something.
            </p>
            <ReadingLink
              className="text-link"
              href="/blog/conviction-and-adaptation"
            >
              Why we changed course →
            </ReadingLink>
          </aside>
        </div>
      </div>
    </>
  );
}
