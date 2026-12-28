import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { afterEach, expect, it } from "vitest";
import { readLocalServer } from "../src/connect-local.ts";
import { readRemoteServer } from "../src/connect.ts";

const SAMPLE = ["node", "tests/sample-server.mjs"];

/** Runs the real command line tool from its TypeScript source. */
function cli(...args: string[]): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const flags = ["--experimental-strip-types", "--no-warnings", "src/cli.ts"];
    execFile(process.execPath, [...flags, ...args], (error, stdout, stderr) =>
      resolve({ code: error ? Number(error.code) : 0, stdout, stderr }));
  });
}

afterEach(() => { delete process.env.SAMPLE_SECRET; });

it("reads every page from a real server, broken schemas included", async () => {
  const server = await readLocalServer(SAMPLE);
  expect(server).toMatchObject({ name: "sample-server", info: { version: "1.2.3" } });
  expect(server.tools.map((tool) => tool.name)).toEqual(["first_tool", "broken_schema"]);
});

it("hides environment variables from the server unless they are named", async () => {
  process.env.SAMPLE_SECRET = "x";
  expect((await readLocalServer(SAMPLE)).info?.instructions).toBe("Secret visible: false");
  expect((await readLocalServer(SAMPLE, ["SAMPLE_SECRET"])).info?.instructions).toBe("Secret visible: true");
});

it("reads a remote server and sends headers", async () => {
  let authorization: string | undefined;
  const http = createServer(async (request, response) => {
    if (request.method !== "POST") return response.writeHead(405).end();
    authorization = request.headers.authorization;
    let body = "";
    for await (const chunk of request) body += chunk;
    const { id, method } = JSON.parse(body);
    if (id === undefined) return response.writeHead(202).end();
    const result = method === "initialize"
      ? { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "remote", version: "1" } }
      : { tools: [{ name: "a" }] };
    response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ jsonrpc: "2.0", id, result }));
  });
  await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = http.address() as { port: number };
    const server = await readRemoteServer(`http://127.0.0.1:${port}/mcp`, { Authorization: "Bearer test" });
    expect(server).toMatchObject({ name: "remote", tools: [{ name: "a" }] });
    expect(authorization).toBe("Bearer test");
  } finally {
    http.closeAllConnections();
    http.close();
  }
});

it("prints a report and a link", async () => {
  const { code, stdout } = await cli("examples/poisoned.json");
  expect(code).toBe(0);
  expect(stdout).toContain("tries to control the AI model");
  expect(stdout).toContain("#report=");
  expect(stdout).not.toContain("\u001B"); // no color codes when the output is not a terminal
});

it("leaves the server's own flags alone", async () => {
  const { code, stdout } = await cli("--json", ...SAMPLE, "--json", "-x");
  expect(code).toBe(0);
  expect(JSON.parse(stdout).server.name).toBe("sample-server");
});

it("fails when the grade is too low", async () => {
  expect((await cli("--min-grade", "B", "examples/poisoned.json")).code).toBe(1);
  expect((await cli("--min-grade", "B", "examples/good.json")).code).toBe(0);
});

it("explains mistakes", async () => {
  const results = await Promise.all([cli("missing.json"), cli("--min-grade", "Z", "x.json"), cli("examples/good.json", "--json"), cli()]);
  expect(results.map(({ code }) => code)).toEqual([2, 2, 2, 2]);
  expect(results[2]!.stderr).toContain("Put options before the server");
});
