export type Service = {
  num: string;
  slug: string;
  title: string;
  outcome: string;
  description: string;
  deliverables: string[];
  art: "chat" | "voice" | "web" | "model" | "automation" | "strategy";
  tone: "lavender" | "lime";
};

export const services: Service[] = [
  {
    num: "01",
    slug: "ai-chatbots",
    title: "AI Chatbots",
    outcome: "Answer every enquiry, day or night.",
    description:
      "A chatbot trained on your business that answers real questions, qualifies leads and hands the good ones to you.",
    deliverables: [
      "Website chatbot widget",
      "WhatsApp chatbot support",
      "Knowledge base from your content",
      "Lead capture and handoff",
      "Suggested questions and quick actions",
      "Multi-language replies",
      "Conversation logging",
    ],
    art: "chat",
    tone: "lavender",
  },
  {
    num: "02",
    slug: "ai-voice-agents",
    title: "AI Voice Agents",
    outcome: "Never miss another call.",
    description:
      "A voice agent that picks up, understands why people are calling and books, routes or answers without a waiting room.",
    deliverables: [
      "Inbound call answering",
      "Appointment booking",
      "Call summaries and transcripts",
      "Routing to the right person",
      "After-hours coverage",
      "Scripts tuned to your business",
    ],
    art: "voice",
    tone: "lime",
  },
  {
    num: "03",
    slug: "web-development",
    title: "Web Development",
    outcome: "A site that looks like you and works harder.",
    description:
      "Custom, fast websites built for your brand and your business goals, not a template with your logo dropped in.",
    deliverables: [
      "Custom design and build",
      "Mobile-first responsive layouts",
      "SEO-friendly structure",
      "Performance tuning",
      "Forms and integrations",
      "Hosting and deployment setup",
      "Analytics and conversion reporting",
      "Landing pages and e-commerce",
      "Conversion improvements",
    ],
    art: "web",
    tone: "lavender",
  },
  {
    num: "04",
    slug: "predictive-ml",
    title: "Predictive & ML Models",
    outcome: "Decide from evidence, not instinct.",
    description:
      "Models that find the pattern in your data: which leads convert, what sells, where demand is heading next.",
    deliverables: [
      "Data audit and cleanup",
      "Lead and sales scoring",
      "Demand and trend forecasting",
      "Segmentation",
      "Model evaluation",
      "Dashboards for the results",
    ],
    art: "model",
    tone: "lime",
  },
  {
    num: "05",
    slug: "business-automation",
    title: "Business Automation",
    outcome: "Stop doing the same task twice.",
    description:
      "We connect the tools you already use so enquiries, updates and follow-ups move on their own.",
    deliverables: [
      "WhatsApp and email flows",
      "Lead notifications and routing",
      "CRM and spreadsheet sync",
      "Document and invoice generation",
      "Scheduled reports",
      "Internal tooling",
    ],
    art: "automation",
    tone: "lavender",
  },
  {
    num: "06",
    slug: "ai-strategy",
    title: "AI Strategy & Consulting",
    outcome: "Know what is worth building before you build it.",
    description:
      "A grounded look at where AI actually helps your business, and where it would be expensive theatre.",
    deliverables: [
      "Opportunity mapping",
      "Build-versus-buy guidance",
      "Tool and model selection",
      "Data readiness review",
      "Implementation roadmap",
      "Team enablement",
    ],
    art: "strategy",
    tone: "lime",
  },
  {
    num: "07",
    slug: "custom-software",
    title: "Custom Software Development",
    outcome: "Give your team tools built around its work.",
    description:
      "We build tailored business applications and internal systems around your processes, data and team.",
    deliverables: [
      "Business application design and development",
      "Internal dashboards and management tools",
      "Role-based access",
      "Database and API integrations",
      "Testing and deployment",
      "Ongoing maintenance options",
    ],
    art: "web",
    tone: "lavender",
  },
];
