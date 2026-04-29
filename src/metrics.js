import { numberOrZero } from "./format.js";

export function summarizeRuns(runs, days = 30, now = new Date()) {
  const since = new Date(now);
  since.setDate(since.getDate() - numberOrZero(days));

  const filtered = runs.filter((run) => {
    const createdAt = new Date(run.createdAt);
    return !Number.isNaN(createdAt.getTime()) && createdAt >= since;
  });

  const summary = {
    totalRuns: filtered.length,
    totalTokens: 0,
    artifactCount: 0,
    statusCounts: {},
    toolCounts: {},
    modelCounts: {},
    recentRuns: [...filtered].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    ),
  };

  for (const run of filtered) {
    increment(summary.statusCounts, run.status || "unknown");
    increment(summary.toolCounts, run.tool || "unknown");
    increment(summary.modelCounts, run.model || "unknown");
    summary.totalTokens += numberOrZero(run.tokens);
    summary.artifactCount += Array.isArray(run.artifacts)
      ? run.artifacts.length
      : 0;
  }

  return summary;
}

function increment(map, key) {
  map[key] = (map[key] || 0) + 1;
}
