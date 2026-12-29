import { Bot, CalendarCheck, Check, UserRound } from "lucide-react";
import type { PreviewProps } from "./types";

export default function ChatPreview(_props: PreviewProps) {
  return (
    <div className="sp-chat sp-ui" aria-hidden="true">
      <div className="sp-ui-header"><span className="sp-icon"><Bot /></span><b>AI assistant</b><small>Online</small></div>
      <div className="sp-chat-body">
        <div className="sp-bubble sp-customer sp-animate"><UserRound /> Can I book a consultation?</div>
        <div className="sp-typing sp-animate"><i /><i /><i /></div>
        <div className="sp-bubble sp-answer sp-animate">Of course. What time works for you?</div>
        <div className="sp-chat-confirm sp-animate"><CalendarCheck /> Appointment confirmed <Check /></div>
        <small className="sp-lead-captured sp-animate"><Check /> Lead captured</small>
      </div>
    </div>
  );
}
