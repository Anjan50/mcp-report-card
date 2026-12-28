// Grades every server in servers.json and writes results.json. Run it with: npm run leaderboard
import { readFile, writeFile } from "node:fs/promises";
import { readLocalServer } from "../src/connect-local.ts";
import { readRemoteServer } from "../src/connect.ts";
import { createReport } from "../src/report.ts";
import { type Entry, type Result, sortResults, toResult } from "./results.ts";

const RESULTS_FILE = new URL("results.json", import.meta.url);
const AT_ONCE = 6;
const TIME_LIMIT = 30_000;

async function readJson<T>(file: URL): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

async function gradeServer(entry: Entry): Promise<Result> {
  const reading = entry.url ? readRemoteServer(entry.url) : readLocalServer(entry.command ?? []);
  const tooSlow = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("did not answer in time.")), TIME_LIMIT));
  return toResult(entry, createReport(await Promise.race([reading, tooSlow])));
}

const waiting = await readJson<Entry[]>(new URL("servers.json", import.meta.url));
const previous = await readJson<Result[]>(RESULTS_FILE).catch(() => [] as Result[]);
const results: Result[] = [];

async function gradeUntilDone() {
  for (let entry = waiting.shift(); entry; entry = waiting.shift()) {
    const { name } = entry;
    try {
      results.push(await gradeServer(entry));
    } catch (error) {
      // A server that is down today keeps its last result. The page shows how old it is.
      const last = previous.find((result) => result.name === name);
      if (last) results.push(last);
      const reason = error instanceof Error ? error.message : error;
      console.warn(`${name}: ${reason} ${last ? "Keeping the last result." : "Left out."}`);
    }
  }
}

await Promise.all(Array.from({ length: AT_ONCE }, gradeUntilDone));
await writeFile(RESULTS_FILE, JSON.stringify(sortResults(results), null, 2) + "\n");
console.log(`${results.length} servers on the leaderboard.`);
process.exit(0); // Do not wait for servers that never answered.
