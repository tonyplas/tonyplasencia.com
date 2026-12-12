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
      "My cofounder and I joined MoonPay after building Griffain. At MoonPay Labs, I bring AI agents, developer tools, and consumer apps to market.",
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
      "Built and operated two million-dollar software businesses across Solana infrastructure and AI agents. Led business development, partnerships, go-to-market, and product strategy. Raised outside capital, built a profitable business, and navigated the company from developer infrastructure into consumer AI agents before joining MoonPay.",
    highlights: [
      { label: "Griffain", detail: "80K signed-in users · 3,388 paid users" },
      { label: "Underdog", detail: "$1M ARR peak · ~350 active customers" },
      { label: "Capital", detail: "$500K pre-seed raised" },
    ],
  },
  {
    period: "Jan 2020 - Jun 2021",
    role: "BD, Partnerships & Growth",
    company: "Thumbtack (Setter)",
    description:
      "Joined Setter, a Sequoia- and NFX-backed home management company, before its acquisition by Thumbtack. Managed a 15-person BDR team, surpassed quota, and opened strategic partnership discussions with American Family Insurance and Nationwide, helping move the business upstream toward institutional distribution during the period that culminated in Thumbtack's acquisition.",
    highlights: [
      { label: "Leadership", detail: "15-person BDR team" },
      { label: "Commercial", detail: "$250K home-services value" },
      { label: "Enterprise", detail: "American Family · Nationwide" },
    ],
  },
  {
    period: "Aug 2018 - Jan 2020",
    role: "Growth, Merchants",
    company: "Ritual.co",
    description:
      "Worked across merchant acquisition, performance, customer experience, and retention for a Sequoia- and Greylock-backed marketplace. Grew San Francisco and helped launch Oakland and San Jose.",
    highlights: [
      { label: "Merchants", detail: "200+ SMBs onboarded" },
      {
        label: "Growth",
        detail: "33% order increase across managed merchants",
      },
      { label: "Expansion", detail: "SF · Oakland · San Jose" },
    ],
  },
  {
    period: "Aug 2016 - Aug 2018",
    role: "Growth, Special Projects",
    company: "Uber",
    description:
      "Started on the front lines of driver acquisition and retention. Improved the onboarding experience and helped launch an in-person acquisition model that expanded nationally.",
    highlights: [
      { label: "Acquisition", detail: "1,000+ drivers onboarded" },
      { label: "Expansion", detail: "Kiosk model scaled to 5 markets" },
      { label: "Experience", detail: "CSAT improved 79% → 88%" },
    ],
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
