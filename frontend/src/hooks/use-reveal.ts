import { useEffect, type RefObject } from "react";
import { usePrefersReducedMotion } from "./use-viewport";

/**
 * Arms the reference `.rv` scroll reveal: elements already in the first
 * viewport stay visible, anything below the fold starts hidden and is
 * un-hidden once ~12% of it crosses the viewport.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, enabled = true) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || reduced || !enabled) return;

    const els = Array.from(root.querySelectorAll<HTMLElement>(".rv"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("hid");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    for (const el of els) {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add("hid");
        io.observe(el);
      }
    }

    return () => io.disconnect();
  }, [ref, reduced, enabled]);
}
