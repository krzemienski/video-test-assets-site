import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  timestamp, 
  jsonb, 
  real, 
  integer, 
  boolean, 
  index 
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User management
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Saved searches for advanced search functionality
export const savedSearches = pgTable("saved_searches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  searchQuery: text("search_query"),
  filters: jsonb("filters").notNull(),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_saved_searches_user_id").on(table.userId),
]);

// Asset quality scores for recommendation system
export const assetQualityScores = pgTable("asset_quality_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: text("asset_id").notNull(),
  qualityScore: real("quality_score").notNull(),
  resolutionScore: real("resolution_score").notNull(),
  codecScore: real("codec_score").notNull(),
  hdrScore: real("hdr_score").notNull(),
  protocolScore: real("protocol_score").notNull(),
  computedAt: timestamp("computed_at").defaultNow(),
}, (table) => [
  index("idx_asset_quality_asset_id").on(table.assetId),
  index("idx_asset_quality_score").on(table.qualityScore),
]);

// Asset recommendations based on similarity and quality
export const assetRecommendations = pgTable("asset_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceAssetId: text("source_asset_id").notNull(),
  recommendedAssetId: text("recommended_asset_id").notNull(),
  similarity: real("similarity").notNull(),
  recommendationType: text("recommendation_type").notNull(), // 'similar', 'upgrade', 'alternative'
  computedAt: timestamp("computed_at").defaultNow(),
}, (table) => [
  index("idx_recommendations_source").on(table.sourceAssetId),
]);

// Export job tracking
export const exportJobs = pgTable("export_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  exportType: text("export_type").notNull(), // 'json', 'csv', 'xlsx'
  filters: jsonb("filters").notNull(),
  searchQuery: text("search_query"),
  status: text("status").notNull().default('pending'), // 'pending', 'processing', 'completed', 'failed'
  resultCount: integer("result_count"),
  downloadUrl: text("download_url"),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("idx_export_jobs_user_id").on(table.userId),
  index("idx_export_jobs_status").on(table.status),
]);

// Schema types
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSavedSearchSchema = createInsertSchema(savedSearches).pick({
  name: true,
  description: true,
  searchQuery: true,
  filters: true,
  isPublic: true,
});

export const insertExportJobSchema = createInsertSchema(exportJobs).pick({
  exportType: true,
  filters: true,
  searchQuery: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type SavedSearch = typeof savedSearches.$inferSelect;
export type InsertSavedSearch = z.infer<typeof insertSavedSearchSchema>;
export type AssetQualityScore = typeof assetQualityScores.$inferSelect;
export type AssetRecommendation = typeof assetRecommendations.$inferSelect;
export type ExportJob = typeof exportJobs.$inferSelect;
export type InsertExportJob = z.infer<typeof insertExportJobSchema>;
