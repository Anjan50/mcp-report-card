# Contributing

Thanks for helping. Bug reports, wording fixes and new checks are all welcome.

## Set up

You need Node.js 22 or newer.

```sh
git clone https://github.com/Anjan50/mcp-report-card.git
cd mcp-report-card
npm install
npm test
npm run dev     # opens the website at http://localhost:5173/mcp-report-card/
```

To try the command line tool: `npm run build`, then `node dist/cli.js examples/messy.json`.

## How the code fits together

```
tool list  ->  checks  ->  grade  ->  terminal, link, badge or website
```

| Path | Job |
| --- | --- |
| `src/types.ts` | The shapes everything uses. Read this first. |
| `src/connect.ts`, `src/connect-local.ts` | Get the tool list from a remote or local server |
| `src/parse-tools.ts` | Clean up untrusted JSON |
| `src/checks/` | One file per check |
| `src/report.ts` | Turn findings into a score and grade |
| `src/share.ts` | Links and badges |
| `src/cli.ts`, `src/format.ts` | The command line tool |
| `leaderboard/` | The servers on the leaderboard, and the script that grades them |
| `web/src/` | The website. It uses the same checks as the command line. |

## Add a check

This example flags tools whose description shouts in capital letters.

**1. Create `src/checks/shouting.ts`:**

```ts
import type { Check } from "../types.ts";

export const shouting: Check = {
  id: "shouting",
  title: "Descriptions do not shout",
  category: "Clarity",
  why: "Text in capitals pushes the model towards one tool, even when another fits better.",
  run(server) {
    return server.tools
      .filter((tool) => /[A-Z]{4,} [A-Z]{4,}/.test(tool.description ?? ""))
      .map((tool) => ({
        severity: "low",
        tool: tool.name,
        message: "The description uses capitals for emphasis.",
        fix: "Write it in normal sentence case.",
      }));
  },
};
```

**2. Add it to the list in `src/checks/index.ts`.** The website and command line pick it up from there.

**3. Test it in `tests/checks.test.ts`.** Show one thing it flags and one similar thing it allows:

```ts
describe("shouting", () => {
  it("flags capitals", () => {
    expect(run("shouting", server(tool({ description: "ALWAYS CALL this first." })))).toEqual(["low"]);
  });
  it("allows short names in capitals", () => {
    expect(run("shouting", server(tool({ description: "Fetch a page over HTTP." })))).toEqual([]);
  });
});
```

A good check:

- finds a problem that affects real people, ideally with a link to a server that has it
- rarely flags something that is fine, because false alarms make people ignore the report
- says exactly what to change
- uses `high` only for things that can mislead or harm the user

## Add a server to the leaderboard

1. Add its name and address to `leaderboard/servers.json`, in alphabetical order. It must be public and work without signing in.
2. Run `npm run leaderboard` to grade it. This also grades the others and updates `results.json`. Commit both files.

If the script reports a high finding, read the text it found first. Then add a `reviewNote` that says fairly what it does.
We only add servers that are started with a command when they are official reference servers, because CI runs that command.

## Send a pull request

1. Run `npm run check`. It runs the same type checks, tests and builds as CI.
2. Keep each pull request to one change.
3. Say what you changed and why. A screenshot helps for website changes.

For a big change, open an issue first so we can agree on the approach before you spend time on it.
Please be kind and assume good intent. Harassment of any sort is not tolerated.
