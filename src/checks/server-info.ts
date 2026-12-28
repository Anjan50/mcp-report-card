import type { Check, Finding } from "../types.ts";

export const serverInfo: Check = {
  id: "server-info",
  title: "The server introduces itself",
  category: "Correctness",
  why: "A version number makes bugs reportable. Instructions tell the model how the tools fit together.",
  run(server) {
    // A pasted tool list says nothing about the server, so there is nothing to judge.
    if (!server.info) return [];

    const findings: Finding[] = [];
    if (!server.info.version) {
      findings.push({ severity: "low", message: "The server does not report a version.", fix: "Set version when you create the server." });
    }
    if (!server.info.instructions?.trim()) {
      findings.push({
        severity: "low",
        message: "The server gives no instructions.",
        fix: "Set the instructions option to a short paragraph on what the server is for and which tool to start with.",
      });
    }
    return findings;
  },
};
