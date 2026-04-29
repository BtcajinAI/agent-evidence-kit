import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set([
  ".git",
  ".agent-evidence",
  "coverage",
  "dist",
  "node_modules",
]);

export function getRepositorySnapshot(root) {
  const files = [];
  walk(root, root, files);

  const byExtension = {};
  let totalLines = 0;

  for (const file of files) {
    const extension = path.extname(file.relativePath) || "[none]";
    byExtension[extension] = (byExtension[extension] || 0) + 1;
    totalLines += file.lines;
  }

  return {
    generatedAt: new Date().toISOString(),
    fileCount: files.length,
    totalLines,
    byExtension,
    packageScripts: readPackageScripts(root),
  };
}

function walk(root, current, files) {
  const entries = fs.readdirSync(current, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory() && IGNORE_DIRS.has(entry.name)) {
      continue;
    }

    const absolutePath = path.join(current, entry.name);
    if (entry.isDirectory()) {
      walk(root, absolutePath, files);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const relativePath = path.relative(root, absolutePath);
    files.push({
      relativePath,
      lines: countTextLines(absolutePath),
    });
  }
}

function countTextLines(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size > 512 * 1024) {
    return 0;
  }

  const buffer = fs.readFileSync(filePath);
  if (buffer.includes(0)) {
    return 0;
  }

  const text = buffer.toString("utf8");
  if (!text) {
    return 0;
  }

  return text.split(/\r\n|\r|\n/).length;
}

function readPackageScripts(root) {
  const packagePath = path.join(root, "package.json");
  if (!fs.existsSync(packagePath)) {
    return {};
  }

  try {
    const json = JSON.parse(fs.readFileSync(packagePath, "utf8"));
    return json.scripts || {};
  } catch {
    return {};
  }
}
