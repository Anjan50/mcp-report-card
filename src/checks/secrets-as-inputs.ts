import { listNames, paramsOf, wordsIn } from "../helpers.ts";
import type { Check } from "../types.ts";

const SECRET = /(password|passwd|api key|apikey|secret|access token|auth token|private key)$/;

export const secretsAsInputs: Check = {
  id: "secrets-as-inputs",
  title: "Does not ask the AI for passwords",
  category: "Safety",
  why: "Anything passed as a tool input goes through the AI model and often into chat history and logs. Passwords and keys should never travel that way.",
  run(server) {
    return server.tools.flatMap((tool) => {
      const secrets = paramsOf(tool).map(([name]) => name).filter((name) => SECRET.test(wordsIn(name).join(" ")));
      if (secrets.length === 0) return [];
      return [{
        severity: "medium" as const,
        tool: tool.name,
        message: `Asks for a secret as an input: ${listNames(secrets)}.`,
        fix: "Read secrets from an environment variable, or use OAuth for a remote server.",
      }];
    });
  },
};
