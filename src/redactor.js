const BASE_RULES = [
  {
    name: "OPENAI_API_KEY",
    pattern: /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  },
  {
    name: "GITHUB_TOKEN",
    pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/g,
  },
  {
    name: "GITHUB_FINE_GRAINED_TOKEN",
    pattern: /\bgithub_pat_[A-Za-z0-9_]{40,}\b/g,
  },
  {
    name: "SLACK_TOKEN",
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g,
  },
  {
    name: "JWT",
    pattern:
      /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    name: "PRIVATE_KEY",
    pattern:
      /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/g,
  },
  {
    name: "WEBHOOK",
    pattern: /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/g,
  },
];

export function redactText(value, options = {}) {
  let text = String(value ?? "");
  const rules = [...BASE_RULES, ...compileExtraPatterns(options.extraPatterns)];

  if (options.redactEmails) {
    rules.push({
      name: "EMAIL",
      pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    });
  }

  for (const rule of rules) {
    text = text.replace(rule.pattern, `[REDACTED_${rule.name}]`);
  }

  return text;
}

export function redactObject(value, options = {}) {
  if (typeof value === "string") {
    return redactText(value, options);
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactObject(item, options));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, redactObject(item, options)]),
    );
  }

  return value;
}

function compileExtraPatterns(patterns = []) {
  return patterns
    .map((source, index) => {
      try {
        return {
          name: `CUSTOM_${index + 1}`,
          pattern: new RegExp(source, "g"),
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}
