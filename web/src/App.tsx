import { lazy, Suspense, useEffect, useState } from "react";
import { decodeReport } from "../../src/share.ts";
import type { Report } from "../../src/types.ts";
import { HomePage } from "./HomePage.tsx";
import { REPO_URL } from "./links.ts";
import { ReportPage } from "./ReportPage.tsx";

// Loaded only when opened, because it carries every server's full report.
const LeaderboardPage = lazy(() => import("./LeaderboardPage.tsx"));

/** The address decides what to show: "#report=..." holds a whole report, "#leaderboard" is the leaderboard. */
export function App() {
  const { report, error, leaderboard } = usePageFromAddress();
  return (
    <>
      <header className="site-header">
        <a className="site-name" href="#">MCP Report Card</a>
        <nav>
          <a href="#leaderboard">Leaderboard</a>
          <a href={REPO_URL}>GitHub</a>
        </nav>
      </header>
      {report ? <ReportPage report={report} />
        : leaderboard ? <Suspense><LeaderboardPage /></Suspense>
        : <HomePage linkError={error} />}
      <footer className="site-footer">
        <p>Checks run in your browser. Nothing you enter is stored.</p>
        <p>Free and open source. <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>Add a check of your own</a></p>
      </footer>
    </>
  );
}

function usePageFromAddress() {
  const [state, setState] = useState<{ report?: Report; error?: string; leaderboard?: boolean }>({});
  useEffect(() => {
    let latest = 0;
    async function load() {
      const request = ++latest;
      const encoded = location.hash.match(/^#report=(.*)$/)?.[1];
      const next = encoded === undefined ? { leaderboard: location.hash === "#leaderboard" } : await decodeReport(encoded).then(
        (report) => ({ report }),
        (error: Error) => ({ error: error.message }),
      );
      if (request !== latest) return;
      setState(next);
      window.scrollTo(0, 0);
    }
    void load();
    addEventListener("hashchange", load);
    return () => { latest = -1; removeEventListener("hashchange", load); };
  }, []);
  return state;
}
