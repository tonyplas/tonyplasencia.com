"use client";

import { useReader, ReadingLink } from "@/components/Reading";
import { series } from "@/lib/series";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Portrait } from "@/components/Profile";
import { useRadio } from "@/components/MusicDock";

const pages = new Map([
  ["work", "/resume"],
  ["story", "/#story"],
  ["fly", "/#flight"],
  ["night", "/#panopticon"],
  ["bridge", "/#bridge"],
  ["lab", "/projects"],
  ["roll", "/one-more-roll"],
  ["writing", "/blog"],
  ["about", "/about"],
  ["contact", "/links"],
  ["essays", "/blog"],
]);

const answers = {
  whoami: (
    <>
      <p className="position">
        Head of GTM at <Link href="/resume#moonpay">MoonPay Labs</Link>.
      </p>
      <p>
        I co-founded Underdog Protocol and Griffain. Right now, I’m giving
        agents access to the operating system for value movement.
      </p>
    </>
  ),
  defense: (
    <>
      <p className="position">Why the drones?</p>
      <p>
        My interest in defense technology goes back to a question I studied in
        college. What changes when you might be watched?{" "}
        <ReadingLink href={"/blog/" + series[0].slug}>
          Read the essay ↗
        </ReadingLink>
      </p>
    </>
  ),
  help: (
    <>
      <p className="position">Available commands</p>
      <p>
        {["whoami", "defense", ...pages.keys(), "music", "01–03", "clear"].join(
          "  ·  ",
        )}
      </p>
    </>
  ),
};

type Answer = keyof typeof answers;
export default function Terminal({
  resume,
  story,
  flyTo,
}: {
  resume?: () => void;
  story?: () => void;
  flyTo?: (hash: string) => void;
}) {
  const router = useRouter();
  const read = useReader();
  const { open: openRadio } = useRadio();
  const [answer, setAnswer] = useState<Answer>("whoami");
  const [value, setValue] = useState("");
  const [hint, setHint] = useState("");
  const [last, setLast] = useState("");

  // Only the site's named shortcuts ever run. Input stays in this tab.
  function run(input: string) {
    const cmd = input
      .trim()
      .toLowerCase()
      .replace(/^\.\//, "")
      .replace(/\.exe$/, "");
    setValue("");
    setHint("");
    if (cmd) setLast(cmd);
    if (/^0?[1-3]$/.test(cmd))
      return read("/blog/" + series[Number(cmd) - 1].slug);
    const destination = pages.get(cmd === "bjj" ? "roll" : cmd);
    if (cmd === "story" && story) return story();
    if (cmd === "music" || cmd === "tony.fm") {
      resume?.();
      return openRadio();
    }
    if (cmd === "fly" && resume) return resume();
    if (cmd === "fly" && !document.getElementById("flight"))
      return setHint(
        "3D flight is unavailable here. Try story for all six chapters.",
      );
    if (destination?.startsWith("/#") && flyTo)
      return flyTo(destination.slice(1));
    if (destination)
      return destination === "/blog" || destination === "/one-more-roll"
        ? read(destination)
        : router.push(destination);

    if (cmd === "defense" || cmd === "panopticon") return setAnswer("defense");
    if (cmd === "help" || cmd === "?") return setAnswer("help");
    if (cmd === "clear" || cmd === "whoami") return setAnswer("whoami");
    setHint("Try help to list the commands.");
  }
  return (
    <section className="wrap console" aria-label="Tony’s terminal">
      <div className="console-heading">
        <div className="command-history" aria-hidden="true">
          <b>tony@oakland</b> ~ $ <span>{answer}</span>
        </div>
        <h1>
          Tony <em>Plasencia</em>
        </h1>
      </div>
      <Portrait />
      <div className="response" aria-live="polite" aria-atomic="true">
        <div key={answer}>{answers[answer]}</div>
      </div>
      <div className="prompt">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
          }}
        >
          <span aria-hidden="true">❯</span>
          <input
            aria-label="Terminal command"
            placeholder="Type a command"
            value={value}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={40}
            enterKeyHint="go"
            onChange={(e) => {
              setHint("");
              setValue(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" && last) {
                e.preventDefault();
                setValue(last);
              }
              if (e.key === "Escape") {
                setValue("");
                setHint("");
                e.currentTarget.blur();
              }
            }}
          />
          <button type="submit" aria-label="Run command" title="Run command">
            <svg
              width="20"
              height="18"
              viewBox="0 0 20 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M18 2v10H3m5-5-5 5 5 5" />
            </svg>
          </button>
        </form>
        {hint && <p role="status">{hint}</p>}
        <div className="quick" role="group" aria-label="Command shortcuts">
          <button
            onClick={() => run(answer === "whoami" ? "defense" : "whoami")}
          >
            {answer === "whoami" ? "defense" : "whoami"}
          </button>
          {["essays", "story", "lab", "contact"].map((command) => (
            <Link
              key={command}
              href={pages.get(command)!}
              onNavigate={(e) => {
                if (command === "story" && story) {
                  e.preventDefault();
                  run("story");
                }
              }}
            >
              {command}
            </Link>
          ))}
          <button onClick={() => run(answer === "help" ? "defense" : "help")}>
            {answer === "help" ? "defense" : "help"}
          </button>
        </div>
      </div>
    </section>
  );
}
