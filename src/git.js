import { execFileSync } from "node:child_process";

function git(args, root) {
  try {
    return execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

export function getGitSummary(root) {
  const insideWorkTree = git(["rev-parse", "--is-inside-work-tree"], root);
  if (insideWorkTree !== "true") {
    return {
      isRepository: false,
      branch: null,
      remote: null,
      latestCommit: null,
      changedFiles: 0,
      statusLines: [],
    };
  }

  const status = git(["status", "--short"], root) || "";
  const statusLines = status.split("\n").filter(Boolean);

  return {
    isRepository: true,
    branch: git(["branch", "--show-current"], root) || "detached",
    remote: git(["remote", "get-url", "origin"]),
    latestCommit: git(["log", "-1", "--pretty=format:%h %s (%ci)"], root),
    changedFiles: statusLines.length,
    statusLines,
  };
}
