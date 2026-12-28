import { estimateTokens } from "../helpers.ts";
import type { Check, Finding, Tool } from "../types.ts";

const SERVER_LIMIT = 10_000;
const TOOL_LIMIT = 1_500;

export const contextSize: Check = {
  id: "context-size",
  title: "Leaves room for the conversation",
  category: "Efficiency",
  why: "Many apps load every tool definition into the model's memory. Large definitions cost money and leave less space for your work.",
  run(server) {
    const findings: Finding[] = [];
    const total = estimateTokens(server.tools.map(partsForModel));
    if (total > SERVER_LIMIT) {
      findings.push({
        severity: "medium",
        message: `Tool definitions use about ${total.toLocaleString("en-US")} tokens.`,
        fix: `Aim for under ${SERVER_LIMIT.toLocaleString("en-US")}. Merge similar tools, or split the server in two.`,
      });
    }
    for (const tool of server.tools) {
      const tokens = estimateTokens(partsForModel(tool));
      if (tokens > TOOL_LIMIT) {
        findings.push({
          severity: "low",
          tool: tool.name,
          message: `This one definition uses about ${tokens.toLocaleString("en-US")} tokens.`,
          fix: "Shorten the description and remove inputs that are rarely used.",
        });
      }
    }
    return findings;
  },
};

/**
 * The parts of a tool that apps normally pass on to the model. Icons, output schemas,
 * labels and _meta are for the app itself, so they take no room in the conversation.
 */
function partsForModel({ name, description, inputSchema }: Tool) {
  return { name, description, inputSchema };
}
