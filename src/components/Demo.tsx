"use client";
import { useState } from "react";
import type { Project } from "@/lib/projects";

function Choices({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="choices">
      {options.map((text, i) => (
        <button
          key={text}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
function Shop() {
  const [time, setTime] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  return (
    <>
      <p className="bubble">
        Sorry I missed you! What are you driving, and what do you need?
      </p>
      <p className="bubble me">
        2018 Civic. Can you fit me in for an oil change Saturday?
      </p>
      <div aria-live="polite">
        {!time ? (
          <>
            <p className="bubble">We have two openings. Which works for you?</p>
            <div className="choices">
              {["9 AM", "11 AM"].map((t) => (
                <button key={t} onClick={() => setTime(t)}>
                  {t}
                </button>
              ))}
            </div>
          </>
        ) : confirmed ? (
          <>
            <p className="bubble">
              You’re on the calendar for Saturday at {time}. See you then!
            </p>
            <button
              onClick={() => {
                setTime("");
                setConfirmed(false);
              }}
            >
              Try again ↺
            </button>
          </>
        ) : (
          <>
            <p className="bubble me">{time} works for me.</p>
            <p className="bubble">Hold bay 2 at {time} for an oil change?</p>
            <div className="choices">
              <button onClick={() => setConfirmed(true)}>
                Confirm sample booking
              </button>
              <button onClick={() => setTime("")}>Change time</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
function Vela() {
  const [cap, setCap] = useState(40);
  const [choice, setChoice] = useState("");
  return (
    <>
      <p className="bubble me">Order my usual beans from the local roaster.</p>
      <label>
        Spending limit <strong>${cap}</strong>
        <input
          aria-label="Spending limit"
          type="range"
          min={10}
          max={80}
          step={5}
          value={cap}
          onChange={(e) => {
            setCap(Number(e.target.value));
            setChoice("");
          }}
        />
      </label>
      <div aria-live="polite">
        <p className="bubble">
          {choice ||
            (cap < 45
              ? "Two bags cost $45, over your limit. Approve this purchase once?"
              : "Within your limit. Sample receipt · 2 bags of coffee · $45 total.")}
        </p>
        {cap < 45 && !choice && (
          <div className="choices">
            <button
              onClick={() =>
                setChoice(
                  "One-time approval. Sample receipt · 2 bags · $45. Your limit is unchanged.",
                )
              }
            >
              Approve once
            </button>
            <button onClick={() => setChoice("Skipped. No purchase made.")}>
              Skip
            </button>
          </div>
        )}
        {choice && (
          <button onClick={() => setChoice("")}>Reset decision</button>
        )}
      </div>
    </>
  );
}
function Cascade() {
  const [audience, setAudience] = useState(0);
  const [step, setStep] = useState(0);
  const copy = [
    [
      "Reach independent mechanics through parts suppliers. Start with missed calls.",
      "Open on a ringing phone beside a busy service bay.",
      "Capture the vehicle, job, and open bay before offering a slot.",
      "Film a missed call turning into a confirmed oil change.",
    ],
    [
      "Reach neighborhood barbers through local shop owners. Start with cancellations.",
      "Open on an empty chair between two appointments.",
      "Offer the opening to the waitlist. Stop when one client confirms.",
      "Show how a canceled haircut gets filled before lunch.",
    ],
  ];
  return (
    <>
      <p>A text assistant for appointment bookings. Pick an audience.</p>
      <Choices
        options={["Auto shops", "Barbers"]}
        value={audience}
        onChange={setAudience}
      />
      <Choices
        options={["1. Plan", "2. Brief", "3. Requirements", "4. Campaign"]}
        value={step}
        onChange={setStep}
      />
      <p className="result" aria-live="polite">
        {copy[audience][step]}
      </p>
    </>
  );
}
function Market() {
  const [scenario, setScenario] = useState(0);
  const [instrument, setInstrument] = useState(0);
  const notes = [
    [
      "The tokenized share follows the underlying stock’s rise in this example.",
      "The tokenized share drops with the stock. There’s no Friday expiration.",
    ],
    [
      "A leveraged long magnifies the rise. Funding and the path to Friday also matter.",
      "A leveraged long magnifies the loss. It can close out before Friday.",
    ],
    [
      "The contract asks whether the stock finishes above 110. A rise to 105 still settles NO.",
      "At 90, the contract settles NO. The size of the drop doesn’t change that answer.",
    ],
  ];
  return (
    <>
      <p>Imagine a stock at 100. You think it will rise by Friday.</p>
      <Choices
        options={["Friday close · 105", "Friday close · 90"]}
        value={scenario}
        onChange={setScenario}
      />
      <Choices
        options={["xStock", "Long perp", "Above 110?"]}
        value={instrument}
        onChange={setInstrument}
      />
      <p className="result" aria-live="polite">
        {notes[instrument][scenario]}
      </p>
    </>
  );
}
function Call() {
  const [n, setN] = useState(0);
  const answers = [
    "Your sample watchlist is up 2% today. One of the three assets is down.",
    "The biggest move was the first asset, up 5%. The other two moved less than 2%.",
    "No. This assistant can read a watchlist, but it can’t place orders.",
  ];
  return (
    <>
      <p>Try a question from a sample call.</p>
      <Choices
        options={["How’s my watchlist?", "What moved most?", "Can you trade?"]}
        value={n}
        onChange={setN}
      />
      <p className="bubble" aria-live="polite">
        {answers[n]}
      </p>
    </>
  );
}
function Studio() {
  const [move, setMove] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <div className="stage">
        <div
          key={move + "-" + speed}
          className={"bot motion-" + move}
          style={{
            animationDuration: 1.5 / speed + "s",
            animationPlayState: playing ? "running" : "paused",
          }}
        >
          ••
        </div>
      </div>
      <Choices
        options={["Jump", "Slide", "Spin"]}
        value={move}
        onChange={(v) => {
          setMove(v);
          setPlaying(true);
        }}
      />
      <div className="choices">
        <button onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button onClick={() => setSpeed(speed === 1 ? 2 : 1)}>
          Speed ×{speed}
        </button>
      </div>
      <code>
        {JSON.stringify({ action: ["jump", "slide", "spin"][move], speed })}
      </code>
    </>
  );
}
function Ad() {
  const [variant, setVariant] = useState(0);
  const [frame, setFrame] = useState(0);
  const lines = [
    ["Hands full?", "Another missed call?"][variant],
    "Let the shop text back.",
    "Book the next job.",
  ];
  return (
    <>
      <p>Try two openings for the same six-second spot.</p>
      <Choices
        options={["Hook A", "Hook B"]}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          setFrame(0);
        }}
      />
      <div className="stage ad" aria-live="polite">
        <span key={lines[frame]}>{lines[frame]}</span>
      </div>
      <Choices
        options={["0s · Hook", "2s · Product", "4s · Close"]}
        value={frame}
        onChange={setFrame}
      />
    </>
  );
}
const demos = {
  "dads-shop": Shop,
  vela: Vela,
  cascade: Cascade,
  playbook: Market,
  "call-your-clanker": Call,
  "character-studio": Studio,
  "ad-video-pipeline": Ad,
};
export default function Demo({ slug }: { slug: Project["slug"] }) {
  const Example = demos[slug];
  return (
    <section className="demo">
      <div className="micro">Interactive example · Simulated data</div>
      <Example />
    </section>
  );
}
