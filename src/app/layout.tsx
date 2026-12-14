import { PartsProvider } from "@/components/Parts";
import Reading from "@/components/Reading";
import { getAllPosts } from "@/lib/blog";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Belt from "@/components/Belt";
import Nav from "@/components/Nav";
import "./panopticon.css";
import "./reading.css";
import "./edition.css";
import "./town.css";
import { RadioProvider } from "@/components/MusicDock";
import { Socials } from "@/components/Socials";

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
    <html lang="en" className={[mono.variable, sans.variable].join(" ")}>
      <body>
        <div className="site">
          <a href="#main" className="skip">
            Skip to content
          </a>
          <RadioProvider>
            <Reading
              titles={Object.fromEntries(
                getAllPosts().map((post) => [post.slug, post.title]),
              )}
            >
              <Nav />
              <main id="main">
                <PartsProvider>{children}</PartsProvider>
              </main>
              <footer className="wrap">
                <div className="foot">
                  <Link
                    href="/"
                    className="brand"
                    aria-label="Tony Plasencia home"
                  >
                    <Belt />
                  </Link>
                  <span>© {new Date().getFullYear()} Tony Plasencia</span>
                  <Link href="/links">
                    All links <span className="arrow" aria-hidden="true" />
                  </Link>
                  <Socials />
                </div>
              </footer>
            </Reading>
          </RadioProvider>
        </div>
      </body>
    </html>
  );
}
