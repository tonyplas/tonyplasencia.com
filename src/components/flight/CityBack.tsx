"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

export default function CityBack() {
  const fromCity = useSyncExternalStore(
    subscribe,
    () => window.location.hash === "#from-city",
    () => false,
  );
  return fromCity ? (
    <Link id="from-city" className="flight-return" href="/#flight">
      ← Back to flight
    </Link>
  ) : null;
}
