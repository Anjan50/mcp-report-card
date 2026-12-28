import { encodeReport } from "../src/share.ts";
import type { Grade, Report } from "../src/types.ts";

/** One line of servers.json: a web address, or a command that starts the server. */
export interface Entry {
  name: string;
  url?: string;
  command?: string[];
  /** What a person found when they read a high finding. Needed before such a result is published. */
  reviewNote?: string;
}

/** One row of the leaderboard. */
export interface Result {
  name: string;
  grade: Grade;
  score: number;
  toolCount: number;
  checkedAt: string;
  reviewNote?: string;
  /** The whole report, in the same form as a share link. */
  report: string;
}

/**
 * High findings accuse a server of misleading people, and our checks can be wrong.
 * So they are published only after a person has read them and written a reviewNote.
 */
export async function toResult(entry: Entry, report: Report): Promise<Result> {
  const hasHigh = report.results.some(({ findings }) => findings.some(({ severity }) => severity === "high"));
  if (hasHigh && !entry.reviewNote) {
    throw new Error("has a high finding. Read it, then add a reviewNote to servers.json.");
  }
  return {
    name: entry.name,
    grade: report.grade,
    score: report.score,
    toolCount: report.toolCount,
    checkedAt: report.checkedAt,
    reviewNote: hasHigh ? entry.reviewNote : undefined,
    report: await encodeReport({ ...report, server: { ...report.server, name: entry.name } }),
  };
}

/** Best score first, then by name. */
export function sortResults(results: Result[]): Result[] {
  return results.toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name, "en"));
}
