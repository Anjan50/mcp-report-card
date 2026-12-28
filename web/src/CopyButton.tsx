import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");

  async function copy() {
    const next = await navigator.clipboard.writeText(text).then(() => "copied" as const, () => "failed" as const);
    setState(next);
    setTimeout(() => setState("ready"), 2000);
  }

  return (
    <button type="button" className="copy-button" onClick={copy} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Could not copy" : label}
    </button>
  );
}
