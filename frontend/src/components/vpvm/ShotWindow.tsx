import { useCallback, useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/work";

/**
 * Browser-chrome window used by the work showcase. Keeps the approved `.win`
 * frame and renders the genuine screenshot at its natural aspect ratio — the
 * image is never cropped or stretched to fit a fixed frame.
 */
export function ShotWindow({
  src,
  width,
  height,
  alt,
  title,
  priority = false,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Shown in the browser bar. Omitted when the real address is unknown. */
  title?: string;
  priority?: boolean;
}) {
  return (
    <div className={`win still shot-win${title ? "" : " no-url"}`}>
      <div className="bar">
        <i />
        <i />
        <i />
        {title && <span className="bar-url">{title}</span>}
      </div>
      <div className="shot">
        <img
          src={src}
          width={width}
          height={height}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
        />
      </div>
    </div>
  );
}

/** Full-window screenshot lightbox with keyboard support. */
export function ShotLightbox({
  shots,
  initial,
  onClose,
}: {
  shots: Shot[];
  initial: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initial);
  const dialogRef = useRef<HTMLDivElement>(null);
  const shot = shots[index];

  const step = useCallback(
    (delta: number) => setIndex((i) => (i + delta + shots.length) % shots.length),
    [shots.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose, step]);

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`Screenshot: ${shot.caption}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lb-in" ref={dialogRef} tabIndex={-1}>
        <div className="lb-bar">
          <span className="lb-count">
            {index + 1} / {shots.length}
          </span>
          <span className="lb-cap">{shot.caption}</span>
          <button className="lb-x" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="lb-img">
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
        </div>
        {shots.length > 1 && (
          <div className="lb-nav">
            <button className="btn btn-o" type="button" onClick={() => step(-1)}>
              ← Previous
            </button>
            <button className="btn btn-l" type="button" onClick={() => step(1)}>
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function useShotLightbox(shots: Shot[]) {
  const [open, setOpen] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openAt = (i: number) => (e: React.MouseEvent<HTMLElement>) => {
    triggerRef.current = e.currentTarget;
    setOpen(i);
  };

  const close = useCallback(() => {
    setOpen(null);
    triggerRef.current?.focus();
  }, []);

  const element =
    open === null ? null : <ShotLightbox shots={shots} initial={open} onClose={close} />;

  return { openAt, element };
}
