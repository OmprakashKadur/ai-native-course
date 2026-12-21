export type LessonStatus = "done" | "current" | "upcoming";

export type Lesson = {
  number: number;
  slug: string;
  title: string;
  summary: string;
  status: LessonStatus;
};

export type Section = {
  title: string;
  lessons: Lesson[];
};

// The whole course outline. To publish a new lesson: add its content file in
// src/content/lessons/, register it in src/content/lessons/index.ts, and set
// its status here to "current" (and the previous one to "done").
export const sections: Section[] = [
  {
    title: "Foundations",
    lessons: [
      {
        number: 1,
        slug: "ai-ml-dl-genai",
        title: "AI vs ML vs DL vs GenAI",
        summary: "How the four terms nest inside each other.",
        status: "done",
      },
      {
        number: 2,
        slug: "neural-networks",
        title: "Neural networks",
        summary: "Neurons, weights, layers and activations.",
        status: "done",
      },
      {
        number: 3,
        slug: "training-vs-inference",
        title: "Training vs inference",
        summary: "Learning the weights vs using the weights.",
        status: "current",
      },
      {
        number: 4,
        slug: "loss-and-gradient-descent",
        title: "Loss functions & gradient descent",
        summary: "How a model measures its mistakes and fixes them.",
        status: "upcoming",
      },
      {
        number: 5,
        slug: "overfitting-and-generalization",
        title: "Overfitting & generalization",
        summary: "Train, validation and test sets.",
        status: "upcoming",
      },
    ],
  },
  {
    title: "How LLMs work",
    lessons: [
      {
        number: 6,
        slug: "tokens-and-embeddings",
        title: "Tokens & embeddings",
        summary: "Turning text into numbers a model can use.",
        status: "upcoming",
      },
      {
        number: 7,
        slug: "attention-and-transformers",
        title: "Attention & transformers",
        summary: "The architecture behind modern LLMs.",
        status: "upcoming",
      },
      {
        number: 8,
        slug: "next-token-prediction",
        title: "Next-token prediction & sampling",
        summary: "How an LLM writes, one token at a time.",
        status: "upcoming",
      },
      {
        number: 9,
        slug: "pretraining-finetuning-rlhf",
        title: "Pretraining, fine-tuning & RLHF",
        summary: "The stages that turn a model into an assistant.",
        status: "upcoming",
      },
    ],
  },
  {
    title: "Building with AI",
    lessons: [
      {
        number: 10,
        slug: "prompting-and-context",
        title: "Prompting & context windows",
        summary: "Getting reliable output from a model.",
        status: "upcoming",
      },
      {
        number: 11,
        slug: "rag",
        title: "Retrieval-augmented generation (RAG)",
        summary: "Giving a model your own knowledge.",
        status: "upcoming",
      },
      {
        number: 12,
        slug: "tools-and-agents",
        title: "Tool use & agents",
        summary: "Models that take actions.",
        status: "upcoming",
      },
      {
        number: 13,
        slug: "evaluating-ai-systems",
        title: "Evaluating AI systems",
        summary: "Knowing whether it actually works.",
        status: "upcoming",
      },
    ],
  },
];

export const allLessons: Lesson[] = sections.flatMap((s) => s.lessons);

export const publishedLessons = allLessons.filter((l) => l.status !== "upcoming");

export function getLesson(slug: string) {
  return allLessons.find((l) => l.slug === slug);
}

export function getNeighbours(slug: string) {
  const i = allLessons.findIndex((l) => l.slug === slug);
  return { prev: allLessons[i - 1], next: allLessons[i + 1] };
}
