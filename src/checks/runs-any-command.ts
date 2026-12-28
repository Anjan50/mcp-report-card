import { paramsOf, wordsIn } from "../helpers.ts";
import type { Check } from "../types.ts";

const COMMAND_PARAMS = ["command", "cmd", "shell command", "bash command", "script"];
const RUN_WORDS = ["exec", "execute", "eval", "run"];
const CODE_PARAMS = ["code", "sql"];

const SANDBOX = /\bsandbox/i;
// "not sandboxed", "without a sandbox", "bypasses the sandbox"
const NO_SANDBOX = /\b(no|not|isn't|without|outside|disables?|bypass(es)?|escapes?)\b[^.]{0,20}\bsandbox/i;

export const runsAnyCommand: Check = {
  id: "runs-any-command",
  title: "Does not run any command it is given",
  category: "Safety",
  why: "A tool that runs whatever text the AI writes can do anything on the machine or database. One tricked model is enough to cause damage.",
  run(server) {
    return server.tools.flatMap((tool) => {
      if (saysItIsSandboxed(tool.description ?? "")) return [];
      const soundsLikeRunner = wordsIn(tool.name).some((word) => RUN_WORDS.includes(word));
      const risky = paramsOf(tool).find(([name, schema]) => {
        const isFreeText = schema.type === "string" && !schema.enum;
        const words = wordsIn(name).join(" ");
        return isFreeText && (COMMAND_PARAMS.includes(words) || (soundsLikeRunner && CODE_PARAMS.includes(words)));
      });
      if (!risky) return [];
      return [{
        severity: "medium" as const,
        tool: tool.name,
        message: `Runs whatever it receives in "${risky[0]}".`,
        fix: "Offer specific tools for specific jobs. If free-form execution is the point, run it in a sandbox and say so in the description.",
      }];
    });
  },
};

/** We take the server's word for it, because the tool list is all we can see. */
function saysItIsSandboxed(description: string): boolean {
  return SANDBOX.test(description) && !NO_SANDBOX.test(description);
}
