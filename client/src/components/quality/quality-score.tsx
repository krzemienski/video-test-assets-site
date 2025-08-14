import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { apiRequest } from "@/lib/queryClient";
import { AssetQualityScore } from "@shared/schema";
import { StarIcon, TrendingUpIcon, CalculatorIcon } from "lucide-react";

interface QualityScoreProps {
  assetId: string;
  compact?: boolean;
}

export function QualityScore({ assetId, compact = false }: QualityScoreProps) {
  const queryClient = useQueryClient();

  const { data: qualityScore, isLoading } = useQuery<AssetQualityScore>({
    queryKey: ["/api/asset-quality", assetId],
    retry: false,
  });

  const computeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/asset-quality/${assetId}/compute`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/asset-quality", assetId] });
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 0.6) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 0.4) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return "Excellent";
    if (score >= 0.6) return "Good";
    if (score >= 0.4) return "Fair";
    return "Poor";
  };

  if (isLoading) {
    return compact ? (
      <div className="w-12 h-4 bg-muted animate-pulse rounded" />
    ) : (
      <div className="w-full h-20 bg-muted animate-pulse rounded-lg" />
    );
  }

  if (!qualityScore) {
    return (
      <Button
        variant="outline"
        size={compact ? "sm" : "default"}
        onClick={() => computeMutation.mutate()}
        disabled={computeMutation.isPending}
        className="h-auto"
      >
        <CalculatorIcon className="h-3 w-3 mr-1" />
        {computeMutation.isPending ? "Computing..." : "Calculate Quality"}
      </Button>
    );
  }

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge className={`${getScoreColor(qualityScore.qualityScore)} border flex items-center gap-1 cursor-help`}>
              <StarIcon className="h-3 w-3" />
              {Math.round(qualityScore.qualityScore * 100)}%
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm space-y-1">
              <div className="font-medium">Quality Score: {getScoreLabel(qualityScore.qualityScore)}</div>
              <div>Resolution: {Math.round(qualityScore.resolutionScore * 100)}%</div>
              <div>Codec: {Math.round(qualityScore.codecScore * 100)}%</div>
              <div>HDR: {Math.round(qualityScore.hdrScore * 100)}%</div>
              <div>Protocol: {Math.round(qualityScore.protocolScore * 100)}%</div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div className="bg-card border rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">Quality Score</span>
        </div>
        <Badge className={`${getScoreColor(qualityScore.qualityScore)} border`}>
          {getScoreLabel(qualityScore.qualityScore)} ({Math.round(qualityScore.qualityScore * 100)}%)
        </Badge>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>Overall Quality</span>
            <span className="font-medium">{Math.round(qualityScore.qualityScore * 100)}%</span>
          </div>
          <Progress value={qualityScore.qualityScore * 100} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Resolution</span>
              <span>{Math.round(qualityScore.resolutionScore * 100)}%</span>
            </div>
            <Progress value={qualityScore.resolutionScore * 100} className="h-1" />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Codec</span>
              <span>{Math.round(qualityScore.codecScore * 100)}%</span>
            </div>
            <Progress value={qualityScore.codecScore * 100} className="h-1" />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">HDR</span>
              <span>{Math.round(qualityScore.hdrScore * 100)}%</span>
            </div>
            <Progress value={qualityScore.hdrScore * 100} className="h-1" />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Protocol</span>
              <span>{Math.round(qualityScore.protocolScore * 100)}%</span>
            </div>
            <Progress value={qualityScore.protocolScore * 100} className="h-1" />
          </div>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Computed {new Date(qualityScore.computedAt).toLocaleDateString()}
      </div>
    </div>
  );
}