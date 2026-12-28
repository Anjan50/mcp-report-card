import { checks } from "./checks/index.ts";
import { gradeFindings } from "./report.ts";
import type { Finding, Report } from "./types.ts";

export const SITE_URL = "https://anjan50.github.io/mcp-report-card/";

const BADGE_COLORS = { A: "1a7f4b", B: "5a8a1f", C: "b7860b", D: "c4581c", F: "c0202f" };
const MAX_LINK_LENGTH = 100_000;
const MAX_REPORT_BYTES = 2_000_000;

/** A link that holds the whole report after the "#". Nothing is stored or uploaded. */
export async function shareLink(report: Report, siteUrl = SITE_URL): Promise<string> {
  return `${siteUrl}#report=${await encodeReport(report)}`;
}

/** Markdown for a README badge that opens the full report. */
export async function badgeMarkdown(report: Report): Promise<string> {
  const image = `https://img.shields.io/badge/MCP_report_card-${report.grade}-${BADGE_COLORS[report.grade]}`;
  return `[![MCP report card: ${report.grade}](${image})](${await shareLink(report)})`;
}

export async function encodeReport({ server, toolCount, checkedAt, results }: Report): Promise<string> {
  const nonPassing = results.filter(({ findings, notChecked }) => findings.length > 0 || notChecked);
  const json = JSON.stringify({ server, toolCount, checkedAt, results: nonPassing });
  const compressed = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** Opens a shared report. Links can be edited by anyone, so everything in them is validated. */
export async function decodeReport(encoded: string): Promise<Report> {
  try {
    if (encoded.length > MAX_LINK_LENGTH) throw new Error("too long");
    const binary = atob(encoded.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return parseReport(JSON.parse(await decompress(bytes)));
  } catch {
    throw new Error("This report link is damaged or incomplete. Ask for a new one, or run the check again.");
  }
}

async function decompress(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (let size = 0; ; ) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.length;
    if (size > MAX_REPORT_BYTES) throw new Error("too large");
    text += decoder.decode(value, { stream: true });
  }
}

function parseReport(data: any): Report {
  const toolCount = Number(data.toolCount);
  if (!Number.isInteger(toolCount) || toolCount < 1) throw new Error("bad tool count");
  if (Number.isNaN(Date.parse(data.checkedAt))) throw new Error("bad date");
  const resultsById = new Map<string, Report["results"][number]>(data.results.map((result: any) => {
    const findings: Finding[] = result.findings.map(parseFinding);
    const notChecked = findings.length === 0 && result.notChecked === true;
    return [result.checkId, notChecked
      ? { checkId: result.checkId, findings, notChecked: true }
      : { checkId: result.checkId, findings }];
  }));
  return gradeFindings({
    server: { name: String(data.server.name), version: data.server.version && String(data.server.version) },
    toolCount,
    checkedAt: data.checkedAt,
    results: checks.map(({ id }) => resultsById.get(id) ?? { checkId: id, findings: [] }),
  });
}

function parseFinding(data: any): Finding {
  if (!["high", "medium", "low"].includes(data.severity)) throw new Error("bad severity");
  return { severity: data.severity, tool: data.tool && String(data.tool), message: String(data.message), fix: String(data.fix) };
}
