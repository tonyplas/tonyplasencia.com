"use client";

import { useReader } from "@/components/Reading";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MusicDock } from "./MusicDock";

const links = [
  ["/", "Home"],
  ["/resume", "Work"],
  ["/projects", "Projects"],
  ["/blog", "Essays"],
  ["/one-more-roll", "Jiu-jitsu"],
  ["/about", "About"],
  ["/links", "Contact"],
];

export default function Nav() {
  const path = usePathname();
  const read = useReader();
  const [open, setOpen] = useState(false);
  return (
    <header
      className="mast"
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
          className="monogram"
          onClick={() => setOpen(false)}
        >
          TP<span>_</span>
        </Link>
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
              onNavigate={(e) => {
                if (path !== href) {
                  e.preventDefault();
                  read(href);
                }
              }}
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
        <div className="tools">
          <MusicDock />
        </div>
      </div>
    </header>
  );
}
