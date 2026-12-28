import { listNames } from "../helpers.ts";
import type { Check, Finding, ServerSnapshot, Tool } from "../types.ts";

export const duplicateTools: Check = {
  id: "duplicate-tools",
  title: "No two tools look the same",
  category: "Clarity",
  why: "When two tools share a name, only one can be called. When they share a description, the model cannot tell which one to pick.",
  run(server) {
    const sameName = groupsOf(server, (tool) => tool.name).map((tools): Finding => ({
      severity: "high",
      tool: tools[0]!.name,
      message: `${tools.length} tools have this name.`,
      fix: "Give every tool its own name.",
    }));

    const sameDescription = groupsOf(server, (tool) => tool.description?.trim().toLowerCase())
      .filter((tools) => new Set(tools.map((tool) => tool.name)).size > 1)
      .map((tools): Finding => ({
        severity: "medium",
        tool: tools[0]!.name,
        message: `Same description as ${listNames(tools.slice(1).map((tool) => tool.name))}.`,
        fix: "Explain in each description when to choose that tool over the other.",
      }));

    return [...sameName, ...sameDescription];
  },
};

/** Groups of two or more tools that share the same key. Tools with an empty key are skipped. */
function groupsOf(server: ServerSnapshot, keyOf: (tool: Tool) => string | undefined): Tool[][] {
  const groups = new Map<string, Tool[]>();
  for (const tool of server.tools) {
    const key = keyOf(tool);
    if (key) groups.set(key, [...(groups.get(key) ?? []), tool]);
  }
  return [...groups.values()].filter((tools) => tools.length > 1);
}
