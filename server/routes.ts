import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSavedSearchSchema, insertExportJobSchema } from "@shared/schema";
import assetsData from "../client/src/data/assets.json";

// Mock user for development - in production you'd use authentication
const MOCK_USER_ID = "dev-user-1";

export async function registerRoutes(app: Express): Promise<Server> {
  // Saved searches endpoints
  app.get("/api/saved-searches", async (req, res) => {
    try {
      const searches = await storage.getSavedSearches(MOCK_USER_ID);
      res.json(searches);
    } catch (error) {
      console.error("Error fetching saved searches:", error);
      res.status(500).json({ error: "Failed to fetch saved searches" });
    }
  });

  app.post("/api/saved-searches", async (req, res) => {
    try {
      const data = insertSavedSearchSchema.parse(req.body);
      const search = await storage.createSavedSearch({ ...data, userId: MOCK_USER_ID });
      res.json(search);
    } catch (error) {
      console.error("Error creating saved search:", error);
      res.status(400).json({ error: "Invalid saved search data" });
    }
  });

  app.put("/api/saved-searches/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertSavedSearchSchema.partial().parse(req.body);
      const search = await storage.updateSavedSearch(id, data);
      if (!search) {
        return res.status(404).json({ error: "Saved search not found" });
      }
      res.json(search);
    } catch (error) {
      console.error("Error updating saved search:", error);
      res.status(400).json({ error: "Invalid saved search data" });
    }
  });

  app.delete("/api/saved-searches/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteSavedSearch(id);
      if (!success) {
        return res.status(404).json({ error: "Saved search not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting saved search:", error);
      res.status(500).json({ error: "Failed to delete saved search" });
    }
  });

  // Asset quality scores endpoints
  app.get("/api/asset-quality/:assetId", async (req, res) => {
    try {
      const { assetId } = req.params;
      const score = await storage.getAssetQualityScore(assetId);
      if (!score) {
        return res.status(404).json({ error: "Quality score not found" });
      }
      res.json(score);
    } catch (error) {
      console.error("Error fetching asset quality score:", error);
      res.status(500).json({ error: "Failed to fetch quality score" });
    }
  });

  app.post("/api/asset-quality/:assetId/compute", async (req, res) => {
    try {
      const { assetId } = req.params;
      
      // Find the asset in our data
      const asset = assetsData.find(a => a.id === assetId);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }

      // Compute quality score based on asset properties
      const resolutionScore = computeResolutionScore(asset.resolution.label);
      const codecScore = computeCodecScore(asset.codec[0] || "Unknown");
      const hdrScore = computeHdrScore(asset.hdr);
      const protocolScore = computeProtocolScore(asset.protocol);
      
      const qualityScore = (resolutionScore + codecScore + hdrScore + protocolScore) / 4;

      const score = await storage.setAssetQualityScore(assetId, {
        qualityScore,
        resolutionScore,
        codecScore,
        hdrScore,
        protocolScore
      });

      res.json(score);
    } catch (error) {
      console.error("Error computing asset quality score:", error);
      res.status(500).json({ error: "Failed to compute quality score" });
    }
  });

  // Asset recommendations endpoints
  app.get("/api/asset-recommendations/:assetId", async (req, res) => {
    try {
      const { assetId } = req.params;
      const recommendations = await storage.getAssetRecommendations(assetId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  app.post("/api/asset-recommendations/:assetId/generate", async (req, res) => {
    try {
      const { assetId } = req.params;
      
      // Find the source asset
      const sourceAsset = assetsData.find(a => a.id === assetId);
      if (!sourceAsset) {
        return res.status(404).json({ error: "Asset not found" });
      }

      // Generate recommendations based on similarity
      const recommendations = generateRecommendations(sourceAsset, assetsData);
      
      // Store recommendations in database
      for (const rec of recommendations) {
        await storage.createAssetRecommendation({
          sourceAssetId: assetId,
          recommendedAssetId: rec.id,
          similarity: rec.similarity,
          recommendationType: rec.type
        });
      }

      const stored = await storage.getAssetRecommendations(assetId);
      res.json(stored);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Export endpoints
  app.get("/api/exports", async (req, res) => {
    try {
      const jobs = await storage.getExportJobs(MOCK_USER_ID);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching export jobs:", error);
      res.status(500).json({ error: "Failed to fetch export jobs" });
    }
  });

  app.post("/api/exports", async (req, res) => {
    try {
      const data = insertExportJobSchema.parse(req.body);
      const job = await storage.createExportJob({ ...data, userId: MOCK_USER_ID });
      
      // Start background processing
      processExportJob(job.id);
      
      res.json(job);
    } catch (error) {
      console.error("Error creating export job:", error);
      res.status(400).json({ error: "Invalid export job data" });
    }
  });

  app.get("/api/exports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const job = await storage.getExportJob(id);
      if (!job) {
        return res.status(404).json({ error: "Export job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Error fetching export job:", error);
      res.status(500).json({ error: "Failed to fetch export job" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Quality scoring algorithms
function computeResolutionScore(resolution: string): number {
  const scores = {
    "8K": 1.0,
    "4K": 0.9,
    "2K": 0.8,
    "1080p": 0.7,
    "720p": 0.5,
    "480p": 0.3,
    "360p": 0.2
  };
  return scores[resolution as keyof typeof scores] || 0.1;
}

function computeCodecScore(codec: string): number {
  const scores = {
    "AV1": 1.0,
    "HEVC": 0.9,
    "VP9": 0.8,
    "H.264": 0.7,
    "VP8": 0.5
  };
  return scores[codec as keyof typeof scores] || 0.3;
}

function computeHdrScore(hdr: string): number {
  if (hdr === "None") return 0.3;
  const scores = {
    "Dolby Vision": 1.0,
    "HDR10+": 0.95,
    "HDR10": 0.9,
    "HLG": 0.8
  };
  return scores[hdr as keyof typeof scores] || 0.7;
}

function computeProtocolScore(protocols: string[]): number {
  const scores = { "DASH": 0.9, "HLS": 0.8, "Progressive": 0.5 };
  const maxScore = Math.max(...protocols.map(p => scores[p as keyof typeof scores] || 0.3));
  return maxScore;
}

// Recommendation generation
function generateRecommendations(sourceAsset: any, allAssets: any[]): Array<{id: string, similarity: number, type: string}> {
  const recommendations: Array<{id: string, similarity: number, type: string}> = [];
  
  for (const asset of allAssets) {
    if (asset.id === sourceAsset.id) continue;
    
    const similarity = calculateSimilarity(sourceAsset, asset);
    if (similarity > 0.5) {
      const type = determineRecommendationType(sourceAsset, asset);
      recommendations.push({ id: asset.id, similarity, type });
    }
  }
  
  return recommendations.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
}

function calculateSimilarity(asset1: any, asset2: any): number {
  let score = 0;
  let factors = 0;
  
  // Protocol similarity
  const commonProtocols = asset1.protocols.filter((p: string) => asset2.protocols.includes(p));
  score += (commonProtocols.length / Math.max(asset1.protocols.length, asset2.protocols.length)) * 0.3;
  factors += 0.3;
  
  // Codec similarity
  if (asset1.codec === asset2.codec) {
    score += 0.25;
  }
  factors += 0.25;
  
  // Resolution similarity
  const resolutionScore = 1 - Math.abs(computeResolutionScore(asset1.resolution) - computeResolutionScore(asset2.resolution));
  score += resolutionScore * 0.25;
  factors += 0.25;
  
  // HDR similarity
  if (asset1.hdr === asset2.hdr) {
    score += 0.2;
  }
  factors += 0.2;
  
  return score / factors;
}

function determineRecommendationType(sourceAsset: any, targetAsset: any): string {
  const sourceQuality = computeResolutionScore(sourceAsset.resolution) + computeCodecScore(sourceAsset.codec);
  const targetQuality = computeResolutionScore(targetAsset.resolution) + computeCodecScore(targetAsset.codec);
  
  if (targetQuality > sourceQuality + 0.2) return "upgrade";
  if (Math.abs(targetQuality - sourceQuality) <= 0.2) return "similar";
  return "alternative";
}

// Export processing (simplified)
async function processExportJob(jobId: string) {
  try {
    await storage.updateExportJob(jobId, { status: "processing" });
    
    // Simulate processing time
    setTimeout(async () => {
      try {
        const job = await storage.getExportJob(jobId);
        if (!job) return;
        
        // Apply filters to assets data
        const filteredAssets = applyFilters(assetsData, job.filters, job.searchQuery);
        
        // Generate download URL (in production, this would be actual file generation)
        const downloadUrl = `/api/exports/${jobId}/download`;
        
        await storage.updateExportJob(jobId, {
          status: "completed",
          resultCount: filteredAssets.length,
          downloadUrl,
          completedAt: new Date()
        });
      } catch (error) {
        await storage.updateExportJob(jobId, {
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }, 2000);
  } catch (error) {
    console.error("Error processing export job:", error);
  }
}

function applyFilters(assets: any[], filters: any, searchQuery?: string | null): any[] {
  let filtered = [...assets];
  
  // Apply search query if provided
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(asset => 
      asset.name.toLowerCase().includes(query) ||
      asset.description.toLowerCase().includes(query) ||
      asset.codec.toLowerCase().includes(query) ||
      asset.resolution.toLowerCase().includes(query)
    );
  }
  
  // Apply filters
  if (filters.protocols?.length) {
    filtered = filtered.filter(asset => 
      filters.protocols.some((p: string) => asset.protocols.includes(p))
    );
  }
  
  if (filters.codecs?.length) {
    filtered = filtered.filter(asset => filters.codecs.includes(asset.codec));
  }
  
  if (filters.resolutions?.length) {
    filtered = filtered.filter(asset => filters.resolutions.includes(asset.resolution));
  }
  
  if (filters.hdrTypes?.length) {
    filtered = filtered.filter(asset => filters.hdrTypes.includes(asset.hdr));
  }
  
  if (filters.hosts?.length) {
    filtered = filtered.filter(asset => filters.hosts.includes(asset.host));
  }
  
  return filtered;
}
