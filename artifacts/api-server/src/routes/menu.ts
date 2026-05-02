import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { desc, eq } from "drizzle-orm";
import { db, recommendationsTable, type LocalSourceRecord } from "@workspace/db";
import {
  AnalyzeMenuBody,
  AnalyzeMenuResponse,
  GetMenuHistoryResponse,
  GetMenuRecommendationParams,
  GetMenuRecommendationResponse,
} from "@workspace/api-zod";
import { fetchLocalIntel } from "../lib/local-intel";
import { generateRecommendation, type Mood } from "../lib/recommend";

const router: IRouter = Router();

class HttpError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    if (code) this.code = code;
  }
}

function shapeRecommendation(row: typeof recommendationsTable.$inferSelect) {
  return {
    id: row.id,
    dishName: row.dishName,
    tagline: row.tagline,
    explanation: row.explanation,
    insiderTip: row.insiderTip,
    confidenceLevel: row.confidenceLevel,
    alternativedish: row.alternativedish,
    mood: row.mood,
    restaurantName: row.restaurantName ?? undefined,
    location: row.location ?? undefined,
    localSources: (row.localSources ?? []) as LocalSourceRecord[],
    menuText: row.menuText,
    cuisineContext: row.cuisineContext ?? undefined,
    dietaryNotes: row.dietaryNotes ?? undefined,
    createdAt: row.createdAt,
  };
}

type AsyncHandler = (req: Request, res: Response) => Promise<void>;
function wrap(handler: AsyncHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res).catch(next);
  };
}

router.post(
  "/menu/analyze",
  wrap(async (req, res) => {
    const parsed = AnalyzeMenuBody.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const field = first?.path?.join(".") || "request";
      const message = first
        ? `Invalid ${field}: ${first.message}`
        : "Invalid request body";
      throw new HttpError(400, message, "invalid_body");
    }

    const body = parsed.data;
    const menuText = body.menuText.trim();
    if (menuText.length < 20) {
      throw new HttpError(
        400,
        "Menu text is too short. Paste the full menu so we can pick the right dish.",
        "menu_too_short",
      );
    }

    const restaurantName = body.restaurantName?.trim();
    const location = body.location?.trim();

    let localSources: LocalSourceRecord[] = [];
    if (restaurantName) {
      try {
        localSources = await fetchLocalIntel(
          {
            restaurantName,
            location: location || undefined,
            cuisineContext: body.cuisineContext,
            menuText,
          },
          req.log,
        );
      } catch (err) {
        req.log.error({ err }, "Local intel lookup failed");
        throw new HttpError(
          502,
          "Couldn't fetch local intel from the web right now. Please try again in a moment.",
          "local_intel_failed",
        );
      }

      // Grounded request — fail loud if no real local content was found.
      // We do NOT silently degrade to an ungrounded recommendation.
      if (localSources.length === 0) {
        req.log.warn(
          { restaurantName, location },
          "No local sources found for grounded request",
        );
        throw new HttpError(
          404,
          `Couldn't find any real local mentions for "${restaurantName}"${
            location ? ` in ${location}` : ""
          }. Try removing the restaurant name to get a pick based on the menu and your mood, or double-check the spelling.`,
          "no_local_content",
        );
      }
    }

    const draft = await generateRecommendation(
      {
        menuText,
        mood: body.mood as Mood,
        cuisineContext: body.cuisineContext,
        dietaryNotes: body.dietaryNotes,
        restaurantName: restaurantName || undefined,
        location: location || undefined,
        localSources,
      },
      req.log,
    );

    // Citation preservation: when grounding succeeded (we fetched real
    // sources), the persisted recommendation MUST carry citations.
    // Prefer the model's selection; if the model failed to populate it,
    // fall back to the full set of fetched real sources rather than
    // dropping them — but never end up with [].
    let persistedSources: LocalSourceRecord[] = draft.usedSources;
    if (localSources.length > 0 && persistedSources.length === 0) {
      req.log.warn(
        { fetched: localSources.length },
        "Model returned no usedSourceIndexes despite real sources; " +
          "falling back to all fetched sources to preserve citations",
      );
      persistedSources = localSources;
    }
    if (restaurantName && persistedSources.length === 0) {
      // Defensive: should not happen given the earlier no_local_content
      // guard, but if it does, refuse to ship an ungrounded grounded pick.
      throw new HttpError(
        502,
        "Couldn't preserve local citations for this pick. Please try again.",
        "citations_lost",
      );
    }

    const [row] = await db
      .insert(recommendationsTable)
      .values({
        dishName: draft.dishName,
        tagline: draft.tagline,
        explanation: draft.explanation,
        insiderTip: draft.insiderTip,
        confidenceLevel: draft.confidenceLevel,
        alternativedish: draft.alternativedish,
        mood: body.mood,
        menuText,
        cuisineContext: body.cuisineContext ?? null,
        dietaryNotes: body.dietaryNotes ?? null,
        restaurantName: restaurantName || null,
        location: location || null,
        localSources: persistedSources,
      })
      .returning();

    if (!row) {
      throw new HttpError(500, "Could not save the recommendation.", "db_insert_failed");
    }

    res.json(AnalyzeMenuResponse.parse(shapeRecommendation(row)));
  }),
);

router.get(
  "/menu/history",
  wrap(async (_req, res) => {
    const rows = await db
      .select()
      .from(recommendationsTable)
      .orderBy(desc(recommendationsTable.createdAt))
      .limit(10);

    const items = rows.map((r) => ({
      id: r.id,
      dishName: r.dishName,
      tagline: r.tagline,
      mood: r.mood,
      restaurantName: r.restaurantName ?? undefined,
      location: r.location ?? undefined,
      createdAt: r.createdAt,
    }));

    res.json(GetMenuHistoryResponse.parse(items));
  }),
);

router.get(
  "/menu/recommendations/:id",
  wrap(async (req, res) => {
    const params = GetMenuRecommendationParams.safeParse(req.params);
    if (!params.success) {
      const first = params.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid id: ${first.message}` : "Invalid params",
        "invalid_params",
      );
    }

    const id = params.data.id;
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }

    const [row] = await db
      .select()
      .from(recommendationsTable)
      .where(eq(recommendationsTable.id, id));

    if (!row) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }

    res.json(GetMenuRecommendationResponse.parse(shapeRecommendation(row)));
  }),
);

// Route-scoped error handler so failures always return structured JSON
// matching the OpenAPI ErrorResponse shape, with full details logged.
router.use((err: unknown, req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof HttpError) {
    req.log.warn({ err, status: err.status, code: err.code }, "Menu route error");
    res.status(err.status).json({ error: err.message, ...(err.code ? { code: err.code } : {}) });
    return;
  }
  const message = err instanceof Error ? err.message : "Unexpected error";
  req.log.error({ err }, "Unhandled menu route error");
  res.status(500).json({ error: message, code: "internal_error" });
});

export default router;
