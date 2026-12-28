import { useState } from "react";
import good from "../../examples/good.json";
import messy from "../../examples/messy.json";
import poisoned from "../../examples/poisoned.json";
import { checks } from "../../src/checks/index.ts";
import { parseTools } from "../../src/parse-tools.ts";
import { createReport } from "../../src/report.ts";
import { shareLink } from "../../src/share.ts";
import type { Category, Report } from "../../src/types.ts";
import { CheckForm } from "./CheckForm.tsx";
import { DemoVideo } from "./DemoVideo.tsx";
import { siteUrl } from "./links.ts";
import { ReportCard } from "./ReportCard.tsx";

const EXAMPLES = [
  { label: "Messy", report: grade("Messy example", messy) },
  { label: "Malicious", report: grade("Malicious example", poisoned) },
  { label: "Well made", report: grade("Well-made example", good) },
];
const CATEGORIES: Category[] = ["Safety", "Clarity", "Correctness", "Efficiency"];

function grade(name: string, json: unknown): Report {
  return createReport({ name, tools: parseTools(json) });
}

export function HomePage({ linkError }: { linkError?: string }) {
  const [example, setExample] = useState(EXAMPLES[0]!);
  return (
    <main>
      <section className="board">
        <div className="board-inner">
          <div>
            <h1>Is that MCP server any good?</h1>
            <p className="lead">
              MCP servers give AI apps new tools. Some are confusing, and some are unsafe.
              Get a grade from A to F, with a fix for every problem.
            </p>
            {linkError && <p className="error" role="alert">{linkError}</p>}
            <CheckForm />
          </div>
          <div>
            <div className="example-picker" role="group" aria-label="Example report">
              {EXAMPLES.map((option) => (
                <button key={option.label} type="button" aria-pressed={option === example} onClick={() => setExample(option)}>
                  {option.label}
                </button>
              ))}
            </div>
            <ReportCard report={example.report} />
            <button className="text-button" type="button"
              onClick={async () => { location.href = await shareLink(example.report, siteUrl()); }}>
              Open this example report
            </button>
          </div>
        </div>
      </section>

      <DemoVideo />

      <section className="page">
        <h2>What gets checked</h2>
        {CATEGORIES.map((category) => (
          <div className="category" key={category}>
            <h3>{category}</h3>
            <dl>
              {checks.filter((check) => check.category === category).map((check) => (
                <div key={check.id}>
                  <dt>{check.title}</dt>
                  <dd>{check.why}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </section>
    </main>
  );
}
