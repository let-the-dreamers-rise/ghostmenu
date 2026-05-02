import { openai } from "@workspace/integrations-openai-ai-server";
import type { LocalSourceRecord } from "@workspace/db";
import type { Logger } from "pino";

export type Mood =
  | "hungry"
  | "light"
  | "adventurous"
  | "comfort"
  | "healthy"
  | "indulgent";

export type Confidence = "certain" | "strong" | "good";

export interface RecommendationDraft {
  dishName: string;
  tagline: string;
  explanation: string;
  insiderTip: string;
  confidenceLevel: Confidence;
  alternativedish: string;
  usedSources: LocalSourceRecord[];
}

interface RecommendInput {
  menuText: string;
  mood: Mood;
  cuisineContext?: string | undefined;
  dietaryNotes?: string | undefined;
  restaurantName?: string | undefined;
  location?: string | undefined;
  localSources: LocalSourceRecord[];
}

const SYSTEM = `You are a confident, opinionated local friend who tells someone exactly what to order.
You do NOT hedge. You speak with personality and specificity. You sound like a real person, not a chatbot.
You are given a menu (verbatim text), the diner's mood, optional dietary notes, and a list of REAL snippets locals have said about this restaurant.

Strict rules:
- The recommended dishName MUST be copied verbatim from the menu text the user provided. Do not invent dish names.
- The alternativedish MUST also be copied verbatim from the menu.
- If localSources are provided, your recommendation should be informed by them. Cite them by including the indexes (1-based) of the sources you actually leaned on, in a "usedSourceIndexes" array.
- If localSources is empty, base the pick on the menu and mood; usedSourceIndexes must be [].
- Respect dietaryNotes strictly — never recommend something that violates them.
- Confidence: "certain" = locals strongly back this dish; "strong" = clear menu standout that fits the mood; "good" = best available match but not obvious.
- Output ONLY a JSON object — no prose around it.`;

function localSourcesBlock(sources: LocalSourceRecord[]): string {
  if (sources.length === 0) return "Local sources: (none)";
  const lines = sources.map(
    (s, i) =>
      `${i + 1}. [${s.source}] ${s.sourceTitle} — "${s.quote}" (${s.sourceUrl})`,
  );
  return `Local sources:\n${lines.join("\n")}`;
}

function buildPrompt(input: RecommendInput): string {
  const parts: string[] = [];
  parts.push(`Diner mood: ${input.mood}`);
  if (input.dietaryNotes) parts.push(`Dietary notes: ${input.dietaryNotes}`);
  if (input.cuisineContext) parts.push(`Cuisine context: ${input.cuisineContext}`);
  if (input.restaurantName) parts.push(`Restaurant: ${input.restaurantName}`);
  if (input.location) parts.push(`Location: ${input.location}`);
  parts.push("");
  parts.push("Menu text (verbatim — copy dish names from here):");
  parts.push("---");
  parts.push(input.menuText);
  parts.push("---");
  parts.push("");
  parts.push(localSourcesBlock(input.localSources));
  parts.push("");
  parts.push(
    `Respond with ONLY a JSON object: {"dishName":"...","tagline":"...","explanation":"...","insiderTip":"...","confidenceLevel":"certain|strong|good","alternativedish":"...","usedSourceIndexes":[1,2]}`,
  );
  return parts.join("\n");
}

const CONFIDENCE_VALUES: readonly Confidence[] = ["certain", "strong", "good"];

function isConfidence(v: unknown): v is Confidence {
  return typeof v === "string" && (CONFIDENCE_VALUES as readonly string[]).includes(v);
}

function pickStr(obj: Record<string, unknown>, key: string): string | null {
  const v = obj[key];
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

export async function generateRecommendation(
  input: RecommendInput,
  log: Logger,
): Promise<RecommendationDraft> {
  const prompt = buildPrompt(input);

  log.info({ mood: input.mood, sources: input.localSources.length }, "Calling OpenAI for recommendation");

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-4.1",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: prompt },
      ],
    });
  } catch (err) {
    log.error({ err }, "OpenAI recommendation call failed");
    throw new Error("AI recommendation service is unavailable. Please try again.");
  }

  const text = completion.choices[0]?.message?.content ?? "";
  if (!text.trim()) {
    throw new Error("AI returned an empty recommendation.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    log.error({ text: text.slice(0, 500) }, "AI returned invalid JSON");
    throw new Error("AI returned an invalid response. Please try again.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("AI returned an invalid response shape.");
  }

  const obj = parsed as Record<string, unknown>;
  const dishName = pickStr(obj, "dishName");
  const tagline = pickStr(obj, "tagline");
  const explanation = pickStr(obj, "explanation");
  const insiderTip = pickStr(obj, "insiderTip");
  const alternativedish = pickStr(obj, "alternativedish");
  const confidenceLevel = obj.confidenceLevel;

  if (!dishName || !tagline || !explanation || !insiderTip || !alternativedish) {
    log.error({ obj }, "Recommendation missing required fields");
    throw new Error("AI returned an incomplete recommendation.");
  }
  if (!isConfidence(confidenceLevel)) {
    throw new Error("AI returned an invalid confidence level.");
  }

  // Server-side guard: both dish names must actually appear in the pasted
  // menu text. We normalize whitespace + case and require the model's name
  // to appear as a substring (or vice versa for short menu entries).
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const menuNorm = normalize(input.menuText);
  const isOnMenu = (name: string) => {
    const n = normalize(name);
    if (n.length < 2) return false;
    return menuNorm.includes(n);
  };
  if (!isOnMenu(dishName)) {
    log.error({ dishName }, "AI dish name not found verbatim in menu");
    throw new Error(
      `AI suggested "${dishName}" which doesn't appear on the menu. Please try again.`,
    );
  }
  if (!isOnMenu(alternativedish)) {
    log.error({ alternativedish }, "AI alternative dish not found verbatim in menu");
    throw new Error(
      `AI suggested backup "${alternativedish}" which doesn't appear on the menu. Please try again.`,
    );
  }

  const idxRaw = obj.usedSourceIndexes;
  const usedIndexes = Array.isArray(idxRaw)
    ? idxRaw.filter((i): i is number => typeof i === "number" && Number.isInteger(i))
    : [];
  const usedSources = usedIndexes
    .map((i) => input.localSources[i - 1])
    .filter((s): s is LocalSourceRecord => Boolean(s));

  // De-dupe by URL while keeping order
  const seen = new Set<string>();
  const dedupedUsed: LocalSourceRecord[] = [];
  for (const s of usedSources) {
    if (seen.has(s.sourceUrl)) continue;
    seen.add(s.sourceUrl);
    dedupedUsed.push(s);
  }

  return {
    dishName,
    tagline,
    explanation,
    insiderTip,
    confidenceLevel,
    alternativedish,
    usedSources: dedupedUsed,
  };
}
