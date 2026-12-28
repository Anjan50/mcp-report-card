#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { readLocalServer } from "./connect-local.ts";
import { readRemoteServer } from "./connect.ts";
import { formatReport } from "./format.ts";
import { parseTools } from "./parse-tools.ts";
import { createReport, meetsGrade } from "./report.ts";
import { badgeMarkdown, shareLink } from "./share.ts";
import type { Grade, ServerSnapshot } from "./types.ts";

const HELP = `
Grade any MCP server from A to F.

Usage
  mcp-report-card [options] <server>

<server> is one of
  a command      mcp-report-card npx -y @modelcontextprotocol/server-everything
  a web address  mcp-report-card https://example.com/mcp
  a JSON file    mcp-report-card tools.json

Options (put them before the server)
  --min-grade <A-F>        Exit with an error if the grade is lower. Useful in CI.
  --badge                  Print a badge for your README.
  --json                   Print the report as JSON.
  -e, --env <NAME>         Pass one of your environment variables to the server. Repeatable.
  -H, --header <"K: V">    Send a header to a remote server. Repeatable.
  -h, --help               Show this help.

This tool reads the server's tool list. It never calls a tool.
A command you check does run on your computer, so only check servers you would install.
`;

const OPTIONS = {
  "min-grade": { type: "string" },
  badge: { type: "boolean" },
  json: { type: "boolean" },
  env: { type: "string", short: "e", multiple: true },
  header: { type: "string", short: "H", multiple: true },
  help: { type: "boolean", short: "h" },
} as const;

async function main(args: string[]): Promise<number> {
  const { options, target } = splitArgs(args);
  if (options.help || target.length === 0) {
    console.log(HELP);
    return options.help ? 0 : 2;
  }
  const minimum = parseGrade(options["min-grade"]);
  const report = createReport(await readTarget(target, options.env, options.header));

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (options.badge) {
    console.log(await badgeMarkdown(report));
  } else {
    console.log(formatReport(report));
    console.log(`  Full report to read or share:\n  ${await shareLink(report)}\n`);
  }

  if (minimum && !meetsGrade(report.grade, minimum)) {
    console.error(`Grade ${report.grade} is below the minimum of ${minimum}.`);
    return 1;
  }
  return 0;
}

/** Everything from the first plain word on is the server, so its own flags are left alone. */
function splitArgs(args: string[]) {
  const { tokens } = parseArgs({ args, options: OPTIONS, strict: false, tokens: true });
  const start = tokens.find((token) => token.kind === "positional")?.index ?? args.length;
  const { values } = parseArgs({ args: args.slice(0, start), options: OPTIONS });
  return { options: values, target: args.slice(start) };
}

async function readTarget(target: string[], env: string[] = [], headers: string[] = []): Promise<ServerSnapshot> {
  const first = target[0]!;
  const isUrl = /^https?:\/\//i.test(first);
  if (isUrl || first.endsWith(".json")) {
    if (target.length > 1) throw new Error(`Unexpected "${target[1]}". Put options before the server.`);
    if (isUrl) return readRemoteServer(first, parseHeaders(headers));
    return { name: basename(first, ".json"), tools: parseTools(JSON.parse(await readFile(first, "utf8"))) };
  }
  return readLocalServer(target, env);
}

function parseHeaders(headers: string[]): Record<string, string> {
  return Object.fromEntries(headers.map((header) => {
    const colon = header.indexOf(":");
    if (colon < 1) throw new Error('Write headers as "Name: value".');
    return [header.slice(0, colon).trim(), header.slice(colon + 1).trim()];
  }));
}

function parseGrade(value?: string): Grade | undefined {
  if (value === undefined) return undefined;
  const grade = value.toUpperCase();
  if (!/^[ABCDF]$/.test(grade)) throw new Error("--min-grade must be A, B, C, D or F.");
  return grade as Grade;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(`\nCould not check this server.\n${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 2;
}
