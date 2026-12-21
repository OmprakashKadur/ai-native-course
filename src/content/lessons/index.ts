import type { ComponentType } from "react";
import Lesson01 from "./01-ai-ml-dl-genai";
import Lesson02 from "./02-neural-networks";
import Lesson03 from "./03-training-vs-inference";

// slug -> page content. Slugs must match src/lib/lessons.ts.
export const lessonContent: Record<string, ComponentType> = {
  "ai-ml-dl-genai": Lesson01,
  "neural-networks": Lesson02,
  "training-vs-inference": Lesson03,
};
