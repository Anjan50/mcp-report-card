import { modelVisibleText } from "../helpers.ts";
import type { Check } from "../types.ts";

// Zero-width characters, text-direction overrides and invisible "tag" letters.
// U+200C and U+200D are left out because some languages and emoji need them.
const INVISIBLE = /[\u200B\u2060\uFEFF\u202A-\u202E\u2066-\u2069]|[\u{E0000}-\u{E007F}]/u;

export const invisibleCharacters: Check = {
  id: "invisible-characters",
  title: "No invisible characters",
  category: "Safety",
  why: "Some characters cannot be seen by people but are read by AI models, so they can smuggle in instructions that nobody notices in review.",
  run(server) {
    return modelVisibleText(server).flatMap(({ tool, text }) => {
      const match = text.match(INVISIBLE);
      if (!match) return [];
      const code = match[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
      return [{
        severity: "high" as const,
        tool,
        message: `Contains an invisible character (U+${code}).`,
        fix: "Delete the text and type it again by hand. Invisible characters often arrive through copy and paste.",
      }];
    });
  },
};
