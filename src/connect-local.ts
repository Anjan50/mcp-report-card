import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readServer } from "./connect.ts";
import type { ServerSnapshot } from "./types.ts";

/**
 * Starts a server on this computer and reads it. The server only sees basic environment
 * variables such as PATH, plus the ones named in envNames, so your other keys stay private.
 */
export async function readLocalServer(command: string[], envNames: string[] = []): Promise<ServerSnapshot> {
  const [program, ...args] = command;
  if (!program) throw new Error("No command given.");

  const env = getDefaultEnvironment();
  for (const name of envNames) {
    const value = process.env[name];
    if (value === undefined) throw new Error(`The environment variable ${name} is not set.`);
    env[name] = value;
  }

  const transport = new StdioClientTransport({ command: program, args, env, stderr: "pipe" });
  let serverLog = "";
  transport.stderr?.on("data", (chunk) => (serverLog = (serverLog + chunk).slice(-2000)));

  try {
    return await readServer(transport, command.join(" "));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(serverLog.trim() ? `${reason}\n\nThe server printed:\n${serverLog.trim()}` : reason);
  }
}
