import { TrendingUp } from "lucide-react";
import type { PreviewProps } from "./types";

export default function ModelPreview(_props: PreviewProps) {
  return (
    <div className="sp-ui sp-model" aria-hidden="true">
      <div className="sp-ui-header"><span className="sp-icon"><TrendingUp /></span><b>Demand forecast</b><small>Illustrative data</small></div>
      <svg viewBox="0 0 320 148" className="sp-chart">
        {[22, 52, 82, 112, 138].map((y) => <path key={y} d={`M12 ${y}H308`} className="sp-grid-line" />)}
        <path d="M192 12V138" className="sp-chart-divider" />
        <path d="M12 119 L44 99 L76 105 L108 72 L140 82 L172 49 L192 57" className="sp-chart-line sp-animate" pathLength="1" />
        <path d="M192 57 L222 40 L251 48 L281 22 L307 14" className="sp-forecast sp-animate" pathLength="1" />
        <circle cx="307" cy="14" r="4" className="sp-chart-point sp-animate" />
      </svg>
      <div className="sp-chart-legend"><span>Historical</span><span>Forecast</span></div>
    </div>
  );
}
