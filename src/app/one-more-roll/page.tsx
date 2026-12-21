import type { Metadata } from "next";
import Image from "next/image";
import District from "@/components/District";
import CityBack from "@/components/flight/CityBack";
import { share } from "@/lib/districts";
import FilmRoom from "./FilmRoom";
import CompetitionLog from "./CompetitionLog";
import RoundClock from "./RoundClock";
import styles from "./mat.module.css";

export const metadata: Metadata = {
  title: "One More Roll",
  description:
    "I train at 10th Planet Oakland. Watch a no-gi round with me and follow my jiu-jitsu story from white belt to blue, from Stockton to Las Vegas.",
  ...share("gym", "One More Roll · Tony Plasencia"),
  alternates: { canonical: "/one-more-roll" },
};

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
      "I like keeping score. I just put my competition results on the internet, so that probably goes without saying.",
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
        <CompetitionLog />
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
