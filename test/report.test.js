import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildReport } from "../src/report.js";

test("buildReport includes project metadata and redacts secrets", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "agent-evidence-"));
  await mkdir(path.join(root, ".agent-evidence"));
  await writeFile(
    path.join(root, "package.json"),
    JSON.stringify({ scripts: { test: "node --test" } }),
    "utf8",
  );
  await writeFile(
    path.join(root, ".agent-evidence", "config.json"),
    JSON.stringify({
      projectName: "Demo",
      summary: "Demo summary sk-abcdefghijklmnopqrstuvwxyz123456",
      redaction: { redactEmails: true },
    }),
    "utf8",
  );
  await writeFile(
    path.join(root, ".agent-evidence", "runs.jsonl"),
    `${JSON.stringify({
      createdAt: "2026-04-28T00:00:00.000Z",
      task: "Implement report",
      tool: "Codex",
      model: "GPT series",
      status: "completed",
      result: "Report generated",
      impact: "Saved review time",
      tokens: 1000,
    })}\n`,
    "utf8",
  );

  const markdown = await buildReport(root, {
    title: "Custom Report",
    days: 3650,
  });

  assert.match(markdown, /# Custom Report/);
  assert.match(markdown, /Total runs: 1/);
  assert.match(markdown, /\[REDACTED_OPENAI_API_KEY\]/);
});
