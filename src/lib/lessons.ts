// The full course roadmap, split into tracks. Order here = order in the sidebar.
// The AI engineering track is listed below; the other skill tracks (Python,
// Backend, Frontend, Databases, DevOps, Security, System design, Career) are in
// src/lib/tracks-data.ts.
// To publish a concept: write its content in src/content/lessons/, register it in
// src/content/lessons/index.ts, and add its slug to PUBLISHED below.
// Every other concept shows a "coming soon" page.
//
// Read / unread progress is NOT stored here: each visitor's own checkmarks
// live in their browser's localStorage (see src/lib/progress.ts).

import { otherTracks } from "./tracks-data";

export const PUBLISHED = new Set(["ai-ml-dl-genai", "neural-networks", "training-vs-inference", "loss-and-gradient-descent"]);

export type Level = "Basic" | "Intermediate" | "Advanced" | "Any time";

export const levelColor: Record<Level, string> = {
  Basic: "bg-emerald-500",
  Intermediate: "bg-sky-500",
  Advanced: "bg-fuchsia-500",
  "Any time": "bg-amber-500",
};

export type Lesson = {
  track: string;
  number: number;
  level: Level;
  module: string;
  title: string;
  slug: string;
  summary: string;
  published: boolean;
};

function l(number: number, level: Level, module: string, title: string, slug: string, summary: string): Lesson {
  return { track: "ai", number, level, module, title, slug, summary, published: PUBLISHED.has(slug) };
}

const aiLessons: Lesson[] = [
  l(1, "Basic", "AI foundations", "AI vs ML vs Deep learning vs GenAI", "ai-ml-dl-genai", "How these fields nest inside each other and what each one does"),
  l(2, "Basic", "AI foundations", "Neural networks", "neural-networks", "Neurons, weights and layers, and how a network turns inputs into outputs"),
  l(3, "Basic", "AI foundations", "Training vs inference", "training-vs-inference", "Learning the weights vs using the trained model to answer"),
  l(4, "Basic", "AI foundations", "Loss & gradient descent", "loss-and-gradient-descent", "How a model measures its mistakes and slowly corrects them (intuition, no heavy math)"),
  l(5, "Basic", "AI foundations", "Overfitting & generalization", "overfitting-and-generalization", "Memorizing training data vs working well on new data"),
  l(6, "Basic", "AI foundations", "Train / validation / test data", "train-validation-test-data", "Why data is split, and how models are fairly evaluated"),
  l(7, "Basic", "LLM basics", "What an LLM is", "what-an-llm-is", "A model trained to predict the next token on huge amounts of text"),
  l(8, "Basic", "LLM basics", "Tokens & tokenization", "tokens-and-tokenization", "How text is split into tokens, and why tokens drive cost and limits"),
  l(9, "Basic", "LLM basics", "Context window", "context-window", "How much text the model can see at once, and what happens at the limit"),
  l(10, "Basic", "LLM basics", "Transformer architecture", "transformer-architecture", "The design behind modern LLMs, at a high level"),
  l(11, "Basic", "LLM basics", "Attention", "attention", "How the model decides which earlier words matter for the next one"),
  l(12, "Basic", "LLM basics", "Pretraining, fine-tuning, instruction tuning", "pretraining-fine-tuning-instruction-tuning", "The stages that turn raw text prediction into a helpful assistant"),
  l(13, "Basic", "LLM basics", "RLHF & preference tuning", "rlhf-and-preference-tuning", "Training models on feedback about which answers are better"),
  l(14, "Basic", "LLM basics", "Sampling: temperature, top-p", "sampling-temperature-top-p", "Settings that control how random or focused the output is"),
  l(15, "Basic", "LLM basics", "Hallucinations", "hallucinations", "Why models state false things confidently, and how to reduce it"),
  l(16, "Basic", "LLM basics", "Model landscape", "model-landscape", "Closed models (Claude, GPT, Gemini) vs open-weight (Llama, Qwen, Mistral, DeepSeek)"),
  l(17, "Basic", "LLM basics", "Model size, cost & latency", "model-size-cost-and-latency", "Trade-offs between big smart models and small, fast, cheap ones"),
  l(18, "Basic", "LLM basics", "Multimodal models", "multimodal-models", "Models that read images, PDFs, audio and video"),
  l(19, "Basic", "LLM basics", "Reasoning / thinking models", "reasoning-thinking-models", "Models that think step by step before answering, and when that helps"),
  l(20, "Intermediate", "Using LLMs", "LLM APIs: messages & roles", "llm-apis-messages-and-roles", "System, user and assistant messages; how an API call is structured"),
  l(21, "Intermediate", "Using LLMs", "Prompt engineering basics", "prompt-engineering-basics", "Clear instructions, role, format and constraints"),
  l(22, "Intermediate", "Using LLMs", "Few-shot examples", "few-shot-examples", "Showing examples in the prompt to steer the output"),
  l(23, "Intermediate", "Using LLMs", "Chain of thought", "chain-of-thought", "Asking the model to reason step by step"),
  l(24, "Intermediate", "Using LLMs", "Structured outputs", "structured-outputs", "Getting reliable JSON that matches a schema"),
  l(25, "Intermediate", "Using LLMs", "Context engineering", "context-engineering", "Choosing what information goes into the context, and in what order"),
  l(26, "Intermediate", "Using LLMs", "Streaming", "streaming", "Showing output token by token for a faster-feeling UI"),
  l(27, "Intermediate", "Using LLMs", "Token pricing math", "token-pricing-math", "Estimating input/output token costs per request and per user"),
  l(28, "Intermediate", "Using LLMs", "Rate limits, retries & errors", "rate-limits-retries-and-errors", "Handling failures, backoff and timeouts in production code"),
  l(29, "Intermediate", "Using LLMs", "Prompt caching", "prompt-caching", "Reusing repeated context to cut cost and latency"),
  l(30, "Intermediate", "Using LLMs", "Batch processing", "batch-processing", "Running large jobs cheaply when you don't need instant answers"),
  l(31, "Intermediate", "Using LLMs", "Prompt injection & security", "prompt-injection-and-security", "How malicious text hijacks a model, and how to defend against it"),
  l(32, "Intermediate", "Embeddings & retrieval", "Embeddings", "embeddings", "Turning text into vectors that capture meaning"),
  l(33, "Intermediate", "Embeddings & retrieval", "Similarity search", "similarity-search", "Cosine similarity and dot product: finding close meanings"),
  l(34, "Intermediate", "Embeddings & retrieval", "Vector databases", "vector-databases", "pgvector, Pinecone, Qdrant and others: storing and searching embeddings"),
  l(35, "Intermediate", "Embeddings & retrieval", "Document parsing", "document-parsing", "Getting clean text out of PDFs, tables and scans (OCR)"),
  l(36, "Intermediate", "Embeddings & retrieval", "Chunking strategies", "chunking-strategies", "Splitting documents so each piece is meaningful and findable"),
  l(37, "Intermediate", "Embeddings & retrieval", "Metadata & filtering", "metadata-and-filtering", "Narrowing search by date, client, document type and so on"),
  l(38, "Intermediate", "Embeddings & retrieval", "Keyword search (BM25)", "keyword-search-bm25", "Classic exact-term search, strong for names, codes and numbers"),
  l(39, "Intermediate", "Embeddings & retrieval", "Hybrid search", "hybrid-search", "Combining keyword and vector search (e.g. Reciprocal Rank Fusion)"),
  l(40, "Intermediate", "Embeddings & retrieval", "Reranking", "reranking", "Re-sorting retrieved results with a smarter model for relevance"),
  l(41, "Intermediate", "Embeddings & retrieval", "Query rewriting & expansion", "query-rewriting-and-expansion", "Improving vague user questions before searching (incl. HyDE)"),
  l(42, "Intermediate", "Embeddings & retrieval", "Contextual retrieval", "contextual-retrieval", "Adding document context to each chunk so it's found correctly"),
  l(43, "Intermediate", "Embeddings & retrieval", "RAG pipeline end to end", "rag-pipeline-end-to-end", "Ingest → index → retrieve → generate → cite"),
  l(44, "Intermediate", "Embeddings & retrieval", "Citations & grounding", "citations-and-grounding", "Making answers point to their sources so they can be verified"),
  l(45, "Intermediate", "Embeddings & retrieval", "Long context vs RAG", "long-context-vs-rag", "When to paste everything in vs retrieve only the relevant pieces"),
  l(46, "Intermediate", "Embeddings & retrieval", "GraphRAG & knowledge graphs", "graphrag-and-knowledge-graphs", "Retrieval using relationships between entities"),
  l(47, "Intermediate", "Embeddings & retrieval", "Agentic RAG", "agentic-rag", "An agent that decides what to search, and searches again if needed"),
  l(48, "Intermediate", "Agents & tools", "Tool use / function calling", "tool-use-function-calling", "Letting the model call your functions and APIs"),
  l(49, "Intermediate", "Agents & tools", "The agent loop", "the-agent-loop", "Think → act → observe → repeat until the task is done"),
  l(50, "Intermediate", "Agents & tools", "Workflows vs agents", "workflows-vs-agents", "Fixed pipelines vs model-driven decisions, and when to use which"),
  l(51, "Intermediate", "Agents & tools", "Planning & task decomposition", "planning-and-task-decomposition", "Breaking big tasks into smaller steps"),
  l(52, "Intermediate", "Agents & tools", "Memory", "memory", "Short-term (context) vs long-term (stored) memory for agents"),
  l(53, "Intermediate", "Agents & tools", "MCP (Model Context Protocol)", "mcp-model-context-protocol", "A standard way to connect models to tools and data sources"),
  l(54, "Intermediate", "Agents & tools", "Multi-agent systems", "multi-agent-systems", "Several specialized agents working together"),
  l(55, "Intermediate", "Agents & tools", "Computer & browser use", "computer-and-browser-use", "Agents that operate screens and websites: clicking and typing"),
  l(56, "Intermediate", "Agents & tools", "Human-in-the-loop", "human-in-the-loop", "Approval steps before risky or irreversible actions"),
  l(57, "Intermediate", "Agents & tools", "Agent failure modes & guardrails", "agent-failure-modes-and-guardrails", "Loops, wrong tools, runaway costs, and how to contain them"),
  l(58, "Advanced", "Quality & production", "Evals: why and what", "evals-why-and-what", "Systematically measuring whether AI output is correct"),
  l(59, "Advanced", "Quality & production", "Building eval datasets", "building-eval-datasets", "Collecting real test cases with expected answers"),
  l(60, "Advanced", "Quality & production", "LLM-as-judge", "llm-as-judge", "Using a model to grade outputs, and its pitfalls"),
  l(61, "Advanced", "Quality & production", "Retrieval metrics", "retrieval-metrics", "Recall@k, precision, MRR and faithfulness"),
  l(62, "Advanced", "Quality & production", "Observability & tracing", "observability-and-tracing", "Logging every prompt, tool call and cost (e.g. Langfuse)"),
  l(63, "Advanced", "Quality & production", "Output validation & guardrails", "output-validation-and-guardrails", "Checking outputs before they reach users"),
  l(64, "Advanced", "Quality & production", "Latency optimization", "latency-optimization", "Making AI features feel fast"),
  l(65, "Advanced", "Quality & production", "Cost optimization & model routing", "cost-optimization-and-model-routing", "Sending easy tasks to cheap models and hard ones to strong models"),
  l(66, "Advanced", "Quality & production", "Data privacy & compliance", "data-privacy-and-compliance", "PII handling, India's DPDP Act, keeping client data safe"),
  l(67, "Advanced", "Quality & production", "Deploying & scaling AI apps", "deploying-and-scaling-ai-apps", "Queues, background jobs, serverless and scaling"),
  l(68, "Advanced", "Quality & production", "Versioning prompts & models", "versioning-prompts-and-models", "Changing prompts or models safely without breaking things"),
  l(69, "Advanced", "Model customization", "Fine-tuning vs RAG vs prompting", "fine-tuning-vs-rag-vs-prompting", "Choosing the right approach for the problem"),
  l(70, "Advanced", "Model customization", "LoRA & QLoRA", "lora-and-qlora", "Cheap fine-tuning by training small adapter layers"),
  l(71, "Advanced", "Model customization", "Quantization", "quantization", "Shrinking models to 8/4-bit so they run on smaller hardware"),
  l(72, "Advanced", "Model customization", "Running local models", "running-local-models", "Ollama, llama.cpp and MLX on a Mac"),
  l(73, "Advanced", "Model customization", "Synthetic data generation", "synthetic-data-generation", "Using models to create training and eval data"),
  l(74, "Advanced", "Model customization", "Distillation", "distillation", "Teaching a small model to copy a big one"),
  l(75, "Advanced", "Model customization", "Training a tiny LLM from scratch", "training-a-tiny-llm-from-scratch", "nanoGPT-style project to understand training end to end"),
  l(76, "Advanced", "Model customization", "Inference serving", "inference-serving", "vLLM, KV cache and batching: how models are served at scale"),
  l(77, "Advanced", "Model customization", "Mixture of experts", "mixture-of-experts", "An architecture that uses only part of the model for each token"),
  l(78, "Advanced", "Model customization", "Speculative decoding", "speculative-decoding", "Speeding up generation with a small draft model"),
  l(79, "Any time", "AI product & business", "Finding expensive problems", "finding-expensive-problems", "Spotting pains that cost money, time or penalties"),
  l(80, "Any time", "AI product & business", "Customer discovery interviews", "customer-discovery-interviews", "Asking about real past behavior, not hypotheticals"),
  l(81, "Any time", "AI product & business", "AI-native product design", "ai-native-product-design", "Products where the AI does the work, not just assists"),
  l(82, "Any time", "AI product & business", "UX for AI", "ux-for-ai", "Showing uncertainty, letting users review, building trust"),
  l(83, "Any time", "AI product & business", "Pricing AI products", "pricing-ai-products", "Per seat vs usage-based vs outcome-based pricing"),
  l(84, "Any time", "AI product & business", "Unit economics with token costs", "unit-economics-with-token-costs", "Making sure each customer is profitable after AI costs"),
  l(85, "Any time", "AI product & business", "Moats", "moats", "Proprietary data, workflow lock-in and domain depth"),
  l(86, "Any time", "AI product & business", "First 10 customers", "first-10-customers", "Selling before scaling"),
  l(87, "Any time", "AI product & business", "Build vs buy", "build-vs-buy", "When to use APIs and frameworks vs building your own"),
  l(88, "Any time", "AI product & business", "Staying current", "staying-current", "Papers, changelogs, and trying new tools every week"),
];

export type ModuleGroup = { name: string; lessons: Lesson[] };
export type LevelGroup = { level: Level; modules: ModuleGroup[] };

export type Track = {
  id: string;
  name: string;
  short: string;
  icon: string;
  tagline: string;
  lessons: Lesson[];
  levels: LevelGroup[];
};

// Level -> module -> lessons, keeping roadmap order.
function groupByLevel(lessons: Lesson[]): LevelGroup[] {
  return lessons.reduce<LevelGroup[]>((acc, lesson) => {
    let level = acc.find((g) => g.level === lesson.level);
    if (!level) acc.push((level = { level: lesson.level, modules: [] }));
    let mod = level.modules.find((m) => m.name === lesson.module);
    if (!mod) level.modules.push((mod = { name: lesson.module, lessons: [] }));
    mod.lessons.push(lesson);
    return acc;
  }, []);
}

function kebab(title: string) {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeTrack(t: Omit<Track, "levels">): Track {
  return { ...t, levels: groupByLevel(t.lessons) };
}

export const tracks: Track[] = [
  makeTrack({
    id: "ai",
    name: "AI engineering",
    short: "AI",
    icon: "🤖",
    tagline: "From what a neural network is to building, evaluating and shipping LLM apps and agents",
    lessons: aiLessons,
  }),
  ...otherTracks.map(({ topics, ...spec }) =>
    makeTrack({
      ...spec,
      lessons: topics.map(([level, module, title, summary], i) => {
        const slug = kebab(title);
        return { track: spec.id, number: i + 1, level, module, title, slug, summary, published: PUBLISHED.has(slug) };
      }),
    }),
  ),
];

export const allLessons: Lesson[] = tracks.flatMap((t) => t.lessons);

// Every lesson lives at /lessons/<slug>, so slugs must be unique across tracks.
{
  const seen = new Set<string>();
  for (const lesson of allLessons) {
    if (seen.has(lesson.slug)) throw new Error(`Duplicate lesson slug: ${lesson.slug}`);
    seen.add(lesson.slug);
  }
}

export const publishedLessons = allLessons.filter((l) => l.published);

export function getTrack(id: string) {
  return tracks.find((t) => t.id === id) ?? tracks[0];
}

export function getLesson(slug: string) {
  return allLessons.find((l) => l.slug === slug);
}

// Previous / next stay inside the lesson's own track.
export function getNeighbours(slug: string) {
  const lesson = getLesson(slug);
  const list = lesson ? getTrack(lesson.track).lessons : [];
  const i = list.findIndex((l) => l.slug === slug);
  return { prev: list[i - 1], next: list[i + 1] };
}
