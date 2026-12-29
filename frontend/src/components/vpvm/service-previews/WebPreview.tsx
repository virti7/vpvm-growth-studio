import { ArrowRight, Layers3, MonitorSmartphone, Sparkles } from "lucide-react";
import type { PreviewProps } from "./types";

export default function WebPreview(_props: PreviewProps) {
  return (
    <div className="sp-web" aria-hidden="true">
      <div className="sp-browser">
        <div className="sp-browser-bar"><i /><i /><i /><span>velloraworks.com</span></div>
        <div className="sp-web-screen">
          <div className="sp-web-scroll sp-animate">
            <div className="sp-web-nav"><b><Layers3 /> Vellora Works</b><span>Services · About</span></div>
            <div className="sp-web-hero">
              <div><small>BUSINESS PARTNERS</small><strong>Ideas that move business forward.</strong>
                <span className="sp-web-button">Explore services <ArrowRight /></span></div>
              <img src="/hero-business-studio.webp" alt="" />
            </div>
            <div className="sp-web-services"><b>Our services</b><div><span><Sparkles /> Strategy</span><span><Layers3 /> Solutions</span><span><MonitorSmartphone /> Growth</span></div></div>
          </div>
        </div>
      </div>
      <div className="sp-phone"><div className="sp-phone-notch" /><b>Vellora</b><img src="/hero-business-studio.webp" alt="" /><strong>Ideas that move.</strong><span>Explore →</span></div>
    </div>
  );
}
