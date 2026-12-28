import type { Check, Finding } from "../types.ts";

const VALID_NAME = /^[A-Za-z0-9_.-]{1,128}$/;
const VAGUE_NAMES = ["run", "do", "execute", "process", "handle", "tool", "action", "query", "get", "call"];

export const toolNames: Check = {
  id: "tool-names",
  title: "Tool names are clear",
  category: "Clarity",
  why: "A model chooses between tools partly by name, and some apps reject names that contain spaces or symbols.",
  run(server) {
    return server.tools.flatMap((tool): Finding[] => {
      if (!VALID_NAME.test(tool.name)) {
        return [{
          severity: "medium",
          tool: tool.name,
          message: "The name has characters some apps reject, or is longer than 128 characters.",
          fix: "Use only letters, numbers, underscores, hyphens and dots, for example \"search_orders\".",
        }];
      }
      if (VAGUE_NAMES.includes(tool.name.toLowerCase())) {
        return [{
          severity: "low",
          tool: tool.name,
          message: "The name is too general to tell what the tool does.",
          fix: "Use a verb and a noun, for example \"search_orders\" instead of \"query\".",
        }];
      }
      return [];
    });
  },
};
