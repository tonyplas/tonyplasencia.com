import styles from "./mat.module.css";

type Competition = {
  name: string;
  date?: string;
  format?: string;
  highlight?: string;
  medals?: "gold" | "silver";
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
      "I won a belt before I got my blue belt. At Legacy in Alameda, I won my weight class, then went back out and won the open-weight division. I took home two gold medals and a championship belt. Our gym won the team title, too.",
    events: [
      {
        name: "JJWL Nationals West",
        date: "2025-07-19",
        format: "Jiu Jitsu World League · No-gi · Stockton",
      },
      {
        name: "Legacy Jiu Jitsu Championships",
        date: "2025-09-14",
        format: "Alameda · Weight class and absolute",
        highlight: "Double gold",
        medals: "gold",
      },
      {
        name: "Fight 2 Win 297",
        date: "2025-10-17",
        format: "San Francisco · Superfight",
        highlight: "Won by decision",
      },
      {
        name: "Sub on the Shore",
        date: "2025-11-08",
        format: "White belt quintet · Team event",
        highlight: "9 submissions",
      },
    ],
  },
  {
    belt: "blue",
    year: 2026,
    title: "Blue belt",
    story:
      "I got my blue belt at the end of 2025. The following February I had five matches in one day in Sacramento and brought home two silvers. Then came three ADCC Opens and the UFC BJJ Open in Las Vegas.",
    events: [
      { name: "Sub on the Shore", format: "Individual match" },
      {
        name: "IBJJF Sacramento Winter Open",
        date: "2026-02-22",
        format: "No-gi · Weight class and open class",
        highlight: "Two silvers",
        medals: "silver",
      },
      { name: "Sub Kumite", format: "Lake Tahoe" },
      {
        name: "ADCC Phoenix Open",
        date: "2026-03-28",
      },
      {
        name: "ADCC Los Angeles Open",
        date: "2026-04-17",
      },
      {
        name: "ADCC Miami Open",
        date: "2026-07-11",
      },
      {
        name: "UFC BJJ Open Las Vegas",
        date: "2026-08-22",
        format: "No-gi",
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
  const { name, date, highlight, format, medals } = event;
  return (
    <li>
      <time dateTime={date ?? String(year)}>
        {date ? day.format(new Date(date)) : year}
      </time>
      <div>
        {name}
        {format && <p>{format}</p>}
      </div>
      {highlight && (
        <strong data-medals={medals}>
          {medals && <Medals color={medals} />}
          {highlight}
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
          {chapters.reduce((sum, c) => sum + c.events.length, 0)} events ·
          Selected highlights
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
