import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { AssetRecommendation } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useAssets } from "@/hooks/use-assets";
import { ThumbsUpIcon, TrendingUpIcon, ShuffleIcon, SparklesIcon } from "lucide-react";

interface AssetRecommendationsProps {
  assetId: string;
  onAssetSelect?: (assetId: string) => void;
}

export function AssetRecommendations({ assetId, onAssetSelect }: AssetRecommendationsProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { assets } = useAssets();

  const { data: recommendations = [], isLoading } = useQuery<AssetRecommendation[]>({
    queryKey: ["/api/asset-recommendations", assetId],
    retry: false,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/asset-recommendations/${assetId}/generate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/asset-recommendations", assetId] });
      toast({
        title: "Recommendations generated",
        description: "New asset recommendations have been computed.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case "upgrade":
        return <TrendingUpIcon className="h-4 w-4 text-green-600" />;
      case "similar":
        return <ThumbsUpIcon className="h-4 w-4 text-blue-600" />;
      case "alternative":
        return <ShuffleIcon className="h-4 w-4 text-yellow-600" />;
      default:
        return <SparklesIcon className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRecommendationColor = (type: string) => {
    switch (type) {
      case "upgrade":
        return "bg-green-50 text-green-700 border-green-200";
      case "similar":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "alternative":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getRecommendationTitle = (type: string) => {
    switch (type) {
      case "upgrade":
        return "Higher Quality";
      case "similar":
        return "Similar Asset";
      case "alternative":
        return "Alternative";
      default:
        return "Recommended";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SparklesIcon className="h-5 w-5" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center space-x-3">
              <Skeleton className="h-12 w-12 rounded" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SparklesIcon className="h-5 w-5" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-6">
          <SparklesIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-sm text-muted-foreground mb-4">
            No recommendations available yet
          </p>
          <Button
            variant="outline"
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? "Generating..." : "Generate Recommendations"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <SparklesIcon className="h-5 w-5" />
          Recommendations ({recommendations.length})
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? "Updating..." : "Refresh"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec) => {
          const asset = assets.find(a => a.id === rec.recommendedAssetId);
          if (!asset) return null;

          return (
            <div
              key={rec.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
              onClick={() => onAssetSelect?.(asset.id)}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {getRecommendationIcon(rec.recommendationType)}
                  <Badge className={`${getRecommendationColor(rec.recommendationType)} border text-xs`}>
                    {getRecommendationTitle(rec.recommendationType)}
                  </Badge>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{asset.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {asset.resolution.label} • {asset.codec[0]} • {asset.protocol[0]}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-medium">
                  {Math.round(rec.similarity * 100)}% match
                </div>
                <div className="text-xs text-muted-foreground">
                  {asset.host}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}