import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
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
    <div className="wrap page">
      <section className="bio">
        <div>
          <div className="micro kicker">tony@oakland ~ $ about</div>
          <h1>Hey, I’m Tony.</h1>
          <p>
            I live in Oakland, California. I’m an Arsenal fan, a Brazilian
            jiu-jitsu competitor, and partial to a pint of Guinness.
          </p>
          <p>
            I studied political science at San Francisco State. I wanted to
            understand who gets to make decisions and how much say the rest of
            us have.
          </p>
          <p>
            At Uber, I built sales playbooks to onboard drivers across the West
            Coast. All of a sudden, I could see how a piece of software changed
            what somebody could do with their car and a free afternoon.
          </p>
          <Link href="/blog/agency" className="text-link">
            How that question followed me into AI →
          </Link>
        </div>
        <Image
          unoptimized
          src="/panel.jpg"
          alt="Tony Plasencia speaking on stage"
          width={400}
          height={400}
        />
      </section>
      <section className="section interest">
        <h2>Why the drones?</h2>
        <p className="intro">
          I’m interested in defense technology. When I studied Foucault in
          college, I kept coming back to the power of a watchtower that could be
          empty. Flying over Oakland on this site puts you in that tower. What
          changes for the people on the street below?
        </p>
        <Link className="text-link" href="/blog/who-gets-to-search-yesterday">
          Read the first Panopticon essay →
        </Link>
      </section>
      <section className="section" id="bookshelf">
        <h2>Bookshelf</h2>
        <p className="intro">
          A few books from my philosophy studies and the questions they left me
          with.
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
          {podcasts.map(([name, url]) => (
            <a
              className="line-link"
              href={url}
              key={url}
              target="_blank"
              rel="noreferrer"
            >
              <strong>{name}</strong>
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
          <Link className="text-link" href="/links">
            send me a note <span className="arrow" aria-hidden="true" />
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
