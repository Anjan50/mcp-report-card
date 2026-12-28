import { listNames, paramsOf } from "../helpers.ts";
import type { Check } from "../types.ts";

export const inputDescriptions: Check = {
  id: "input-descriptions",
  title: "Every input is explained",
  category: "Clarity",
  why: "If an input is called \"id\" and nothing else is said, the model has to guess which id. Wrong guesses become failed calls.",
  run(server) {
    return server.tools.flatMap((tool) => {
      const unexplained = paramsOf(tool, true).filter(([, schema]) => typeof schema.description !== "string" || !schema.description.trim()).map(([name]) => name);
      if (unexplained.length === 0) return [];
      return [{
        severity: "medium" as const,
        tool: tool.name,
        message: `No description for ${listNames(unexplained)}.`,
        fix: "Give each input a description with the expected format and an example value.",
      }];
    });
  },
};
