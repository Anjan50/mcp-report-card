import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { ResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { parseTools } from "./parse-tools.ts";
import type { ServerSnapshot } from "./types.ts";

const MAX_PAGES = 50;

/** Reads a remote server. Works in Node and in the browser. */
export function readRemoteServer(url: string, headers: Record<string, string> = {}): Promise<ServerSnapshot> {
  const transport = new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers } });
  return readServer(transport, new URL(url).host);
}

/** Connects, reads the server's introduction and tool list, and disconnects. It never calls a tool. */
export async function readServer(transport: Transport, fallbackName: string, timeout = 60_000): Promise<ServerSnapshot> {
  const client = new Client({ name: "mcp-report-card", version: "1.0.0" });
  try {
    await client.connect(transport, { timeout });
    const tools: unknown[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      // client.listTools() refuses servers with broken schemas. Finding those is our job, so ask for raw data.
      const result = await client.request({ method: "tools/list", params: { cursor } }, ResultSchema, { timeout });
      if (Array.isArray(result.tools)) tools.push(...result.tools);
      cursor = typeof result.nextCursor === "string" ? result.nextCursor : undefined;
      if (!cursor) break;
    }
    return {
      name: client.getServerVersion()?.name ?? fallbackName,
      info: { version: client.getServerVersion()?.version, instructions: client.getInstructions() },
      tools: parseTools(tools),
    };
  } finally {
    await client.close().catch(() => {});
  }
}
