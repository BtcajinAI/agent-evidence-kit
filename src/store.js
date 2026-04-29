import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";

export async function ensureStore(root) {
  const directory = path.join(root, ".agent-evidence");
  await mkdir(directory, { recursive: true });

  const runsPath = path.join(directory, "runs.jsonl");
  if (!fs.existsSync(runsPath)) {
    await writeFile(runsPath, "", "utf8");
  }

  return directory;
}

export async function writeJsonIfMissing(filePath, value, force = false) {
  if (fs.existsSync(filePath) && !force) {
    return false;
  }

  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  return true;
}

export async function loadJson(filePath, fallback) {
  try {
    const content = await readFile(filePath, "utf8");
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

export async function writeJson(filePath, value) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function appendRun(root, run) {
  const directory = await ensureStore(root);
  const runsPath = path.join(directory, "runs.jsonl");
  await appendFile(runsPath, `${JSON.stringify(run)}\n`, "utf8");
}

export async function loadRuns(root) {
  const runsPath = path.join(root, ".agent-evidence", "runs.jsonl");

  try {
    const content = await readFile(runsPath, "utf8");
    return content
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}
