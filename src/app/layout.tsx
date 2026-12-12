import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Nav from "@/components/Nav";
import BinaryRain from "@/components/BinaryRain";
import { RadioProvider } from "@/components/MusicDock";
import { Socials } from "@/components/Socials";

const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const description =
  "Founder and operator in Oakland. Co-founder of Underdog Protocol and Griffain. I lead go-to-market at MoonPay Labs and write about agency, distribution, and ownership.";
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
    <html lang="en" className={mono.variable + " " + sans.variable}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <BinaryRain />
        <Nav />
        <RadioProvider>
          <main id="main">{children}</main>
          <footer className="wrap">
            <div className="foot">
              <Link href="/" className="brand" aria-label="Tony Plasencia home">
                TP<span>_</span>
              </Link>
              <span>© {new Date().getFullYear()} Tony Plasencia</span>
              <Link href="/links">All links ↗</Link>
              <Socials />
            </div>
          </footer>
        </RadioProvider>
      </body>
    </html>
  );
}
