import "./midnight-atmosphere.css";
import { MidnightNetwork } from "./MidnightNetwork";

/** The shared dark-mode canvas. All layers are decorative and never receive input. */
export function MidnightAtmosphere() {
  return (
    <div className="midnight-atmosphere" aria-hidden="true">
      <MidnightNetwork />
    </div>
  );
}
