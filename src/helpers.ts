import type { JsonSchema, ServerSnapshot, Tool } from "./types.ts";

/** The inputs a tool accepts, as [name, schema] pairs. */
export function paramsOf(tool: Tool, includeNested = false): [string, JsonSchema][] {
  if (!includeNested) return Object.entries(tool.inputSchema?.properties ?? {});

  const params: [string, JsonSchema][] = [];
  function visit(schema: unknown, path: string) {
    if (!isSchema(schema)) return;
    if (isSchema(schema.properties)) {
      for (const [name, child] of Object.entries(schema.properties)) {
        const childPath = path ? `${path}.${name}` : name;
        params.push([childPath, isSchema(child) ? child : {}]);
        visit(child, childPath);
      }
    }
    // Array items are anonymous: report their named fields at the array's path.
    visit(schema.items, path);
  }

  visit(tool.inputSchema, "");
  return params;
}

function isSchema(value: unknown): value is JsonSchema {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Splits a name into lowercase words: "deleteUser" and "delete_user" both give ["delete", "user"]. */
export function wordsIn(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Every piece of text inside a value, however deeply nested, object keys included. */
export function textIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(textIn);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => [key, ...textIn(child)]);
  }
  return [];
}

/** Everything an AI model reads from this server, with the tool it came from. */
export function modelVisibleText(server: ServerSnapshot): { tool?: string; text: string }[] {
  return [
    { text: server.info?.instructions ?? "" },
    ...server.tools.map((tool) => ({ tool: tool.name, text: textIn(tool).join("\n") })),
  ];
}

/** Lists names for a message, shortened when there are many: "a, b, c and 4 more". */
export function listNames(names: string[], max = 3): string {
  const quoted = names.slice(0, max).map((name) => `"${name}"`).join(", ");
  return names.length > max ? `${quoted} and ${names.length - max} more` : quoted;
}

/** Rough token count. English and JSON average about four characters per token. */
export function estimateTokens(value: unknown): number {
  return Math.ceil(JSON.stringify(value).length / 4);
}
