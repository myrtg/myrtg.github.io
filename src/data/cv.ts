// Single source of truth for the site (src/components/Site.tsx) and the
// printable CV (src/pages/cv.astro). Edit here, then run `pnpm build && pnpm pdf`.
import type { MarkName } from "./marks";

export const profile = {
  name: "Mootaz Ben Farhat",
  role: "Full-stack and Cloud Engineer",
  headline: "Full-stack and cloud engineer for AI products.",
  // Second line of the name on the site.
  tagline: "Full-stack and cloud engineer",
  intro:
    "I ship products from first commit to production. React and Python on AWS, with AI features people rely on.",
  about: [
    "I am a software engineer in Tunis with a cloud computing degree from ESPRIT. I started on the infrastructure side, with serverless APIs, Terraform and deployment pipelines, and I now build the whole product: the interface, the API, the AI layer and the cloud it runs on.",
    "In 2026 I worked on a family of AI products, from a fashion design studio to regulatory intelligence and skin analysis, and delivered client projects on my own. I like work where I can own a feature end to end and check it in the real product before I call it done.",
  ],
  location: "Tunis, Tunisia",
  status: "Open to roles in the EU",
  focus: "Full stack, cloud, AI",
  since: "In production since 2024",
  email: "benfmootaz@gmail.com",
  phone: "+33 6 26 78 11 60",
  phoneHref: "+33626781160",
  linkedin: "https://linkedin.com/in/bfmootaz",
  linkedinLabel: "linkedin.com/in/bfmootaz",
  github: "https://github.com/myrtg",
  githubLabel: "github.com/myrtg",
  site: "https://myrtg.github.io",
  siteLabel: "myrtg.github.io",
  cvFile: "/Mootaz-Ben-Farhat-CV.pdf",
};

export type Figure = { value: string; label: string };

export const figures: Figure[] = [
  { value: "42,877", label: "past orders moved to Shopify for Oseana, each one exactly once" },
  { value: "10,000+", label: "people onboarded through the single sign-on I set up at TYM" },
  { value: "30%", label: "lower AWS running costs after TYM moved to serverless" },
  { value: "97.9%", label: "of required fields read correctly by Clarto on 96 test documents" },
];

export type Link = { href: string; label: string };

// One picture of a project. The first one is its cover.
export type Slide = { caption: string; src: string; alt: string };

export type Feature = {
  id: string;
  name: string;
  kind: string;
  period: string;
  summary: string;
  points: string[];
  stack: string[];
  image: string;
  imageAlt: string;
  slides: Slide[];
  // The first link is the one the preview opens.
  links: Link[];
};

// The four projects shown with a preview.
export const features: Feature[] = [
  {
    id: "kalone",
    name: "Kalone",
    kind: "AI design studio for fashion brands",
    period: "Dec 2025 - present",
    summary:
      "Kalone turns a sketch, a reference or a sentence into on-brand imagery, try-ons, tech packs and runway video. I wrote most of the platform and the infrastructure it runs on.",
    points: [
      "React and TypeScript app on a FastAPI backend with its own background job runner, deployed on AWS (ECS, DynamoDB, S3, CloudFront) from Terraform.",
      "Releases through GitHub Actions with short-lived cloud credentials, plus a test environment that redeploys on every push.",
      "Creative tools designers use daily: moodboards, 18-look collections, editorial pages, tech packs and a mockup lab where each garment on a model can be edited alone.",
      "Stripe billing with credits, an in-app support assistant checked by its own evaluation script, English and French interface.",
    ],
    stack: ["React", "TypeScript", "FastAPI", "AWS ECS", "DynamoDB", "Terraform", "Gemini", "Stripe"],
    image: "/work/kalone.webp",
    imageAlt: "The Kalone website, showing two fashion campaign images made with the platform",
    slides: [
      {
        caption: "Site",
        src: "/work/kalone.webp",
        alt: "The Kalone website, showing two fashion campaign images made with the platform",
      },
      {
        caption: "Studio",
        src: "/work/kalone-studio.webp",
        alt: "The Kalone studio home: a prompt box, three ways to start and four recent projects",
      },
      {
        caption: "Campaign kit",
        src: "/work/kalone-kit.webp",
        alt: "A finished campaign kit in Kalone: a seaside scene, a packshot and a back view of the same suit",
      },
    ],
    links: [{ href: "https://www.kalone.ai", label: "kalone.ai" }],
  },
  {
    id: "vistasy",
    name: "VISTASY",
    kind: "Skin analysis from one selfie",
    period: "Jan 2026 - present",
    summary:
      "A photo and a few questions give sixteen skin readings and a routine ranked by ingredients. One API serves the consumer app and a widget retailers embed.",
    points: [
      "Serverless stack on AWS Frankfurt, described in Terraform and released from GitHub Actions.",
      "Built the live demo station for the AWS Social Entrepreneur Accelerator in Cape Town in one night: guest sessions, consent per scan, photo deleted after scoring, results handed to the visitor's phone by QR code.",
      "Each score is the median of three independent readings, shown with how far they agree.",
    ],
    stack: ["AWS Lambda", "API Gateway", "Terraform", "Python", "React", "Android WebView"],
    image: "/work/vistasy.webp",
    imageAlt: "The VISTASY website, showing a skin scan on a phone and sample readings",
    slides: [
      {
        caption: "Site",
        src: "/work/vistasy.webp",
        alt: "The VISTASY website, showing a skin scan on a phone and sample readings",
      },
      {
        caption: "Results",
        src: "/work/vistasy-results.webp",
        alt: "VISTASY results on a phone: the scan with marked areas, and the actives the skin needs with their ranges",
      },
      {
        caption: "Product check",
        src: "/work/vistasy-check.webp",
        alt: "VISTASY checking a serum against the last scan, ingredient by ingredient",
      },
    ],
    links: [{ href: "https://www.vistasy.clinic", label: "vistasy.clinic" }],
  },
  {
    id: "sentinaly",
    name: "Sentinaly, Kanology, Auditology",
    kind: "AI workspaces for regulated work",
    period: "Jul 2026 - present",
    summary:
      "Three platforms on one architecture: regulatory affairs for life sciences, legal and compliance, and audit. Assistants answer from the client's own documents and hand back finished files.",
    points: [
      "Answers grounded in a private document vault, with embeddings built from the full text of each file.",
      "Word, PDF and PowerPoint deliverables generated inside the conversation, in the client's branding.",
      "Rolling history compaction so long conversations keep their context, and a model layer that can switch between Claude, Grok and Gemini.",
      "Phone layout and an interface in English, French and Arabic.",
    ],
    stack: ["FastAPI", "Next.js", "LangChain", "Pinecone", "Claude", "Gemini", "AWS"],
    image: "/work/sentinaly.webp",
    imageAlt: "The Sentinaly website, a regulatory intelligence platform for life sciences",
    slides: [
      {
        caption: "Sentinaly",
        src: "/work/sentinaly.webp",
        alt: "The Sentinaly website, a regulatory intelligence platform for life sciences",
      },
      {
        caption: "Kanology",
        src: "/work/sentinaly-kanology.webp",
        alt: "The Kanology website, a legal platform working across jurisdictions",
      },
      {
        caption: "Auditology",
        src: "/work/sentinaly-auditology.webp",
        alt: "The Auditology website, a platform for audit and finance teams",
      },
    ],
    links: [
      { href: "https://www.sentinaly.com", label: "sentinaly.com" },
      { href: "https://www.kanology.com", label: "kanology.com" },
      { href: "https://www.auditology.ai", label: "auditology.ai" },
    ],
  },
  {
    id: "oseana",
    name: "Oseana",
    kind: "Shopify migration and a custom delivery app",
    period: "Oct 2026 - present",
    summary:
      "I moved a Tunisian fashion accessories store from a local platform to Shopify and built the private app its team now uses to confirm, ship and collect every order.",
    points: [
      "Store live on Shopify since November 2026, with 581 old links redirected and structured data for search.",
      "Order app with a call queue for phone confirmation, carrier webhooks, the store's own driver with phone scanning, labels, returns and cash collection.",
      "Mobile PageSpeed raised from 64 to 94 by removing what blocked the first paint.",
      "Members club with tiers and referrals, five e-mail flows and cross-sell picks computed from order history.",
    ],
    stack: ["Shopify", "React Router", "Prisma", "Docker", "Klaviyo", "PostHog"],
    image: "/work/oseana.webp",
    imageAlt: "The Oseana storefront, showing a sunglasses campaign",
    slides: [
      {
        caption: "Store",
        src: "/work/oseana.webp",
        alt: "The Oseana storefront, showing a sunglasses campaign",
      },
      {
        caption: "Catalogue",
        src: "/work/oseana-shop.webp",
        alt: "The Oseana catalogue page on Shopify, with hats and their prices in dinars",
      },
    ],
    links: [{ href: "https://oseana.tn", label: "oseana.tn" }],
  },
];

export type Entry = {
  id: string;
  name: string;
  kind: string;
  period: string;
  text: string;
  stack: string[];
  link?: Link;
  slides: Slide[];
};

// Smaller projects: a shorter card each, with their own pictures.
export const moreWork: Entry[] = [
  {
    id: "wasl",
    name: "Wasl",
    kind: "Document platform for construction projects",
    period: "Aug - Oct 2026",
    text: "Sole engineer on a common data environment for architects and contractors in Morocco and Tunisia: document register with ISO 19650 states, approval circuits, a permission engine where a contractor sees exactly one lot, and 3D building models opened in the browser. Shaped by 17 rounds of feedback from practising architects and covered by 201 unit tests and 60 browser tests.",
    stack: ["Next.js", "PostgreSQL", "Drizzle", "S3", "Three.js", "Playwright"],
    link: { href: "https://www.waslplateforme.com", label: "waslplateforme.com" },
    slides: [
      {
        caption: "Site",
        src: "/work/wasl.webp",
        alt: "The Wasl website: every drawing has its revision, every approval its date, beside a line drawing of a building",
      },
      {
        caption: "Approval circuit",
        src: "/work/wasl-circuit.webp",
        alt: "Wasl showing a document moving through its approval circuit, reviewer by reviewer",
      },
    ],
  },
  {
    id: "clarto",
    name: "Clarto",
    kind: "Invoice extraction for accounting firms",
    period: "Oct - Nov 2026",
    text: "Reads supplier invoices and receipts in English, French and Arabic, shows each field on the page for review and exports ledger entries. Wrote the larger part of the first milestones in ten days, with a 96-document evaluation set that scored 97.9% on required fields and no wrong auto-approval. All data stays in one EU region.",
    stack: ["Python", "TypeScript", "Azure Document Intelligence", "Azure OpenAI", "Bicep"],
    link: { href: "https://www.clarto.net", label: "clarto.net" },
    slides: [
      {
        caption: "Site",
        src: "/work/clarto.webp",
        alt: "The Clarto website, in French, for service companies",
      },
    ],
  },
  {
    id: "bo",
    name: "Bazillion BO",
    kind: "Delivery workspace with an AI software factory",
    period: "Sep - Oct 2026",
    text: "Internal tool for tickets, sprints, documents and meetings. Each ticket is triaged by Claude against its repository, then a spec writer, a builder agent and four reviewers return a pull request for a person to merge.",
    stack: ["Next.js", "Cognito", "DynamoDB", "CloudFormation", "GitHub App", "Claude"],
    link: { href: "https://www.thebazilliongroup.com", label: "thebazilliongroup.com" },
    slides: [
      {
        caption: "Factory",
        src: "/work/bo-factory.webp",
        alt: "The factory queue in Bazillion BO: three changes waiting for a person to merge or approve, above the build pipeline",
      },
      {
        caption: "Board",
        src: "/work/bo-board.webp",
        alt: "The delivery board in Bazillion BO, with tickets in backlog, to do and in progress",
      },
    ],
  },
  {
    id: "voice",
    name: "Voice assistant for farmers",
    kind: "Consulting for an NGO in Somalia",
    period: "Nov 2026 - present",
    text: "Farmers report a crop disease by phone. The pipeline understands the Somali voice message, drafts advice from what agricultural officers answered before, waits for an officer to approve it and calls the farmer back. Tested against real reports and 414 past answers.",
    stack: ["Python", "Gemini", "Speech to text", "Text to speech", "IVR"],
    slides: [],
  },
];

export type Job = {
  company: string;
  role: string;
  period: string;
  place: string;
  context: string;
  points: string[];
  stack: string[];
  link?: string;
};

export const jobs: Job[] = [
  {
    company: "VISTASY and The Bazillion Group",
    role: "Cloud and Full-stack Engineer",
    period: "Jan 2026 - present",
    place: "Tunis, hybrid",
    context:
      "One small engineering team behind several AI products: VISTASY, Kalone, Sentinaly, Kanology, Auditology and Clarto.",
    points: [
      "Lead engineer on Kalone: more than 400 of roughly 500 commits across the app, the API and the Terraform.",
      "Run the cloud side of the products on AWS and Azure: infrastructure as code, pipelines without stored cloud keys, test environments, cost and access control.",
      "Build the AI features end to end: retrieval over private documents, file generation, agent pipelines, provider fallback and evaluation scripts that prove a change.",
      "Took VISTASY to the AWS Social Entrepreneur Accelerator in Cape Town with a live scan station built for the event.",
    ],
    stack: ["React", "Next.js", "TypeScript", "Python", "FastAPI", "AWS", "Azure", "Terraform", "LLM"],
    link: "https://www.vistasy.clinic",
  },
  {
    company: "Independent",
    role: "Consultant and freelance engineer",
    period: "2026 - present",
    place: "Tunis, remote",
    context: "Client work delivered alone, from the first call to production.",
    points: [
      "Oseana: Shopify migration and a custom order and delivery app, live since November 2026.",
      "Wasl: a document platform for construction projects, built with a group of architects.",
      "An NGO in Somalia: design and test of a voice assistant that answers farmers' crop disease reports.",
    ],
    stack: ["Shopify", "Next.js", "PostgreSQL", "Docker", "Gemini"],
  },
  {
    company: "TYM (Train Your Mind)",
    role: "DevOps and Cloud Engineer, part time",
    period: "Sep 2024 - Dec 2025",
    place: "Remote",
    context: "Employee engagement platform for organisations in MENA and Africa, shown at VivaTech 2025.",
    points: [
      "Moved the HR platform to a serverless stack on AWS (Lambda, API Gateway, DynamoDB, S3), which cut running costs by 30%.",
      "Grew the API to 99 Lambda functions documented in OpenAPI 3, with the infrastructure in AWS CDK and releases from GitHub Actions.",
      "Built the feedback system that turns employee suggestions into tasks, the Moments feature and the dashboards managers read.",
      "Set up single sign-on with Keycloak and onboarding for more than 10,000 users.",
    ],
    stack: ["Python", "Node.js", "AWS Lambda", "DynamoDB", "AWS CDK", "Keycloak", "GitHub Actions"],
    link: "https://www.linkedin.com/company/ty-m/",
  },
  {
    company: "FabSkill",
    role: "Backend Developer, internship",
    period: "Jul - Sep 2024",
    place: "Tunis",
    context: "All-in-one recruitment software.",
    points: [
      "Built the notification pipeline for interviews with scheduled sending and templates in several languages.",
      "Migrated push notifications to Firebase Cloud Messaging HTTP v1.",
      "Hosted the application on Scaleway with Virtualmin and added Prometheus and Grafana monitoring.",
    ],
    stack: ["PHP", "FastAPI", "PostgreSQL", "Redis", "Firebase", "Prometheus", "Grafana"],
    link: "https://fabskill.com",
  },
];

export const earlier = {
  period: "2020 - 2023",
  text: "Internships at DefensyLab (Django, security testing), Hooked Up (Angular, REST APIs, Jenkins), ACCENT Tunisia (Zabbix and Grafana monitoring for containers) and Tunisie Telecom (SQL database migration).",
};

export type Level = "Strong" | "Working" | "Familiar";
// `mark` names the technology's official logo in ./marks (from Simple Icons).
// Practices and tools without one in that set carry none.
export type Skill = { name: string; level: Level; mark?: MarkName };
export type SkillGroup = { title: string; items: Skill[] };

export const skills: SkillGroup[] = [
  {
    title: "Frontend",
    items: [
      { name: "React", level: "Strong", mark: "react" },
      { name: "TypeScript", level: "Strong", mark: "typescript" },
      { name: "Next.js", level: "Strong", mark: "nextdotjs" },
      { name: "Tailwind CSS", level: "Strong", mark: "tailwindcss" },
      { name: "Shopify apps and themes", level: "Working", mark: "shopify" },
      { name: "Motion", level: "Working" },
      { name: "Angular", level: "Familiar", mark: "angular" },
    ],
  },
  {
    title: "Backend",
    items: [
      { name: "Python", level: "Strong", mark: "python" },
      { name: "FastAPI", level: "Strong", mark: "fastapi" },
      { name: "Node.js", level: "Strong", mark: "nodedotjs" },
      { name: "DynamoDB", level: "Strong", mark: "amazondynamodb" },
      { name: "PostgreSQL", level: "Working", mark: "postgresql" },
      { name: "Drizzle", level: "Working", mark: "drizzle" },
      { name: "Prisma", level: "Working", mark: "prisma" },
      { name: "PHP", level: "Familiar", mark: "php" },
    ],
  },
  {
    title: "AI",
    items: [
      { name: "LLM features with Claude and Gemini", level: "Strong" },
      { name: "Retrieval over private documents", level: "Strong" },
      { name: "Agents and tool use", level: "Working" },
      { name: "Evaluation sets", level: "Working" },
      { name: "Document extraction", level: "Working" },
      { name: "Speech to text and text to speech", level: "Working" },
    ],
  },
  {
    title: "Cloud and DevOps",
    items: [
      { name: "AWS: Lambda, ECS, S3, CloudFront, Cognito", level: "Strong", mark: "amazonwebservices" },
      { name: "Terraform", level: "Strong", mark: "terraform" },
      { name: "Docker", level: "Strong", mark: "docker" },
      { name: "GitHub Actions", level: "Strong", mark: "githubactions" },
      { name: "Azure", level: "Working", mark: "microsoftazure" },
      { name: "AWS CDK and CloudFormation", level: "Working", mark: "amazonwebservices" },
      { name: "Kubernetes", level: "Working", mark: "kubernetes" },
      { name: "Prometheus", level: "Working", mark: "prometheus" },
      { name: "Grafana", level: "Working", mark: "grafana" },
      { name: "Ansible", level: "Working", mark: "ansible" },
      { name: "OpenStack", level: "Familiar", mark: "openstack" },
    ],
  },
];

export const education = [
  {
    school: "ESPRIT",
    degree: "Engineering degree in Computer Science, cloud computing track",
    period: "2022 - 2025",
    place: "Tunis",
    note: "Project: an on-demand OpenStack cloud on six nodes, automated with Ansible and monitored with Prometheus and Grafana.",
    link: "https://esprit.tn",
  },
  {
    school: "ISET'Com",
    degree: "Bachelor's degree in ICT Management",
    period: "2019 - 2022",
    place: "Tunis",
    note: "",
    link: "https://isetcom.tn",
  },
];

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "English", level: "Fluent, C2 (TOEIC)" },
  { name: "French", level: "B2 (TCF)" },
];
