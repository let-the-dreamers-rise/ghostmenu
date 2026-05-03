import { boolean, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface LocalSourceRecord {
  quote: string;
  source: "reddit" | "yelp" | "blog" | "news";
  sourceUrl: string;
  sourceTitle: string;
}

export interface PairingRecord {
  name: string;
  note: string;
}

export const recommendationsTable = pgTable("recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: text("owner_id"),
  dishName: text("dish_name").notNull(),
  tagline: text("tagline").notNull(),
  explanation: text("explanation").notNull(),
  insiderTip: text("insider_tip").notNull(),
  confidenceLevel: text("confidence_level").notNull(),
  alternativedish: text("alternative_dish").notNull(),
  mood: text("mood").notNull(),
  menuText: text("menu_text").notNull(),
  cuisineContext: text("cuisine_context"),
  dietaryNotes: text("dietary_notes"),
  restaurantName: text("restaurant_name"),
  location: text("location"),
  localSources: jsonb("local_sources")
    .$type<LocalSourceRecord[]>()
    .notNull()
    .default([]),
  dishImageDataUrl: text("dish_image_data_url"),
  flags: jsonb("flags").$type<string[]>().notNull().default([]),
  whatYoullTaste: jsonb("what_youll_taste").$type<string[]>().notNull().default([]),
  pairing: jsonb("pairing").$type<PairingRecord | null>(),
  priceEstimate: text("price_estimate"),
  whoShouldSkip: text("who_should_skip"),
  favorited: boolean("favorited").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const insertRecommendationSchema = createInsertSchema(
  recommendationsTable,
).omit({ id: true, createdAt: true });
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendationsTable.$inferSelect;
export type { PairingRecord as Pairing };
