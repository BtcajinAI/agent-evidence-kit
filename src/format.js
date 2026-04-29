export function formatCountMap(map) {
  const entries = Object.entries(map || {}).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    return "None";
  }

  return entries.map(([key, value]) => `${key}: ${value}`).join(", ");
}

export function markdownList(items, fallback = "None") {
  const values = (items || []).filter(Boolean);
  if (values.length === 0) {
    return fallback;
  }

  return values.map((item) => `- ${item}`).join("\n");
}

export function numberOrZero(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }

  return parsed;
}

export function relativeDate(value) {
  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toISOString();
}
