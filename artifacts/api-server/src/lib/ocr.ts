import { openai } from "@workspace/integrations-openai-ai-server";
import type { Logger } from "pino";

export interface OcrResult {
  menuText: string;
  detectedRestaurantName?: string;
  detectedCuisine?: string;
}

const SYSTEM = `You are an expert OCR engine specialized in restaurant menus.
You receive a single photo of a menu and return clean, structured menu text.

Rules:
- Transcribe every dish name you can read, with its description and price when visible.
- One dish per line. Format: "Dish Name — short description — $price" (omit dashes for missing parts).
- Group sections with a single header line in ALL CAPS (e.g. "STARTERS", "MAINS", "DESSERTS") when sections are visible.
- Do NOT invent dishes you can't read. If something is illegible, skip it.
- Detect the restaurant name and cuisine if they are visible on the photo.
- Return ONLY a JSON object — no prose around it.`;

const USER_INSTRUCTION = `Extract the menu from this photo. Respond with ONLY a JSON object:
{"menuText":"...","detectedRestaurantName":"...","detectedCuisine":"..."}
Leave detectedRestaurantName / detectedCuisine as empty string if not visible.`;

const DATA_URL_RE = /^data:image\/(png|jpe?g|webp|heic|heif|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isValidImageDataUrl(s: string): boolean {
  if (s.length < 100) return false;
  if (s.length > 12_000_000) return false; // ~9MB raw image cap
  return DATA_URL_RE.test(s);
}

export async function ocrMenuImage(
  imageDataUrl: string,
  log: Logger,
): Promise<OcrResult> {
  log.info({ size: imageDataUrl.length }, "Calling OpenAI vision OCR");

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-4.1",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: [
            { type: "text", text: USER_INSTRUCTION },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    });
  } catch (err) {
    log.error({ err }, "OpenAI vision OCR call failed");
    throw new Error("Couldn't read the menu photo. Try a clearer, brighter shot.");
  }

  const text = completion.choices[0]?.message?.content ?? "";
  if (!text.trim()) {
    throw new Error("Couldn't extract any menu text from the photo.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    log.error({ text: text.slice(0, 300) }, "OCR returned invalid JSON");
    throw new Error("Couldn't read the menu photo. Try a clearer shot.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Couldn't read the menu photo. Try a clearer shot.");
  }

  const obj = parsed as Record<string, unknown>;
  const menuText = typeof obj.menuText === "string" ? obj.menuText.trim() : "";
  if (menuText.length < 20) {
    throw new Error(
      "Couldn't make out enough of the menu in that photo. Try a closer, clearer shot.",
    );
  }

  const detectedRestaurantName =
    typeof obj.detectedRestaurantName === "string" && obj.detectedRestaurantName.trim()
      ? obj.detectedRestaurantName.trim()
      : undefined;
  const detectedCuisine =
    typeof obj.detectedCuisine === "string" && obj.detectedCuisine.trim()
      ? obj.detectedCuisine.trim()
      : undefined;

  const result: OcrResult = { menuText };
  if (detectedRestaurantName) result.detectedRestaurantName = detectedRestaurantName;
  if (detectedCuisine) result.detectedCuisine = detectedCuisine;
  return result;
}
