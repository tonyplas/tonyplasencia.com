import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap page narrow">
      <div className="micro kicker">404 / Oakland, CA</div>
      <h1>Off the map.</h1>
      <p className="intro">There’s no page at this address.</p>
      <div className="endlinks">
        <Link href="/">← Return to Oakland</Link>
        <Link href="/blog">Browse essays →</Link>
      </div>
    </div>
  );
}
