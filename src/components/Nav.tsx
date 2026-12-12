"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Socials } from "./Socials";

const links = [
  ["/", "Home"],
  ["/resume", "Work"],
  ["/projects", "Lab"],
  ["/blog", "Writing"],
  ["/about", "About"],
];

export default function Nav() {
  const path = usePathname();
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
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Link
          href="/"
          aria-label="Tony Plasencia home"
          className="brand"
          onClick={() => setOpen(false)}
        >
          TP<span>_</span>
        </Link>
        <button
          id="menu"
          aria-expanded={open}
          aria-controls="primary"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close ×" : "Menu +"}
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
        <Socials />
      </div>
    </header>
  );
}
