"use client";
import { ProjectArt } from "./ProjectArt";
import Parts from "./Parts";
import { useState, useRef, useEffect } from "react";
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
  const [repair, job] = useState(0);
  const [time, setTime] = useState("");
  const [confirmed, book] = useState(false);
  const [part, show] = useState(false);
  useEffect(() => {
    const detect = () =>
      show(location.hash === "#parts" || location.hash === "#from-city");
    detect();
    window.addEventListener("hashchange", detect);
    return () => window.removeEventListener("hashchange", detect);
  }, []);
  return (
    <>
      <Choices
        options={["Book a repair", "The Dad Test"]}
        value={+part}
        onChange={(v) => {
          show(!!v);
          history.replaceState(history.state, "", v ? "#parts" : "#booking");
        }}
      />
      {part ? (
        <Parts />
      ) : (
        <>
          <div className="shop-line">
            <small>Saturday / 2018 Civic</small>
            <Choices
              options={["Oil change", "Brake job"]}
              value={repair}
              onChange={(v) => {
                job(v);
                book(false);
                setTime("");
              }}
            />
          </div>
          <p className="bubble me">
            Can you fit me in for {repair ? "a brake job" : "an oil change"} on
            Saturday?
          </p>
          <div aria-live="polite">
            {confirmed ? (
              <>
                <p className="bubble">
                  Booked for {time} {repair ? "at the shop" : "at your address"}
                  . See you Saturday!
                </p>
                <button
                  onClick={() => {
                    setTime("");
                    book(false);
                  }}
                >
                  Try again ↺
                </button>
              </>
            ) : !time ? (
              <>
                <p className="bubble">
                  {repair
                    ? "I’m on the road at 9. I can do the brakes at the shop at 11."
                    : "I can come to you at 9 or 11. Which works for you?"}
                </p>
                <div className="choices">
                  {["9 AM", "11 AM"].map((t, i) => (
                    <button
                      key={t}
                      disabled={!!repair && !i}
                      onClick={() => setTime(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="bubble">
                  Hold {time} {repair ? "at the shop" : "at your address"} for{" "}
                  {repair ? "brakes" : "an oil change"}?
                </p>
                <div className="choices">
                  <button onClick={() => book(true)}>
                    Confirm sample booking
                  </button>
                  <button onClick={() => setTime("")}>Change time</button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
function Vela() {
  const [cap, setCap] = useState(40);
  const [count, setCount] = useState(0);
  const [skip, setSkip] = useState(false);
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
            setCap(+e.target.value);
            setSkip(false);
          }}
        />
      </label>
      <div aria-live="polite">
        {count > 0 && (
          <p className="receipt">
            Receipt 0{count} · Two bags · $45
            <br />
            Current limit · ${cap}
          </p>
        )}
        <p className="bubble">
          {skip
            ? "Skipped. No new purchase."
            : count >= 2
              ? "Second order completed. Your spending limit is unchanged."
              : (count ? "Next order. " : "") +
                (cap < 45
                  ? "Two bags cost $45. That exceeds your limit. Approve once?"
                  : "Two bags cost $45. Within your limit.")}
        </p>
        {skip || count >= 2 ? (
          <button
            onClick={() => {
              setCount(0);
              setSkip(false);
            }}
          >
            Reset decision
          </button>
        ) : (
          <div className="choices">
            <button onClick={() => setCount(count + 1)}>
              {cap < 45 ? "Approve once" : "Run sample order"}
            </button>
            <button onClick={() => setSkip(true)}>Skip</button>
          </div>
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
      <div className="contrast" aria-live="polite">
        {copy.map((row, i) => (
          <div key={i} data-active={audience === i}>
            <small>{i ? "Barbers" : "Auto shops"}</small>
            <p>{row[step]}</p>
          </div>
        ))}
      </div>
    </>
  );
}
function Market() {
  const [scenario, set] = useState(0);
  const price = [105, 90, 115][scenario];
  return (
    <>
      <p>
        Start at 100. Your call is that the stock will rise by Friday. Pick a
        closing price.
      </p>
      <Choices
        options={[
          "Friday close · 105",
          "Friday close · 90",
          "Friday close · 115",
        ]}
        value={scenario}
        onChange={set}
      />
      <div className="results" aria-live="polite">
        {["xStock", "Long perp", "Above 110?"].map((k, i) => (
          <div key={k}>
            <small>{k}</small>
            <b>
              {i === 0
                ? (price > 100 ? "+" : "") + (price - 100) + "%"
                : i === 1
                  ? price > 100
                    ? "Up × 2"
                    : "Down × 2"
                  : price > 110
                    ? "YES"
                    : "NO"}
            </b>
          </div>
        ))}
      </div>
      <p>
        {
          [
            "Right direction, wrong threshold. The stock rose but the contract settled no.",
            "A lower close hurts both long positions. Leverage magnifies the loss.",
            "Both long positions gain and the closing price clears the threshold.",
          ][scenario]
        }
      </p>
      <p className="fine">
        Illustration only. Assumes exact tracking and 2× exposure with no
        liquidation, fees or funding. The last column is a settlement outcome,
        not a return.
      </p>
    </>
  );
}
function Call() {
  const [n, set] = useState(0);
  const [speaking, say] = useState(false),
    [unavailable, fail] = useState(false);
  const line = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(
    () => () => {
      if (line.current) {
        line.current.onend = null;
        line.current.onerror = null;
        window.speechSynthesis?.cancel();
      }
    },
    [],
  );
  const answers = [
    "Your sample watchlist is up two percent today. One of the three assets is down.",
    "The biggest move was the first asset, up five percent. The other two moved less than two percent.",
    "No. I can read your watchlist, but I can’t place orders.",
  ];
  function stop() {
    if (line.current) {
      line.current.onerror = null;
      line.current.onend = null;
      line.current = null;
      window.speechSynthesis?.cancel();
    }
    say(false);
  }
  function speak() {
    if (speaking) {
      stop();
      return;
    }
    if (!window.speechSynthesis) {
      fail(true);
      return;
    }
    const voice = new SpeechSynthesisUtterance(answers[n]);
    voice.lang = "en-US";
    voice.onend = () => say(false);
    voice.onerror = () => {
      say(false);
      fail(true);
    };
    line.current = voice;
    say(true);
    window.speechSynthesis.speak(voice);
  }
  return (
    <>
      <p>Try a question from a sample call.</p>
      <Choices
        options={["How’s my watchlist?", "What moved most?", "Can you trade?"]}
        value={n}
        onChange={(i) => {
          stop();
          set(i);
        }}
      />
      <p className="bubble" aria-live="polite">
        {answers[n]}
      </p>
      <button onClick={speak} disabled={unavailable}>
        {unavailable
          ? "Voice unavailable · transcript above"
          : speaking
            ? "Stop audio"
            : "▶ Play sample answer"}
      </button>
    </>
  );
}
function Studio() {
  const [beats, edit] = useState([0, 1]),
    [speed, setSpeed] = useState(1),
    [run, setRun] = useState(0),
    [step, setStep] = useState(-1);
  const names = ["Jump", "Slide", "Spin"];
  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => setStep(1), 1500 / speed),
      end = setTimeout(() => setStep(-1), 3000 / speed);
    return () => {
      clearTimeout(id);
      clearTimeout(end);
    };
  }, [run, speed]);
  function stop() {
    setRun(0);
    setStep(-1);
  }
  return (
    <>
      <div className="stage">
        <div
          key={run + "-" + step}
          className={"bot motion-" + beats[Math.max(0, step)]}
          style={{
            animationDuration: 0.75 / speed + "s",
            animationIterationCount: 2,
            animationPlayState: step < 0 ? "paused" : "running",
          }}
        >
          ••
        </div>
      </div>
      {beats.map((beat, i) => (
        <div key={i}>
          <small>
            Beat 0{i + 1} {step === i ? " · Playing" : ""}
          </small>
          <Choices
            options={names}
            value={beat}
            onChange={(v) => {
              stop();
              edit(beats.map((b, j) => (i === j ? v : b)));
            }}
          />
        </div>
      ))}
      <div className="choices">
        <button
          onClick={() => {
            setStep(0);
            setRun(run + 1);
          }}
        >
          {run ? "Replay" : "Play"} sequence
        </button>
        <button
          onClick={() => {
            stop();
            setSpeed(speed === 1 ? 2 : 1);
          }}
        >
          Speed ×{speed}
        </button>
        {step >= 0 && <button onClick={stop}>Stop</button>}
      </div>
      <code>
        {JSON.stringify({
          beats: beats.map((v) => names[v].toLowerCase()),
          speed,
        })}
      </code>
    </>
  );
}
function Ad() {
  const [variant, setVariant] = useState(0),
    [frame, setFrame] = useState(0),
    [run, play] = useState(0);
  useEffect(() => {
    if (!run) return;
    let n = 0;
    const id = setInterval(() => {
      n++;
      if (n >= 6) {
        clearInterval(id);
        play(0);
        return;
      }
      setVariant(Math.floor(n / 3));
      setFrame(n % 3);
    }, 2000);
    return () => clearInterval(id);
  }, [run]);
  const lines = [
    ["Hands full?", "Another missed call?"][variant],
    "Let the shop text back.",
    "Book the next job.",
  ];
  return (
    <>
      <div className="adCut" aria-live="polite">
        <ProjectArt slug="dads-shop" />
        <small>
          CUT {variant ? "B" : "A"} &nbsp; / &nbsp; 0{frame * 2}s
        </small>
        <strong key={lines[frame]}>{lines[frame]}</strong>
      </div>
      <button
        onClick={() => {
          if (run) {
            play(0);
            return;
          }
          setVariant(0);
          setFrame(0);
          play(1);
        }}
      >
        {run ? "Stop comparison" : "▶ Play both cuts · 12 seconds"}
      </button>
      <Choices
        options={["Hook A", "Hook B"]}
        value={variant}
        onChange={(i) => {
          play(0);
          setVariant(i);
          setFrame(0);
        }}
      />
      <Choices
        options={["0s · Hook", "2s · Product", "4s · Close"]}
        value={frame}
        onChange={(i) => {
          play(0);
          setFrame(i);
        }}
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
