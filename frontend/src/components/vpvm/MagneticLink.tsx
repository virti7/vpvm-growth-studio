import { Link } from "@tanstack/react-router";
import { useMagnetic } from "@/hooks/use-scroll-effects";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/use-viewport";
import { cn } from "@/lib/utils";

type Variant = "p" | "g" | "k" | "l" | "o";

export function MagneticLink({
  to,
  hash,
  variant = "p",
  className,
  children,
  onClick,
}: {
  to: string;
  hash?: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const ref = useMagnetic<HTMLAnchorElement>(fine && !reduced);

  return (
    <Link
      ref={ref}
      to={to}
      hash={hash}
      className={cn("btn", `btn-${variant}`, className)}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
