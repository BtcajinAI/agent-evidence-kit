import path from "node:path";
import { loadJson } from "./store.js";

export const DEFAULT_CONFIG = {
  projectName: null,
  summary: "A project built with AI-agent-assisted development.",
  corePain:
    "AI-assisted work can be hard to prove because useful context is scattered across logs, commits, screenshots, and notes.",
  workflow: [
    "Define the task and success criteria.",
    "Use an AI agent to inspect the codebase and propose an implementation path.",
    "Implement, test, and iterate with human review.",
    "Record outcomes, artifacts, and measurable impact.",
  ],
  tools: ["Codex"],
  models: ["GPT series"],
  proofLinks: [],
  redaction: {
    redactEmails: false,
    extraPatterns: [],
  },
};

export async function loadConfig(root) {
  const configPath = path.join(root, ".agent-evidence", "config.json");
  const config = await loadJson(configPath, {});
  const merged = {
    ...DEFAULT_CONFIG,
    ...config,
    redaction: {
      ...DEFAULT_CONFIG.redaction,
      ...(config.redaction || {}),
    },
  };

  if (!merged.projectName) {
    merged.projectName = path.basename(root);
  }

  return merged;
}
