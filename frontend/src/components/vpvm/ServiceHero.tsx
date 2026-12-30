import { useCallback, useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight, AudioLines, Bot, BrainCircuit, Code2, MessageSquareText, Network, Workflow,
} from "lucide-react";
import { services } from "@/lib/services";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";
import WebPreview from "./service-previews/WebPreview";
import type { PreviewProps } from "./service-previews/types";
import "./service-hero.css";

const icons = [MessageSquareText, AudioLines, Code2, BrainCircuit, Workflow, Network, Bot];
const loaders: Array<() => Promise<{ default: ComponentType<PreviewProps> }>> = [
  () => import("./service-previews/ChatPreview"),
  () => import("./service-previews/VoicePreview"),
  () => Promise.resolve({ default: WebPreview }),
  () => import("./service-previews/ModelPreview"),
  () => import("./service-previews/AutomationPreview"),
  () => import("./service-previews/StrategyPreview"),
  () => import("./service-previews/SoftwarePreview"),
];

export function ServiceHero() {
  const root = useRef<HTMLElement>(null);
  const selector = useRef<HTMLDivElement>(null);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduced = usePrefersReducedMotion();
  const [selected, setSelected] = useState(2);
  const [preview, setPreview] = useState<{ index: number; Component: ComponentType<PreviewProps> }>({
    index: 2, Component: WebPreview,
  });
  const [visible, setVisible] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const onListening = useCallback((value: boolean) => setListening(value), []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let intersects = false;
    const sync = () => setVisible(intersects && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      sync();
    }, { threshold: 0.15 });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      clearTimeout(idle.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loaders[selected]().then(({ default: Component }) => {
      if (!cancelled) {
        setPreview({ index: selected, Component });
        setFailed(false);
      }
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [selected]);

  useEffect(() => {
    if (!visible || interacting || keyboardFocus || listening || reduced || failed) return;
    const timer = setTimeout(() => setSelected((index) => (index + 1) % services.length), 5000);
    return () => clearTimeout(timer);
  }, [selected, visible, interacting, keyboardFocus, listening, reduced, failed]);

  useEffect(() => {
    const list = selector.current;
    const button = list?.querySelectorAll<HTMLButtonElement>("button")[selected];
    if (!list || !button || list.scrollWidth <= list.clientWidth) return;
    const listBounds = list.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    if (buttonBounds.left < listBounds.left || buttonBounds.right > listBounds.right) {
      list.scrollBy({ left: buttonBounds.left - listBounds.left, behavior: reduced ? "auto" : "smooth" });
    }
  }, [selected, reduced]);

  const interact = () => {
    setInteracting(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => setInteracting(false), 5000);
  };
  const leave = () => {
    clearTimeout(idle.current);
    setInteracting(false);
  };
  const choose = (index: number) => {
    interact();
    setSelected(index);
  };
  const keySelect = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % services.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + services.length - 1) % services.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = services.length - 1;
    else return;
    event.preventDefault();
    choose(next);
    selector.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };
  const explore = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("service-details")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };
  const service = services[preview.index];
  const Preview = preview.Component;

  return (
    <section className="service-hero" ref={root}>
      <div className="wrap service-hero-layout">
        <div className="service-hero-copy">
          <span className="eyebrow">What we do</span>
          <h1 className="vp-type-hero">Seven things<br />{" "}we do<br />{" "}<mark className="vp-type-marker">really well.</mark></h1>
          <p>Each service is a deliverable, not a pitch. Pick the one that matches where you are, or tell us the problem and we will point at the right one.</p>
          <div className="service-hero-actions">
            <a className="service-hero-primary" href="#service-details" onClick={explore}>Explore services <ArrowRight /></a>
            <Link className="service-hero-secondary" to="/contact">Start a project <ArrowRight /></Link>
          </div>
        </div>
        <div className="service-explorer" data-visible={visible} onPointerEnter={interact}
          onPointerMove={interact} onPointerLeave={leave} onPointerDown={() => { setKeyboardFocus(false); interact(); }}
          onFocus={(event) => { if (event.target.matches(":focus-visible")) setKeyboardFocus(true); }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}>
          <div className="service-selector" role="tablist" aria-label="Explore services" ref={selector}>
            {services.map((item, index) => {
              const Icon = icons[index];
              return <button key={item.slug} type="button" role="tab" id={"service-tab-" + index}
                aria-controls="service-preview-panel" aria-selected={selected === index}
                tabIndex={selected === index ? 0 : -1} onClick={() => choose(index)}
                onKeyDown={(event) => keySelect(event, index)}>
                <Icon aria-hidden="true" /><span>{item.title}</span>
              </button>;
            })}
          </div>
          <div className="service-preview-panel" id="service-preview-panel" role="tabpanel"
            aria-labelledby={"service-tab-" + preview.index}>
            <div className="service-preview-content" key={preview.index}>
              <div className="service-preview-art">
                <Preview visible={visible} onListening={onListening} />
              </div>
              <div className="service-preview-description">
                <h2 className="vp-type-card">{service.title}</h2>
                <p>{service.description}</p>
                <a href={"#" + service.slug}>Explore service <ArrowRight /></a>
              </div>
            </div>
            {failed && <p className="service-preview-error" role="status">Preview unavailable. Select another service to continue.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
