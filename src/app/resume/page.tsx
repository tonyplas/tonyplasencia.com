import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work",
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
      "I joined MoonPay with my cofounder after building Griffain. I lead go-to-market at MoonPay Labs across AI agents, developer tools, and consumer apps.",
    highlights: [
      {
        label: "PayBox",
        detail: (
          <>
            I worked with the PayBox team to bring payments to AI assistants like ChatGPT and Claude.{" "}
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
      { label: "Growth", detail: "33% order increase across managed merchants" },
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
  { category: "Functions", items: ["GTM", "Partnerships", "Product Strategy", "Zero-to-One", "Sales Leadership"] },
  { category: "Domains", items: ["AI Agents", "Fintech", "Crypto Infrastructure", "Marketplaces"] },
  { category: "Languages", items: ["English", "Spanish"] },
];

export default function Resume() {
  return (
    <section className="max-w-3xl mx-auto px-6 py-16">
      <div className="text-accent/30 text-sm mb-2">// work</div>
      <h1 className="text-3xl font-bold mb-3"><span className="text-accent glow">Work</span></h1>
      <p className="text-muted text-sm mb-10">A decade learning how products, distribution, and organizations get built.</p>

      <div className="mb-12">
        <h2 className="text-sm text-accent mb-6">&gt; experience.log()</h2>
        <div className="space-y-8">
          {experience.map((item) => (
            <div key={item.period + item.company} className="border-l border-accent/20 pl-6 relative">
              <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 bg-accent/40 rounded-full" />
              <div className="text-xs text-muted mb-1">{item.period}</div>
              <div className="font-bold text-foreground">{item.role}</div>
              <div className="text-sm text-muted mb-2">
                {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{item.company} ↗</a> : item.company}
              </div>
              <p className="text-sm text-body leading-relaxed">{item.description}</p>
              {item.highlights && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                  {item.highlights.map((highlight) => (
                    <div key={highlight.label} className="border border-surface-border bg-surface/30 p-4 only:col-span-full">
                      <div className="text-xs text-accent font-mono mb-2">{highlight.label}</div>
                      <div className="text-xs text-body leading-relaxed">{highlight.detail}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-sm text-accent mb-6">&gt; education.get()</h2>
        <div className="border border-surface-border p-6 bg-surface/30">
          <div className="font-bold text-foreground">{education.school}</div>
          <div className="text-sm text-body">{education.degree}</div>
          <div className="text-xs text-muted mt-2">GPA: {education.gpa}</div>
          <div className="text-xs text-muted mt-1">{education.extra}</div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-sm text-accent mb-6">&gt; capabilities.scan()</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {capabilities.map((group) => (
            <div key={group.category} className="border border-surface-border p-4 bg-surface/30">
              <h3 className="text-xs text-accent/60 mb-3">[{group.category}]</h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => <span key={skill} className="text-xs border border-accent/20 text-body px-2 py-1">{skill}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
