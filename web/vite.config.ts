import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves the site from /<repository name>/.
export default defineConfig({ base: "/mcp-report-card/", plugins: [react()] });
