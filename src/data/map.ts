// What was used and what was learned across the projects, drawn as a map by
// src/components/MindMap.tsx. Every leaf names the projects it comes from, so the map
// can be read one project at a time. Keep each lesson to something a project showed.
import type { MarkName } from "./marks";

export const mapProjects = [
  { id: "kalone", name: "Kalone" },
  { id: "vistasy", name: "VISTASY" },
  { id: "sentinaly", name: "Sentinaly" },
  { id: "oseana", name: "Oseana" },
  { id: "wasl", name: "Wasl" },
  { id: "clarto", name: "Clarto" },
  { id: "bo", name: "Bazillion BO" },
  { id: "voice", name: "Voice assistant" },
  { id: "tym", name: "TYM" },
] as const;

export type ProjectId = (typeof mapProjects)[number]["id"];

export type LeafGlyph = "scan" | "search" | "mic" | "truck" | "call" | "mail";

export type BranchGlyph = "interface" | "data" | "ai" | "cloud" | "delivery" | "links";

/** Something used: a technology, with its logo where it has one. */
export type Twig = { label: string; mark?: MarkName; glyph?: LeafGlyph; in: ProjectId[] };

/** Something learned, and the projects that taught it. */
export type Lesson = { text: string; in: ProjectId[] };

export type Branch = {
  id: string;
  label: string;
  glyph: BranchGlyph;
  side: "left" | "right";
  used: Twig[];
  learned: Lesson[];
};

export const branches: Branch[] = [
  {
    id: "interface",
    label: "Interface",
    glyph: "interface",
    side: "left",
    used: [
      { label: "React", mark: "react", in: ["kalone", "vistasy", "sentinaly", "oseana", "wasl", "bo", "tym"] },
      { label: "TypeScript", mark: "typescript", in: ["kalone", "vistasy", "oseana", "wasl", "clarto", "bo"] },
      { label: "Next.js", mark: "nextdotjs", in: ["sentinaly", "wasl", "bo", "tym"] },
      { label: "Tailwind CSS", mark: "tailwindcss", in: ["kalone", "vistasy", "wasl", "clarto"] },
      { label: "Three.js", mark: "threedotjs", in: ["wasl"] },
      { label: "Shopify theme", mark: "shopify", in: ["oseana"] },
      { label: "Android shell", mark: "android", in: ["vistasy"] },
    ],
    learned: [
      { text: "One web app can also be the Android app and the widget a retailer embeds.", in: ["vistasy"] },
      { text: "Plan for several languages from the first screen. Arabic changes the whole layout.", in: ["sentinaly", "kalone"] },
    ],
  },
  {
    id: "data",
    label: "Backend",
    glyph: "data",
    side: "left",
    used: [
      { label: "Python", mark: "python", in: ["kalone", "vistasy", "sentinaly", "clarto", "voice", "tym"] },
      { label: "FastAPI", mark: "fastapi", in: ["kalone", "vistasy", "sentinaly", "clarto", "voice"] },
      { label: "Node.js", mark: "nodedotjs", in: ["oseana", "tym"] },
      { label: "PostgreSQL", mark: "postgresql", in: ["vistasy", "wasl", "clarto", "voice"] },
      { label: "DynamoDB", mark: "amazondynamodb", in: ["kalone", "bo", "tym"] },
      { label: "MongoDB", mark: "mongodb", in: ["sentinaly"] },
      { label: "Prisma", mark: "prisma", in: ["oseana"] },
      { label: "Drizzle", mark: "drizzle", in: ["wasl"] },
    ],
    learned: [
      { text: "Make an import safe to run twice. 42,877 orders moved, each one exactly once.", in: ["oseana"] },
      { text: "Permissions belong in one place. A contractor sees exactly one lot.", in: ["wasl"] },
    ],
  },
  {
    id: "ai",
    label: "AI",
    glyph: "ai",
    side: "left",
    used: [
      { label: "Claude", mark: "claude", in: ["sentinaly", "bo"] },
      { label: "Gemini", mark: "googlegemini", in: ["kalone", "vistasy", "sentinaly", "voice"] },
      { label: "Azure OpenAI", mark: "microsoftazure", in: ["clarto"] },
      { label: "Document Intelligence", glyph: "scan", in: ["clarto"] },
      { label: "LangChain", mark: "langchain", in: ["sentinaly"] },
      { label: "Pinecone", glyph: "search", in: ["sentinaly"] },
      { label: "Speech to text and back", glyph: "mic", in: ["voice"] },
    ],
    learned: [
      { text: "Score it on a fixed set of real documents before trusting it.", in: ["clarto"] },
      { text: "Ask three times and keep the median.", in: ["vistasy"] },
      { text: "A person approves before anything reaches people.", in: ["voice", "bo"] },
    ],
  },
  {
    id: "cloud",
    label: "Cloud",
    glyph: "cloud",
    side: "right",
    used: [
      { label: "AWS", mark: "amazonwebservices", in: ["kalone", "vistasy", "sentinaly", "wasl", "bo", "tym"] },
      { label: "S3", mark: "amazons3", in: ["kalone", "vistasy", "sentinaly", "wasl", "bo", "tym"] },
      { label: "ECS Fargate", mark: "awsfargate", in: ["kalone", "sentinaly", "wasl"] },
      { label: "Lambda", mark: "awslambda", in: ["vistasy", "tym"] },
      { label: "API Gateway", mark: "amazonapigateway", in: ["vistasy", "tym"] },
      { label: "Cognito", mark: "amazoncognito", in: ["bo"] },
      { label: "Azure", mark: "microsoftazure", in: ["clarto"] },
    ],
    learned: [
      { text: "Cost is a design choice. Going serverless cut one bill by 30%.", in: ["tym"] },
      { text: "Keep the data in the region the client needs.", in: ["sentinaly", "clarto"] },
    ],
  },
  {
    id: "delivery",
    label: "Delivery",
    glyph: "delivery",
    side: "right",
    used: [
      { label: "GitHub Actions", mark: "githubactions", in: ["kalone", "vistasy", "sentinaly", "wasl", "bo", "tym"] },
      { label: "Docker", mark: "docker", in: ["kalone", "sentinaly", "oseana", "wasl", "clarto", "voice"] },
      { label: "Terraform", mark: "terraform", in: ["kalone", "vistasy", "sentinaly"] },
      { label: "CDK and CloudFormation", mark: "amazonwebservices", in: ["bo", "tym"] },
      { label: "Bicep", mark: "microsoftazure", in: ["clarto"] },
      { label: "Playwright", mark: "playwright", in: ["wasl"] },
    ],
    learned: [
      { text: "No stored cloud keys. The pipeline borrows short-lived ones for each release.", in: ["kalone", "vistasy", "sentinaly", "wasl"] },
      { text: "Describe the whole environment in code, so it can be rebuilt from nothing.", in: ["kalone", "vistasy", "sentinaly", "clarto", "tym"] },
    ],
  },
  {
    id: "links",
    label: "Integrations",
    glyph: "links",
    side: "right",
    used: [
      { label: "Shopify", mark: "shopify", in: ["oseana"] },
      { label: "Stripe", mark: "stripe", in: ["kalone"] },
      { label: "Keycloak", mark: "keycloak", in: ["tym"] },
      { label: "GitHub App", mark: "github", in: ["bo"] },
      { label: "Carrier API", glyph: "truck", in: ["oseana"] },
      { label: "Phone line", glyph: "call", in: ["voice"] },
      { label: "E-mail and WhatsApp", glyph: "mail", in: ["clarto"] },
    ],
    learned: [
      { text: "Where people pay cash at the door, the order form matters more than the checkout.", in: ["oseana"] },
      { text: "A plain phone call reaches people an app never will.", in: ["voice"] },
    ],
  },
];
