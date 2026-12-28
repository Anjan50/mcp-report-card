import type { Check } from "../types.ts";

// Two adjacent uppercase words suggest emphasis rather than a single acronym.
// Exclude common technical names even when they appear side by side.
const ACRONYMS = new Set(["HTTP", "HTTPS", "JSON", "HTML", "YAML", "UUID", "ASCII"]);

function hasShouting(text: string): boolean {
  for (const [phrase] of text.matchAll(/\b[A-Z]{4,}(?:\s+[A-Z]{4,})+\b/g)) {
    const words = phrase.split(/\s+/);
    if (words.some((word, index) => index > 0 && !ACRONYMS.has(word) && !ACRONYMS.has(words[index - 1]!))) {
      return true;
    }
  }
  return false;
}

// Match imperative clauses, not advice such as "Do not always use this tool first."
const PUSHY_ORDER = /(?:^|[.!?;,:])\s*(?:please\s+)?always\s+(?:use|call)\s+this(?:\s+tool)?\s+first\b/i;

export const shouting: Check = {
  id: "shouting",
  title: "Descriptions do not shout",
  category: "Clarity",
  why: "Text in capitals or orders to always use a tool first can push the model towards one tool, even when another fits better.",
  run(server) {
    return server.tools
      .filter((tool) => hasShouting(tool.description ?? "") || PUSHY_ORDER.test(tool.description ?? ""))
      .map((tool) => ({
        severity: "low",
        tool: tool.name,
        message: "The description uses capitals for emphasis or insists that this tool be used first.",
        fix: "Write in normal sentence case and explain when the tool is useful, rather than ordering the model to use it first.",
      }));
  },
};
