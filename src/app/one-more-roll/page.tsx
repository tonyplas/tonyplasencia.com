import type { Metadata } from "next";
import Image from "next/image";
import District from "@/components/District";
import CityBack from "@/components/flight/CityBack";
import { share } from "@/lib/districts";
import FilmRoom from "./FilmRoom";
import RoundClock from "./RoundClock";
import styles from "./mat.module.css";

export const metadata: Metadata = {
  title: "One More Roll",
  description:
    "My jiu-jitsu notebook from 10th Planet Oakland. Step through a no-gi round, see my competition results and read my mat notes.",
  ...share("gym", "One More Roll · Tony Plasencia"),
  alternates: { canonical: "/one-more-roll" },
};

const meets = [
  ["Mar 28, 2026", "ADCC Phoenix", "1–2", ""],
  [
    "Feb 22, 2026",
    "IBJJF Sacramento Open",
    "3–2",
    "Silver in my weight class and silver in the open class.",
  ],
  ["Jul 19, 2025", "Jiu Jitsu World League", "1–2", "White belt · No-gi"],
];

const notes = [
  {
    title: "Two words from the corner",
    topic: "Judgment",
    paragraphs: [
      "Try explaining a guard pass to a guy who’s halfway through getting his guard passed. You get about two words. I’d take “left knee.”",
      "That’s enough to get me to look at the space I forgot about. I still have to feel where his weight is and decide whether I can get my knee back inside. That’s the part I want to keep doing for myself.",
      "It’s a pretty high bar for advice. Can you see the one thing I’m missing and tell me while there’s still time to use it?",
    ],
  },
  {
    title: "The round I can’t count",
    topic: "Ego",
    paragraphs: [
      "I like keeping score. You can scroll up a few inches and see exactly how much I like keeping score.",
      "The trouble is that if I start counting taps in the gym, I have a really good reason to spend the whole round doing the one thing I’m already decent at. And a really good reason to avoid the position that cost me a match.",
      "So here’s a better question for the drive home. When I got a chance to start in that position again, did I take it?",
    ],
  },
  {
    title: "Rewind another five seconds",
    topic: "Pressure",
    paragraphs: [
      "Pause a roll at the point where someone has their shoulder across your jaw and ask how you’d get out. Every answer sounds like a lot of work.",
      "Now go back five seconds. There’s usually a gap where an elbow used to be. A hand that was free to post. Some small piece of real estate that would have been a hell of a lot cheaper to defend.",
      "That’s why I like watching the same exchange twice. The first time I notice the pressure. The second time I can see who gave up the space.",
    ],
  },
];

export default function OneMoreRoll() {
  return (
    <>
      <District path="/one-more-roll" />
      <div className={"wrap " + styles.mat}>
        <div className={styles.strip}>
          <a
            className={styles.school}
            href="https://www.10thplanetoakland.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              src="/marks/10p-oakland.png"
              alt=""
              width={46}
              height={46}
              unoptimized
            />
            <span>
              10th Planet Oakland{" "}
              <svg
                aria-hidden
                width="11"
                height="11"
                viewBox="0 0 12 12"
                fill="none"
                style={{ display: "inline" }}
              >
                <path
                  d="M1 11 11 1M2 1h9v9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <small>930 Alice St · Oakland, CA</small>
            </span>
          </a>
          <RoundClock />
        </div>
        <FilmRoom />
        <section className={styles.details} aria-label="Training history">
          <div>
            <h2>My Journey</h2>
            <div className={styles.belts}>
              <div>
                <i />
                White belt<small>Four stripes · Mar 2025</small>
              </div>
              <div>
                <i />
                Blue belt<small>Promoted · Late 2025</small>
              </div>
            </div>
          </div>
          <div>
            <h2>Competition Log</h2>
            <table className={styles.results}>
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">W–L</th>
                </tr>
              </thead>
              <tbody>
                {meets.map(([date, name, record, detail]) => (
                  <tr key={date}>
                    <th scope="row">
                      <small>{date}</small>
                      {name}
                      {detail && <p>{detail}</p>}
                    </th>
                    <td>{record}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className={styles.notes} aria-labelledby="notes">
          <h2 id="notes">Mat Notes</h2>
          <div>
            {notes.map(({ title, topic, paragraphs }) => (
              <details key={topic}>
                <summary>
                  <small>{topic}</small>
                  {title}
                </summary>
                {paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </details>
            ))}
          </div>
        </section>
        <CityBack />
      </div>
    </>
  );
}
