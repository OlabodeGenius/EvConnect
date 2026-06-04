export type ParsedIntent =
  | {
      kind: "reserve";
      when: string;
      startTime: Date;
      durationMinutes: number;
      preferUsual: boolean;
      confidence: "high" | "medium" | "low";
      raw: string;
    }
  | { kind: "navigate"; destination: string; confidence: "high" | "medium" | "low"; raw: string }
  | { kind: "unknown"; suggestion: string; raw: string };

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function resolveStartDate(dayWord: string, hour: number, minutes: number): Date {
  const now = new Date();
  const target = new Date(now);
  target.setSeconds(0, 0);
  target.setHours(hour, minutes, 0, 0);

  const lower = dayWord.toLowerCase();
  if (lower === "today") {
    if (target <= now) target.setDate(target.getDate() + 1);
    return target;
  }
  if (lower === "tomorrow") {
    target.setDate(target.getDate() + 1);
    return target;
  }

  const dayIndex = DAY_NAMES.indexOf(lower);
  if (dayIndex >= 0) {
    const current = now.getDay();
    let delta = dayIndex - current;
    if (delta <= 0) delta += 7;
    target.setDate(now.getDate() + delta);
    return target;
  }

  target.setDate(target.getDate() + 1);
  return target;
}

function parseDurationMinutes(lower: string): number {
  const hourMatch = lower.match(/for\s+(\d+)\s*hours?/);
  if (hourMatch) return Number(hourMatch[1]) * 60;
  const minMatch = lower.match(/for\s+(\d+)\s*(?:min|mins|minutes?)/);
  if (minMatch) return Number(minMatch[1]);
  return 60;
}

export function parseAssistantMessage(text: string): ParsedIntent {
  const raw = text.trim();
  const lower = raw.toLowerCase();

  const reserveMatch = lower.match(
    /(?:reserve|book|schedule)\s+(?:my\s+)?(?:(usual)\s+)?(?:charger\s+)?(?:(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday))\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i
  );
  if (reserveMatch) {
    const preferUsual = reserveMatch[1]?.toLowerCase() === "usual";
    const day = reserveMatch[2] ?? "tomorrow";
    let hour = Number(reserveMatch[3]);
    const minutes = reserveMatch[4] ? Number(reserveMatch[4]) : 0;
    const mer = reserveMatch[5]?.toLowerCase();
    if (mer === "pm" && hour < 12) hour += 12;
    if (mer === "am" && hour === 12) hour = 0;
    if (!mer && hour <= 12 && hour >= 1 && hour < 8) hour += 12;

    const startTime = resolveStartDate(day, hour, minutes);
    const durationMinutes = parseDurationMinutes(lower);

    return {
      kind: "reserve",
      when: `${day} @ ${hour}:${minutes.toString().padStart(2, "0")}`,
      startTime,
      durationMinutes,
      preferUsual,
      confidence: reserveMatch[4] || mer ? "high" : "medium",
      raw
    };
  }

  if (/route|drive|navigate/.test(lower) && /astana|almaty|shymkent/.test(lower)) {
    const dest = lower.includes("astana") ? "Astana" : lower.includes("shymkent") ? "Shymkent" : "Almaty";
    return { kind: "navigate", destination: dest, confidence: "medium", raw };
  }

  return {
    kind: "unknown",
    suggestion: 'Try: “Reserve my usual charger tomorrow at 6pm” or “Book tomorrow at 18:00 for 90 minutes”.',
    raw
  };
}
