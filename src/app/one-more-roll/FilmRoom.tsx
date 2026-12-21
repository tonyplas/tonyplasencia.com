"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./mat.module.css";

const cues = [
  {
    at: 9.6,
    until: 12.1,
    title: "The body lock",
    setup:
      "The grappler in long sleeves has a body lock from behind. Watch their hips.",
    question: "Who lands on top?",
    options: ["Long sleeves, behind", "Short sleeves, in front"],
    answer: 1,
    outcome: "The front player lands on top.",
    note: "Watch the feet in the replay. Both of the back player’s feet leave the mat as the front player turns through. The landing buys a second at most.",
  },
  {
    at: 13.7,
    until: 16.55,
    title: "The scramble",
    setup:
      "The grappler in short sleeves is on all fours. Watch the gap under the hips.",
    question: "Where does the scramble go?",
    options: ["Into a leg entanglement", "Back to standing"],
    answer: 0,
    outcome: "The legs get tangled.",
    note: "The bottom player catches an ankle and rolls underneath. Look at the hand the top player puts down to stay upright.",
  },
];
type Phase =
  | "ready"
  | "approach"
  | "call"
  | "reveal"
  | "review"
  | "finish"
  | "full"
  | "end"
  | "error";
const duration = 20;

export default function FilmRoom() {
  const video = useRef<HTMLVideoElement>(null);
  const room = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(-1);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [slow, setSlow] = useState(false);
  const cue = cues[index];
  const active = ["approach", "reveal", "finish", "full"].includes(phase);
  const idle = phase === "ready" || phase === "end";
  const last = index === cues.length - 1;

  // Stop at the exact frame even when the browser throttles timeupdate.
  useEffect(() => {
    if (paused || (phase !== "approach" && phase !== "reveal")) return;
    const clip = video.current!;
    const stop = phase === "approach" ? cue.at : cue.until;
    let frame = 0;
    function check() {
      if (!clip.seeking && clip.currentTime >= stop) {
        clip.pause();
        clip.currentTime = stop;
        setPhase(phase === "approach" ? "call" : "review");
      } else frame = requestAnimationFrame(check);
    }
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, [cue, phase, paused]);

  function play(next: Phase, from?: number, halfSpeed = false) {
    const clip = video.current!;
    if (idle || phase === "error") {
      room.current?.scrollIntoView({ block: "start" });
      setIndex(0);
      if (phase === "error") clip.load();
    }
    if (from !== undefined) clip.currentTime = from;
    clip.muted = true;
    clip.playbackRate = halfSpeed ? 0.5 : 1;
    setSlow(halfSpeed);
    setPhase(next);
    clip.play().catch((e) => {
      if (e.name !== "AbortError") setPhase("error");
    });
  }
  function toggle() {
    const clip = video.current!;
    if (idle) play("approach", 0);
    else if (active && clip.paused) play(phase, undefined, slow);
    else if (active) clip.pause();
  }
  function skip() {
    const clip = video.current!;
    clip.pause();
    clip.currentTime = cue.at;
    setPhase("call");
  }
  const control = idle ? "Play round" : paused ? "Resume" : "Pause";
  return (
    <section
      id="film-room"
      className={styles.film}
      ref={room}
      aria-labelledby="film"
    >
      <div className={styles.monitor}>
        <video
          ref={video}
          src="/mat/roll.mp4"
          playsInline
          muted
          preload="none"
          poster="/mat/clinch.jpg"
          aria-label="Silent no-gi footage. Two grapplers hand fight, go to the mat and scramble for control."
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPause={() => setPaused(true)}
          onPlay={() => setPaused(false)}
          onError={() => setPhase("error")}
          onEnded={() => setPhase("end")}
        />
        {(active || idle) && (
          <button
            className={styles.screen}
            onClick={toggle}
            aria-label={control + " video"}
          >
            {paused && (
              <span aria-hidden>
                <svg viewBox="0 0 14 16" fill="currentColor">
                  <path d="M0 0L14 8L0 16Z" />
                </svg>
              </span>
            )}
          </button>
        )}
        <span className={styles.stamp}>
          {phase === "call" || phase === "review"
            ? "Freeze"
            : slow && active
              ? "0.5×"
              : "No-gi"}{" "}
          · 00:{String(Math.floor(time)).padStart(2, "0")}
        </span>
        <div className={styles.track} aria-hidden>
          <span style={{ width: (100 * time) / duration + "%" }} />
          {phase !== "full" &&
            cues.map(({ at }) => (
              <i key={at} style={{ left: (100 * at) / duration + "%" }} />
            ))}
        </div>
      </div>
      <div className={styles.console}>
        <h2 id="film">Film Room</h2>
        <div aria-live="polite" aria-atomic="true">
          {idle ? (
            <>
              <small>No-gi · 2 decisions · 20 sec</small>
              <h3>
                {phase === "end" ? "One more roll?" : "Call the next move."}
              </h3>
              <p>
                This is a clip from one of my training rounds. I’ll pause it
                twice so you can call what happens next. You can replay each
                exchange in slow motion.
              </p>
            </>
          ) : phase === "error" ? (
            <>
              <h3>The tape didn’t load.</h3>
              <p>
                Try again, or{" "}
                <a href="/mat/roll.mp4">open the clip directly ↗</a>.
              </p>
            </>
          ) : phase === "full" || phase === "finish" ? (
            <>
              <small>No-gi · 20 sec</small>
              <h3>
                {phase === "full"
                  ? "The full exchange."
                  : "Watch the last few seconds."}
              </h3>
              <p>
                {phase === "full"
                  ? "One continuous shot, from the first grip to the leg exchange."
                  : "Keep an eye on the hand on the mat. What changes when it comes off?"}
              </p>
            </>
          ) : (
            <>
              <small>
                0{index + 1} / 02 &nbsp; · &nbsp; {cue.title}
              </small>
              {phase === "review" ? (
                <>
                  <h3>{cue.outcome}</h3>
                  <p>
                    <strong>
                      {choice === cue.answer
                        ? "You called it."
                        : "Here’s the turn."}
                    </strong>{" "}
                    {cue.note}
                  </p>
                </>
              ) : (
                <>
                  <h3>
                    {phase === "call"
                      ? cue.question
                      : phase === "reveal"
                        ? "Watch it unfold."
                        : index === 0
                          ? "Watch the entry."
                          : "Back to the mat."}
                  </h3>
                  <p>
                    {phase === "reveal"
                      ? "Your call — " + cue.options[choice]
                      : phase === "approach" && !index
                        ? "Follow the grappler in short sleeves. The first freeze is at 9.6 seconds."
                        : cue.setup}
                  </p>
                </>
              )}
            </>
          )}
        </div>
        <div className={styles.actions}>
          {idle ? (
            <>
              <button onClick={() => play("approach", 0)}>
                {phase === "end" ? "Replay" : "Play round"}{" "}
                <span aria-hidden>→</span>
              </button>
              <button onClick={() => play("full", 0)}>
                Watch straight through
              </button>
            </>
          ) : phase === "error" ? (
            <button onClick={() => play("approach", 0)}>Try again</button>
          ) : phase === "call" ? (
            cue.options.map((name, i) => (
              <button
                className={styles.option}
                key={name}
                onClick={() => {
                  setChoice(i);
                  play("reveal", cue.at);
                }}
              >
                {name}
              </button>
            ))
          ) : phase === "review" ? (
            <>
              <button
                onClick={() => {
                  if (!last) setIndex(index + 1);
                  play(last ? "finish" : "approach", cue.until);
                }}
              >
                {last ? "Finish clip" : "Next moment"} &nbsp; →
              </button>
              <button onClick={() => play("reveal", cue.at - 0.4, true)}>
                ↺ Replay at 0.5×
              </button>
            </>
          ) : (
            <>
              <button onClick={toggle}>{control}</button>
              {phase === "approach" ? (
                <button onClick={skip}>Skip to freeze</button>
              ) : (
                <button
                  onClick={() => {
                    video.current!.playbackRate = slow ? 1 : 0.5;
                    setSlow(!slow);
                  }}
                >
                  {slow ? "Full speed" : "Slow to 0.5×"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
