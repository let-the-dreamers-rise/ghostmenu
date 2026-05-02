import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const recommendationsTable = pgTable("recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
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
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRecommendationSchema = createInsertSchema(recommendationsTable).omit({ id: true, createdAt: true });
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendationsTable.$inferSelect;
