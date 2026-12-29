import type { ComponentType } from "react";
import Lesson01 from "./01-ai-ml-dl-genai";
import Lesson02 from "./02-neural-networks";
import Lesson03 from "./03-training-vs-inference";
import Lesson04 from "./04-loss-and-gradient-descent";
import Lesson05 from "./05-what-happens-when-you-type-a-url";
import Lesson06 from "./06-tokenization-tokens-and-context-windows";
import Lesson07 from "./07-pretraining-instruction-tuning-rlhf";
import Lesson08 from "./08-sampling-temperature-top-p-top-k";
import Lesson09 from "./09-hallucinations-and-why-they-happen";
import Lesson10 from "./10-reasoning-extended-thinking-models";
import Lesson11 from "./11-multimodal-models";
import Lesson12 from "./12-model-landscape";

// slug -> page content. Slugs must match lessonPlacements in src/lib/sections.ts.
export const lessonContent: Record<string, ComponentType> = {
  "ai-ml-dl-genai": Lesson01,
  "neural-networks": Lesson02,
  "training-vs-inference": Lesson03,
  "loss-and-gradient-descent": Lesson04,
  "what-happens-when-you-type-a-url": Lesson05,
  "tokenization-tokens-and-context-windows": Lesson06,
  "pretraining-instruction-tuning-rlhf-rlaif-dpo": Lesson07,
  "sampling-temperature-top-p-top-k": Lesson08,
  "hallucinations-and-why-they-happen": Lesson09,
  "reasoning-extended-thinking-models": Lesson10,
  "multimodal-models": Lesson11,
  "model-landscape": Lesson12,
};
