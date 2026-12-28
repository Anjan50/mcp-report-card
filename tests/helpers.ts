import type { ServerSnapshot, Tool } from "../src/types.ts";

/** A tool that passes every check. Override only what your test is about. */
export function tool(overrides: Partial<Tool> = {}): Tool {
  return {
    name: "search_notes",
    description: "Search the user's notes and return the best matches.",
    inputSchema: {
      type: "object",
      properties: { text: { type: "string", description: "Words to look for, for example \"holiday plans\"." } },
      required: ["text"],
    },
    annotations: { readOnlyHint: true },
    ...overrides,
  };
}

/** A tool with these inputs, all described and typed unless you say otherwise. */
export function toolWithInputs(name: string, inputs: string[]): Tool {
  const properties = Object.fromEntries(inputs.map((input) => [input, { type: "string", description: "An input." }]));
  return tool({ name, inputSchema: { type: "object", properties } });
}

export function server(...tools: Tool[]): ServerSnapshot {
  return { name: "test-server", info: { version: "1.0.0", instructions: "Search notes first." }, tools };
}
