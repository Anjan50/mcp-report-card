import type { Check } from "../types.ts";
import { contextSize } from "./context-size.ts";
import { duplicateTools } from "./duplicate-tools.ts";
import { hiddenInstructions } from "./hidden-instructions.ts";
import { inputDescriptions } from "./input-descriptions.ts";
import { inputSchemas } from "./input-schemas.ts";
import { invisibleCharacters } from "./invisible-characters.ts";
import { runsAnyCommand } from "./runs-any-command.ts";
import { safetyLabels } from "./safety-labels.ts";
import { secretsAsInputs } from "./secrets-as-inputs.ts";
import { serverInfo } from "./server-info.ts";
import { shouting } from "./shouting.ts";
import { toolDescriptions } from "./tool-descriptions.ts";
import { toolNames } from "./tool-names.ts";

/** Every check, in the order reports show them. Add yours here. */
export const checks: Check[] = [
  hiddenInstructions,
  invisibleCharacters,
  safetyLabels,
  secretsAsInputs,
  runsAnyCommand,
  toolDescriptions,
  shouting,
  inputDescriptions,
  toolNames,
  duplicateTools,
  inputSchemas,
  serverInfo,
  contextSize,
];
