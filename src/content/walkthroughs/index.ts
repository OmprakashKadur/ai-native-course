import type { ComponentType } from "react";
import Walk01 from "./01-ai-ml-dl-genai";
import Walk02 from "./02-neural-networks";
import Walk03 from "./03-training-vs-inference";
import Walk04 from "./04-loss-and-gradient-descent";
import Walk05 from "./05-what-happens-when-you-type-a-url";
import Walk06 from "./06-tokenization-tokens-and-context-windows";
import Walk07 from "./07-pretraining-instruction-tuning-rlhf";
import Walk08 from "./08-sampling-temperature-top-p-top-k";
import Walk09 from "./09-hallucinations-and-why-they-happen";
import Walk10 from "./10-reasoning-extended-thinking-models";
import Walk11 from "./11-multimodal-models";
import Walk12 from "./12-model-landscape";

// slug -> animated walkthrough shown at the top of the lesson page.
export const walkthroughs: Record<string, ComponentType> = {
  "ai-ml-dl-genai": Walk01,
  "neural-networks": Walk02,
  "training-vs-inference": Walk03,
  "loss-and-gradient-descent": Walk04,
  "what-happens-when-you-type-a-url": Walk05,
  "tokenization-tokens-and-context-windows": Walk06,
  "pretraining-instruction-tuning-rlhf-rlaif-dpo": Walk07,
  "sampling-temperature-top-p-top-k": Walk08,
  "hallucinations-and-why-they-happen": Walk09,
  "reasoning-extended-thinking-models": Walk10,
  "multimodal-models": Walk11,
  "model-landscape": Walk12,
};
