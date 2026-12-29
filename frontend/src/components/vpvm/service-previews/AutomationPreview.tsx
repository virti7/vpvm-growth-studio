import { Check, Database, Mail, Send, Workflow } from "lucide-react";
import type { PreviewProps } from "./types";

const nodes = [
  { label: "Enquiry", icon: Mail }, { label: "Process", icon: Workflow },
  { label: "Notify", icon: Send }, { label: "CRM", icon: Database },
];

export default function AutomationPreview(_props: PreviewProps) {
  return (
    <div className="sp-ui sp-flow" aria-hidden="true">
      <div className="sp-ui-header"><span className="sp-icon"><Workflow /></span><b>Automation flow</b></div>
      <div className="sp-flow-track">
        <svg viewBox="0 0 300 30" preserveAspectRatio="none"><path d="M0 15H300" className="sp-flow-line" />
          <circle cy="15" r="3" className="sp-flow-particle sp-animate" /></svg>
        {nodes.map(({ label, icon: Icon }, index) => <div className="sp-flow-node sp-animate" key={label} style={{ animationDelay: index * .5 + "s" }}>
          <span><Icon /><Check className="sp-flow-check" /></span><b>{label}</b>
        </div>)}
      </div>
    </div>
  );
}
