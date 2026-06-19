import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

const steps = [
  {
    num: "01",
    label: "DISCOVER",
    text: "We start by understanding your goals, audience, and challenges — so every solution we build actually fits your business.",
    bg: "bg-violet",
    textColor: "text-white",
    img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop",
    imgAlt: "Team discovery meeting",
    rotation: -1.5,
  },
  {
    num: "02",
    label: "DESIGN & BUILD",
    text: "Our team designs clean interfaces and builds fast, scalable products — focused on usability and real performance.",
    bg: "bg-ink",
    textColor: "text-white",
    img: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop",
    imgAlt: "Code on screen",
    rotation: 1.5,
  },
  {
    num: "03",
    label: "LAUNCH",
    text: "We deploy, test, and go live — with AI automation and integrations wired in from day one, not bolted on later.",
    bg: "bg-lime",
    textColor: "text-ink",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
    imgAlt: "Launch dashboard",
    rotation: -1.5,
  },
  {
    num: "04",
    label: "GROW",
    text: "We stay on as your tech partner — monitoring, maintaining, and scaling the system as your business grows.",
    bg: "bg-white",
    textColor: "text-ink",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    imgAlt: "Growth analytics",
    rotation: 1.5,
    border: true,
  },
];

function CurvedArrow({ color }: { color: string }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      className="absolute top-8 right-8 opacity-60"
    >
      <path
        d="M8 8 C 20 8, 56 8, 56 24 C 56 40, 56 56, 48 56"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 3"
        fill="none"
      />
      <path
        d="M42 50 L 48 56 L 44 60"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function Card({
  step,
  index,
  total,
}: {
  step: (typeof steps)[number];
  index: number;
  total: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.7]);
  const straighten = useTransform(scrollYProgress, [0, 0.3], [step.rotation, 0]);

  const isLast = index === total - 1;

  return (
    <div ref={cardRef} className="relative h-[100vh] flex items-start justify-center">
      <motion.div
        style={{
          scale,
          opacity,
          rotate: straighten,
        }}
        className={`sticky top-[100px] w-full max-w-5xl mx-auto ${step.bg} ${step.textColor} ${
          step.border ? "border-2 border-violet" : ""
        } rounded-[32px] p-8 sm:p-12 flex flex-col sm:flex-row items-center gap-8 sm:gap-12 shadow-soft`}
      >
        <div className="flex-1 text-left">
          <div className="text-sm font-bold tracking-widest opacity-60 font-display">
            {step.num} — {step.label}
          </div>
          <p className="mt-4 text-base sm:text-lg leading-relaxed opacity-85 max-w-lg">
            {step.text}
          </p>
        </div>
        <div className="w-full sm:w-[280px] shrink-0 rounded-2xl overflow-hidden">
          <img
            src={step.img}
            alt={step.imgAlt}
            className="w-full h-48 sm:h-56 object-cover"
            loading="lazy"
          />
        </div>
        {!isLast && (
          <CurvedArrow
            color={step.bg === "bg-lime" || step.bg === "bg-white" ? "#0E0E12" : "#ffffff"}
          />
        )}
      </motion.div>
    </div>
  );
}

function MobileCard({
  step,
  index,
  total,
}: {
  step: (typeof steps)[number];
  index: number;
  total: number;
}) {
  const isLast = index === total - 1;
  return (
    <div className="w-full max-w-5xl mx-auto">
      <div
        className={`${step.bg} ${step.textColor} ${
          step.border ? "border-2 border-violet" : ""
        } rounded-[32px] p-8 flex flex-col items-center gap-6 shadow-soft`}
      >
        <div className="text-left w-full">
          <div className="text-sm font-bold tracking-widest opacity-60 font-display">
            {step.num} — {step.label}
          </div>
          <p className="mt-4 text-base leading-relaxed opacity-85">{step.text}</p>
        </div>
        <div className="w-full rounded-2xl overflow-hidden">
          <img
            src={step.img}
            alt={step.imgAlt}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
        </div>
        {!isLast && (
          <CurvedArrow
            color={step.bg === "bg-lime" || step.bg === "bg-white" ? "#0E0E12" : "#ffffff"}
          />
        )}
      </div>
    </div>
  );
}

export function ProcessSection() {
  const isMobile = useIsMobile();

  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-6 pt-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            We bring{" "}
            <span className="inline-flex items-center rounded-full bg-lime text-ink px-4 py-1 text-[0.85em] leading-tight">
              ideas
            </span>{" "}
            to life
          </h2>
          <p className="mt-4 text-muted-foreground text-base sm:text-lg">
            A simple, transparent process to turn your vision into real digital products.
          </p>
        </div>
      </div>

      {isMobile ? (
        <div className="px-6 py-12 space-y-8">
          {steps.map((step, i) => (
            <MobileCard key={step.num} step={step} index={i} total={steps.length} />
          ))}
        </div>
      ) : (
        <div className="px-6 pb-24">
          {steps.map((step, i) => (
            <Card key={step.num} step={step} index={i} total={steps.length} />
          ))}
        </div>
      )}
    </section>
  );
}
