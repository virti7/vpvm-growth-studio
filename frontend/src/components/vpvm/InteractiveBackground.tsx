import "./interactive-background.css";
import { MidnightAtmosphere } from "./MidnightAtmosphere";

/** Shared viewport background, with a single canvas across theme changes. */
export function InteractiveBackground() {
  return (
    <div className="interactive-background" aria-hidden="true">
      <MidnightAtmosphere />
    </div>
  );
}
