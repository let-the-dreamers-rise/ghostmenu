export function relativeTime(input: string | Date): string {
  const then = typeof input === "string" ? new Date(input) : input;
  const now = Date.now();
  const diff = Math.max(0, now - then.getTime());
  const sec = Math.floor(diff / 1000);
  if (sec < 45) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  const wk = Math.floor(day / 7);
  if (wk < 5) return `${wk}w ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  const yr = Math.floor(day / 365);
  return `${yr}y ago`;
}

export function moodLabel(mood: string): string {
  const map: Record<string, string> = {
    hungry: "Hungry",
    light: "Keeping it light",
    adventurous: "Adventurous",
    comfort: "Want comfort",
    healthy: "Eating healthy",
    indulgent: "Going indulgent",
  };
  return map[mood] ?? mood;
}

export function moodEmoji(mood: string): string {
  const map: Record<string, string> = {
    hungry: "🍔",
    light: "🥗",
    adventurous: "🌶️",
    comfort: "🍜",
    healthy: "🥑",
    indulgent: "🍰",
  };
  return map[mood] ?? "🍽️";
}

export function confidenceLabel(level: string): string {
  if (level === "certain") return "Locals back this";
  if (level === "strong") return "Clear standout";
  return "Best bet";
}
