import { type FormEvent, useState } from "react";
import { parseTools } from "../../src/parse-tools.ts";
import { createReport } from "../../src/report.ts";
import { shareLink } from "../../src/share.ts";
import type { ServerSnapshot } from "../../src/types.ts";
import { CopyButton } from "./CopyButton.tsx";
import { RUN_COMMAND, siteUrl } from "./links.ts";

type Source = "url" | "json" | "command";
const SOURCES: [Source, string][] = [["url", "Web address"], ["json", "Tool list"], ["command", "On my computer"]];

export function CheckForm() {
  const [source, setSource] = useState<Source>("url");
  const [url, setUrl] = useState("");
  const [json, setJson] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; command?: string }>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const server = source === "url" ? await readUrl(url) : readJson(json);
      location.href = await shareLink(createReport(server), siteUrl());
    } catch (problem) {
      setError(explain(problem, source, url));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="check-form" onSubmit={submit}>
      <fieldset>
        <legend>Where is the server?</legend>
        {SOURCES.map(([value, label]) => (
          <label key={value}>
            <input type="radio" name="source" checked={source === value}
              onChange={() => { setSource(value); setError(undefined); }} />
            {label}
          </label>
        ))}
      </fieldset>

      {source === "url" && (
        <label className="field">
          Server address
          <input type="url" required placeholder="https://mcp.deepwiki.com/mcp" value={url} onChange={(event) => setUrl(event.target.value)} />
        </label>
      )}
      {source === "json" && (
        <label className="field">
          The server's tools/list response
          <textarea required rows={6} spellCheck={false} placeholder={'{ "tools": [ ... ] }'} value={json} onChange={(event) => setJson(event.target.value)} />
        </label>
      )}
      {source === "command" ? (
        <>
          <p>Websites cannot start programs on your computer. Run this in a terminal, with your server's own start command at the end:</p>
          <Command text={`${RUN_COMMAND} npx -y @modelcontextprotocol/server-everything`} />
        </>
      ) : (
        <button className="main-button" disabled={busy}>{busy ? "Grading…" : "Grade this server"}</button>
      )}

      {error && (
        <div className="error" role="alert">
          <p>{error.message}</p>
          {error.command && <Command text={error.command} />}
        </div>
      )}
    </form>
  );
}

function Command({ text }: { text: string }) {
  return <div className="command"><code>{text}</code><CopyButton text={text} label="Copy" /></div>;
}

async function readUrl(url: string): Promise<ServerSnapshot> {
  // Loaded only when needed, because the MCP library is larger than the rest of the site.
  const { readRemoteServer } = await import("../../src/connect.ts");
  return readRemoteServer(url);
}

function readJson(json: string): ServerSnapshot {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("That is not valid JSON. Copy the whole response, from the first { to the last }.");
  }
  return { name: "Pasted tool list", tools: parseTools(data) };
}

function explain(problem: unknown, source: Source, url: string): { message: string; command?: string } {
  const error = problem as Error & { code?: number };
  if (source !== "url") return { message: error.message };
  if (error.code === 401 || error.code === 403) {
    return {
      message: "This server needs you to sign in. Run the check in a terminal and send your token:",
      command: `${RUN_COMMAND} --header "Authorization: Bearer YOUR_TOKEN" ${url}`,
    };
  }
  if (error instanceof TypeError) {
    return {
      message: "Your browser could not reach this server. Many servers block websites, but the same check works in a terminal:",
      command: `${RUN_COMMAND} ${url}`,
    };
  }
  return { message: `The server did not answer as expected. ${error.message}` };
}
