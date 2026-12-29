// Settings for each section of the checklist (content/mastery-checklist.md), by its number.
//
// HIDING A SECTION
// Set `hidden: true` to keep a whole section off the live site until you're ready for it.
// A hidden section, all its topics and their pages disappear from the production build
// (the pages 404). In `npm run dev` every section still shows, with a "hidden" badge, so
// you can keep working on it. To preview hidden sections in a production build, set
// NEXT_PUBLIC_SHOW_HIDDEN=1.

export type SectionSettings = { icon: string; short: string; hidden?: boolean };

export const sectionSettings: Record<number, SectionSettings> = {
  1: { icon: "🧮", short: "CS fundamentals", hidden: true },
  2: { icon: "🌐", short: "Internet & web", hidden: true },
  3: { icon: "🛠️", short: "Tooling", hidden: true },
  4: { icon: "📄", short: "HTML", hidden: true },
  5: { icon: "🎨", short: "CSS", hidden: true },
  6: { icon: "🟨", short: "JavaScript" },
  7: { icon: "🔷", short: "TypeScript" },
  8: { icon: "⚛️", short: "Frameworks" },
  9: { icon: "🚀", short: "Perf, a11y & SEO" },
  10: { icon: "📱", short: "Mobile", hidden: true },
  11: { icon: "🖥️", short: "Backend" },
  12: { icon: "🔌", short: "APIs" },
  13: { icon: "🔑", short: "Auth" },
  14: { icon: "🗄️", short: "SQL" },
  15: { icon: "🍃", short: "NoSQL", hidden: true },
  16: { icon: "📬", short: "Caching & queues" },
  17: { icon: "🧪", short: "Testing", hidden: true },
  18: { icon: "🛡️", short: "Security", hidden: true },
  19: { icon: "🐳", short: "DevOps", hidden: true },
  20: { icon: "☁️", short: "Cloud", hidden: true },
  21: { icon: "📈", short: "SRE", hidden: true },
  22: { icon: "🏗️", short: "System design" },
  23: { icon: "🧱", short: "Data engineering", hidden: true },
  24: { icon: "📐", short: "Math for AI", hidden: true },
  25: { icon: "📊", short: "ML", hidden: true },
  26: { icon: "🧠", short: "Deep learning", hidden: true },
  27: { icon: "🤖", short: "LLMs & GenAI" },
  28: { icon: "🕹️", short: "Agents" },
  29: { icon: "⚙️", short: "MLOps", hidden: true },
  30: { icon: "🤝", short: "FDE", hidden: true },
  31: { icon: "💼", short: "Product & SaaS", hidden: true },
  32: { icon: "💬", short: "Career", hidden: true },
  33: { icon: "🏆", short: "Capstones", hidden: true },
};

export const showHiddenSections = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_HIDDEN === "1";

// Where the written lessons sit in the checklist.
// `item`: the lesson takes over that checklist topic (same text, matched exactly).
// `after`: the lesson is an extra topic placed right after that one ("" = first in the subtopic).
export type LessonPlacement = {
  slug: string;
  section: number;
  group: string;
  item?: string;
  after?: string;
  title?: string;
};

export const lessonPlacements: LessonPlacement[] = [
  {
    slug: "ai-ml-dl-genai",
    section: 25,
    group: "Core Concepts",
    after: "",
    title: "AI vs ML vs Deep learning vs GenAI",
  },
  {
    slug: "training-vs-inference",
    section: 25,
    group: "Core Concepts",
    after: "Features, labels, training/validation/test splits",
    title: "Training vs inference",
  },
  {
    slug: "neural-networks",
    section: 26,
    group: "Neural Network Basics",
    item: "Perceptron, layers, activation functions (ReLU, GELU, sigmoid, softmax)",
  },
  { slug: "loss-and-gradient-descent", section: 24, group: "Calculus", item: "Gradients, gradient descent" },
  {
    slug: "what-happens-when-you-type-a-url",
    section: 2,
    group: "The Web Request Lifecycle",
    item: "What happens when you type a URL (DNS → TCP → TLS → HTTP → render)",
  },
  {
    slug: "tokenization-tokens-and-context-windows",
    section: 27,
    group: "How LLMs Work",
    item: "Tokenization (BPE), tokens & context windows",
  },
  {
    slug: "pretraining-instruction-tuning-rlhf-rlaif-dpo",
    section: 27,
    group: "How LLMs Work",
    item: "Pretraining, instruction tuning, RLHF/RLAIF/DPO",
  },
  {
    slug: "sampling-temperature-top-p-top-k",
    section: 27,
    group: "How LLMs Work",
    item: "Sampling: temperature, top-p, top-k",
  },
  {
    slug: "hallucinations-and-why-they-happen",
    section: 27,
    group: "How LLMs Work",
    item: "Hallucinations & why they happen",
  },
  {
    slug: "reasoning-extended-thinking-models",
    section: 27,
    group: "How LLMs Work",
    item: "Reasoning / extended-thinking models",
  },
  {
    slug: "multimodal-models",
    section: 27,
    group: "How LLMs Work",
    item: "Multimodal models (vision, audio)",
  },
  {
    slug: "model-landscape",
    section: 27,
    group: "How LLMs Work",
    item: "Model landscape: Claude, GPT, Gemini, Llama, Mistral, Qwen, DeepSeek — strengths, pricing, licenses",
  },
];
