import { LayoutDashboard, ListChecks, PanelsTopLeft } from "lucide-react";
import type { PreviewProps } from "./types";

export default function SoftwarePreview(_props: PreviewProps) {
  return (
    <div className="sp-ui sp-software" aria-hidden="true">
      <div className="sp-ui-header"><span className="sp-icon"><PanelsTopLeft /></span><b>Business workspace</b></div>
      <div className="sp-dashboard">
        <div className="sp-dash-nav"><LayoutDashboard /><ListChecks /><PanelsTopLeft /></div>
        <div className="sp-dash-main"><b>Overview</b><div className="sp-dash-stats"><span>Projects <strong>12</strong></span><span>Tasks <strong>8</strong></span></div>
          <svg viewBox="0 0 220 65"><path d="M0 18H220M0 38H220M0 58H220" className="sp-grid-line" />
            <path d="M4 55L32 43L60 49L92 25L120 34L150 18L178 25L216 6" className="sp-chart-line sp-animate" pathLength="1" /></svg>
          <div className="sp-task">Review project <span className="sp-task-status sp-animate" /></div>
        </div>
      </div>
    </div>
  );
}
