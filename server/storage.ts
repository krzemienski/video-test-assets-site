import { 
  User, 
  type InsertUser,
  SavedSearch,
  type InsertSavedSearch,
  AssetQualityScore,
  AssetRecommendation,
  ExportJob,
  type InsertExportJob,
  users,
  savedSearches,
  assetQualityScores,
  assetRecommendations,
  exportJobs
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Storage interface with advanced features
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  
  // Saved searches
  getSavedSearches(userId: string): Promise<SavedSearch[]>;
  getSavedSearch(id: string): Promise<SavedSearch | undefined>;
  createSavedSearch(search: InsertSavedSearch & { userId: string }): Promise<SavedSearch>;
  updateSavedSearch(id: string, search: Partial<InsertSavedSearch>): Promise<SavedSearch | undefined>;
  deleteSavedSearch(id: string): Promise<boolean>;
  
  // Asset quality scores
  getAssetQualityScore(assetId: string): Promise<AssetQualityScore | undefined>;
  setAssetQualityScore(assetId: string, scores: Omit<AssetQualityScore, 'id' | 'assetId' | 'computedAt'>): Promise<AssetQualityScore>;
  
  // Asset recommendations
  getAssetRecommendations(assetId: string): Promise<AssetRecommendation[]>;
  createAssetRecommendation(rec: Omit<AssetRecommendation, 'id' | 'computedAt'>): Promise<AssetRecommendation>;
  
  // Export jobs
  getExportJobs(userId: string): Promise<ExportJob[]>;
  getExportJob(id: string): Promise<ExportJob | undefined>;
  createExportJob(job: InsertExportJob & { userId: string }): Promise<ExportJob>;
  updateExportJob(id: string, updates: Partial<ExportJob>): Promise<ExportJob | undefined>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Saved searches
  async getSavedSearches(userId: string): Promise<SavedSearch[]> {
    return await db
      .select()
      .from(savedSearches)
      .where(eq(savedSearches.userId, userId))
      .orderBy(desc(savedSearches.updatedAt));
  }

  async getSavedSearch(id: string): Promise<SavedSearch | undefined> {
    const [search] = await db
      .select()
      .from(savedSearches)
      .where(eq(savedSearches.id, id));
    return search || undefined;
  }

  async createSavedSearch(search: InsertSavedSearch & { userId: string }): Promise<SavedSearch> {
    const [savedSearch] = await db
      .insert(savedSearches)
      .values(search)
      .returning();
    return savedSearch;
  }

  async updateSavedSearch(id: string, search: Partial<InsertSavedSearch>): Promise<SavedSearch | undefined> {
    const [updated] = await db
      .update(savedSearches)
      .set({ ...search, updatedAt: new Date() })
      .where(eq(savedSearches.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSavedSearch(id: string): Promise<boolean> {
    const result = await db
      .delete(savedSearches)
      .where(eq(savedSearches.id, id));
    return result.count > 0;
  }

  // Asset quality scores
  async getAssetQualityScore(assetId: string): Promise<AssetQualityScore | undefined> {
    const [score] = await db
      .select()
      .from(assetQualityScores)
      .where(eq(assetQualityScores.assetId, assetId));
    return score || undefined;
  }

  async setAssetQualityScore(assetId: string, scores: Omit<AssetQualityScore, 'id' | 'assetId' | 'computedAt'>): Promise<AssetQualityScore> {
    const [score] = await db
      .insert(assetQualityScores)
      .values({ assetId, ...scores })
      .onConflictDoUpdate({
        target: assetQualityScores.assetId,
        set: { ...scores, computedAt: new Date() }
      })
      .returning();
    return score;
  }

  // Asset recommendations
  async getAssetRecommendations(assetId: string): Promise<AssetRecommendation[]> {
    return await db
      .select()
      .from(assetRecommendations)
      .where(eq(assetRecommendations.sourceAssetId, assetId))
      .orderBy(desc(assetRecommendations.similarity));
  }

  async createAssetRecommendation(rec: Omit<AssetRecommendation, 'id' | 'computedAt'>): Promise<AssetRecommendation> {
    const [recommendation] = await db
      .insert(assetRecommendations)
      .values(rec)
      .returning();
    return recommendation;
  }

  // Export jobs
  async getExportJobs(userId: string): Promise<ExportJob[]> {
    return await db
      .select()
      .from(exportJobs)
      .where(eq(exportJobs.userId, userId))
      .orderBy(desc(exportJobs.createdAt));
  }

  async getExportJob(id: string): Promise<ExportJob | undefined> {
    const [job] = await db
      .select()
      .from(exportJobs)
      .where(eq(exportJobs.id, id));
    return job || undefined;
  }

  async createExportJob(job: InsertExportJob & { userId: string }): Promise<ExportJob> {
    const [exportJob] = await db
      .insert(exportJobs)
      .values(job)
      .returning();
    return exportJob;
  }

  async updateExportJob(id: string, updates: Partial<ExportJob>): Promise<ExportJob | undefined> {
    const [updated] = await db
      .update(exportJobs)
      .set(updates)
      .where(eq(exportJobs.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
