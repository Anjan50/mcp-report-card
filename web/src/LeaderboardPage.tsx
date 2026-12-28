import results from "../../leaderboard/results.json";
import { REPO_URL } from "./links.ts";

const SERVERS_FILE = `${REPO_URL}/blob/main/leaderboard/servers.json`;

export default function LeaderboardPage() {
  return (
    <main>
      <section className="board">
        <div className="leaderboard-intro">
          <h1>How popular MCP servers score</h1>
          <p className="lead">
            {results.length} well-known servers that anyone can use without signing in, graded again every week.
          </p>
        </div>
      </section>
      <section className="page">
        <table className="leaderboard">
          <thead>
            <tr><th>Grade</th><th>Server</th><th>Score</th><th>Tools</th><th>Checked</th></tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr key={result.name}>
                <td className={`table-grade grade-${result.grade}`}>{result.grade}</td>
                <th scope="row">
                  <a href={`#report=${result.report}`}>{result.name}</a>
                  {result.reviewNote && <p>{result.reviewNote}</p>}
                </th>
                <td>{result.score}</td>
                <td>{result.toolCount}</td>
                <td>{new Date(result.checkedAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="note">
          <p>
            Grades come from the public tool list only. They say how clear and careful it is, not whether
            the company or its code is safe. If a server is down, its last grade stays.
          </p>
          <p>
            <a href={SERVERS_FILE}>Add a server</a> or{" "}
            <a href={`${REPO_URL}/issues/new?template=bug.yml`}>tell us a grade is wrong</a>.
            Someone reads every serious safety finding before it appears here.
          </p>
        </div>
      </section>
    </main>
  );
}
