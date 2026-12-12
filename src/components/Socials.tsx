export const contacts = [
  {
    label: "Email",
    handle: "tonyplasencia@proton.me",
    href: "mailto:tonyplasencia@proton.me",
  },
  {
    label: "Telegram",
    handle: "@tonyplasencia",
    href: "https://t.me/tonyplasencia",
  },
  {
    label: "X",
    handle: "@tonyplasencia3",
    href: "https://x.com/tonyplasencia3",
  },
  {
    label: "LinkedIn",
    handle: "Efren Plasencia",
    href: "https://www.linkedin.com/in/efren-plasencia/",
  },
  { label: "GitHub", handle: "@tonyplas", href: "https://github.com/tonyplas" },
  {
    label: "Agent projects",
    handle: "@tonyagents",
    href: "https://github.com/tonyagents",
  },
  { label: "Griffain", handle: "griffain.com", href: "https://griffain.com" },
  { label: "MoonPay", handle: "moonpay.com", href: "https://www.moonpay.com" },
];

const icons: Record<string, React.ReactNode> = {
  X: (
    <path
      fillRule="evenodd"
      d="M2 2h6.5l5.2 7.2L20 2h2l-7.4 8.5 7.8 11.4H16l-5.5-8.1-7 8.1H1.4l8.2-9.4zM5 3.5l11.8 16.9h2.7L7.7 3.5z"
    />
  ),
  GitHub: (
    <path d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.25.8-.56v-2.2c-3.2.7-3.9-1.33-3.9-1.33-.52-1.33-1.28-1.68-1.28-1.68-1-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.01 1.77 2.67 1.25 3.33.95.1-.75.4-1.25.74-1.54-2.55-.29-5.21-1.28-5.21-5.68 0-1.26.44-2.3 1.18-3.1-.12-.3-.52-1.47.11-3.06 0 0 .97-.3 3.15 1.18a10.95 10.95 0 0 1 5.74 0c2.18-1.49 3.15-1.18 3.15-1.18.63 1.59.23 2.76.11 3.06.74.8 1.18 1.84 1.18 3.1 0 4.4-2.67 5.38-5.22 5.67.41.36.78 1.06.78 2.15v3.16c0 .31.2.67.8.56A11.4 11.4 0 0 0 12 .9Z" />
  ),
  Email: (
    <g fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="2" y="4" width="20" height="16" rx="2.5" />
      <path d="m3 6 9 7 9-7" />
    </g>
  ),
};

export function Socials() {
  return (
    <div className="socials">
      {["X", "GitHub", "Email"].map((label) => (
        <a
          key={label}
          href={contacts.find((c) => c.label === label)!.href}
          aria-label={label}
          title={label}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            {icons[label]}
          </svg>
        </a>
      ))}
    </div>
  );
}
