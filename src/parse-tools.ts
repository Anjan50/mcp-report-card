import type { JsonSchema, Tool } from "./types.ts";

type Json = Record<string, unknown>;

/**
 * Reads a tool list from untrusted JSON. Accepts a plain list, { tools: [...] },
 * or a whole tools/list response. Broken fields are dropped so checks can trust the types.
 */
export function parseTools(json: unknown): Tool[] {
  const list = findList(json);
  if (!list) throw new Error('No tool list found. Expected a list of tools, or an object with a "tools" list.');
  if (list.length === 0) throw new Error("This server has no tools, so there is nothing to grade yet.");
  return list.map(parseTool);
}

function findList(json: unknown): unknown[] | undefined {
  if (Array.isArray(json)) return json;
  if (!isObject(json)) return undefined;
  if (Array.isArray(json.tools)) return json.tools;
  return isObject(json.result) ? findList(json.result) : undefined;
}

function parseTool(value: unknown, index: number): Tool {
  if (!isObject(value) || typeof value.name !== "string") throw new Error(`Tool number ${index + 1} has no name.`);
  return {
    ...value,
    name: value.name,
    title: asText(value.title),
    description: asText(value.description),
    inputSchema: isObject(value.inputSchema) ? parseSchema(value.inputSchema) : undefined,
    annotations: isObject(value.annotations) ? value.annotations : undefined,
  };
}

function parseSchema(schema: Json): JsonSchema {
  const properties = isObject(schema.properties)
    ? Object.fromEntries(Object.entries(schema.properties).map(([name, child]) => [name, isObject(child) ? parseSchema(child) : {}]))
    : undefined;
  const required = Array.isArray(schema.required)
    ? schema.required.filter((name): name is string => typeof name === "string")
    : undefined;
  return { ...schema, description: asText(schema.description), properties, required } as JsonSchema;
}

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}
