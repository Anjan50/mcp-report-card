import { useEffect, useState } from "react";
import { decodeReport } from "../../src/share.ts";
import type { Report } from "../../src/types.ts";
import { HomePage } from "./HomePage.tsx";
import { REPO_URL } from "./links.ts";
import { ReportPage } from "./ReportPage.tsx";

/** The address decides what to show: "#report=..." holds a whole report, anything else is the home page. */
export function App() {
  const { report, error } = useReportFromAddress();
  return (
    <>
      <header className="site-header">
        <a className="site-name" href="#">MCP Report Card</a>
        <a href={REPO_URL}>GitHub</a>
      </header>
      {report ? <ReportPage report={report} /> : <HomePage linkError={error} />}
      <footer className="site-footer">
        <p>Checks run in your browser. Nothing you enter is stored.</p>
        <p>Free and open source. <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>Add a check of your own</a></p>
      </footer>
    </>
  );
}

function useReportFromAddress() {
  const [state, setState] = useState<{ report?: Report; error?: string }>({});
  useEffect(() => {
    let latest = 0;
    async function load() {
      const request = ++latest;
      const encoded = location.hash.match(/^#report=(.*)$/)?.[1];
      const next = encoded === undefined ? {} : await decodeReport(encoded).then(
        (report) => ({ report }),
        (error: Error) => ({ error: error.message }),
      );
      if (request !== latest) return;
      setState(next);
      if (encoded !== undefined || location.hash === "") window.scrollTo(0, 0);
    }
    void load();
    addEventListener("hashchange", load);
    return () => { latest = -1; removeEventListener("hashchange", load); };
  }, []);
  return state;
}
