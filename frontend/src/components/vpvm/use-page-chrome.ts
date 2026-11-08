import { useEffect } from "react";
import type { RefObject } from "react";

/** Scrolls to the target of `/path#id` once the reference page has mounted. */
export function useHashScroll(scopeRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const scroll = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      const anchor = el?.closest(".section-anchor") ?? el;
      if (!anchor) return;
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top: window.scrollY + anchor.getBoundingClientRect().top - 68,
          behavior: "smooth",
        });
      });
    };
    scroll();
    window.addEventListener("hashchange", scroll);
    return () => window.removeEventListener("hashchange", scroll);
  }, [scopeRef]);
}
