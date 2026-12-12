import { contacts } from "@/components/Socials";
import CopyEmail from "@/components/CopyEmail";
export const metadata = {
  title: "Contact",
  alternates: { canonical: "/links" },
};
export default function Contact() {
  return (
    <div className="wrap page narrow connection">
      <div className="micro kicker">tony@oakland ~ $ contact</div>
      <h1>Say hello.</h1>
      <p className="intro">
        What’s one job you still wouldn’t hand to an agent? I’d love to hear
        why.
      </p>
      <CopyEmail email={contacts[0].handle} />
      {[contacts.slice(1, 4), contacts.slice(4)].map((group, i) => (
        <section key={i}>
          <h2 className="micro">{i ? "Code & companies" : "Find me online"}</h2>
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
  );
}
