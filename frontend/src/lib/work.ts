export type ProjectKind = "client" | "product" | "experimental" | "demo";

export type Shot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

export type CaseSection = {
  title: string;
  body: string;
};

export type Project = {
  slug: string;
  name: string;
  kind: ProjectKind;
  category: string;
  kicker: string;
  demoType?: string;
  demoUrl?: string;
  summary: string;
  /** Long-form description for the showcase card. */
  description: string;
  tags: string[];
  accent: string;
  /** Main screenshot for stacked showcase, work index and case hero. */
  cover: Shot;
  shots: Shot[];
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  contribution: string[];
  /** Build state as verifiable today. */
  status: string;
  result: string;
  /**
   * Verified production address only — never a preview deployment or a guess.
   * `null` means no external link is shown anywhere on the site.
   */
  productionUrl: string | null;
  notes: string[];
};

const dir = "/work";

/**
 * Every claim below is taken from the captured screenshots only. Anything the
 * screenshots cannot prove (stack, timeline, business results, live URL) is
 * marked "To be confirmed" rather than guessed.
 */
export const projects: Project[] = [
  {
    slug: "gym-fitness",
    name: "Gym & Fitness",
    kind: "demo",
    category: "Fitness & Wellness",
    demoType: "Fitness Website Demo",
    demoUrl: "/demos/fitness-studio/index.html",
    kicker: "Website demo",
    summary: "A modern fitness website designed to showcase gym facilities, training programmes, membership plans and an AI-powered fitness assistant, with a streamlined trial booking experience.",
    description: "A modern fitness website designed to showcase gym facilities, training programmes, membership plans and an AI-powered fitness assistant, with a streamlined trial booking experience.",
    tags: ["Website", "AI Chatbot", "Membership Plans", "Trial Booking"],
    accent: "#3379ff",
    cover: {
      src: `${dir}/gym-fitness/01-hero.png`,
      width: 1440,
      height: 900,
      alt: "Fitness Studio demo homepage with a strength training photograph and Book a Free Trial button",
      caption: "Fitness Studio homepage and trial booking",
    },
    shots: [
      {
        src: `${dir}/gym-fitness/02-training.png`,
        width: 1440,
        height: 900,
        alt: "Fitness Studio training programmes for strength, conditioning and personal coaching",
        caption: "Training programmes",
      },
      {
        src: `${dir}/gym-fitness/03-facilities.png`,
        width: 1440,
        height: 900,
        alt: "Fitness Studio facilities page with a modern gym interior",
        caption: "Studio facilities",
      },
      {
        src: `${dir}/gym-fitness/04-membership.png`,
        width: 1440,
        height: 900,
        alt: "Fitness Studio membership options and trial enquiry action",
        caption: "Membership and trial booking",
      },
      {
        src: `${dir}/gym-fitness/05-assistant.png`,
        width: 1440,
        height: 900,
        alt: "Fitness Studio AI assistant answering a sample trial booking question",
        caption: "AI fitness assistant",
      },
    ],
    overview: "Fitness Studio is a fictional fitness website demonstration, bringing training information, facilities and trial enquiries into one responsive experience.",
    problem: "Visitors need a clear way to explore training options, understand membership choices and request a trial.",
    solution: "The demo pairs a photography-led homepage with training and facilities pages, membership information and an illustrative AI assistant conversation.",
    features: [
      "Fitness studio homepage with a trial booking action",
      "Training programme and facilities pages",
      "Membership plan information",
      "AI fitness assistant conversation",
      "Responsive trial enquiry experience",
    ],
    stack: ["Responsive web design", "Website demo"],
    contribution: ["Fictional fitness website concept and interface design"],
    status: "Demonstration",
    result: "This is a fictional website demonstration. No client results or partnerships are represented.",
    productionUrl: null,
    notes: ["Fitness Studio is an illustrative brand. The imagery and interface content are original demo assets."],
  },
  {
    slug: "pet-clinic",
    name: "Pet Clinic",
    kind: "demo",
    category: "Veterinary Healthcare",
    kicker: "Website demo",
    summary:
      "A modern veterinary clinic website designed to showcase pet care services, introduce veterinary professionals, highlight clinic facilities, and simplify appointment booking for pet owners.",
    description:
      "A modern veterinary clinic website designed to showcase pet care services, introduce veterinary professionals, highlight clinic facilities, and simplify appointment booking for pet owners.",
    tags: ["Website", "Appointment Booking", "Services", "Gallery"],
    accent: "#124e40",
    cover: {
      src: "/work/pet-clinic/01-hero.png",
      width: 1586,
      height: 992,
      alt: "Pet Clinic demo homepage with a veterinarian and golden retriever, compassionate care heading and Book Appointment button",
      caption: "Pet Clinic homepage and appointment action",
    },
    shots: [
      {
        src: "/work/pet-clinic/02-services.png",
        width: 1586,
        height: 992,
        alt: "Pet Clinic demo services for wellness checks, diagnostics and preventive care",
        caption: "Veterinary services and preventive care",
      },
      {
        src: "/work/pet-clinic/03-gallery.png",
        width: 1586,
        height: 992,
        alt: "Pet Clinic demo gallery showing a veterinary care environment",
        caption: "Clinic facilities gallery",
      },
      {
        src: "/work/pet-clinic/04-booking.png",
        width: 1586,
        height: 992,
        alt: "Pet Clinic demo appointment enquiry form",
        caption: "Appointment booking and enquiry",
      },
      {
        src: "/work/pet-clinic/05-faq.png",
        width: 1586,
        height: 992,
        alt: "Pet Clinic demo frequently asked questions",
        caption: "Frequently asked questions",
      },
    ],
    overview:
      "Pet Clinic is a fictional veterinary website demonstration. It brings care information, a professional introduction and appointment enquiries together in a welcoming, responsive experience.",
    problem:
      "Pet owners need a clear way to explore available care, understand the clinic environment and request an appointment from any device.",
    solution:
      "The demo uses clear navigation, service information, a facilities gallery and a simple enquiry flow. Responsive layouts keep the experience readable on mobile and desktop.",
    features: [
      "Veterinary services and preventive care information",
      "Online appointment booking and enquiry form",
      "Clinic facilities gallery",
      "Mobile-responsive website layouts",
      "Frequently asked questions",
      "Simple contact and enquiry experience",
    ],
    stack: ["Responsive web design", "Website demo"],
    contribution: ["Fictional clinic website concept and interface design"],
    status: "Demonstration",
    result: "This is a fictional website demonstration. No real clinic or client results are represented.",
    productionUrl: null,
    notes: ["Clinic imagery and interface content are illustrative."],
  },
  {
    slug: "tutorials",
    name: "Tutorials",
    kind: "demo",
    category: "Education",
    demoType: "Tutorial & Coaching Institute Website Demo",
    demoUrl: "/demos/tutorials/index.html",
    kicker: "Website demo",
    summary:
      "A modern tutorial and coaching institute website designed to showcase courses, experienced faculty, batch schedules, admissions and an AI-powered student enquiry assistant.",
    description:
      "A modern tutorial and coaching institute website designed to showcase courses, experienced faculty, batch schedules, admissions and an AI-powered student enquiry assistant.",
    tags: ["Website", "Online Admissions", "AI Assistant", "Course Management"],
    accent: "#1768DC",
    cover: {
      src: `${dir}/tutorials/01-homepage.webp`,
      width: 1586,
      height: 992,
      alt: "Tutorials homepage with Learn better. Achieve more., a classroom photograph and course enquiry options",
      caption: "Tutorials homepage and course enquiry",
    },
    shots: [
      {
        src: `${dir}/tutorials/02-course-selection.webp`,
        width: 1153,
        height: 712,
        alt: "Find the right course page with class and subject filters and mathematics, science and English course cards",
        caption: "Course selection",
      },
      {
        src: `${dir}/tutorials/03-faculty-approach.webp`,
        width: 1153,
        height: 713,
        alt: "Good teaching makes the difference page with classroom photography, learning steps and faculty profiles",
        caption: "Faculty and learning approach",
      },
      {
        src: `${dir}/tutorials/04-batch-schedule.webp`,
        width: 1143,
        height: 718,
        alt: "Find a time that fits page with an illustrative weekly schedule and selected batch details",
        caption: "Example batch schedule",
      },
      {
        src: `${dir}/tutorials/05-admissions-assistant.webp`,
        width: 1147,
        height: 712,
        alt: "Start with a conversation page with an admissions enquiry form and student assistant chat",
        caption: "Admissions enquiry and student assistant",
      },
    ],
    overview:
      "Tutorials is a fictional coaching institute website demonstration. It brings course information, faculty and example batch schedules together with a simple admissions enquiry experience and an illustrative student assistant.",
    problem:
      "Students and families need a clear way to compare learning options, understand the teaching approach and ask about suitable batches.",
    solution:
      "The demo combines subject cards, faculty information and sample schedules with a concise admissions form. An illustrative AI assistant helps visitors find course information.",
    features: [
      "Course cards for mathematics, English and science",
      "Faculty and teaching approach section",
      "Example batch schedule",
      "Online admissions enquiry form",
      "Illustrative AI-powered student enquiry assistant",
      "Responsive layouts for mobile and desktop",
    ],
    stack: ["Responsive web design", "Website demo"],
    contribution: ["Fictional tutorial and coaching institute website concept and interface design"],
    status: "Demonstration",
    result: "This is a fictional website demonstration. No real institution, student results or client work are represented.",
    productionUrl: null,
    notes: ["Course and schedule details are illustrative. No enquiry information is sent."],
  },
  {
    slug: "zipdrop",
    name: "ZipDrop",
    kind: "product",
    category: "Product",
    kicker: "Our own product",
    summary: "Send files between devices with a four-digit code. No accounts.",
    description:
      "ZipDrop moves files and text between devices with a code instead of an account, and lets the receiver open and edit documents in the browser.",
    tags: ["Web app", "No login", "Built in-house"],
    accent: "#22D3EE",
    cover: {
      src: `${dir}/zipdrop/homepage.png`,
      width: 1557,
      height: 987,
      alt: "Updated ZipDrop homepage with free file sharing, online tools, and side-by-side share and receive panels",
      caption: "ZipDrop homepage with file sharing and online tools",
    },
    shots: [
      {
        src: `${dir}/zipdrop/file-sharing.png`,
        width: 1917,
        height: 1102,
        alt: "ZipDrop share and receive panels with a selected file, upload controls and a generated four-character share code",
        caption: "File sharing with a four-character code",
      },
      {
        src: `${dir}/zipdrop/word-editor.png`,
        width: 1917,
        height: 985,
        alt: "ZipDrop Word editor with document formatting controls, page thumbnails and a document information sidebar",
        caption: "Word editor with formatting and document details",
      },
      {
        src: `${dir}/zipdrop/editors.png`,
        width: 1917,
        height: 986,
        alt: "ZipDrop online editor selection with Word, PDF and image editor cards",
        caption: "Word, PDF and image editors",
      },
      {
        src: `${dir}/zipdrop/pdf-editor.png`,
        width: 1912,
        height: 997,
        alt: "ZipDrop PDF editor with page thumbnails, annotation tools and highlighted document text",
        caption: "PDF editing and annotations",
      },
      {
        src: `${dir}/zipdrop/image-editor.png`,
        width: 1806,
        height: 991,
        alt: "ZipDrop image editor showing an elephant photograph with watermark controls and image editing tools",
        caption: "Image editing and watermark controls",
      },
      {
        src: `${dir}/zipdrop/pdf-to-word.png`,
        width: 1917,
        height: 1088,
        alt: "ZipDrop PDF to Word converter with file upload and editable or visual fidelity conversion modes",
        caption: "PDF to Word conversion",
      },
      {
        src: `${dir}/zipdrop/pdf-tools.png`,
        width: 1916,
        height: 1080,
        alt: "ZipDrop tools navigation expanded to show PDF organization, compression, security and conversion tools",
        caption: "PDF tools navigation",
      },
      {
        src: `${dir}/zipdrop/compress-png.png`,
        width: 1911,
        height: 970,
        alt: "ZipDrop PNG compression tool showing lossless settings, a completed compression and a download action",
        caption: "PNG compression settings and results",
      },
    ],
    overview:
      "ZipDrop is our own product. It moves files and text between devices without accounts: the sender drops files, gets a four-digit code, and the receiver enters that code to retrieve them.",
    problem:
      "Moving a file from a laptop to a phone usually means an account, a messaging app or an email to yourself. Each of those leaves a trail and adds steps for a task that should take seconds.",
    solution:
      "ZipDrop replaces the account with a short code. The receive side is not a dead end either: files can be downloaded, forwarded, or opened in a browser editor and shared back as an edited copy without overwriting the original.",
    features: [
      "Share panel with drag-and-drop upload and multi-file queue showing file sizes",
      "Generate a four-digit share code after upload",
      "Receive panel with four-digit code entry",
      "Per-file download, open-and-edit and forward actions",
      "Download all received files as a ZIP",
      "In-browser document editor with page thumbnails and autosave",
      "Share an edited copy under a new code, leaving the original untouched",
      "Text sharing alongside file sharing",
    ],
    stack: ["To be confirmed"],
    contribution: [
      "Product concept, design and build",
      "Code-based transfer flow and in-browser editor",
    ],
    status: "Working build, captured end to end.",
    result: "To be confirmed. No usage metrics were supplied for this version.",
    productionUrl: null,
    notes: [
      "Any earlier user counts mentioned elsewhere on the site predate these screenshots and are not repeated here.",
    ],
  },
  {
    slug: "skilllab",
    name: "SkillLab",
    kind: "product",
    category: "Education technology",
    kicker: "Engineering project",
    summary: "An assessment workspace for coaching institutes, with students, batches and tests.",
    description:
      "A two-role learning platform built in our third year of engineering: students take timed tests and solve coding problems, admins build tests and generate practice sheets.",
    tags: ["Web app", "Student + admin roles", "Built while studying"],
    accent: "#F08A24",
    cover: {
      src: `${dir}/skilllab/01-student-dashboard.png`,
      width: 1919,
      height: 914,
      alt: "SkillLab student dashboard showing average score, tests done, batch rank, score trend and topic breakdown",
      caption: "Student dashboard with score trend and batch rank",
    },
    shots: [
      {
        src: `${dir}/skilllab/02-coding-lab.png`,
        width: 1919,
        height: 920,
        alt: "Coding Lab page listing batch cards for C++, Java, Excel, Tally and Digital Marketing",
        caption: "Coding Lab grouped by batch",
      },
      {
        src: `${dir}/skilllab/03-problem-editor.png`,
        width: 1919,
        height: 912,
        alt: "Coding problem editor with a C++ solution, description and test cases, and a failed test case result",
        caption: "Problem editor with test-case feedback",
      },
      {
        src: `${dir}/skilllab/04-admin-dashboard.png`,
        width: 1919,
        height: 912,
        alt: "Admin Institute Dashboard with totals for students, batches and tests, plus best, weakest and overall batch averages",
        caption: "Admin dashboard with batch performance",
      },
      {
        src: `${dir}/skilllab/05-practice-sheets.png`,
        width: 1919,
        height: 908,
        alt: "Practice Sheet Generator with sheet type options, batch configuration and a printable question preview",
        caption: "Practice sheet generator with printable preview",
      },
      {
        src: `${dir}/skilllab/06-create-test.png`,
        width: 1919,
        height: 901,
        alt: "Create Test form with title, duration, batch, expiry and multiple-choice questions, plus a Generate with AI button",
        caption: "Test builder with AI-assisted question entry",
      },
    ],
    overview:
      "SkillLab is an assessment workspace for coaching institutes, built during our third year of engineering as a product rather than a client engagement. It has two roles: students see their scores, rank, upcoming tests and coding practice, while institute admins manage batches and students, build tests and generate practice sheets.",
    problem:
      "Coaching institutes running coding and IT-skill batches track marks in spreadsheets and printed sheets. That makes it hard to see which batch is slipping, hard to reuse questions, and slow to set a test.",
    solution:
      "SkillLab puts the institute's data in one place. Admins create batches and tests, see per-batch averages with best-performing and needs-attention flags, and generate practice sheets that can be printed or downloaded as PDF. Students get a dashboard with score trend, topic breakdown, rank and upcoming tests, plus a coding lab where they submit solutions against test cases.",
    features: [
      "Student dashboard with average score, tests done, batch rank and score trend",
      "Topic breakdown and a list of upcoming tests",
      "Coding Lab organised by batch (C++, Java, Excel, Tally, Digital Marketing)",
      "Problem editor with language selector, run and submit against test cases",
      "Admin Institute Dashboard with totals and batch performance",
      "Best-performing and needs-attention flags per batch",
      "Practice Sheet Generator for MCQ, coding, debug and mixed sheets",
      "Printable sheet preview with PDF download",
      "Test builder with duration, batch, expiry and AI-assisted question generation",
    ],
    stack: ["To be confirmed"],
    contribution: [
      "Engineering project: concept, design and build",
      "Student and admin flows, coding lab and practice sheet generator",
    ],
    status: "Built during a third-year engineering project. Not a client engagement.",
    result: "To be confirmed. No verified usage data was supplied.",
    productionUrl: null,
    notes: [
      "Built as a student engineering project, so no client outcome or business result is claimed.",
      "Scores and batch counts visible in the screenshots are sample data from the build.",
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function nextProject(slug: string) {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
}

/** Host shown in the mock browser bar — only when a verified URL exists. */
export function productionHost(project: Project): string | null {
  return project.productionUrl ? new URL(project.productionUrl).host : null;
}

export const kindLabel: Record<ProjectKind, string> = {
  client: "Client work",
  product: "Our product",
  experimental: "Experimental",
  demo: "Website Demo",
};
