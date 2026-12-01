/**
 * Single source of truth for every public fact on the site.
 *
 * Evidence rule: everything exported here (except `needsConfirmation`) is backed by
 * `Resume_updated.pdf` (Arpit's latest résumé, including its embedded hyperlinks) or by the
 * master brief. Do not add metrics, awards, outcomes or links that are not documented there.
 */

export type Evidence = "resume" | "resume-link" | "brief";

export type Link = {
  label: string;
  href: string;
  /** Who owns the destination, e.g. a team repository rather than Arpit's own. */
  note?: string;
};

export const person = {
  name: "Arpit Agrawal",
  initials: "AR",
  location: "Dubai, UAE",
  /** Approximate public city coordinates, used as a design detail only. */
  coordinates: "25.20°N 55.27°E",
  email: "agrawa271@gmail.com",
  headline: "Building intelligent products at the intersection of AI, data & engineering.",
  headlineMarked: "intelligent products",
  intro:
    "I’m Arpit Agrawal — an AI & software engineering graduate pursuing a Master of Artificial Intelligence in Business at SP Jain School of Global Management, Dubai.",
  bio: "I enjoy turning complex problems into practical products — from evidence-aware AI workflows and research assistants to full-stack commerce experiences.",
  bioMarked: "evidence-aware AI workflows",
  focus: ["AI/ML", "data analytics", "web applications", "automation"],
  principle: "I lean towards systems that are useful, explainable and reliable.",
  links: {
    linkedin: "https://www.linkedin.com/in/arpit-agrawal-ai/",
    github: "https://github.com/ArpitAgrawal001",
    /** Served from /public. Note: the PDF itself contains Arpit's phone number. */
    resume: "/documents/arpit-agrawal-resume.pdf",
  },
  evidence: "resume" as Evidence,
} as const;

export type Experience = {
  company: string;
  role: string;
  period: string;
  location?: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    company: "Smilebots",
    role: "Frontend Developer Intern",
    period: "Dec 2025 – Jun 2026",
    points: [
      "Developed React.js frontend components using Material UI for a client-facing sports management platform.",
      "Implemented OCR-based inventory extraction using Tesseract.js and PDF.js to process uploaded images and PDFs.",
      "Integrated REST APIs to connect frontend components with backend services.",
    ],
  },
  {
    company: "Gesellschaft Formulae India Pvt. Ltd.",
    role: "Web Development Intern",
    period: "Jun 2024",
    location: "Raipur, India",
    points: [
      "Completed a web development internship, gaining practical exposure to web development and implementation workflows.",
    ],
  },
];

export type ProjectSlug = "partproof" | "sanad" | "kosa-ki-kala";

export type CaseStudy = {
  overview: string;
  problem: string;
  approach: string[];
  /** Readable workflow; every step names only documented components. */
  workflow: { step: string; detail: string }[];
  decisions: { title: string; body: string }[];
  contribution: string[];
  reflection: string;
};

export type Project = {
  slug: ProjectSlug;
  title: string;
  kicker: string;
  context: string;
  role: string;
  period?: string;
  status: string;
  summary: string;
  stack: string[];
  highlights: string[];
  links: Link[];
  /** Short one-line signal used on project cards. */
  signal: string;
  caseStudy: CaseStudy;
};

export const projects: Project[] = [
  {
    slug: "partproof",
    title: "PartProof",
    kicker: "AI listing assistant",
    context: "FutureMindz Hackathon · eBay case study",
    role: "Technical Lead",
    status: "Hackathon prototype · mock eBay export, no live eBay integration",
    summary:
      "An evidence-first assistant that turns auto-parts photos, spreadsheets and seller notes into structured, reviewable eBay-style listing drafts.",
    stack: ["FastAPI", "Streamlit", "SQLite", "LLM-assisted extraction"],
    highlights: [
      "Led technical development of the prototype.",
      "Built the FastAPI, Streamlit and SQLite workflows.",
      "Combined LLM-assisted extraction with deterministic product-data validation.",
    ],
    links: [
      {
        label: "Team repository",
        href: "https://github.com/Siddalleitao/Byte_Club-ebay",
        note: "Hosted by a teammate",
      },
    ],
    signal: "LLM proposes, rules validate",
    caseStudy: {
      overview:
        "PartProof is a hackathon prototype built for an eBay case study at the FutureMindz Hackathon. It takes the messy material a parts seller already has — photos, spreadsheets and notes — and turns it into structured listing drafts that a person can review before anything is published. The documented build exported to a mock eBay format; it was not connected to eBay.",
      problem:
        "Auto-parts listings depend on precise details, and those details are scattered across images, spreadsheets and free-text notes. A model that fills gaps confidently can produce a listing that looks complete but is wrong, so the draft has to show where each detail came from and what is still missing or conflicting.",
      approach: [
        "Let an LLM propose structured fields from the uploaded sources.",
        "Run deterministic validation rules over those proposals.",
        "Surface missing or conflicting product information instead of hiding it.",
        "Keep uncertain details visibly unverified in the reviewable draft.",
      ],
      workflow: [
        { step: "Sources", detail: "Auto-parts photos, spreadsheets and seller notes" },
        { step: "Extract", detail: "LLM-assisted extraction proposes listing fields" },
        { step: "Validate", detail: "Deterministic rules check the proposed product data" },
        { step: "Review", detail: "Streamlit interface over FastAPI and SQLite workflows" },
        { step: "Export", detail: "Reviewable eBay-style draft via a mock export" },
      ],
      decisions: [
        {
          title: "The LLM proposes; deterministic rules validate",
          body: "Extraction is probabilistic, so validation is not. Separating the two keeps the model useful for messy inputs while rules decide what counts as verified.",
        },
        {
          title: "Evidence over completeness",
          body: "Claims should be tied to evidence. A field without support stays marked as unverified rather than being filled in to make the draft look finished.",
        },
        {
          title: "A mock export, honestly labelled",
          body: "The prototype exported to a mock eBay-style format, keeping the demo focused on data quality rather than marketplace integration.",
        },
      ],
      contribution: [
        "Technical Lead for the team’s build.",
        "Built the core FastAPI, Streamlit and SQLite workflows.",
        "Combined LLM-assisted extraction with deterministic validation.",
      ],
      reflection:
        "PartProof shaped a principle I keep coming back to: an AI feature is only as trustworthy as its ability to show what it does not know. Designing for visible uncertainty made the output more useful, not less.",
    },
  },
  {
    slug: "sanad",
    title: "Sanad",
    kicker: "AI research assistant",
    context: "SP Jain AI Club Hackathon",
    role: "Collaborator",
    period: "2026",
    status: "Hackathon prototype",
    summary:
      "A research-assistant prototype for academic source discovery, claim tracing and citation verification.",
    stack: ["Crossref API", "OpenAlex API", "Quote-to-source verification"],
    highlights: [
      "Collaborated on an AI research assistant for source discovery, claim tracing and citation verification.",
      "Contributed to the Crossref and OpenAlex API integration.",
      "Contributed to quote-to-source verification, helping flag references that could not be verified.",
    ],
    links: [
      {
        label: "Team repository",
        href: "https://github.com/Wajidalishaik09/sanad",
        note: "Hosted by a teammate",
      },
    ],
    signal: "Source and citation checks",
    caseStudy: {
      overview:
        "Sanad is a research-assistant prototype built with a team at the SP Jain AI Club Hackathon in 2026. It helps with academic source discovery, tracing a claim back to its sources, and checking that citations hold up.",
      problem:
        "A citation can look legitimate and still point to a source that does not exist or does not contain the quoted text. Checking each reference by hand is slow, so unverifiable references are easy to miss.",
      approach: [
        "Look up references against open scholarly metadata from Crossref and OpenAlex.",
        "Compare quoted text against the sources it is attributed to.",
        "Flag references that cannot be verified rather than assuming they are fine.",
      ],
      workflow: [
        { step: "Claim", detail: "A statement or quote with its cited reference" },
        { step: "Lookup", detail: "Crossref and OpenAlex metadata lookups" },
        { step: "Trace", detail: "Quote-to-source verification against the reference" },
        { step: "Flag", detail: "References that cannot be verified are surfaced" },
      ],
      decisions: [
        {
          title: "Open scholarly data first",
          body: "Crossref and OpenAlex provide open metadata for academic works, giving the prototype a verifiable reference point outside the model.",
        },
        {
          title: "Unverified is a result, not a failure",
          body: "Surfacing a reference that cannot be verified is the useful outcome — it tells the researcher exactly where to look.",
        },
      ],
      contribution: [
        "Collaborated on the research assistant as a team contributor.",
        "Contributed to the Crossref and OpenAlex API integration.",
        "Contributed to quote-to-source verification.",
      ],
      reflection:
        "Sanad reinforced the same idea as PartProof from a different angle: research tools earn trust by checking against real sources and being clear about what they could not confirm.",
    },
  },
  {
    slug: "kosa-ki-kala",
    title: "Kosa Ki Kala",
    kicker: "E-commerce platform",
    context: "Personal project",
    role: "Builder",
    period: "2026 – present",
    status: "In active development",
    summary:
      "A full-stack storefront and admin for a handcrafted Kosa silk saree business.",
    stack: ["Next.js 16", "TypeScript", "Prisma", "PostgreSQL", "Cloudinary"],
    highlights: [
      "Admin authentication and protected routes.",
      "Product management for the catalogue.",
      "Database-backed storefront pages.",
      "Signed Cloudinary image uploads.",
    ],
    links: [
      {
        label: "Repository",
        href: "https://github.com/ArpitAgrawal001/kosa-ki-kala",
      },
    ],
    signal: "Full-stack commerce",
    caseStudy: {
      overview:
        "Kosa Ki Kala is a personal project in active development: a digital storefront for a handcrafted Kosa silk saree business, with an admin side for managing products.",
      problem:
        "A small handcrafted business needs a storefront it can keep up to date itself. That means a public catalogue backed by real data, and a protected admin area where products and images can be managed safely.",
      approach: [
        "Build the storefront and admin in one Next.js 16 and TypeScript codebase.",
        "Model products with Prisma on PostgreSQL so storefront pages read from the database.",
        "Protect admin routes behind authentication.",
        "Upload product images to Cloudinary with signed uploads.",
      ],
      workflow: [
        { step: "Admin", detail: "Authenticated admin with protected routes" },
        { step: "Manage", detail: "Product management with signed Cloudinary uploads" },
        { step: "Store", detail: "Prisma ORM on PostgreSQL" },
        { step: "Storefront", detail: "Database-backed storefront pages in Next.js 16" },
      ],
      decisions: [
        {
          title: "Signed uploads",
          body: "Image uploads are signed, so only the authenticated admin flow can write product media to Cloudinary.",
        },
        {
          title: "One typed codebase",
          body: "Next.js 16, TypeScript and Prisma keep the storefront, the admin and the data model in one place with shared types.",
        },
      ],
      contribution: [
        "Building the platform end to end as a personal project.",
        "Implemented admin authentication, protected routes and product management.",
        "Implemented database-backed storefront pages and signed Cloudinary uploads.",
      ],
      reflection:
        "Building for a real craft business keeps the work grounded: the admin has to be simple enough to use every day, and the storefront has to stay fast while the catalogue changes.",
    },
  },
];

export type SkillGroup = { id: string; label: string; short: string; skills: string[] };

/** Grouping and wording follow the résumé's Technical Skills section. */
export const skillGroups: SkillGroup[] = [
  {
    id: "programming",
    label: "Programming languages",
    short: "Languages",
    skills: ["Python", "C", "C++", "SQL", "JavaScript", "TypeScript"],
  },
  {
    id: "web",
    label: "Web development",
    short: "Web",
    skills: ["React.js", "Next.js", "Node.js", "Express.js", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    id: "ai",
    label: "AI/ML & analytics",
    short: "AI/ML",
    skills: [
      "Machine Learning",
      "Deep Learning",
      "NLP",
      "TensorFlow",
      "Pandas",
      "NumPy",
      "EDA",
      "Data Visualization",
    ],
  },
  {
    id: "databases",
    label: "Databases",
    short: "Data",
    skills: ["PostgreSQL", "MongoDB", "MySQL", "Prisma ORM"],
  },
  {
    id: "automation",
    label: "AI, OCR & automation",
    short: "OCR",
    skills: [
      "Tesseract.js",
      "PDF.js",
      "AI API Integration",
      "Prompt Engineering",
      "Workflow Automation",
    ],
  },
  {
    id: "tools",
    label: "Tools & fundamentals",
    short: "Tools",
    skills: [
      "Git",
      "GitHub",
      "VS Code",
      "PyCharm",
      "Jupyter Notebook",
      "Streamlit",
      "DSA",
      "OOP",
      "DBMS",
    ],
  },
];

export type Education = {
  school: string;
  credential: string;
  period: string;
  location: string;
  details?: string[];
};

export const education: Education[] = [
  {
    school: "SP Jain School of Global Management",
    credential: "Master of Artificial Intelligence in Business (MAIB)",
    period: "2026 – Present",
    location: "Dubai, UAE",
  },
  {
    school: "Shri Ramdeobaba College of Engineering and Management",
    credential: "B.Tech, Computer Science and Engineering (AI & ML)",
    period: "2022 – 2026",
    location: "Nagpur, India",
    details: ["CGPA 8.20/10", "Honors: Software Development"],
  },
  {
    school: "Manoharbhai Patel Military School",
    credential: "Higher Secondary Certificate (HSC)",
    period: "2022",
    location: "Gondia, Maharashtra",
    details: ["83.17%"],
  },
];

export type Certification = { issuer: string; title: string; href: string };

/** Credential URLs are the hyperlinks embedded in the résumé PDF. */
export const certifications: Certification[] = [
  {
    issuer: "JPMorgan Chase & Co.",
    title: "Software Engineering Job Simulation",
    href: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/Sj7temL583QAYpHXD/E6McHJDKsQYh79moz_Sj7temL583QAYpHXD_6925fde739725290f439ea04_1764113665213_completion_certificate.pdf",
  },
  {
    issuer: "Coursera",
    title: "Generative AI Engineering with LLMs",
    href: "https://www.coursera.org/account/accomplishments/specialization/certificate/L4EIIHF3QHRL",
  },
  {
    issuer: "edX",
    title: "Back-end Application Development with Node.js and Express",
    href: "https://courses.edx.org/certificates/fb903350507047c691336222ca500b9f",
  },
];

export type BeyondShape = "ball" | "cube" | "star" | "plane";

export type BeyondItem = {
  id: BeyondShape;
  title: string;
  label: string;
  body: string;
};

/** Chess is intentionally omitted at the owner's request. */
export const beyondCode: BeyondItem[] = [
  {
    id: "ball",
    title: "Roll Ball",
    label: "State-level player",
    body: "Competed at state level in Roll Ball, a fast team sport played on skates.",
  },
  {
    id: "star",
    title: "Military school graduate",
    label: "Discipline · resilience",
    body: "Graduated from Manoharbhai Patel Military School, where I developed discipline, resilience and leadership.",
  },
  {
    id: "cube",
    title: "Speedcubing",
    label: "Rubik’s Cube",
    body: "A Rubik’s Cube enthusiast — pattern recognition and practised algorithms, under a timer.",
  },
  {
    id: "plane",
    title: "Travelling",
    label: "Interest",
    body: "Travelling, now with Dubai as home base.",
  },
];

export const navItems = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "toolkit", label: "Toolkit" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

/**
 * Not rendered anywhere. Items from older résumés or conversations that need Arpit's
 * confirmation before they can be published.
 */
export const needsConfirmation = [
  "Data Operations Executive (education sector): employer, title, dates and scope unconfirmed.",
  "Business Development internship at Hiteshi Infotech and a 'Best Performer of the Month' award: year and wording unconfirmed.",
  "Paramount Infotech: role, dates and contribution unconfirmed.",
  "Archived projects: FlightBookingSystem (Spring Boot), Sportswear App (Expo, Firebase).",
  "Predictive Maintenance AI (printing press), SocialScan (Streamlit), food-delivery app: details unconfirmed.",
  "NetPractice Campus / NextPractice: concept only.",
  "Kosa Ki Kala: live URL and cart/checkout flows unconfirmed.",
  "Chess (state-level): on the résumé, removed from the site at the owner's request.",
] as const;
