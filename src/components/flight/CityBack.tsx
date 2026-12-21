"use client";
import { ReadingLink } from "@/components/Reading";
import { useSyncExternalStore, useEffect } from "react";
import { places, landmarks } from "./places";
import { usePathname } from "next/navigation";

// Keep the origin separate from the pin of the current article. A reader
// may open a different essay or experiment before resuming their flight.
const key = "oakland-departure-v2";
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
function origin() {
  const hash = window.location.hash;
  const slug = window.location.pathname.split("/").at(-1);
  const id =
    hash === "#from-city"
      ? slug
      : hash.startsWith("#from-story-")
        ? hash.slice(6)
        : "";
  if (id && places.some((p) => p.id === id)) return id;
  try {
    return sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
export function clearDeparture() {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
export default function CityBack() {
  const path = usePathname();
  const id = useSyncExternalStore(subscribe, origin, () => "");
  const from = places.find((p) => p.id === id);
  useEffect(() => {
    const current = origin();
    if (current)
      try {
        sessionStorage.setItem(key, current);
      } catch {}
  }, [path, id]);
  if (!from)
    return (
      <ReadingLink href="/#miniature" className="fly-back">
        ← Oakland
      </ReadingLink>
    );
  const pin = from;
  const label = pin.stop ? pin.title : landmarks[places.indexOf(pin)];
  return (
    <ReadingLink href={"/#visit-" + pin.id} className="fly-back" title={label}>
      ← Back to flight
    </ReadingLink>
  );
}
