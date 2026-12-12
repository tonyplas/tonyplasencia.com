import { chapters } from "@/lib/chapters";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work",
  alternates: { canonical: "/resume" },
};

interface Highlight {
  label: string;
  detail: React.ReactNode;
}

interface TimelineItem {
  period: string;
  role: string;
  company: string;
  url?: string;
  description: string;
  highlights?: Highlight[];
}

const experience: TimelineItem[] = [
  {
    period: "Oct 2025 - Present",
    role: "Head of GTM, MoonPay Labs",
    company: "MoonPay",
    url: "https://www.moonpay.com",
    description:
      "After Griffain, my cofounder and I joined MoonPay. I lead go-to-market at MoonPay Labs, giving agents access to the operating system for value movement.",
    highlights: [
      {
        label: "PayBox",
        detail: (
          <>
            I worked with the PayBox team to bring payments to AI assistants
            like ChatGPT and Claude.{" "}
            <a
              href="https://x.com/moonpay/status/2124527657706492252"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-2"
            >
              MoonPay reported
            </a>{" "}
            that more than 575,000 people used PayBox in its first 100 days.
          </>
        ),
      },
    ],
  },
  {
    period: "2021 - 2025",
    role: "Co-Founder, GTM & Product",
    company: "Edith Labs (Griffain + Underdog Protocol)",
    url: "https://griffain.com",
    description:
      "I co-founded both companies with the same partner. I led go-to-market, partnerships, and product strategy as we moved from selling infrastructure to developers to building software anyone could use.",
    highlights: [
      {
        label: "Griffain",
        detail:
          "We built AI agents that could take a trading request in plain English and execute it on Solana.",
      },
      {
        label: "Underdog Protocol",
        detail:
          "Our API let developers create and distribute digital assets on Solana without building the infrastructure themselves.",
      },
    ],
  },
  {
    period: "Jan 2020 - Jun 2021",
    role: "BD, Partnerships & Growth",
    company: "Setter (acquired by Thumbtack)",
    description:
      chapters[2].story +
      " I led the business development team and opened partnership discussions with Nationwide and American Family Insurance.",
  },
  {
    period: "Aug 2018 - Jan 2020",
    role: "Growth, Merchants",
    company: "Ritual.co",
    description: chapters[1].story,
  },
  {
    period: "Aug 2016 - Aug 2018",
    role: "Growth, Special Projects",
    company: "Uber",
    description:
      chapters[0].story +
      " I also helped launch an in-person sign-up model that expanded nationally.",
  },
];

const education = {
  school: "San Francisco State University",
  degree: "B.A. Political Science",
  gpa: "3.2 / 4.0",
  extra: "Rugby — 3-year starter",
};

const capabilities = [
  {
    category: "Functions",
    items: [
      "GTM",
      "Partnerships",
      "Product Strategy",
      "Zero-to-One",
      "Sales Leadership",
    ],
  },
  {
    category: "Domains",
    items: ["AI Agents", "Fintech", "Crypto Infrastructure", "Marketplaces"],
  },
  { category: "Languages", items: ["English", "Spanish"] },
];

export default function Resume() {
  return (
    <div className="wrap page">
      <div className="micro kicker">tony@oakland ~ $ work</div>
      <h1>Work</h1>
      <p className="intro">
        A decade of building products and finding their first customers.
      </p>
      <div className="jobs">
        {experience.map((item) => (
          <section
            className="job"
            id={item.company === "MoonPay" ? "moonpay" : undefined}
            key={item.company}
          >
            <div className="micro">{item.period}</div>
            <div>
              <h2>
                {item.url ? (
                  <a href={item.url} rel="noreferrer" target="_blank">
                    {item.company} <span className="arrow" aria-hidden="true" />
                  </a>
                ) : (
                  item.company
                )}
              </h2>
              <h3>{item.role}</h3>
              <p>{item.description}</p>
              <div className="highlights">
                {item.highlights?.map((h) => (
                  <div key={h.label} id={h.label.toLowerCase()}>
                    <strong>{h.label}</strong>
                    <div>{h.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
      <section className="job">
        <h2>Education</h2>
        <div>
          <h3>{education.school}</h3>
          <p>
            {education.degree} · {education.extra} · GPA {education.gpa}
          </p>
        </div>
      </section>
      <section className="job">
        <h2>Skills</h2>
        <div>
          {capabilities.map((c) => (
            <p key={c.category}>
              <strong>{c.category}</strong> &nbsp; {c.items.join(" · ")}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
