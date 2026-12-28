import { expect, it } from "vitest";
import poisoned from "../examples/poisoned.json";
import { parseTools } from "../src/parse-tools.ts";
import { createReport } from "../src/report.ts";
import { badgeMarkdown, decodeReport, encodeReport, shareLink } from "../src/share.ts";

const report = createReport({ name: "Rechner für alle 🧮", info: { version: "2.0.0" }, tools: parseTools(poisoned) });

it("survives a round trip through a link", async () => {
  const link = await shareLink(report);
  expect(await decodeReport(link.split("#report=")[1]!)).toEqual(report);
});

it("works out the grade again, so a link cannot claim a better one", async () => {
  const forged = await encodeReport({ ...report, grade: "A", score: 100 });
  expect((await decodeReport(forged)).grade).toBe(report.grade);
});

it.each(["", "not-a-report", "a".repeat(200_000)])("rejects a damaged link", async (encoded) => {
  await expect(decodeReport(encoded)).rejects.toThrow("damaged or incomplete");
});

it("rejects a report with a made-up severity", async () => {
  const results = [{ checkId: "tool-names", findings: [{ severity: "fatal" as any, message: "", fix: "" }] }];
  await expect(decodeReport(await encodeReport({ ...report, results }))).rejects.toThrow("damaged");
});

it("makes a badge with the grade", async () => {
  expect(await badgeMarkdown(report)).toContain(`MCP_report_card-${report.grade}-`);
});
