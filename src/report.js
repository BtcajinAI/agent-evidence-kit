import path from "node:path";
import { loadConfig } from "./config.js";
import { formatCountMap, markdownList, relativeDate } from "./format.js";
import { getGitSummary } from "./git.js";
import { summarizeRuns } from "./metrics.js";
import { redactText } from "./redactor.js";
import { getRepositorySnapshot } from "./scan.js";
import { loadRuns } from "./store.js";

export async function buildReport(root, options = {}) {
  const config = await loadConfig(root);
  const runs = await loadRuns(root);
  const days = Number(options.days || 30);
  const metrics = summarizeRuns(runs, days);
  const git = getGitSummary(root);
  const snapshot = getRepositorySnapshot(root);

  const lines = [
    `# ${options.title || `${config.projectName} Agent Evidence Report`}`,
    "",
    `Generated at: ${new Date().toISOString()}`,
    `Window: last ${days} days`,
    "",
    "## Project Summary",
    "",
    config.summary,
    "",
    "## Core Pain Point",
    "",
    config.corePain,
    "",
    "## AI Workflow",
    "",
    markdownList(config.workflow),
    "",
    "## Toolchain",
    "",
    `Tools: ${config.tools.join(", ") || "None"}`,
    `Models: ${config.models.join(", ") || "None"}`,
    "",
    "## Run Metrics",
    "",
    `Total runs: ${metrics.totalRuns}`,
    `Estimated tokens: ${metrics.totalTokens}`,
    `Artifacts linked: ${metrics.artifactCount}`,
    `Status mix: ${formatCountMap(metrics.statusCounts)}`,
    `Tool mix: ${formatCountMap(metrics.toolCounts)}`,
    `Model mix: ${formatCountMap(metrics.modelCounts)}`,
    "",
    "## Recent Agent Runs",
    "",
    formatRuns(metrics.recentRuns.slice(0, 10)),
    "",
    "## Repository Snapshot",
    "",
    `Files scanned: ${snapshot.fileCount}`,
    `Approximate text lines: ${snapshot.totalLines}`,
    `Files by extension: ${formatCountMap(snapshot.byExtension)}`,
    `Package scripts: ${formatCountMap(snapshot.packageScripts)}`,
    "",
    "## Git State",
    "",
    `Repository: ${git.isRepository ? "yes" : "no"}`,
    `Branch: ${git.branch || "n/a"}`,
    `Remote: ${git.remote || "n/a"}`,
    `Latest commit: ${git.latestCommit || "n/a"}`,
    `Changed files: ${git.changedFiles}`,
    "",
    "## Proof Links",
    "",
    markdownList(config.proofLinks),
    "",
    "## Review Notes",
    "",
    "This report is generated locally. Review it before publishing and remove private customer names, internal URLs, screenshots, or business-sensitive details.",
    "",
  ];

  return redactText(lines.join("\n"), config.redaction);
}

function formatRuns(runs) {
  if (runs.length === 0) {
    return "No runs recorded yet.";
  }

  return runs
    .map((run) => {
      const artifacts = Array.isArray(run.artifacts) && run.artifacts.length > 0
        ? `\n  Artifacts: ${run.artifacts.join(", ")}`
        : "";

      return [
        `- ${relativeDate(run.createdAt)} | ${run.status || "unknown"} | ${run.tool || "unknown"} / ${run.model || "unknown"}`,
        `  Task: ${run.task || "n/a"}`,
        `  Result: ${run.result || "n/a"}`,
        `  Impact: ${run.impact || "n/a"}${artifacts}`,
      ].join("\n");
    })
    .join("\n");
}

export function resolveOutputPath(root, output) {
  if (!output) {
    return path.join(root, ".agent-evidence", "report.md");
  }

  return path.isAbsolute(output) ? output : path.join(root, output);
}
