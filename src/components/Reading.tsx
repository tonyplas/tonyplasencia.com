"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { paths } from "./flight/icons";
import { places } from "./flight/places";

const Reader = createContext<(href: string) => void>(() => {});
export const useReader = () => useContext(Reader);

export function ReadingLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const visit = useReader();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        e.preventDefault();
        visit(href);
      }}
    />
  );
}

export function Emblem({ slug }: { slug: string }) {
  const name = places.find((p) => p.id === slug)?.glyph || "eye";
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path pathLength={1} strokeWidth="2.35" d={paths[name]} />
    </svg>
  );
}

type Passage = {
  slug: string;
  label: string;
  reverse: boolean;
  x: string;
  y: string;
};

export default function Reading({
  titles,
  children,
}: {
  titles: Record<string, string>;
  children: ReactNode;
}) {
  const router = useRouter(),
    path = usePathname();
  const [scene, setScene] = useState<Passage | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const pending = useRef("");
  const timers = useRef<number[]>([]);
  const release = () => {
    pending.current = "";
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    document.documentElement.removeAttribute("data-passage");
  };
  useEffect(() => {
    const stop = () => {
      release();
      setScene(null);
    };
    window.addEventListener("popstate", stop);
    return () => {
      release();
      window.removeEventListener("popstate", stop);
    };
  }, []);
  function later(fn: () => void, delay: number) {
    timers.current.push(window.setTimeout(fn, delay));
  }
  function arrive(href: string) {
    const anchor = href.split("#")[1];
    const target =
      anchor === "essays"
        ? document.getElementById("essays")
        : anchor === "flight"
          ? document.getElementById("flight")
          : null;
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    const focus = target ?? document.querySelector<HTMLElement>("main h1");
    if (focus) {
      focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
    }
    document.documentElement.dataset.passage = "reveal";
    layer.current?.classList.add("uncover");
    later(() => {
      release();
      setScene(null);
    }, 680);
  }
  const onRoute = useEffectEvent(arrive);
  useLayoutEffect(() => {
    const href = pending.current;
    if (href && href.split("#")[0] === path) onRoute(href);
  }, [path]);
  function visit(url: string) {
    const href = url.startsWith("#") ? path + url : url;
    if (
      pending.current &&
      document.documentElement.dataset.passage === "reveal"
    ) {
      release();
      setScene(null);
    }
    if (pending.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    const reverse = href === "/#flight";
    const slug = (reverse ? path : href).split("#")[0].split("/")[2] ?? "";
    const fromFlight = href.endsWith("#from-city");
    const sky = fromFlight ? document.getElementById("flight") : null;
    const title =
      titles[slug] ??
      (href.endsWith("#essays") ? "Panopticon essays" : "Writing");
    const destination = href.split("#")[0];
    pending.current = href;
    if (path !== destination) router.prefetch(destination);
    setScene({
      slug,
      label: reverse ? "Oakland, CA" : title,
      reverse,
      x: sky?.style.getPropertyValue("--rooftop-x") || "50vw",
      y: sky?.style.getPropertyValue("--rooftop-y") || "45svh",
    });
    document.documentElement.dataset.passage = "approach";
    later(() => {
      if (path === destination) {
        if (location.hash !== "#" + href.split("#")[1])
          history.pushState(null, "", href);
        arrive(href);
      } else router.push(href, { scroll: false });
    }, 430);
    later(() => {
      release();
      setScene(null);
    }, 4000);
  }
  return (
    <Reader.Provider value={visit}>
      {children}
      {scene && (
        <div
          key={scene.label}
          className="passage"
          aria-hidden="true"
          ref={layer}
          data-return={scene.reverse}
          style={
            { "--origin-x": scene.x, "--origin-y": scene.y } as CSSProperties
          }
        >
          <div className="flight-iris">
            <div className="aperture">
              <i />
              <i />
              <Emblem slug={scene.slug} />
            </div>
            <strong>{scene.label}</strong>
          </div>
        </div>
      )}
    </Reader.Provider>
  );
}
