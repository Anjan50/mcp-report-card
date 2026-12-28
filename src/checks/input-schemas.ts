import { listNames, paramsOf } from "../helpers.ts";
import type { Check, Finding, JsonSchema } from "../types.ts";

// Any of these tells the model what kind of value to send.
const TYPE_KEYWORDS = ["type", "enum", "const", "anyOf", "oneOf", "allOf", "$ref"];

export const inputSchemas: Check = {
  id: "input-schemas",
  title: "Inputs are defined correctly",
  category: "Correctness",
  why: "The input schema tells the model what to send. If it is wrong, apps may refuse to load the tool, or every call may fail.",
  run(server) {
    return server.tools.flatMap((tool): Finding[] => {
      const findings: Finding[] = [];
      const report = (severity: "medium" | "low", message: string, fix: string) =>
        findings.push({ severity, tool: tool.name, message, fix });

      if (tool.inputSchema?.type !== "object") {
        report("medium", "The input schema is missing or is not an object.",
          'Set inputSchema to { "type": "object", "properties": { ... } }. Use empty properties if there are no inputs.');
        return findings;
      }

      const params = paramsOf(tool);
      const known = params.map(([name]) => name);
      const unknown = (tool.inputSchema.required ?? []).filter((name) => !known.includes(name));
      if (unknown.length > 0) {
        report("medium", `Requires ${listNames(unknown)}, which is not defined.`,
          "Add the input to properties, or remove it from required.");
      }

      const untyped = params.filter(([, schema]) => !hasType(schema)).map(([name]) => name);
      if (untyped.length > 0) {
        report("low", `No type for ${listNames(untyped)}.`, 'Add a type such as "string" or "number".');
      }
      return findings;
    });
  },
};

function hasType(schema: JsonSchema): boolean {
  return TYPE_KEYWORDS.some((keyword) => keyword in schema);
}
