import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";

const services = [
  {
    num: "01",
    name: "AI Chatbots",
    items: ["Website Chatbot", "WhatsApp Bot", "Lead Capture", "FAQ Automation"],
    desc: "Trained on your business — answers queries, captures leads, and books appointments 24/7 without a human touching it.",
    img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&h=400&fit=crop",
    expandedDesc:
      "Custom AI chatbots built on your business data — trained on your FAQs, services, pricing, and processes. Deployed on your website and WhatsApp with zero handoff friction.",
    timeline: "Typically delivered in 5–7 days",
    whatIncluded: [
      {
        title: "Website Chatbot",
        detail: "Embedded widget trained on your FAQs and services, live on your site within a week.",
      },
      {
        title: "WhatsApp Bot",
        detail: "Automated replies and lead capture via WhatsApp Business API, synced to your CRM.",
      },
      {
        title: "Lead Capture",
        detail: "Qualifies inbound enquiries in real time, enriches contact data, and routes leads to the right team.",
      },
      {
        title: "FAQ Automation",
        detail: "Handles 80%+ of repetitive questions with context-aware answers — escalates edge cases to humans.",
      },
    ],
    projectType: "AI Automation",
  },
  {
    num: "02",
    name: "AI Voice Agents",
    items: [
      "Inbound Call Handling",
      "Appointment Booking",
      "Hindi & English Support",
      "Call Logs & Analytics",
    ],
    desc: "A receptionist that never sleeps, never takes a day off, and never misses a lead — answers and qualifies calls automatically.",
    img: "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=900&h=400&fit=crop",
    expandedDesc:
      "Human-sounding AI voice agents that handle inbound calls, book appointments, and qualify prospects — supporting Hindi, English, and Hinglish out of the box.",
    timeline: "Typically delivered in 7–10 days",
    whatIncluded: [
      {
        title: "Inbound Call Handling",
        detail: "Answers calls with natural conversation, routes complex queries to your team.",
      },
      {
        title: "Appointment Booking",
        detail: "Syncs with Google Calendar or your scheduling tool and confirms bookings instantly.",
      },
      {
        title: "Hindi & English Support",
        detail: "Multilingual agent switches between languages mid-call based on caller preference.",
      },
      {
        title: "Call Logs & Analytics",
        detail: "Every call is transcribed, scored, and logged — giving you full visibility into lead quality.",
      },
    ],
    projectType: "AI Automation",
  },
  {
    num: "03",
    name: "Web Development",
    items: ["Custom Websites", "Landing Pages", "E-commerce", "Hosting & Deployment"],
    desc: "Fast, mobile-first websites built to convert — not just look good, but actually bring in enquiries.",
    img: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=900&h=400&fit=crop",
    expandedDesc:
      "Custom-coded, performance-optimized websites designed around your business goals. Every page is built with conversion strategy baked in — not just pretty visuals.",
    timeline: "Typically delivered in 10–14 days",
    whatIncluded: [
      {
        title: "Custom Websites",
        detail: "Fully bespoke design and development, no templates — built for your brand and audience.",
      },
      {
        title: "Landing Pages",
        detail: "High-converting single-page experiences for launches, ads, or specific campaigns.",
      },
      {
        title: "E-commerce",
        detail: "Full online store with product management, checkout, payments, and order tracking.",
      },
      {
        title: "Hosting & Deployment",
        detail: "Production deployment on fast, reliable infrastructure with SSL, CDN, and monitoring.",
      },
    ],
    projectType: "Website",
  },
  {
    num: "04",
    name: "Predictive & ML Models",
    items: ["Sales Forecasting", "Churn Prediction", "Lead Scoring", "Demand Planning"],
    desc: "Custom machine learning models trained on your business data — know what's coming before it happens.",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=400&fit=crop",
    expandedDesc:
      "Purpose-built machine learning models that turn your historical data into actionable forecasts. From demand prediction to customer churn — we build models that actually ship.",
    timeline: "Typically delivered in 2–4 weeks",
    whatIncluded: [
      {
        title: "Sales Forecasting",
        detail: "Predict revenue, pipeline, and seasonal trends with time-series models on your CRM data.",
      },
      {
        title: "Churn Prediction",
        detail: "Identifies at-risk customers before they leave — triggers retention workflows automatically.",
      },
      {
        title: "Lead Scoring",
        detail: "Ranks inbound leads by conversion probability so your sales team focuses on the hottest prospects.",
      },
      {
        title: "Demand Planning",
        detail: "Forecasts inventory, staffing, or capacity needs based on historical patterns and market signals.",
      },
    ],
    projectType: "Both",
  },
  {
    num: "05",
    name: "Business Automation",
    items: ["WhatsApp Workflows", "CRM Integration", "Internal Dashboards", "Process Automation"],
    desc: "We connect your tools and automate the busywork — so your team spends time on what actually matters.",
    img: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=900&h=400&fit=crop",
    expandedDesc:
      "End-to-end workflow automation that connects your CRM, WhatsApp, email, and internal tools into one seamless flow. We eliminate manual handoffs so your operations scale without hiring.",
    timeline: "Typically delivered in 7–14 days",
    whatIncluded: [
      {
        title: "WhatsApp Workflows",
        detail: "Automated messaging sequences for follow-ups, confirmations, and lead nurturing.",
      },
      {
        title: "CRM Integration",
        detail: "Bi-directional sync between your website, WhatsApp, and CRM — zero data entry.",
      },
      {
        title: "Internal Dashboards",
        detail: "Real-time operational dashboards showing leads, bookings, and pipeline at a glance.",
      },
      {
        title: "Process Automation",
        detail: "Custom rules engine that routes, notifies, and escalates based on your business logic.",
      },
    ],
    projectType: "Both",
  },
  {
    num: "06",
    name: "AI Strategy & Consulting",
    items: ["AI Readiness Audit", "Tech Roadmap", "Data Strategy", "Implementation Planning"],
    desc: "Not sure where to start with AI? We audit your business and build a clear, practical roadmap.",
    img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop",
    heroImg: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&h=400&fit=crop",
    expandedDesc:
      "We map your current tech stack, data readiness, and operational bottlenecks — then deliver a phased implementation plan that prioritizes ROI over buzzwords.",
    timeline: "Typically delivered in 3–5 days",
    whatIncluded: [
      {
        title: "AI Readiness Audit",
        detail: "Assessment of your data, processes, and team capabilities for AI adoption.",
      },
      {
        title: "Tech Roadmap",
        detail: "Prioritized implementation plan with clear milestones, budgets, and expected outcomes.",
      },
      {
        title: "Data Strategy",
        detail: "How to collect, store, and leverage your data for models, dashboards, and decision-making.",
      },
      {
        title: "Implementation Planning",
        detail: "Detailed sprint plan covering tools, vendors, timelines, and team responsibilities.",
      },
    ],
    projectType: "Not sure",
  },
];

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ServiceDetailModal({ service, onClose }: { service: typeof services[0]; onClose: () => void }) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <>
      {/* Overlay */}
      <motion.div
        className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        className="fixed top-0 right-0 z-50 h-full w-full max-w-[480px] bg-white shadow-2xl overflow-y-auto"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="sticky top-0 z-10 ml-auto flex items-center justify-center w-10 h-10 rounded-full bg-paper hover:bg-line transition-colors m-4"
        >
          <CloseIcon />
        </button>

        {/* Hero image */}
        <div className="w-full h-52 overflow-hidden">
          <img src={service.heroImg} alt={service.name} className="w-full h-full object-cover" />
        </div>

        <div className="p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <span className="font-display font-bold text-3xl text-violet">{service.num}</span>
            <span className="font-display font-bold uppercase text-2xl text-ink">{service.name}</span>
          </div>

          {/* Expanded description */}
          <p className="text-ink/70 leading-relaxed mb-8">{service.expandedDesc}</p>

          {/* What's included */}
          <div className="mb-8">
            <h4 className="font-display font-bold text-sm uppercase tracking-wider text-ink mb-4">What's included</h4>
            <ul className="space-y-3">
              {service.whatIncluded.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                  <div>
                    <span className="font-semibold text-ink">{item.title}</span>
                    <span className="text-ink/60"> — {item.detail}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Timeline */}
          <div className="rounded-xl bg-paper px-5 py-3 mb-8 inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-lime" />
            <span className="text-sm font-medium text-ink">{service.timeline}</span>
          </div>

          {/* CTA */}
          <Link
            to="/contact"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-violet text-white px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
          >
            Get a quote for this →
          </Link>
        </div>
      </motion.div>
    </>
  );
}

function WhatWeDoCard({
  service,
  index,
  onOpen,
}: {
  service: typeof services[0];
  index: number;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.08 }}
      className="group relative rounded-[20px] bg-white p-7 cursor-pointer"
      style={{
        border: hovered ? "2px solid #6C2BD9" : "1px solid #E8E6E1",
        boxShadow: hovered ? "0 8px 30px -8px rgba(108,43,217,0.15)" : "none",
        transform: hovered ? "translateY(-8px)" : "translateY(0)",
        transition: "all 0.3s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onOpen}
    >
      <div className="flex items-center gap-3 mb-5">
        <span
          className="font-display font-bold text-[28px] leading-none transition-all duration-300"
          style={{ color: hovered ? "#D4FF4F" : "#6C2BD9", transform: hovered ? "scale(1.1)" : "scale(1)" }}
        >
          {service.num}
        </span>
        <span className="font-display font-bold uppercase text-[20px] leading-tight text-ink">
          {service.name}
        </span>
      </div>

      <div className="flex gap-4 mb-5">
        <ul className="flex flex-col gap-1 flex-1">
          {service.items.map((item) => (
            <li key={item} className="text-[14px] leading-snug" style={{ color: "#6B6B70" }}>
              {item}
            </li>
          ))}
        </ul>
        <div className="w-[120px] h-[120px] shrink-0 rounded-[14px] overflow-hidden">
          <img
            src={service.img}
            alt={service.name}
            className="w-full h-full object-cover transition-transform duration-500"
            style={{ transform: hovered ? "scale(1.08)" : "scale(1)" }}
            loading="lazy"
          />
        </div>
      </div>

      <p className="text-[14px] leading-relaxed" style={{ color: "#6B6B70" }}>
        {service.desc}
      </p>

      {/* Arrow button */}
      <div
        className="absolute bottom-7 right-7 h-9 w-9 rounded-full bg-lime flex items-center justify-center transition-opacity duration-300"
        style={{ opacity: hovered ? 1 : 0, pointerEvents: "none" }}
      >
        <span className="text-ink"><ArrowIcon /></span>
      </div>
    </motion.div>
  );
}

function FloatingBlobs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div
        className="absolute top-[8%] left-[10%] h-24 w-24 rounded-full"
        style={{ background: "rgba(212,255,79,0.06)", animation: "drift-1 18s ease-in-out infinite" }}
      />
      <div
        className="absolute top-[60%] right-[15%] h-32 w-32 rounded-full"
        style={{ background: "rgba(108,43,217,0.06)", animation: "drift-2 22s ease-in-out infinite" }}
      />
      <div
        className="absolute bottom-[15%] left-[20%] h-16 w-16 rounded-full"
        style={{ background: "rgba(108,43,217,0.06)", animation: "drift-3 16s ease-in-out infinite" }}
      />
      <div
        className="absolute top-[30%] right-[8%] h-20 w-20 rounded-full"
        style={{ background: "rgba(212,255,79,0.06)", animation: "drift-1 20s ease-in-out infinite" }}
      />
    </div>
  );
}

export function WhatWeDoSection() {
  const [selected, setSelected] = useState<typeof services[0] | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const handleClose = useCallback(() => setSelected(null), []);

  return (
    <section ref={sectionRef} className="relative bg-paper" style={{ padding: "110px 48px" }}>
      <FloatingBlobs />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-16 mb-16">
          <div>
            <h2
              className="font-display font-bold uppercase text-ink leading-none"
              style={{ fontSize: "clamp(36px, 5vw, 56px)" }}
            >
              WHAT WE DO
            </h2>
            <div className="mt-3 h-1 w-16 rounded-full bg-lime" />
          </div>
          <div className="flex items-start gap-3 max-w-[420px]">
            <span className="mt-2 block h-2 w-2 shrink-0 rounded-full bg-lime" />
            <p className="text-[15px] leading-relaxed" style={{ color: "#6B6B70" }}>
              We build digital products and AI systems that actually move numbers — from websites
              to voice agents to custom forecasting models. No fluff, just things that work.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service, i) => (
            <WhatWeDoCard
              key={service.num}
              service={service}
              index={i}
              onOpen={() => setSelected(service)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && <ServiceDetailModal service={selected} onClose={handleClose} />}
      </AnimatePresence>
    </section>
  );
}
