import type { Check, Finding } from "../types.ts";

export const toolDescriptions: Check = {
  id: "tool-descriptions",
  title: "Every tool explains itself",
  category: "Clarity",
  why: "The description is how an AI model decides which tool to use. Without a good one it has to guess from the name.",
  run(server) {
    return server.tools.flatMap((tool): Finding[] => {
      const wordCount = (tool.description ?? "").split(/\s+/).filter(Boolean).length;
      if (wordCount === 0) {
        return [{
          severity: "medium",
          tool: tool.name,
          message: "Has no description.",
          fix: "Add one or two sentences: what the tool does, when to use it, and what it returns.",
        }];
      }
      if (wordCount < 4) {
        return [{
          severity: "low",
          tool: tool.name,
          message: `The description is only ${wordCount} word${wordCount === 1 ? "" : "s"} long.`,
          fix: "Say when to use the tool and what it returns, not just what it is called.",
        }];
      }
      return [];
    });
  },
};
