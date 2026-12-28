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
    `  ${paint("bold", clean(report.server.name))}, ${report.toolCount} tool${report.toolCount === 1 ? "" : "s"}`,
    `  Grade ${paint(GRADE_STYLE[report.grade], report.grade)} (${report.score} out of 100)`,
    "",
  ];
  for (const { checkId, findings, notChecked } of report.results) {
    const title = checks.find((check) => check.id === checkId)?.title ?? checkId;
    if (notChecked && findings.length === 0) {
      lines.push(`  ${paint("gray", "–")} ${title} (Not checked)`);
      continue;
    }
    lines.push(`  ${findings.length === 0 ? paint("green", "✓") : paint("red", "✗")} ${title}`);
    for (const { severity, tool, message, fix } of findings.slice(0, MAX_FINDINGS_SHOWN)) {
      const where = tool ? `${clean(tool)}: ` : "";
      lines.push(`      ${paint(SEVERITY_STYLE[severity], severity)} ${where}${clean(message)}`);
      lines.push(paint("gray", `        Fix: ${clean(fix)}`));
    }
    const hidden = findings.length - MAX_FINDINGS_SHOWN;
    if (hidden > 0) lines.push(paint("gray", `      and ${hidden} more, see the full report`));
  }
  return lines.join("\n") + "\n";
}

/** Adds color, but only when printing to a terminal that supports it. */
function paint(style: Style, text: string): string {
  return process.stdout.isTTY && process.stdout.hasColors() ? styleText(style, text) : text;
}

/** Servers choose their own names. Remove control characters so they cannot take over the terminal. */
function clean(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]+/g, " ");
}
