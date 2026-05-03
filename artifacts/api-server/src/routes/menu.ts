import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import { db, recommendationsTable, type LocalSourceRecord } from "@workspace/db";
import {
  AnalyzeMenuBody,
  AnalyzeMenuResponse,
  AnalyzeTableBody,
  AnalyzeTableResponse,
  DecodeDishBody,
  DecodeDishResponse,
  GetMenuFavoritesResponse,
  GetMenuHistoryResponse,
  GetMenuRecommendationParams,
  GetMenuRecommendationResponse,
  GetMenuStatsResponse,
  OcrMenuBody,
  OcrMenuResponse,
  PairDishBody,
  PairDishResponse,
  UpdateMenuRecommendationBody,
  UpdateMenuRecommendationParams,
  UpdateMenuRecommendationResponse,
} from "@workspace/api-zod";
import { fetchLocalIntel } from "../lib/local-intel";
import { generateRecommendation, type Mood } from "../lib/recommend";
import { generateDishImageDataUrl } from "../lib/dish-image";
import { renderRecommendationOgPng } from "../lib/og-image";
import { buildShareHtml } from "../lib/share-html";
import { isValidImageDataUrl, ocrMenuImage } from "../lib/ocr";
import { generateTableOrder, type TableDiner } from "../lib/table";
import { decodeDish } from "../lib/decode";
import { generatePairings } from "../lib/pair";
import { HttpError } from "../lib/http-error";
import { aiRateLimit } from "../middlewares/rate-limit";

const router: IRouter = Router();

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
    dishImageDataUrl: row.dishImageDataUrl ?? undefined,
    flags: row.flags ?? [],
    whatYoullTaste: row.whatYoullTaste ?? [],
    pairing: row.pairing ?? undefined,
    priceEstimate: row.priceEstimate ?? undefined,
    whoShouldSkip: row.whoShouldSkip ?? undefined,
    menuText: row.menuText,
    cuisineContext: row.cuisineContext ?? undefined,
    dietaryNotes: row.dietaryNotes ?? undefined,
    favorited: row.favorited,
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
  aiRateLimit,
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

    // Refinement: load the previous pick so the model can avoid it and
    // honor the directive while staying within the same menu/restaurant.
    let previousPick: { dishName: string; alternativedish: string } | undefined;
    if (body.refineFromId) {
      if (!/^[0-9a-f-]{36}$/i.test(body.refineFromId)) {
        throw new HttpError(400, "Invalid refineFromId.", "invalid_refine_id");
      }
      const [prevRow] = await db
        .select()
        .from(recommendationsTable)
        .where(
          and(
            eq(recommendationsTable.id, body.refineFromId),
            eq(recommendationsTable.ownerId, req.ownerId),
          ),
        );
      if (!prevRow) {
        throw new HttpError(
          404,
          "Couldn't find the previous pick to refine from.",
          "refine_source_missing",
        );
      }
      previousPick = {
        dishName: prevRow.dishName,
        alternativedish: prevRow.alternativedish,
      };
    }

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
        previousPick,
        refineDirective: body.refineDirective,
      },
      req.log,
    );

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
      throw new HttpError(
        502,
        "Couldn't preserve local citations for this pick. Please try again.",
        "citations_lost",
      );
    }

    // Generate dish photo in parallel-ish: at this point recommendation is
    // already complete, so we only block on the image. We accept null on
    // failure so the recommendation still ships.
    const dishImageDataUrl = await generateDishImageDataUrl(
      {
        dishName: draft.dishName,
        cuisineContext: body.cuisineContext,
        restaurantName: restaurantName || undefined,
      },
      req.log,
    );

    const [row] = await db
      .insert(recommendationsTable)
      .values({
        ownerId: req.ownerId,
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
        dishImageDataUrl: dishImageDataUrl ?? null,
        flags: draft.flags,
        whatYoullTaste: draft.whatYoullTaste,
        pairing: draft.pairing,
        priceEstimate: draft.priceEstimate ?? null,
        whoShouldSkip: draft.whoShouldSkip ?? null,
      })
      .returning();

    if (!row) {
      throw new HttpError(500, "Could not save the recommendation.", "db_insert_failed");
    }

    res.json(AnalyzeMenuResponse.parse(shapeRecommendation(row)));
  }),
);

router.post(
  "/menu/ocr",
  aiRateLimit,
  wrap(async (req, res) => {
    const parsed = OcrMenuBody.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid ${first.path.join(".")}: ${first.message}` : "Invalid body",
        "invalid_body",
      );
    }
    const { imageDataUrl } = parsed.data;
    if (!isValidImageDataUrl(imageDataUrl)) {
      throw new HttpError(
        400,
        "That image isn't a valid menu photo. Use a JPG or PNG under 9MB.",
        "invalid_image",
      );
    }
    const result = await ocrMenuImage(imageDataUrl, req.log);
    res.json(OcrMenuResponse.parse(result));
  }),
);

router.post(
  "/menu/table",
  aiRateLimit,
  wrap(async (req, res) => {
    const parsed = AnalyzeTableBody.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid ${first.path.join(".")}: ${first.message}` : "Invalid body",
        "invalid_body",
      );
    }
    const body = parsed.data;
    const menuText = body.menuText.trim();
    if (menuText.length < 20) {
      throw new HttpError(400, "Menu text is too short.", "menu_too_short");
    }
    const diners: TableDiner[] = body.diners.map((d) => ({
      name: d.name,
      mood: d.mood as Mood,
      dietaryNotes: d.dietaryNotes,
    }));
    const draft = await generateTableOrder(
      {
        menuText,
        diners,
        cuisineContext: body.cuisineContext,
        restaurantName: body.restaurantName,
        location: body.location,
      },
      req.log,
    );
    res.json(AnalyzeTableResponse.parse(draft));
  }),
);

router.get(
  "/menu/history",
  wrap(async (req, res) => {
    const rows = await db
      .select()
      .from(recommendationsTable)
      .where(eq(recommendationsTable.ownerId, req.ownerId))
      .orderBy(desc(recommendationsTable.createdAt))
      .limit(10);

    const items = rows.map((r) => ({
      id: r.id,
      dishName: r.dishName,
      tagline: r.tagline,
      mood: r.mood,
      restaurantName: r.restaurantName ?? undefined,
      location: r.location ?? undefined,
      dishImageDataUrl: r.dishImageDataUrl ?? undefined,
      favorited: r.favorited,
      createdAt: r.createdAt,
    }));

    res.json(GetMenuHistoryResponse.parse(items));
  }),
);

router.get(
  "/menu/favorites",
  wrap(async (req, res) => {
    const rows = await db
      .select()
      .from(recommendationsTable)
      .where(
        and(
          eq(recommendationsTable.favorited, true),
          eq(recommendationsTable.ownerId, req.ownerId),
        ),
      )
      .orderBy(desc(recommendationsTable.createdAt));

    const items = rows.map((r) => ({
      id: r.id,
      dishName: r.dishName,
      tagline: r.tagline,
      mood: r.mood,
      restaurantName: r.restaurantName ?? undefined,
      location: r.location ?? undefined,
      favorited: r.favorited,
      createdAt: r.createdAt,
    }));

    res.json(GetMenuFavoritesResponse.parse(items));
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
      .where(
        and(
          eq(recommendationsTable.id, id),
          eq(recommendationsTable.ownerId, req.ownerId),
        ),
      );

    if (!row) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }

    res.json(GetMenuRecommendationResponse.parse(shapeRecommendation(row)));
  }),
);

router.get(
  "/share/:id",
  wrap(async (req, res) => {
    const rawId = req.params.id;
    const id = typeof rawId === "string" ? rawId : "";
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }
    const [row] = await db
      .select()
      .from(recommendationsTable)
      .where(eq(recommendationsTable.id, id));
    if (!row) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }
    const proto =
      (req.get("x-forwarded-proto") || "").split(",")[0]?.trim() ||
      (req.secure ? "https" : "http");
    const host = req.get("x-forwarded-host") || req.get("host") || "localhost";
    const origin = `${proto}://${host}`;
    const html = buildShareHtml({
      id: row.id,
      dishName: row.dishName,
      tagline: row.tagline,
      restaurantName: row.restaurantName,
      location: row.location,
      origin,
    });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
    );
    res.status(200).send(html);
  }),
);

router.get(
  "/menu/recommendations/:id/og.png",
  wrap(async (req, res) => {
    const params = GetMenuRecommendationParams.safeParse(req.params);
    if (!params.success || !/^[0-9a-f-]{36}$/i.test(params.data.id)) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }
    const id = params.data.id;
    const [row] = await db
      .select()
      .from(recommendationsTable)
      .where(eq(recommendationsTable.id, id));
    if (!row) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }
    const png = await renderRecommendationOgPng(
      {
        dishName: row.dishName,
        tagline: row.tagline,
        restaurantName: row.restaurantName,
        location: row.location,
        dishImageDataUrl: row.dishImageDataUrl,
      },
      req.log,
    );
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", String(png.length));
    res.setHeader(
      "Cache-Control",
      "public, max-age=86400, s-maxage=86400, immutable",
    );
    res.status(200).end(png);
  }),
);

router.patch(
  "/menu/recommendations/:id",
  wrap(async (req, res) => {
    const params = UpdateMenuRecommendationParams.safeParse(req.params);
    if (!params.success) {
      const first = params.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid id: ${first.message}` : "Invalid params",
        "invalid_params",
      );
    }

    const body = UpdateMenuRecommendationBody.safeParse(req.body);
    if (!body.success) {
      const first = body.error.issues[0];
      const field = first?.path?.join(".") || "request";
      throw new HttpError(
        400,
        first ? `Invalid ${field}: ${first.message}` : "Invalid request body",
        "invalid_body",
      );
    }

    const id = params.data.id;
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }

    const [row] = await db
      .update(recommendationsTable)
      .set({ favorited: body.data.favorited })
      .where(
        and(
          eq(recommendationsTable.id, id),
          eq(recommendationsTable.ownerId, req.ownerId),
        ),
      )
      .returning();

    if (!row) {
      throw new HttpError(404, "Recommendation not found", "not_found");
    }

    res.json(UpdateMenuRecommendationResponse.parse(shapeRecommendation(row)));
  }),
);


router.post(
  "/menu/decode",
  aiRateLimit,
  wrap(async (req, res) => {
    const parsed = DecodeDishBody.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid ${first.path.join(".")}: ${first.message}` : "Invalid body",
        "invalid_body",
      );
    }
    const dish = parsed.data.dish.trim();
    if (dish.length < 2) {
      throw new HttpError(400, "Type a dish or ingredient to decode.", "dish_too_short");
    }
    if (dish.length > 400) {
      throw new HttpError(400, "Keep it to a single dish or short line.", "dish_too_long");
    }
    const ctx = parsed.data.cuisineContext?.trim();
    if (ctx && ctx.length > 200) {
      throw new HttpError(400, "Cuisine context is too long.", "context_too_long");
    }
    const draft = await decodeDish(
      { dish, cuisineContext: ctx || undefined },
      req.log,
    );
    res.json(DecodeDishResponse.parse(draft));
  }),
);

router.post(
  "/menu/pair",
  aiRateLimit,
  wrap(async (req, res) => {
    const parsed = PairDishBody.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new HttpError(
        400,
        first ? `Invalid ${first.path.join(".")}: ${first.message}` : "Invalid body",
        "invalid_body",
      );
    }
    const dish = parsed.data.dish.trim();
    if (dish.length < 2) {
      throw new HttpError(400, "Type a dish to pair.", "dish_too_short");
    }
    if (dish.length > 400) {
      throw new HttpError(400, "Keep it to a single dish or short line.", "dish_too_long");
    }
    const notes = parsed.data.notes?.trim();
    if (notes && notes.length > 200) {
      throw new HttpError(400, "Notes are too long.", "notes_too_long");
    }
    const draft = await generatePairings(
      { dish, notes: notes || undefined },
      req.log,
    );
    res.json(PairDishResponse.parse(draft));
  }),
);

router.get(
  "/menu/stats",
  wrap(async (_req, res) => {
    const [row] = await db
      .select({
        picksMade: sql<number>`count(*)::int`,
        restaurantsDecoded: sql<number>`count(distinct lower(${recommendationsTable.restaurantName}))::int`,
        tastingNotesGenerated: sql<number>`coalesce(sum(coalesce(jsonb_array_length(${recommendationsTable.whatYoullTaste}), 0)), 0)::int`,
      })
      .from(recommendationsTable);

    res.json(
      GetMenuStatsResponse.parse({
        picksMade: row?.picksMade ?? 0,
        restaurantsDecoded: row?.restaurantsDecoded ?? 0,
        tastingNotesGenerated: row?.tastingNotesGenerated ?? 0,
      }),
    );
  }),
);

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
