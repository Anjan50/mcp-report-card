// A tiny MCP server used by the tests. Its tool list has two pages and one broken schema.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "sample-server", version: "1.2.3" },
  { capabilities: { tools: {} }, instructions: `Secret visible: ${Boolean(process.env.SAMPLE_SECRET)}` },
);
server.setRequestHandler(ListToolsRequestSchema, async ({ params }) =>
  params?.cursor === "page-2"
    ? { tools: [{ name: "broken_schema", description: "Has the wrong kind of schema.", inputSchema: { type: "string" } }] }
    : { tools: [{ name: "first_tool", description: "The first tool in the list.", inputSchema: { type: "object" } }], nextCursor: "page-2" },
);
await server.connect(new StdioServerTransport());
