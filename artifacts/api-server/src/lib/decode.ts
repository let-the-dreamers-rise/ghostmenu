import { openai } from "@workspace/integrations-openai-ai-server";
import type { Logger } from "pino";
import { HttpError } from "./http-error";

export type DecodeConfidence = "certain" | "strong" | "good";

export interface DecodedDishDraft {
  dish: string;
  plainEnglish: string;
  taste: string[];
  pronunciation: string;
  howToOrder: string;
  confidence: DecodeConfidence;
}

interface DecodeInput {
  dish: string;
  cuisineContext?: string | undefined;
}

const SYSTEM = `You are a confident, plainspoken food decoder. Given an unfamiliar dish or ingredient line from a menu, explain in plain English what it actually is, what it tastes like, how to pronounce it, and how to order it confidently.

Strict rules:
- plainEnglish: ONE short paragraph (2-3 sentences). No hedging. Real ingredients, real preparation. If you genuinely do not recognize the dish, return an empty string for plainEnglish — do NOT invent or hedge.
- taste: 2-5 short flavor / texture descriptors (1-3 words each). If you cannot honestly produce at least 2, return an empty array — never fabricate.
- pronunciation: a simple ALL-CAPS-by-syllable phonetic guide (e.g. "OO-nee KROO-doh"). If the dish is plain English already, return an empty string "".
- howToOrder: ONE short sentence on how a regular orders it (mods, what to ask, what NOT to ask). If you do not know, return an empty string.
- confidence: "certain" = household name, "strong" = well-known regional dish, "good" = recognizable but specialized. If you cannot meet "good" or higher with real knowledge, return an empty string for plainEnglish/howToOrder so the system can refuse honestly.

Output ONLY a JSON object with these keys: plainEnglish, taste, pronunciation, howToOrder, confidence.`;

function pickStr(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v.trim() : "";
}

function pickStrArray(obj: Record<string, unknown>, key: string): string[] {
  const v = obj[key];
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is string => typeof x === "string")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 5);
}

const CONFIDENCE_VALUES: readonly DecodeConfidence[] = [
  "certain",
  "strong",
  "good",
];

function isConfidence(v: unknown): v is DecodeConfidence {
  return (
    typeof v === "string" &&
    (CONFIDENCE_VALUES as readonly string[]).includes(v)
  );
}

export async function decodeDish(
  input: DecodeInput,
  log: Logger,
): Promise<DecodedDishDraft> {
  const dish = input.dish.trim();
  const userParts: string[] = [];
  userParts.push(`Dish: "${dish}"`);
  if (input.cuisineContext) {
    userParts.push(`Cuisine context: ${input.cuisineContext}`);
  }
  userParts.push("");
  userParts.push(
    "Respond with ONLY a JSON object: { plainEnglish, taste, pronunciation, howToOrder, confidence }.",
  );

  log.info({ dishLen: dish.length }, "Calling OpenAI for dish decode");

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
    log.error({ err }, "OpenAI decode call failed");
    throw new Error("AI decode service is unavailable. Please try again.");
  }

  const text = completion.choices[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("AI returned an empty decode.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    log.error({ text: text.slice(0, 500) }, "AI decode returned invalid JSON");
    throw new Error("AI returned an invalid response. Please try again.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("AI returned an invalid response shape.");
  }

  const obj = parsed as Record<string, unknown>;
  const plainEnglish = pickStr(obj, "plainEnglish");
  const howToOrder = pickStr(obj, "howToOrder");
  const taste = pickStrArray(obj, "taste");
  const pronunciation = pickStr(obj, "pronunciation");
  const confidence = obj.confidence;

  if (!plainEnglish || !howToOrder || taste.length < 2) {
    log.warn({ obj, dish }, "Decode rejected: low confidence or incomplete");
    throw new HttpError(
      422,
      "We couldn't decode that one with confidence. Try a clearer dish name or add a cuisine context.",
      "decode_low_confidence",
    );
  }
  if (!isConfidence(confidence)) {
    log.warn({ obj }, "Decode rejected: invalid confidence value");
    throw new HttpError(
      422,
      "We couldn't decode that one with confidence. Try a clearer dish name or add a cuisine context.",
      "decode_low_confidence",
    );
  }

  return {
    dish,
    plainEnglish,
    taste,
    pronunciation,
    howToOrder,
    confidence,
  };
}
