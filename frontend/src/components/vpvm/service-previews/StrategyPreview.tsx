import { Check, Compass, Map, Route } from "lucide-react";
import type { PreviewProps } from "./types";

const stages = [{ title: "Discovery", icon: Compass }, { title: "Strategy", icon: Map }, { title: "Implementation", icon: Route }];
export default function StrategyPreview(_props: PreviewProps) {
  return (
    <div className="sp-ui sp-strategy" aria-hidden="true">
      <div className="sp-ui-header"><span className="sp-icon"><Map /></span><b>AI roadmap</b></div>
      <div className="sp-roadmap">{stages.map(({ title, icon: Icon }, index) =>
        <div key={title} className="sp-road-step sp-animate" style={{ animationDelay: index * 1.2 + "s" }}>
          <span><Icon /></span><div><small>0{index + 1}</small><b>{title}</b></div><Check />
        </div>)}</div>
    </div>
  );
}
