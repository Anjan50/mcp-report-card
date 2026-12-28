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


it("keeps the not-checked result through a shared report link", async () => {
  const pasted = createReport({ name: "pasted", tools: parseTools(poisoned) });
  const decoded = await decodeReport(await encodeReport(pasted));
  expect(decoded.results.find(({ checkId }) => checkId === "server-info"))
    .toEqual({ checkId: "server-info", findings: [], notChecked: true });
  expect(decoded).toEqual(pasted);
});


it("does not let a not-checked flag hide findings in a shared link", async () => {
  const results = report.results.map((result) => result.checkId === "server-info"
    ? { ...result, notChecked: true as const }
    : result);
  const decoded = await decodeReport(await encodeReport({ ...report, results }));
  expect(decoded).toEqual(report);
});
