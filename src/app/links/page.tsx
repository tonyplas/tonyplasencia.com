import District from "@/components/District";
import { share } from "@/lib/districts";
import { contacts } from "@/components/Socials";
import CopyEmail from "@/components/CopyEmail";
export const metadata = {
  title: "Contact",
  ...share("airship", "Contact · Tony Plasencia"),
  alternates: { canonical: "/links" },
};
export default function Contact() {
  return (
    <>
      <District path="/links" />
      <div className="wrap page narrow connection">
        <p className="intro">
          What’s one job you still wouldn’t hand to an agent? I’d love to hear
          why.
        </p>
        <CopyEmail email={contacts[0].handle} />
        {[contacts.slice(1, 4), contacts.slice(4)].map((group, i) => (
          <section key={i}>
            <h2 className="micro">
              {i ? "Code & companies" : "Find me online"}
            </h2>
            <div className="directory">
              {group.map((c) => (
                <a href={c.href} className="line-link" key={c.label}>
                  <strong>{c.label}</strong>
                  <span>{c.handle}</span>
                  <span className="arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
