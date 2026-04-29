import test from "node:test";
import assert from "node:assert/strict";
import { summarizeRuns } from "../src/metrics.js";

test("summarizeRuns aggregates recent runs", () => {
  const now = new Date("2026-04-29T00:00:00.000Z");
  const summary = summarizeRuns(
    [
      {
        createdAt: "2026-04-28T00:00:00.000Z",
        status: "completed",
        tool: "Codex",
        model: "GPT series",
        tokens: 100,
        artifacts: ["https://example.com/pr/1"],
      },
      {
        createdAt: "2026-03-01T00:00:00.000Z",
        status: "completed",
        tool: "Cursor",
        model: "Claude series",
        tokens: 999,
        artifacts: [],
      },
    ],
    30,
    now,
  );

  assert.equal(summary.totalRuns, 1);
  assert.equal(summary.totalTokens, 100);
  assert.equal(summary.artifactCount, 1);
  assert.deepEqual(summary.toolCounts, { Codex: 1 });
});
