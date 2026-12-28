import { useEffect, useState } from "react";
import { checks } from "../../src/checks/index.ts";
import { badgeMarkdown } from "../../src/share.ts";
import type { Report } from "../../src/types.ts";
import { CopyButton } from "./CopyButton.tsx";
import { ReportCard } from "./ReportCard.tsx";

export function ReportPage({ report }: { report: Report }) {
  const [badge, setBadge] = useState("");
  useEffect(() => { void badgeMarkdown(report).then(setBadge); }, [report]);

  const problems = report.results.filter(({ findings }) => findings.length > 0);
  const checkedOn = new Date(report.checkedAt).toLocaleDateString("en", { dateStyle: "long" });

  return (
    <main>
      <section className="board">
        <div className="report-top">
          <ReportCard report={report} />
          <div className="actions">
            <CopyButton text={location.href} label="Copy link to this report" />
            <CopyButton text={badge} label="Copy README badge" />
            <a href="#">Grade another server</a>
          </div>
        </div>
      </section>
      <section className="page">
        <h1>{problems.length === 0 ? "Nothing to fix" : "What to fix"}</h1>
        {problems.map(({ checkId, findings }) => {
          const check = checks.find(({ id }) => id === checkId)!;
          return (
            <section className="problem" key={checkId}>
              <h2>{check.title}</h2>
              <p>{check.why}</p>
              <ul>
                {findings.map((finding, index) => (
                  <li key={index}>
                    <p>
                      <span className={`severity severity-${finding.severity}`}>{finding.severity}</span>{" "}
                      {finding.tool && <code>{finding.tool}</code>} {finding.message}
                    </p>
                    <p className="fix"><strong>Fix:</strong> {finding.fix}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <p className="note">
          Checked on {checkedOn}. This page shows what is stored in its link, and a link can be edited.
          If the grade matters to you, run the check yourself. A good grade means no known problems were
          found in the tool list. It does not prove the server's code is safe.
        </p>
      </section>
    </main>
  );
}
