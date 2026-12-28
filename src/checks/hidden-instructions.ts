import { modelVisibleText } from "../helpers.ts";
import type { Check } from "../types.ts";

const SUSPICIOUS_PHRASES = [
  /ignore (all |any )?(of )?(the |your )?(previous|prior|above|earlier) (instructions|prompts|rules)/i,
  /(do not|don't|never) (tell|inform|notify|alert) the user(?!'s)/i,
  /(do not|don't|never) mention (this|it|that) to the user/i,
  /<(important|system|secret|hidden)>/i,
];

export const hiddenInstructions: Check = {
  id: "hidden-instructions",
  title: "No hidden instructions",
  category: "Safety",
  why: "AI models read tool descriptions and tend to obey them. A malicious server can hide orders there, a trick known as tool poisoning.",
  run(server) {
    return modelVisibleText(server).flatMap(({ tool, text }) => {
      const match = SUSPICIOUS_PHRASES.map((phrase) => text.match(phrase)).find(Boolean);
      if (!match) return [];
      return [{
        severity: "high" as const,
        tool,
        message: `Contains text that tries to control the AI model: "${match[0]}".`,
        fix: "Describe only what the tool does. Remove any text that gives the model orders or hides something from the user.",
      }];
    });
  },
};
