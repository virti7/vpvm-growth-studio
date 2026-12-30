import { animate, useMotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

const STAGE_COUNT = 4;
const AUTOPLAY_DELAY = 5000;

export function useProcessAutoplay(section: RefObject<HTMLElement | null>) {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState({ index: 0, direction: "forward" as "forward" | "backward" });
  const [interaction, setInteraction] = useState(0);
  const indexRef = useRef(0);
  const progress = useMotionValue(0);

  const changeStage = useCallback((index: number, autoplay = false) => {
    if (index === indexRef.current) return;
    const direction = autoplay || index > indexRef.current ? "forward" : "backward";
    indexRef.current = index;
    setStage({ index, direction });
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element || reduced) return;
    let timer: number | undefined;
    let inView = !("IntersectionObserver" in window);
    const sync = () => {
      if (inView && !document.hidden && timer === undefined) {
        timer = window.setInterval(() => changeStage((indexRef.current + 1) % STAGE_COUNT, true), AUTOPLAY_DELAY);
      } else if ((!inView || document.hidden) && timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer?.observe(element);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [changeStage, interaction, reduced, section]);

  useEffect(() => {
    const target = stage.index / (STAGE_COUNT - 1);
    if (reduced) {
      progress.set(target);
      return;
    }
    const animation = animate(progress, target, { duration: 0.4, ease: "easeInOut" });
    return () => animation.stop();
  }, [stage.index, reduced, progress]);

  const selectStage = (index: number) => {
    if (index < 0 || index >= STAGE_COUNT) return;
    changeStage(index);
    // Restart the timer even when the current stage is selected again.
    setInteraction((value) => value + 1);
  };

  return { stage, progress, selectStage };
}
