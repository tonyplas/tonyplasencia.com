import type { Metadata } from "next";
import { contacts } from "@/components/Socials";
export const metadata: Metadata = {
  title: "Links",
  alternates: { canonical: "/links" },
};
export default function Links() {
  return (
    <section className="wrap page narrow">
      <div className="micro kicker">tony@oakland ~ $ contact</div>
      <h1>Find me online</h1>
      <div className="directory">
        {contacts.map((c) => (
          <a key={c.href} href={c.href} className="line-link">
            <strong>{c.label}</strong>
            <span>{c.handle}</span>
            <span className="arrow" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
