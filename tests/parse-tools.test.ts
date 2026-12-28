import { expect, it } from "vitest";
import { parseTools } from "../src/parse-tools.ts";
import { createReport } from "../src/report.ts";

it.each([
  ["a list", [{ name: "a" }]],
  ["an object with tools", { tools: [{ name: "a" }] }],
  ["a full response", { jsonrpc: "2.0", id: 1, result: { tools: [{ name: "a" }] } }],
])("reads %s", (_, json) => {
  expect(parseTools(json).map((tool) => tool.name)).toEqual(["a"]);
});

it.each([
  [{ hello: 1 }, "No tool list found"],
  [null, "No tool list found"],
  [[], "no tools"],
  [[{ description: "x" }], "Tool number 1 has no name"],
])("explains what is wrong with %j", (json, message) => {
  expect(() => parseTools(json)).toThrow(message);
});

it("survives broken fields", () => {
  const broken = [{ name: "a", description: 5, annotations: "x", inputSchema: { type: "object", properties: { a: true, b: null }, required: "a" } }];
  expect(() => createReport({ name: "broken", tools: parseTools(broken) })).not.toThrow();
});
