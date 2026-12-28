import { checks } from "./checks/index.ts";
import type { Finding, Grade, Report, ServerSnapshot, Severity } from "./types.ts";

/** Points lost when a check finds this kind of problem in every tool. */
const POINTS: Record<Severity, number> = { high: 35, medium: 12, low: 5 };

/** One safety problem should not be hidden by good marks elsewhere. */
const MAX_SCORE_WITH_HIGH = 69;

const GRADES: [Grade, number][] = [["A", 90], ["B", 80], ["C", 70], ["D", 60], ["F", 0]];

/** Runs every check on a server and grades the result. */
export function createReport(server: ServerSnapshot): Report {
  return gradeFindings({
    server: { name: server.name, version: server.info?.version },
    toolCount: server.tools.length,
    checkedAt: new Date().toISOString(),
    results: checks.map((check) => check.appliesTo?.(server) === false
      ? { checkId: check.id, findings: [], notChecked: true }
      : { checkId: check.id, findings: check.run(server) }),
  });
}

/** Works out the score and grade from what the checks found. */
export function gradeFindings(report: Omit<Report, "score" | "grade">): Report {
  const lost = report.results.reduce((sum, { findings }) => sum + pointsLost(findings, report.toolCount), 0);
  const hasHigh = report.results.some(({ findings }) => findings.some(({ severity }) => severity === "high"));
  const score = Math.max(0, Math.min(Math.round(100 - lost), hasHigh ? MAX_SCORE_WITH_HIGH : 100));
  return { ...report, score, grade: gradeFor(score) };
}

export function gradeFor(score: number): Grade {
  return GRADES.find(([, minimum]) => score >= minimum)![0];
}

/** True when the grade is as good as the minimum, or better. */
export function meetsGrade(grade: Grade, minimum: Grade): boolean {
  return grade <= minimum; // "A" sorts before "B"
}

/**
 * A high problem costs full points however many tools have it. Others cost a share:
 * a problem in 2 of 10 tools costs a fifth. Each check counts its worst severity only.
 */
function pointsLost(findings: Finding[], toolCount: number): number {
  const costs = (["high", "medium", "low"] as const).map((severity) => {
    const matching = findings.filter((finding) => finding.severity === severity);
    if (matching.length === 0) return 0;
    const wholeServer = severity === "high" || matching.some((finding) => !finding.tool);
    const tools = new Set(matching.map((finding) => finding.tool)).size;
    return POINTS[severity] * (wholeServer ? 1 : Math.min(1, tools / toolCount));
  });
  return Math.max(...costs);
}
