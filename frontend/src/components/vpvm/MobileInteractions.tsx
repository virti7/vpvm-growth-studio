import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import "./mobile-ux.css";

/** Desktop keeps the original layout. On small screens the same items become a snap carousel. */
export function MobileCarousel({ children, className, label, projectAutoplay = false }: {
  children: ReactNode; className: string; label: string; projectAutoplay?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const scrolling = useRef(false);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [eligible, setEligible] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [settled, setSettled] = useState(0);
  const items = Children.toArray(children);
  const count = items.length;

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let settleTimer: number | undefined;
    const settle = () => {
      scrolling.current = false;
      const loop = element.children[count] as HTMLElement | undefined;
      if (projectAutoplay && loop && loop.getBoundingClientRect().width &&
          Math.abs(loop.getBoundingClientRect().left - element.getBoundingClientRect().left) < 2) {
        element.scrollTo({ left: 0, behavior: "instant" });
      }
      setSettled(value => value + 1);
    };
    const update = () => {
      const slides = Array.from(element.children) as HTMLElement[];
      if (!slides.length || !slides[0].getBoundingClientRect().width) return;
      const left = element.getBoundingClientRect().left;
      let nearest = 0;
      slides.forEach((slide, index) => {
        if (Math.abs(slide.getBoundingClientRect().left - left) <
            Math.abs(slides[nearest].getBoundingClientRect().left - left)) nearest = index;
      });
      const index = nearest === count ? 0 : nearest;
      activeRef.current = index;
      setActive(index);
    };
    const onScroll = () => {
      scrolling.current = true;
      update();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", onScroll);
      window.clearTimeout(settleTimer);
      observer.disconnect();
      scrolling.current = false;
    };
  }, [count, projectAutoplay]);

  useEffect(() => {
    const element = root.current;
    if (!projectAutoplay || !element) return;
    const mobile = window.matchMedia("(max-width: 760px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEligible(mobile.matches && !reduced.matches && !document.hidden);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 },
    );
    if (observer) observer.observe(element);
    else setInView(true);
    sync();
    mobile.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    const release = () => setPressed(false);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      observer?.disconnect();
      mobile.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [projectAutoplay]);

  const go = useCallback((index: number, loop = false) => {
    const element = track.current;
    const slide = element?.children[loop ? count : index] as HTMLElement | undefined;
    if (!element || !slide) return;
    setSettled(value => value + 1);
    const left = slide.getBoundingClientRect().left - element.getBoundingClientRect().left + element.scrollLeft;
    element.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [count]);

  useEffect(() => {
    if (!projectAutoplay || !eligible || !inView || hovered || pressed || focused || count < 2) return;
    const timer = window.setTimeout(() => {
      if (scrolling.current) return;
      const next = activeRef.current + 1;
      go(next % count, next === count);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [projectAutoplay, eligible, inView, hovered, pressed, focused, count, active, settled, go]);

  return (
    <div className="mobile-carousel" ref={root}
      onPointerEnter={(event) => { if (projectAutoplay && event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={() => { if (projectAutoplay) { setPressed(true); setFocused(false); } }}
      onFocusCapture={(event) => { if (projectAutoplay && event.target.matches(":focus-visible")) setFocused(true); }}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className={className + " mobile-carousel-track"} ref={track}>{items.map((item, index) => (
        <div className="mobile-carousel-slide" key={index}>{item}</div>
      ))}{projectAutoplay && count > 1 && (
        <div className="mobile-carousel-slide mobile-carousel-loop-slide" aria-hidden="true" inert>{items[0]}</div>
      )}</div>
      <div className="mobile-carousel-controls" aria-label={label + " carousel"}>
        <button type="button" aria-label="Previous item" disabled={active === 0} onClick={() => go(active - 1)}><ChevronLeft /></button>
        <div className="mobile-carousel-dots">{items.map((_, index) => (
          <button key={index} type="button" aria-label={`Go to item ${index + 1} of ${items.length}`}
            aria-current={index === active ? "true" : undefined} onClick={() => go(index)}><span /></button>
        ))}</div>
        <button type="button" aria-label="Next item" disabled={!projectAutoplay && active === items.length - 1}
          onClick={() => go((active + 1) % count, projectAutoplay && active === count - 1)}><ChevronRight /></button>
      </div>
    </div>
  );
}

export function MobileDisclosure({ children, label }: { children: ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mobile-disclosure" data-open={open}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Show less" : "Details"}<span className="sr-only"> for {label}</span><ChevronDown aria-hidden="true" />
      </button>
      <div className="mobile-disclosure-content"><div>{children}</div></div>
    </div>
  );
}
