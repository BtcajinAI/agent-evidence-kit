#!/usr/bin/env node
import path from "node:path";
import { DEFAULT_CONFIG } from "./config.js";
import { parseArgs, toArray } from "./args.js";
import { redactObject } from "./redactor.js";
import { buildReport, resolveOutputPath } from "./report.js";
import { getRepositorySnapshot } from "./scan.js";
import {
  appendRun,
  ensureStore,
  writeJson,
  writeJsonIfMissing,
} from "./store.js";

const [, , command = "help", ...argv] = process.argv;
const options = parseArgs(argv);
const root = process.cwd();

try {
  await run(command, options);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}

async function run(name, opts) {
  switch (name) {
    case "init":
      await init(opts);
      break;
    case "log":
      await logRun(opts);
      break;
    case "scan":
      await scan();
      break;
    case "report":
      await report(opts);
      break;
    case "help":
    case "--help":
    case "-h":
      printHelp();
      break;
    default:
      throw new Error(`Unknown command "${name}". Run "node src/cli.js help".`);
  }
}

async function init(opts) {
  const directory = await ensureStore(root);
  const configPath = path.join(directory, "config.json");
  const config = {
    ...DEFAULT_CONFIG,
    projectName: path.basename(root),
  };

  const wrote = await writeJsonIfMissing(configPath, config, Boolean(opts.force));
  console.log(wrote ? `Created ${configPath}` : `Kept existing ${configPath}`);
  console.log(`Run log: ${path.join(directory, "runs.jsonl")}`);
}

async function logRun(opts) {
  if (!opts.task) {
    throw new Error("--task is required");
  }

  const run = redactObject({
    id: createRunId(),
    createdAt: new Date().toISOString(),
    task: opts.task,
    tool: opts.tool || "Codex",
    model: opts.model || "GPT series",
    status: opts.status || "completed",
    result: opts.result || "",
    impact: opts.impact || "",
    tokens: opts.tokens ? Number(opts.tokens) : 0,
    artifacts: toArray(opts.artifact || opts.artifacts),
    notes: opts.notes || "",
  });

  await appendRun(root, run);
  console.log(`Logged run ${run.id}`);
}

async function scan() {
  await ensureStore(root);
  const snapshot = getRepositorySnapshot(root);
  const outputPath = path.join(root, ".agent-evidence", "snapshot.json");
  await writeJson(outputPath, snapshot);
  console.log(`Wrote ${outputPath}`);
}

async function report(opts) {
  await ensureStore(root);
  const markdown = await buildReport(root, opts);
  const outputPath = resolveOutputPath(root, opts.output);
  await writeJson(path.join(root, ".agent-evidence", "last-report-meta.json"), {
    outputPath,
    generatedAt: new Date().toISOString(),
  });
  await import("node:fs/promises").then(({ mkdir, writeFile }) =>
    mkdir(path.dirname(outputPath), { recursive: true }).then(() =>
      writeFile(outputPath, markdown, "utf8"),
    ),
  );
  console.log(`Wrote ${outputPath}`);
}

function createRunId() {
  return `run_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function printHelp() {
  console.log(`Agent Evidence Kit

Usage:
  node src/cli.js init [--force]
  node src/cli.js log --task "..." [--tool Codex] [--model "GPT series"] [--result "..."] [--impact "..."] [--tokens 12000] [--artifact URL]
  node src/cli.js scan
  node src/cli.js report [--output proof-report.md] [--days 30] [--title "..."]
`);
}
