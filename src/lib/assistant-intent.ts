export type ParsedIntent =
  | { kind: "reserve"; when: string; confidence: "high" | "medium" | "low"; raw: string }
  | { kind: "navigate"; destination: string; confidence: "high" | "medium" | "low"; raw: string }
  | { kind: "unknown"; suggestion: string; raw: string };

export function parseAssistantMessage(text: string): ParsedIntent {
  const raw = text.trim();
  const lower = raw.toLowerCase();

  const reserveMatch = lower.match(
    /(?:reserve|book|schedule)\s+(?:my\s+)?(?:usual\s+)?(?:charger\s+)?(?:(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday))\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i
  );
  if (reserveMatch) {
    const day = reserveMatch[1] ?? "tomorrow";
    let hour = Number(reserveMatch[2]);
    const minutes = reserveMatch[3] ? Number(reserveMatch[3]) : 0;
    const mer = reserveMatch[4]?.toLowerCase();
    if (mer === "pm" && hour < 12) hour += 12;
    if (mer === "am" && hour === 12) hour = 0;
    return {
      kind: "reserve",
      when: `${day} @ ${hour}:${minutes.toString().padStart(2, "0")}`,
      confidence: reserveMatch[3] || mer ? "high" : "medium",
      raw
    };
  }

  if (/route|drive|navigate/.test(lower) && /astana|almaty|shymkent/.test(lower)) {
    const dest = lower.includes("astana") ? "Astana" : lower.includes("shymkent") ? "Shymkent" : "Almaty";
    return { kind: "navigate", destination: dest, confidence: "medium", raw };
  }

  return {
    kind: "unknown",
    suggestion: 'Try: “Reserve tomorrow at 6pm” or “Navigate to Astana”.',
    raw
  };
}
