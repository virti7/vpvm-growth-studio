import { useEffect, useRef, useState, type RefObject } from "react";

export type ThemeChoice = "light" | "dark";

const THEME_KEY = "vpvm-theme";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function storedTheme(): ThemeChoice | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(THEME_KEY);
  return value === "light" || value === "dark" ? value : null;
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeChoice | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => {
      const choice = storedTheme();
      const root = document.documentElement;
      if (choice || preference.matches) root.setAttribute("data-theme", choice ?? "dark");
      else root.removeAttribute("data-theme");
      setTheme(choice);
    };
    syncTheme();
    preference.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      preference.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const toggle = () =>
    setTheme((current) => {
      const root = document.documentElement;
      const explicit = current ?? root.getAttribute("data-theme");
      const dark = explicit
        ? explicit === "dark"
        : window.matchMedia("(prefers-color-scheme: dark)").matches;
      const next: ThemeChoice = dark ? "light" : "dark";
      root.setAttribute("data-theme", next);
      window.localStorage.setItem(THEME_KEY, next);
      return next;
    });

  return { theme, toggle };
}

/** Page progress (0–1) written to a CSS variable on the returned ref. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let max = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty("--p", String(max > 0 ? clamp(window.scrollY / max, 0, 1) : 0));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const measure = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
      onScroll();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/** True once the page has scrolled past 8px. */
export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let previous: boolean | undefined;
    const onScroll = () => {
      const next = window.scrollY > threshold;
      if (next !== previous) { previous = next; setScrolled(next); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

/** Tracks which section id crosses the middle band of the viewport. */
export function useActiveSection(ids: string[], enabled = true) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of key.split(",")) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [key, enabled]);

  return active;
}

/** Scroll-linked progress (0–1) for the process rail. */
export function useRailProgress(ref: RefObject<HTMLElement | null>, reduced: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--rp", "1");
      return;
    }
    const update = () => {
      const rect = el.getBoundingClientRect();
      const p = clamp(
        (window.innerHeight * 0.78 - rect.top) / (rect.height + window.innerHeight * 0.15),
        0,
        1,
      );
      el.style.setProperty("--rp", String(p));
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, reduced]);
}

/** Toggles `.on` on `.stp` steps as they cross the lower part of the viewport. */
export function useStepObserver(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const on = entry.isIntersecting || entry.boundingClientRect.top < 0;
          entry.target.classList.toggle("on", on);
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    root.querySelectorAll(".stp").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref]);
}

/** Counts every `[data-to]` element inside ref up once it is 60% visible. */
export function useCounters(ref: RefObject<HTMLElement | null>, reduced: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          const to = Number(el.dataset.to ?? 0);
          const suffix = el.dataset.suf ?? "";
          if (reduced) {
            el.textContent = `${to}${suffix}`;
            continue;
          }
          const from = Math.floor(to * 0.4);
          const start = performance.now();
          const tick = (now: number) => {
            const k = clamp((now - start) / 1100, 0, 1);
            const v = 1 - Math.pow(1 - k, 3);
            el.textContent = `${Math.round(from + (to - from) * v)}${suffix}`;
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 },
    );
    root.querySelectorAll<HTMLElement>("[data-to]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref, reduced]);
}

/** Rotating word slot (translateY through a list of words). */
export function useRotatingWord(count: number, enabled: boolean, interval = 2200) {
  const [index, setIndex] = useState(0);
  const resetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => {
      setIndex((i) => {
        const next = i + 1;
        if (next === count - 1) {
          resetRef.current = setTimeout(() => setIndex(0), 650);
        }
        return next;
      });
    }, interval);
    return () => {
      clearInterval(id);
      if (resetRef.current) clearTimeout(resetRef.current);
    };
  }, [count, enabled, interval]);

  return index;
}

/** Hover spotlight: writes --sx/--sy (px) onto the element. */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sx", `${e.clientX - r.left}px`);
      el.style.setProperty("--sy", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);
  return ref;
}

/** Magnetic button: nudges toward the pointer while hovered. */
export function useMagnetic<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    };
    const onLeave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);
  return ref;
}
