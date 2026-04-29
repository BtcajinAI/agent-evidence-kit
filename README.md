# Agent Evidence Kit

Agent Evidence Kit is a small local CLI that turns AI agent development sessions
into redacted, auditable Markdown reports.

It is useful when your AI work is real but the proof is scattered across
terminal logs, screenshots, commits, pull requests, product demos, and notes.
The CLI records task-level evidence, scans a repository snapshot, redacts common
secrets, and generates a report that can be shared safely.

## Features

- Record AI agent runs with tool, model, outcome, token estimate, artifacts, and impact.
- Generate a Markdown report for applications, internal reviews, or project retrospectives.
- Scan repository metadata, file counts, line counts, package scripts, and git status.
- Redact common secrets such as API keys, GitHub tokens, JWTs, private keys, and webhooks.
- Run with Node.js only. No external dependencies are required.

## Quick Start

```bash
npm test
node src/cli.js init
node src/cli.js log --task "Built the first CLI workflow" --tool Codex --model "GPT series" --result "Created init, log, scan, and report commands" --impact "Reduced manual proof writing into one generated report" --tokens 12000
node src/cli.js scan
node src/cli.js report --output proof-report.md
```

The generated report can be attached as proof, linked from a GitHub repository,
or used as a clean summary of how AI agents contributed to a project.

## Commands

```bash
node src/cli.js init
```

Creates `.agent-evidence/config.json` and an empty local run log.

```bash
node src/cli.js log --task "..." --tool Codex --model "GPT series" --result "..."
```

Appends one AI agent work session to `.agent-evidence/runs.jsonl`.

```bash
node src/cli.js scan
```

Writes a repository snapshot to `.agent-evidence/snapshot.json`.

```bash
node src/cli.js report --output proof-report.md
```

Generates a redacted Markdown evidence report.

## Publish to GitHub

After creating a GitHub repository, connect it as the remote and push:

```bash
git remote add origin https://github.com/YOUR_NAME/agent-evidence-kit.git
git commit -m "Initial Agent Evidence Kit"
git push -u origin main
```

If git asks for an identity, configure it locally:

```bash
git config user.name "YOUR_NAME"
git config user.email "YOUR_EMAIL"
```

## Example Application Summary

This repository demonstrates an AI-agent-driven workflow for capturing,
redacting, and presenting proof of real development work. The core pain point is
that AI-assisted development often produces value across many surfaces: terminal
logs, commits, tests, screenshots, pull requests, and deployment links. Agent
Evidence Kit turns those traces into a structured report with a repeatable flow:
record the agent session, scan the repository, summarize the impact, and redact
sensitive information before sharing.

## Safety Notes

Generated local evidence is stored under `.agent-evidence/`, which is ignored by
git by default. Review any report before publishing it, especially if it includes
customer names, internal URLs, or screenshots.

## License

MIT
