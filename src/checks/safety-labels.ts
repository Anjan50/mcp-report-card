import { wordsIn } from "../helpers.ts";
import type { Check, Finding } from "../types.ts";

const DESTRUCTIVE_WORDS = ["delete", "drop", "destroy", "purge", "wipe", "truncate", "erase"];

export const safetyLabels: Check = {
  id: "safety-labels",
  title: "Tools say whether they change things",
  category: "Safety",
  why: "Apps use the readOnlyHint and destructiveHint labels to decide when to ask you before running a tool. Wrong labels can let a delete run without a question.",
  run(server) {
    return server.tools.flatMap((tool): Finding[] => {
      const { readOnlyHint, destructiveHint } = tool.annotations ?? {};
      const destructiveWord = wordsIn(tool.name).find((word) => DESTRUCTIVE_WORDS.includes(word));

      if (destructiveWord && readOnlyHint === true) {
        return [{
          severity: "high",
          tool: tool.name,
          message: `The name says "${destructiveWord}", but the tool is labelled read-only.`,
          fix: "Set annotations.readOnlyHint to false and annotations.destructiveHint to true.",
        }];
      }
      if (destructiveWord && destructiveHint === false) {
        return [{
          severity: "medium",
          tool: tool.name,
          message: `The name says "${destructiveWord}", but the tool is labelled as not destructive.`,
          fix: "Set annotations.destructiveHint to true, or rename the tool if it really is harmless.",
        }];
      }
      if (readOnlyHint === undefined && destructiveHint === undefined) {
        return [{
          severity: "low",
          tool: tool.name,
          message: "Does not say whether it only reads data or also changes it.",
          fix: "Add annotations: { readOnlyHint: true } if it only reads, or { destructiveHint: true } if it can delete or overwrite.",
        }];
      }
      return [];
    });
  },
};
