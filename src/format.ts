import { styleText } from "node:util";
import { checks } from "./checks/index.ts";
import type { Grade, Report, Severity } from "./types.ts";

type Style = Parameters<typeof styleText>[0];

const GRADE_STYLE: Record<Grade, Style> = {
  A: ["bold", "green"], B: ["bold", "green"], C: ["bold", "yellow"], D: ["bold", "red"], F: ["bold", "red"],
};
const SEVERITY_STYLE: Record<Severity, Style> = { high: ["bold", "red"], medium: "yellow", low: "gray" };
const MAX_FINDINGS_SHOWN = 5;

/** The report as text for a terminal. */
export function formatReport(report: Report): string {
  const lines = [
    "",
    `  ${styleText("bold", clean(report.server.name))}, ${report.toolCount} tool${report.toolCount === 1 ? "" : "s"}`,
    `  Grade ${styleText(GRADE_STYLE[report.grade], report.grade)} (${report.score} out of 100)`,
    "",
  ];
  for (const { checkId, findings } of report.results) {
    const title = checks.find((check) => check.id === checkId)?.title ?? checkId;
    lines.push(`  ${findings.length === 0 ? styleText("green", "✓") : styleText("red", "✗")} ${title}`);
    for (const { severity, tool, message, fix } of findings.slice(0, MAX_FINDINGS_SHOWN)) {
      const where = tool ? `${clean(tool)}: ` : "";
      lines.push(`      ${styleText(SEVERITY_STYLE[severity], severity)} ${where}${clean(message)}`);
      lines.push(styleText("gray", `        Fix: ${clean(fix)}`));
    }
    const hidden = findings.length - MAX_FINDINGS_SHOWN;
    if (hidden > 0) lines.push(styleText("gray", `      and ${hidden} more, see the full report`));
  }
  return lines.join("\n") + "\n";
}

/** Servers choose their own names. Remove control characters so they cannot take over the terminal. */
function clean(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]+/g, " ");
}
