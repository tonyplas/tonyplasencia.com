import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Signature from "@/components/Signature";
import Nav from "@/components/Nav";
import { LightProvider } from "@/components/SkySwitch";
import { RadioProvider } from "@/components/MusicDock";
import { Socials } from "@/components/Socials";

const display = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const description =
  "Head of GTM at MoonPay Labs, giving agents access to the operating system for value movement. Co-founder of Griffain and Underdog Protocol. Based in Oakland.";
export const metadata: Metadata = {
  title: { default: "Tony Plasencia", template: "%s | Tony Plasencia" },
  description,
  metadataBase: new URL("https://tonyplasencia.com"),
  openGraph: {
    title: "Tony Plasencia",
    description,
    siteName: "Tony Plasencia",
    images: ["/tony-plasencia-2026-11.jpg"],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Tony Plasencia",
    description,
    creator: "@tonyplasencia3",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={[mono.variable, sans.variable, display.variable].join(" ")}
    >
      <body>
        <LightProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <RadioProvider>
            <Nav />
            <main id="main">{children}</main>
            <footer className="wrap">
              <div className="foot">
                <Link
                  href="/"
                  className="brand"
                  aria-label="Tony Plasencia home"
                >
                  <Signature />
                </Link>
                <span>© {new Date().getFullYear()} Tony Plasencia</span>
                <Link href="/links">
                  All links <span className="arrow" aria-hidden="true" />
                </Link>
                <Socials />
              </div>
            </footer>
          </RadioProvider>
        </LightProvider>
      </body>
    </html>
  );
}
