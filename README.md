# MCP Report Card

**Grade any MCP server from A to F, with a plain-English fix for every problem.**

[Try it in your browser](https://anjan50.github.io/mcp-report-card/), nothing to install, or see
[how popular servers score](https://anjan50.github.io/mcp-report-card/#leaderboard).
New here? [Watch the 80-second tour](https://anjan50.github.io/mcp-report-card/demo.mp4).

![The website showing a report card with grade D for a messy example server](docs/screenshot.jpg)

[MCP servers](https://modelcontextprotocol.io) give AI apps such as Claude, Cursor and VS Code new tools.
AI models choose and call those tools by reading their descriptions, so a vague description leads to
wrong calls, and a malicious one can take control of the model. This project reads a server's tool list
and tells you what is wrong and how to fix it.

## Use it

You need [Node.js](https://nodejs.org) 22 or newer, and git. Put your server's start command at the end:

```sh
npx github:Anjan50/mcp-report-card npx -y @modelcontextprotocol/server-everything
```

It also takes a web address or a saved tool list:

```sh
npx github:Anjan50/mcp-report-card https://mcp.deepwiki.com/mcp
npx github:Anjan50/mcp-report-card tools.json
```

You get a grade, the fixes, and a link to a report you can share. The link itself holds the report, so nothing is uploaded.

| Option | What it does |
| --- | --- |
| `--badge` | Prints a badge for your README |
| `--min-grade B` | Fails if the grade is lower than B |
| `--json` | Prints the report as JSON |
| `--env NAME` | Passes one of your environment variables to the server |
| `--header "Name: value"` | Sends a header to a remote server |

Options go before the server.

### Check your server on every pull request

```yaml
- run: npx -y github:Anjan50/mcp-report-card --min-grade B node my-server.js
```

## What it checks

| Area | Checks |
| --- | --- |
| Safety | Hidden instructions, invisible characters, wrong safety labels, secrets as inputs, running any command |
| Clarity | Missing descriptions, unexplained inputs, vague names, duplicate tools |
| Correctness | Broken input schemas, missing server details |
| Efficiency | Tool definitions that use too much of the model's memory |

**How the grade works.** A server starts with 100 points. Each check that finds a problem takes some away:
up to 35 for high, 12 for medium and 5 for low. A medium or low problem in only some tools costs less.
Any high problem limits the grade to D. The code is in [`src/report.ts`](src/report.ts).

**What a good grade does not mean.** The checks read the tool list and never call a tool or read the server's code.
An A means no known problems were found there. It does not prove the server is safe.
A command you check runs on your computer, so only check servers you would be willing to install.

## Similar tools

[mcpgrade](https://www.npmjs.com/package/mcpgrade) also grades servers from the command line.
[Snyk Agent Scan](https://github.com/snyk/agent-scan) and [Cisco MCP Scanner](https://github.com/cisco-ai-defense/mcp-scanner)
go deeper on security. Choose this project for a report that anyone can open, read and share.

## Contribute

Each check is one small file, and adding one takes about 20 lines. [CONTRIBUTING.md](CONTRIBUTING.md) walks you through it.
New here? Pick a [good first issue](https://github.com/Anjan50/mcp-report-card/labels/good%20first%20issue).

## License

[MIT](LICENSE)
