"use client";
import { ReadingLink } from "@/components/Reading";
import { useSyncExternalStore } from "react";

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
    <ReadingLink id="from-city" className="flight-return" href="/#flight">
      ← Back to flight
    </ReadingLink>
  ) : null;
}
