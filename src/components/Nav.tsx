"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Belt from "./Belt";
import { MusicDock } from "./MusicDock";
import { LightSwitch } from "./SkySwitch";

const links = [
  ["/", "Home"],
  ["/resume", "Work"],
  ["/projects", "Lab"],
  ["/blog", "Writing"],
  ["/about", "About"],
  ["/links", "Contact"],
];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const terminal = path === "/panopticon";
  return (
    <header
      className={terminal ? "mast terminal-mast" : "mast"}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          document.getElementById("menu")?.focus();
        }
      }}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest(".tools")) setOpen(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Link
          href="/"
          aria-label="Tony Plasencia home"
          className={terminal ? "monogram" : "brand"}
          onClick={() => setOpen(false)}
        >
          {terminal ? (
            <>
              TP<span>_</span>
            </>
          ) : (
            <Belt />
          )}
        </Link>
        {!terminal && (
          <>
            <button
              id="menu"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="primary"
              onClick={() => setOpen(!open)}
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d={open ? "M5 5l14 14M19 5 5 19" : "M2 8h20M2 16h20"} />
              </svg>
            </button>
            <nav id="primary" aria-label="Main" className={open ? "open" : ""}>
              {links.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={
                    path === href || path.startsWith(href + "/")
                      ? "page"
                      : undefined
                  }
                >
                  {label}
                </Link>
              ))}
            </nav>
          </>
        )}
        <div className="tools">
          <MusicDock />
          {terminal ? (
            <Link href="/" className="exit-terminal" aria-label="Exit terminal">
              exit <span aria-hidden="true">×</span>
            </Link>
          ) : (
            <>
              <Link
                href="/panopticon"
                className="open-terminal"
                aria-label="Open Panopticon terminal"
                title="Open Panopticon terminal"
                onClick={() => setOpen(false)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="23"
                  height="23"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m4 6 6 6-6 6" />
                  <path d="M12 18h8" />
                </svg>
              </Link>
              <LightSwitch />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
