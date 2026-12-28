/** What we know about an MCP server. Every check reads this and nothing else. */
export interface ServerSnapshot {
  name: string;
  /** Missing when we only have a tool list, for example one pasted into the website. */
  info?: { version?: string; instructions?: string };
  tools: Tool[];
}

export interface Tool {
  name: string;
  title?: string;
  description?: string;
  inputSchema?: JsonSchema;
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; [key: string]: unknown };
}

export interface JsonSchema {
  type?: string | string[];
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  [key: string]: unknown;
}

/**
 * high:   can mislead or harm the user. Limits the grade to D.
 * medium: makes an AI model pick the wrong tool or call it incorrectly.
 * low:    worth improving.
 */
export type Severity = "high" | "medium" | "low";

export type Category = "Safety" | "Clarity" | "Correctness" | "Efficiency";

/** One problem found by a check. */
export interface Finding {
  severity: Severity;
  /** The tool with the problem. Leave out when it concerns the whole server. */
  tool?: string;
  /** What is wrong, in plain English. */
  message: string;
  /** What the server's author should do about it. */
  fix: string;
}

/** A check lives in its own file in src/checks. See CONTRIBUTING.md to add one. */
export interface Check {
  id: string;
  title: string;
  category: Category;
  /** Why this matters, for someone who has never heard of the problem. */
  why: string;
  /** Return false when the snapshot does not contain enough information for this check. */
  appliesTo?(server: ServerSnapshot): boolean;
  run(server: ServerSnapshot): Finding[];
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface Report {
  server: { name: string; version?: string };
  toolCount: number;
  /** ISO date and time. */
  checkedAt: string;
  score: number;
  grade: Grade;
  results: { checkId: string; findings: Finding[]; notChecked?: true }[];
}
