import { generateImageBuffer } from "@workspace/integrations-openai-ai-server";
import type { Logger } from "pino";

interface DishImageInput {
  dishName: string;
  cuisineContext?: string | undefined;
  restaurantName?: string | undefined;
}

function buildPrompt(input: DishImageInput): string {
  const parts: string[] = [];
  parts.push(
    `An overhead, photoreal close-up food photograph of "${input.dishName}".`,
  );
  if (input.cuisineContext) parts.push(`Style: ${input.cuisineContext} cuisine.`);
  if (input.restaurantName) {
    parts.push(`Plated as it would be served at ${input.restaurantName}.`);
  }
  parts.push(
    "Warm restaurant lighting, shallow depth of field, on a real ceramic plate, on a wooden or marble table, no text, no labels, no menus, no people. Editorial food magazine quality.",
  );
  return parts.join(" ");
}

/**
 * Generate a photoreal image of the recommended dish.
 * Returns a data URL, or null if generation failed (so the recommendation
 * still ships even if image gen flakes — image is a bonus, not core).
 */
export async function generateDishImageDataUrl(
  input: DishImageInput,
  log: Logger,
): Promise<string | null> {
  const prompt = buildPrompt(input);
  const startedAt = Date.now();
  try {
    const buf = await generateImageBuffer(prompt, "1024x1024");
    if (!buf || buf.length === 0) {
      log.warn("Dish image generation returned empty buffer");
      return null;
    }
    const dataUrl = `data:image/png;base64,${buf.toString("base64")}`;
    log.info(
      { ms: Date.now() - startedAt, bytes: buf.length },
      "Generated dish image",
    );
    return dataUrl;
  } catch (err) {
    // Non-fatal: log and return null so the recommendation still ships.
    log.warn({ err }, "Dish image generation failed; continuing without image");
    return null;
  }
}
