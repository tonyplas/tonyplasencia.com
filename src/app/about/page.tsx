import District from "@/components/District";
import { share } from "@/lib/districts";
import type { Metadata } from "next";
import Image from "next/image";
import { ReadingLink } from "@/components/Reading";

export const metadata: Metadata = {
  title: "About",
  ...share("lake", "About · Tony Plasencia"),
  alternates: { canonical: "/about" },
};
const podcasts = [
  [
    "Created Economy 030 · Diffusion.me",
    "https://www.youtube.com/live/fdoDTej0FVQ",
  ],
  [
    "This AI App Store Is the Future · Griffain",
    "https://youtu.be/OTkDBtChRRs",
  ],
  ["Griffain, AI agents and trading on Solana", "https://youtu.be/CcJWbqzSE8k"],
];
const books = [
  [
    "Discipline and Punish",
    "Michel Foucault",
    "How much does the possibility of being watched change what we do?",
  ],
  [
    "The Undercommons",
    "Stefano Harney & Fred Moten",
    "Where do people learn together outside formal institutions?",
  ],
  [
    "On the Genealogy of Morality",
    "Friedrich Nietzsche",
    "Which of the values I take for granted did I choose for myself?",
  ],
];

export default function About() {
  return (
    <>
      <District path="/about" />
      <div className="wrap page about-index">
        <section className="bio">
          {" "}
          <Image
            unoptimized
            src="/panel.jpg"
            alt="Tony Plasencia speaking on stage"
            width={400}
            height={400}
          />
          <div>
            <p>
              I was born and raised in Oakland. On this site, I put you in the
              watchtower. You get to fly over my city, look down at a street and
              decide when to move on. I’m curious what changes for the people on
              that street.
            </p>
            <p>
              I went to De La Salle High School, then studied political science
              at San Francisco State. I wanted to understand who gets to make
              decisions and how much say the rest of us have.
            </p>
            <p>
              I went from onboarding drivers at Uber to helping launch Ritual in
              Oakland and leading business development at Setter. I co-founded
              Underdog Protocol and Griffain. My co-founder and I joined
              MoonPay, where I’m now Head of GTM at MoonPay Labs.
            </p>
            <ReadingLink href="/blog/agency" className="text-link">
              How that question followed me into AI →
            </ReadingLink>
          </div>
        </section>
        <section className="section interest">
          <figure className="lakePhoto">
            <Image
              src="/merritt.jpg"
              alt="Downtown Oakland across Lake Merritt"
              unoptimized
              width={1496}
              height={510}
            />
            <figcaption>
              Lake Merritt, Oakland ·{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Oakland_Skyline_-_Lake_Merritt.jpg">
                Daniel Ramirez
              </a>{" "}
              ·{" "}
              <a href="https://creativecommons.org/licenses/by/2.0/">
                CC BY 2.0
              </a>
            </figcaption>
          </figure>
          <h2>Why the drones?</h2>
          <p className="intro">
            I’m interested in defense technology. When I studied Foucault in
            college, I kept coming back to the power of a watchtower that could
            be empty. Now I can imagine looking out my window and seeing a
            camera. Who gets to search what it saw last Tuesday?
          </p>
          <ReadingLink
            className="text-link"
            href="/blog/who-gets-to-search-yesterday"
          >
            Read the first Panopticon essay →
          </ReadingLink>
        </section>
        <section className="section">
          <h2>Off the clock</h2>
          <p className="intro">
            I’m a blue belt at 10th Planet Oakland. In September 2025 I won my
            weight class at Legacy, then went back out for the open division and
            won that too. I was still a white belt.
          </p>
          <ReadingLink href="/one-more-roll" className="text-link">
            One More Roll · Film and competition log →
          </ReadingLink>
          <p className="intro">
            I speak English and Spanish, follow Arsenal and enjoy a pint of
            Guinness. My dad is a mechanic. He works at a shop and takes jobs on
            the road. Wondering how he could book the next job while he’s under
            a car got me building again.
          </p>
          <ReadingLink href="/projects/dads-shop" className="text-link">
            Try Dad’s Shop →
          </ReadingLink>
        </section>
        <section className="section" id="bookshelf">
          <h2>Bookshelf</h2>
          <p className="intro">
            A few books from my philosophy studies and the questions they left
            me with.
          </p>
          <div className="shelf">
            {books.map(([title, author, question]) => (
              <article key={title}>
                <div className="cover">
                  <b>{title}</b>
                  <div className="ornament" />
                  <span>{author}</span>
                </div>
                <p>{question}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="section">
          <h2>Conversations</h2>
          <div className="directory">
            {podcasts.map(([name, url], i) => (
              <a
                className="line-link"
                href={url}
                key={url}
                target="_blank"
                rel="noreferrer"
              >
                <strong>
                  {name}
                  <small className="watchNote">
                    {
                      [
                        "An early conversation about the creator economy.",
                        "How we imagined an app store for agents.",
                        "What it means to ask software to make a trade.",
                      ][i]
                    }
                  </small>
                </strong>
                <span> YouTube</span>
                <span className="arrow" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
        <section className="section">
          <h2>Say hello</h2>
          <p className="intro">
            Find me on{" "}
            <a className="text-link" href="https://t.me/tonyplasencia">
              Telegram
            </a>{" "}
            or{" "}
            <a className="text-link" href="mailto:tony@tonyplasencia.com">
              send me a note <span className="arrow" aria-hidden="true" />
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
