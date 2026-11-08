export type ProjectKind = "client" | "product" | "experimental";

export type Shot = {
  src: string;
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
    slug: "mythos-fitness",
    name: "Mythos Fitness",
    kind: "client",
    category: "Fitness",
    kicker: "Client website",
    summary: "A dark, high-energy gym site that turns visitors into trial bookings.",
    description:
      "A membership-driven gym website with a built-in AI Coach, facility tour, tiered plans and real client transformations.",
    tags: ["Website", "AI chat", "Membership pricing"],
    accent: "#E5433B",
    cover: {
      src: `${dir}/mythos-fitness/01-hero.png`,
      alt: "Mythos Fitness homepage hero with dumbbell rack background, Free Trial and WhatsApp buttons",
      caption: "Homepage hero with dual calls to action",
    },
    shots: [
      {
        src: `${dir}/mythos-fitness/02-ai-coach.png`,
        alt: "AI Coach chat panel open over the hero, with suggested questions about memberships and timings",
        caption: "AI Coach panel with suggested questions and quick actions",
      },
      {
        src: `${dir}/mythos-fitness/03-facilities.png`,
        alt: "Facilities carousel showing five zones: strength training, CrossFit arena, cardio zone, personal training, recovery and mobility",
        caption: "Facilities carousel covering five training zones",
      },
      {
        src: `${dir}/mythos-fitness/04-plans.png`,
        alt: "Membership plans with monthly, quarterly and yearly toggle and Starter, Pro and Elite tiers",
        caption: "Three membership tiers with billing-period toggle",
      },
      {
        src: `${dir}/mythos-fitness/05-transformations.png`,
        alt: "Before and after transformation cards for four members",
        caption: "Before/after transformation slider cards",
      },
    ],
    overview:
      "Mythos Fitness is a gym site built around one action: booking a free trial. The page opens on a full-bleed training shot, states the location, and offers a Free Trial button next to a WhatsApp shortcut.",
    problem:
      "A gym's homepage has to answer three questions fast and then get out of the way: what is this place, what does it cost, and how do I try it. The screenshots show the site answering all three above the fold, including a proof strip of reviews, rating, transformations and years of experience.",
    solution:
      "The site leads with the offer, then layers depth below it: a facility carousel for the five training zones, a plan comparison with a billing toggle, and before/after slider cards that do the social proof. An AI Coach panel sits on every page and answers questions about plans, timings and location.",
    features: [
      "Hero with Free Trial and WhatsApp calls to action",
      "AI Coach chat panel with suggested questions and quick actions to plans and Google Maps",
      "Five-zone facilities carousel with previous/next controls",
      "Membership tiers (Starter, Pro, Elite) with Monthly / Quarterly / Yearly toggle",
      "Before/after transformation cards",
      "Floating WhatsApp button",
    ],
    stack: ["To be confirmed"],
    contribution: [
      "Site design and build (screenshots reviewed; scope confirmed with client to be supplied)",
      "AI Coach panel: suggested questions, quick actions, plan and location answers",
    ],
    status: "Built and captured.",
    result: "To be confirmed. No verified business metrics were supplied.",
    productionUrl: null,
    notes: [
      "Reviews count, rating and transformation figures shown in the screenshots belong to the client and were not independently verified.",
    ],
  },
  {
    slug: "ozone-vets",
    name: "The Ozone Vets",
    kind: "client",
    category: "Healthcare",
    kicker: "Client website",
    summary: "A warm, editorial veterinary clinic site with booking, gallery and FAQs.",
    description:
      "A full clinic website for a Mumbai veterinary practice: services, filterable facility gallery, reviews, booking form and FAQs.",
    tags: ["Website", "Booking form", "Gallery"],
    accent: "#A07845",
    cover: {
      src: `${dir}/ozone-vets/01-hero.png`,
      alt: "The Ozone Vets homepage hero with a vet and golden retriever, Book Appointment and Call Now buttons",
      caption: "Homepage hero with booking and call actions",
    },
    shots: [
      {
        src: `${dir}/ozone-vets/03-services.png`,
        alt: "Comprehensive Veterinary Care section with eight service cards including consultations, blood testing, digital X-rays and ozone therapy",
        caption: "Eight service cards, each with a learn-more link",
      },
      {
        src: `${dir}/ozone-vets/04-gallery.png`,
        alt: "Premium facilities gallery with All, Clinic, Grooming, Boarding, Therapy and Happy Pets filters",
        caption: "Filterable facilities gallery",
      },
      {
        src: `${dir}/ozone-vets/05-reviews.png`,
        alt: "Testimonials section with an aggregate Google rating card and a carousel of pet parent reviews",
        caption: "Review carousel with aggregate rating",
      },
      {
        src: `${dir}/ozone-vets/06-contact.png`,
        alt: "Visit Our Clinic section with address, phone, hours, email and an enquiry form",
        caption: "Contact details beside an enquiry form",
      },
      {
        src: `${dir}/ozone-vets/07-faq.png`,
        alt: "Frequently asked questions accordion",
        caption: "FAQ accordion",
      },
    ],
    overview:
      "The Ozone Vets is a veterinary clinic site for Andheri West. It pairs a soft, editorial serif treatment with practical tools a pet owner needs: how to book, what is treated, where the clinic is and what it looks like inside.",
    problem:
      "A clinic site is judged on trust. Pet owners want to know who is treating their animal, what treatments exist, and how the place feels before they arrive. A generic services list does not answer any of that.",
    solution:
      "The site builds trust in layers: a named lead vet in the about block, a proof strip of reviews and pets treated, service cards written in plain language, and a real photo gallery of the clinic, grooming and boarding areas. A booking/enquiry form and a visible phone number sit beside each other so nobody has to hunt for a way in.",
    features: [
      "Hero with Book Appointment and Call Now actions and a proof strip",
      "About block naming the lead vet and listing what the clinic offers",
      "Eight service cards with learn-more links",
      "Photo gallery with category filters",
      "Review carousel with aggregate Google rating",
      "Enquiry form and map with directions",
      "FAQ accordion and multi-column footer",
    ],
    stack: ["To be confirmed"],
    contribution: [
      "Site design and build (screenshots reviewed; scope confirmed with client to be supplied)",
      "Content structure for services, gallery filters and FAQ",
    ],
    status: "Built and captured.",
    result: "To be confirmed. No verified business metrics were supplied.",
    productionUrl: null,
    notes: [
      "Review counts and ratings shown belong to the client's Google listing and were not independently verified.",
    ],
  },
  {
    slug: "labbdhis-academy",
    name: "Labbdhi's Academy",
    kind: "client",
    category: "Education",
    kicker: "Client website",
    summary: "A coaching academy site that runs admissions end to end.",
    description:
      "A large coaching-institute site: courses, faculty, results, gallery, batch-wise admissions and searchable notices.",
    tags: ["Website", "Admissions", "AI assistant"],
    accent: "#1463B8",
    cover: {
      src: `${dir}/labbdhis-academy/01-hero.png`,
      alt: "Labbdhi's Academy homepage with Established Since 2007 badge, Enquire Now and Join a Demo Class buttons",
      caption: "Homepage with enquiry and demo-class actions",
    },
    shots: [
      {
        src: `${dir}/labbdhis-academy/02-stats-about.png`,
        alt: "Scrolling announcements bar, statistics strip and about section with four academic pillars",
        caption: "Announcements, stats and academy story",
      },
      {
        src: `${dir}/labbdhis-academy/03-courses.png`,
        alt: "Our Courses page with All and Programs filters and course cards for Std 8th, 9th and 10th",
        caption: "Course cards with level badges and subject chips",
      },
      {
        src: `${dir}/labbdhis-academy/04-faculty.png`,
        alt: "Our Faculty page with six faculty cards including qualifications and bios",
        caption: "Faculty grid",
      },
      {
        src: `${dir}/labbdhis-academy/07-admissions.png`,
        alt: "Admissions page with batch timings and remaining seats beside an admission enquiry form",
        caption: "Batch timings and admission enquiry form",
      },
      {
        src: `${dir}/labbdhis-academy/08-notices.png`,
        alt: "Notices page with a search bar, category filter and announcement cards",
        caption: "Searchable notices with category tags",
      },
      {
        src: `${dir}/labbdhis-academy/09-contact.png`,
        alt: "Contact page with address, call, email, hours cards and an enquiry form beside a map",
        caption: "Contact page with map and enquiry form",
      },
    ],
    overview:
      "Labbdhi's Academy is a coaching institute that has been running since 2007. The site is a full admissions funnel: announcements, courses, faculty, results, gallery, batch-wise admissions and notices, with an enquiry CTA in the header of every page.",
    problem:
      "Parents shortlist a coaching class on two things: proof of results and proof of teachers. They then need to know which batch has space before they bother calling. Most academy sites bury all three.",
    solution:
      "The site makes evidence the navigation. Results, faculty and batch availability are first-class pages, and the admissions form sits next to live seat counts so a parent can act while they read. A persistent enquiry button follows every scroll, and an AI assistant answers course questions inline.",
    features: [
      "Announcement marquee in the header",
      "Statistics strip and academy story",
      "Course cards for Std 8th, 9th and 10th with level tags and subject chips",
      "Faculty grid with qualifications and bios",
      "Results and achievements timeline",
      "Filterable gallery",
      "Batch timings with seats-left indicators",
      "Admission enquiry form capturing student and parent details",
      "Searchable notices with category filters",
      "Contact page with map and enquiry form",
      "In-page AI assistant",
    ],
    stack: ["To be confirmed"],
    contribution: [
      "Structure and build of the multi-page admissions flow (screenshots reviewed; scope confirmed with client to be supplied)",
      "Notices filtering and batch availability presentation",
    ],
    status: "Built and captured.",
    result: "To be confirmed. No verified business metrics were supplied.",
    productionUrl: null,
    notes: [
      "Statistics and result figures shown in the screenshots belong to the academy and were not independently verified.",
    ],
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
      src: `${dir}/zipdrop/01-hero.png`,
      alt: "ZipDrop homepage with share and receive panels and a generated four-digit code",
      caption: "Share and receive panels side by side",
    },
    shots: [
      {
        src: `${dir}/zipdrop/02-receive.png`,
        alt: "Receive panel after entering a code, listing three received files with download, open-and-edit and forward actions",
        caption: "Retrieved files with per-file actions",
      },
      {
        src: `${dir}/zipdrop/03-editor.png`,
        alt: "In-browser document editor opened from ZipDrop with a page thumbnail rail and save, download and share controls",
        caption: "In-browser document editor",
      },
      {
        src: `${dir}/zipdrop/04-share-copy.png`,
        alt: "Share Edited Copy dialog generating a new four-digit code",
        caption: "Share an edited copy without overwriting the original",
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
      alt: "SkillLab student dashboard showing average score, tests done, batch rank, score trend and topic breakdown",
      caption: "Student dashboard with score trend and batch rank",
    },
    shots: [
      {
        src: `${dir}/skilllab/02-coding-lab.png`,
        alt: "Coding Lab page listing batch cards for C++, Java, Excel, Tally and Digital Marketing",
        caption: "Coding Lab grouped by batch",
      },
      {
        src: `${dir}/skilllab/03-problem-editor.png`,
        alt: "Coding problem editor with a C++ solution, description and test cases, and a failed test case result",
        caption: "Problem editor with test-case feedback",
      },
      {
        src: `${dir}/skilllab/04-admin-dashboard.png`,
        alt: "Admin Institute Dashboard with totals for students, batches and tests, plus best, weakest and overall batch averages",
        caption: "Admin dashboard with batch performance",
      },
      {
        src: `${dir}/skilllab/05-practice-sheets.png`,
        alt: "Practice Sheet Generator with sheet type options, batch configuration and a printable question preview",
        caption: "Practice sheet generator with printable preview",
      },
      {
        src: `${dir}/skilllab/06-create-test.png`,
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
};
