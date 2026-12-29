import type { ComponentType } from "react";
import Walk01 from "./01-ai-ml-dl-genai";
import Walk02 from "./02-neural-networks";
import Walk03 from "./03-training-vs-inference";
import Walk04 from "./04-loss-and-gradient-descent";
import Walk05 from "./05-what-happens-when-you-type-a-url";

// slug -> animated walkthrough shown at the top of the lesson page.
export const walkthroughs: Record<string, ComponentType> = {
  "ai-ml-dl-genai": Walk01,
  "neural-networks": Walk02,
  "training-vs-inference": Walk03,
  "loss-and-gradient-descent": Walk04,
  "what-happens-when-you-type-a-url": Walk05,
};
