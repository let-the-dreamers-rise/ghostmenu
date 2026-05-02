import { openai } from "@workspace/integrations-openai-ai-server";
import type { Logger } from "pino";

export type Mood =
  | "hungry"
  | "light"
  | "adventurous"
  | "comfort"
  | "healthy"
  | "indulgent";

export interface TableDiner {
  name?: string | undefined;
  mood: Mood;
  dietaryNotes?: string | undefined;
}

export interface TablePick {
  forDiner: string;
  mood: string;
  dishName: string;
  why: string;
}

export interface TableOrderDraft {
  picks: TablePick[];
  sharedDish: string;
  sharedReason: string;
  balanceNote: string;
}

interface TableInput {
  menuText: string;
  diners: TableDiner[];
  cuisineContext?: string | undefined;
  restaurantName?: string | undefined;
  location?: string | undefined;
}

const SYSTEM = `You are a confident, opinionated local who orders for the whole table.
You are given a menu (verbatim text) and a list of diners with their moods and dietary notes.
Your job: pick ONE dish per diner that fits THAT diner's mood and dietary notes, plus ONE extra shared dish for the table.

Strict rules:
- Every dishName (per-diner picks AND sharedDish) MUST appear verbatim in the pasted menu.
- Each diner's pick must respect their dietaryNotes — never violate them.
- Coordinate the table: avoid two diners ordering the same dish; vary protein, cooking method, and intensity so the table doesn't end up with three identical heavy mains.
- The shared dish should be something that adds to the table — an appetizer, a side, a vegetable, a thing to pass around.
- "why" lines are ONE short sentence, opinionated, no hedging.
- "balanceNote" is one sentence about how the order plays as a whole.
- Output ONLY a JSON object — no prose around it.`;

function buildPrompt(input: TableInput): string {
  const parts: string[] = [];
  if (input.cuisineContext) parts.push(`Cuisine context: ${input.cuisineContext}`);
  if (input.restaurantName) parts.push(`Restaurant: ${input.restaurantName}`);
  if (input.location) parts.push(`Location: ${input.location}`);
  parts.push("");
  parts.push("Diners:");
  input.diners.forEach((d, i) => {
    const label = d.name?.trim() || `Diner ${i + 1}`;
    const dn = d.dietaryNotes ? ` — dietary: ${d.dietaryNotes}` : "";
    parts.push(`${i + 1}. ${label} — mood: ${d.mood}${dn}`);
  });
  parts.push("");
  parts.push("Menu text (verbatim — copy dish names from here):");
  parts.push("---");
  parts.push(input.menuText);
  parts.push("---");
  parts.push("");
  parts.push(
    `Respond with ONLY a JSON object: {"picks":[{"forDiner":"...","mood":"...","dishName":"...","why":"..."}],"sharedDish":"...","sharedReason":"...","balanceNote":"..."}`,
  );
  parts.push(
    `picks must have exactly ${input.diners.length} entries, in the same order as the diners listed above.`,
  );
  return parts.join("\n");
}

function pickStr(obj: Record<string, unknown>, key: string): string | null {
  const v = obj[key];
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

export async function generateTableOrder(
  input: TableInput,
  log: Logger,
): Promise<TableOrderDraft> {
  const prompt = buildPrompt(input);
  log.info({ diners: input.diners.length }, "Calling OpenAI for table order");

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
    log.error({ err }, "OpenAI table order call failed");
    throw new Error("AI is unavailable. Please try again.");
  }

  const text = completion.choices[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("AI returned an empty table order.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    log.error({ text: text.slice(0, 500) }, "Table AI returned invalid JSON");
    throw new Error("AI returned an invalid response. Please try again.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("AI returned an invalid response shape.");
  }

  const obj = parsed as Record<string, unknown>;
  const sharedDish = pickStr(obj, "sharedDish");
  const sharedReason = pickStr(obj, "sharedReason");
  const balanceNote = pickStr(obj, "balanceNote");
  const picksRaw = obj.picks;

  if (!sharedDish || !sharedReason || !balanceNote || !Array.isArray(picksRaw)) {
    throw new Error("AI returned an incomplete table order.");
  }

  if (picksRaw.length !== input.diners.length) {
    throw new Error(
      `AI returned ${picksRaw.length} picks but there are ${input.diners.length} diners.`,
    );
  }

  const picks: TablePick[] = [];
  for (let i = 0; i < picksRaw.length; i++) {
    const p = picksRaw[i];
    if (!p || typeof p !== "object") {
      throw new Error("AI returned an invalid pick.");
    }
    const po = p as Record<string, unknown>;
    const forDiner = pickStr(po, "forDiner");
    const mood = pickStr(po, "mood");
    const dishName = pickStr(po, "dishName");
    const why = pickStr(po, "why");
    if (!forDiner || !mood || !dishName || !why) {
      throw new Error(`AI returned an incomplete pick for diner ${i + 1}.`);
    }
    picks.push({ forDiner, mood, dishName, why });
  }

  // Server-side guard: every dish name must appear in the menu.
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const menuNorm = normalize(input.menuText);
  const isOnMenu = (name: string) => {
    const n = normalize(name);
    if (n.length < 2) return false;
    return menuNorm.includes(n);
  };

  for (const p of picks) {
    if (!isOnMenu(p.dishName)) {
      log.error({ dishName: p.dishName }, "Table pick not in menu");
      throw new Error(
        `AI picked "${p.dishName}" which doesn't appear on the menu. Please try again.`,
      );
    }
  }
  if (!isOnMenu(sharedDish)) {
    log.error({ sharedDish }, "Shared dish not in menu");
    throw new Error(
      `AI picked shared "${sharedDish}" which doesn't appear on the menu. Please try again.`,
    );
  }

  return { picks, sharedDish, sharedReason, balanceNote };
}
