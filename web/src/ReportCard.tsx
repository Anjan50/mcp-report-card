import { checks } from "../../src/checks/index.ts";
import type { Report } from "../../src/types.ts";

/** The paper card: server name, handwritten grade, and one line per check. */
export function ReportCard({ report }: { report: Report }) {
  return (
    <article className="card" aria-label={`Report card for ${report.server.name}`}>
      <div className="card-top">
        <div>
          <h2>{report.server.name}</h2>
          <p>{report.toolCount} {report.toolCount === 1 ? "tool" : "tools"}, {report.score} out of 100</p>
        </div>
        <div className={`grade grade-${report.grade}`} key={report.checkedAt + report.server.name}>
          <span className="visually-hidden">Grade </span>{report.grade}
          <svg viewBox="0 0 120 110" aria-hidden="true">
            <path pathLength="1" d="M70 8C30 2 6 28 9 58c3 32 35 46 62 42 30-4 45-29 41-54C108 18 78 3 46 14" />
          </svg>
        </div>
      </div>
      <ul className="card-rows">
        {report.results.map(({ checkId, findings, notChecked }) => (
          <li key={checkId}>
            <span>{checks.find((check) => check.id === checkId)?.title}</span>
            {findings.length > 0
              ? <span className="fail">{findings.length} to fix</span>
              : notChecked ? <span>Not checked</span> : <span className="pass">Pass</span>}
          </li>
        ))}
      </ul>
    </article>
  );
}
