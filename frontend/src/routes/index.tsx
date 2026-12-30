import { brand } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { useReveal } from "@/hooks/use-reveal";
import { Hero } from "@/components/vpvm/Hero";
import { Marquee } from "@/components/vpvm/Marquee";
import { AiDemo } from "@/components/vpvm/AiDemo";
import { WorkShowcase } from "@/components/vpvm/WorkShowcase";
import { Services } from "@/components/vpvm/Services";
import { ProcessRail } from "@/components/vpvm/ProcessRail";
import { Proof } from "@/components/vpvm/Proof";
import { ContactSection } from "@/components/vpvm/ContactSection";
import { useHashScroll } from "@/components/vpvm/use-page-chrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${brand.name} - We build. We automate. We grow.` },
      {
        name: "description",
        content:
          `${brand.name} is a two-founder studio building websites, AI chat and voice agents, and automations for real businesses.`,
      },
      { property: "og:title", content: `${brand.name} - We build. We automate. We grow.` },
      {
        property: "og:description",
        content: "Websites, AI agents and automations from a two-founder studio.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);
  useHashScroll(pageRef);

  return (
    <div className="vpvm-page" ref={pageRef}>
      <main>
        <Hero />
        <Marquee />
        <AiDemo />
        <WorkShowcase />
        <Services />
        <ProcessRail />
        <Proof />
        <ContactSection />
      </main>
    </div>
  );
}
