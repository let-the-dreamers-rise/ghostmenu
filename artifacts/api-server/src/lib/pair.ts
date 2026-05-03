import { openai } from "@workspace/integrations-openai-ai-server";
import type { Logger } from "pino";

export interface PairingItem {
  name: string;
  note: string;
}

export interface DishPairingsDraft {
  dish: string;
  wine: PairingItem;
  cocktail: PairingItem;
  nonAlcoholic: PairingItem;
}

interface PairInput {
  dish: string;
  notes?: string | undefined;
}

const SYSTEM = `You are a confident sommelier and bartender who can pair any dish with a wine, a cocktail, and a non-alcoholic option — fast, no hedging, with one short reason each.

Strict rules:
- Each pairing is { name, note }. Name is the specific drink (e.g. "Chianti Classico", "Negroni", "Salty paloma mocktail"). Note is ONE short sentence on why it works with this dish (acidity / weight / cooking method / flavor bridge).
- Always return all three pairings.
- Do not invent fake wines or vintages. Stick to widely-recognized varietals, classic cocktails, and real-world non-alcoholic categories.
- If the dish is genuinely incoherent (e.g. random text), still produce safe, broadly-applicable pairings — never error out.

Output ONLY a JSON object with these keys: wine{name,note}, cocktail{name,note}, nonAlcoholic{name,note}.`;

function pickPairing(obj: unknown): PairingItem | null {
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name.trim() : "";
  const note = typeof o.note === "string" ? o.note.trim() : "";
  if (!name || !note) return null;
  return { name, note };
}

export async function generatePairings(
  input: PairInput,
  log: Logger,
): Promise<DishPairingsDraft> {
  const dish = input.dish.trim();
  const userParts: string[] = [];
  userParts.push(`Dish: "${dish}"`);
  if (input.notes) userParts.push(`Notes: ${input.notes}`);
  userParts.push("");
  userParts.push(
    "Respond with ONLY a JSON object: { wine: { name, note }, cocktail: { name, note }, nonAlcoholic: { name, note } }.",
  );

  log.info({ dishLen: dish.length }, "Calling OpenAI for pairings");

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-4.1",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: userParts.join("\n") },
      ],
    });
  } catch (err) {
    log.error({ err }, "OpenAI pair call failed");
    throw new Error("AI pairing service is unavailable. Please try again.");
  }

  const text = completion.choices[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("AI returned an empty pairing.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    log.error({ text: text.slice(0, 500) }, "AI pair returned invalid JSON");
    throw new Error("AI returned an invalid response. Please try again.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("AI returned an invalid response shape.");
  }

  const obj = parsed as Record<string, unknown>;
  const wine = pickPairing(obj.wine);
  const cocktail = pickPairing(obj.cocktail);
  const nonAlcoholic = pickPairing(obj.nonAlcoholic);

  if (!wine || !cocktail || !nonAlcoholic) {
    log.error({ obj }, "Pairings missing one or more entries");
    throw new Error("AI returned incomplete pairings. Please try again.");
  }

  return { dish, wine, cocktail, nonAlcoholic };
}
