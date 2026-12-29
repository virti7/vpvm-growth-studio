import { Link } from "@tanstack/react-router";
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
  return (
    <Link
      to={to}
      hash={hash}
      className={cn("btn", `btn-${variant}`, className)}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
