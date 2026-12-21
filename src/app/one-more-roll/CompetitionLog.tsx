import styles from "./mat.module.css";

type Competition = {
  name: string;
  date?: string;
  format?: string;
  result?: string;
  medals?: "gold" | "silver";
  source?: string;
};

type Chapter = {
  belt: "white" | "blue";
  year: number;
  title: string;
  story: string;
  events: Competition[];
};

const chapters: Chapter[] = [
  {
    belt: "white",
    year: 2025,
    title: "White belt",
    story:
      "I won a belt before I got my blue belt. In July I lost two of my three matches in Stockton. Eight weeks later in Alameda, I won my weight class and the absolute, an open bracket with no weight limit. I took home two gold medals and a championship belt. Our gym won the team title, too.",
    events: [
      {
        name: "JJWL Nationals West",
        date: "2025-07-19",
        format: "Jiu Jitsu World League · No-gi · Stockton",
        result: "1 win, 2 losses",
      },
      {
        name: "Legacy Jiu Jitsu Championships",
        date: "2025-09-14",
        format: "Alameda · Weight class and absolute",
        result: "Double gold",
        medals: "gold",
        source:
          "https://www.10thplanetoakland.com/tony-plasencia-legacy-jiu-jitsu-double-gold-absolute-champion/",
      },
      {
        name: "Fight 2 Win 297",
        date: "2025-10-17",
        format: "San Francisco · Superfight",
        result: "Won by decision",
        source:
          "https://jitsmagazine.com/fight-2-win-297-san-francisco-full-results-and-highlights/",
      },
      {
        name: "Sub on the Shore",
        date: "2025-11-08",
        format: "White belt quintet · Team event",
      },
    ],
  },
  {
    belt: "blue",
    year: 2026,
    title: "Blue belt",
    story:
      "I got my blue belt at the end of 2025. In Sacramento I took silver in my weight class and again in the open. Five matches in one day, and I didn’t gas out. Then came three ADCC Opens and a trip to Vegas for the UFC BJJ Open.",
    events: [
      { name: "Sub on the Shore", format: "Individual match" },
      {
        name: "IBJJF Sacramento Winter Open",
        date: "2026-02-22",
        format: "No-gi · 3 wins, 2 losses",
        result: "Two silvers",
        medals: "silver",
        source: "https://ibjjf.com/events/3043/results",
      },
      { name: "Sub Kumite", format: "Lake Tahoe" },
      {
        name: "ADCC Phoenix Open",
        date: "2026-03-28",
        format: "Intermediate · 1 win, 2 losses",
        result: "Tied for 9th",
        source: "https://www.trackbjj.net/event/smoothcomp/27420",
      },
      {
        name: "ADCC Los Angeles Open",
        date: "2026-04-17",
        format: "Intermediate",
        result: "Tied for 17th",
        source: "https://www.trackbjj.net/event/smoothcomp/28183",
      },
      {
        name: "ADCC Miami Open",
        date: "2026-07-11",
        format: "Intermediate",
        result: "Tied for 17th",
        source: "https://www.trackbjj.net/event/smoothcomp/28468",
      },
      {
        name: "UFC BJJ Open Las Vegas",
        date: "2026-08-22",
        format: "No-gi · Intermediate",
        result: "Tied for 9th",
        source: "https://www.trackbjj.net/event/smoothcomp/32563",
      },
      {
        name: "Sub on the Shore",
        format: "Blue belt quintet · Team event",
      },
    ],
  },
];

const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function Medals({ color }: { color: "gold" | "silver" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 34 21"
      width="34"
      height="21"
      fill="none"
      strokeWidth="1.4"
      strokeLinejoin="round"
      stroke={color === "gold" ? "#ffd170" : "#d4e4f3"}
    >
      {[0, 17].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M1.8 1.5h4.3l4 7.5M7.8 5l2-3.5H14L10 9H6Z" />
          <circle
            cx="8"
            cy="14"
            r="5.5"
            fill="currentColor"
            fillOpacity=".07"
          />
          <circle cx="8" cy="14" r="2.65" opacity=".55" />
        </g>
      ))}
    </svg>
  );
}

function EventRow({ event, year }: { event: Competition; year: number }) {
  const { name, date, result, format, medals, source } = event;
  return (
    <li>
      <time dateTime={date ?? String(year)}>
        {date ? day.format(new Date(date)) : year}
      </time>
      <div>
        {source ? (
          <a href={source} target="_blank" rel="noopener noreferrer">
            {name}{" "}
            <svg
              aria-hidden
              width="11"
              height="11"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M1 11 11 1M2 1h9v9"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </a>
        ) : (
          name
        )}
        {format && <p>{format}</p>}
      </div>
      {result && (
        <strong data-medals={medals}>
          {medals && <Medals color={medals} />}
          {result}
        </strong>
      )}
    </li>
  );
}

export default function CompetitionLog() {
  return (
    <section
      id="competition-log"
      aria-labelledby="log-title"
      className={styles.log}
    >
      <header>
        <h2 id="log-title">Competition Log</h2>
        <small>
          {chapters.reduce((sum, c) => sum + c.events.length, 0)} events ·{" "}
          {chapters.length} belts
        </small>
      </header>
      {chapters.map(({ belt, year, title, story, events }) => (
        <section
          key={belt}
          id={belt + "-belt"}
          aria-labelledby={belt + "-title"}
          data-belt={belt}
          className={styles.details}
        >
          <div className={styles.chapter}>
            <div
              className={styles.belt}
              role="img"
              aria-label={
                belt === "white"
                  ? "Four stripes by March 2025"
                  : "Promoted to blue belt in late 2025"
              }
            />
            <small>
              {year} &nbsp; / &nbsp; {events.length} events
            </small>
            <h3 id={belt + "-title"}>{title}</h3>
            <p>{story}</p>
            {belt === "white" ? (
              <a href="#blue-belt">Blue belt ↓</a>
            ) : (
              <a href="#film-room">Back to the Film Room ↑</a>
            )}
          </div>
          <ol className={styles.results} aria-label={title + " competitions"}>
            {events.map((event) => (
              <EventRow
                key={event.name + event.format}
                year={year}
                event={event}
              />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}
