import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Asset } from "@/types/asset";
import { protocolColors, codecColors, hdrColors, resolutionColors } from "@/lib/asset-data";

interface AssetCardProps {
  asset: Asset;
  onClick: () => void;
}

export function AssetCard({ asset, onClick }: AssetCardProps) {
  const { toast } = useToast();

  const handleCopyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(asset.url);
      toast({
        title: "URL copied",
        description: "Asset URL copied to clipboard",
      });
    } catch {
      toast({
        title: "Copy failed",
        description: "Failed to copy URL to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleOpenUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(asset.url, '_blank', 'noopener,noreferrer');
  };

  const getQuickDescription = () => {
    const parts = [];
    
    if (asset.codec?.[0]) {
      const codec = asset.codec[0];
      parts.push(codec === 'avc' ? 'H.264' : 
                 codec === 'hevc' ? 'HEVC' : 
                 codec.toUpperCase());
    }
    
    if (asset.resolution?.label) {
      parts.push(asset.resolution.label);
    }
    
    if (asset.hdr !== 'sdr') {
      parts.push(asset.hdr === 'dovi' ? 'Dolby Vision' :
                 asset.hdr === 'hdr10' ? 'HDR10' :
                 asset.hdr.toUpperCase());
    }
    
    return parts.join(' • ') || 'Basic asset';
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-all duration-200 h-full flex flex-col"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex flex-wrap gap-1">
            {asset.protocol.map((protocol) => (
              <Badge
                key={protocol}
                className={`text-xs ${protocolColors[protocol]}`}
              >
                {protocol === 'other' ? asset.rawData.formatProtocol.split('/')[0] : protocol.toUpperCase()}
              </Badge>
            ))}
            {asset.hdr !== 'sdr' && (
              <Badge className={`text-xs ${hdrColors[asset.hdr]}`}>
                {asset.hdr === 'dovi' ? 'DV' :
                 asset.hdr === 'hdr10' ? 'HDR10' :
                 asset.hdr.toUpperCase()}
              </Badge>
            )}
            {asset.resolution && (
              <Badge className={`text-xs ${resolutionColors[asset.resolution.label] || 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'}`}>
                {asset.resolution.label}
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopyUrl}
            className="h-8 w-8 flex-shrink-0"
            title="Copy URL"
          >
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 flex-1 flex flex-col">
        <h3 className="font-medium text-sm mb-2 line-clamp-2 leading-tight">
          {asset.category}
        </h3>
        
        <div className="space-y-2 text-xs text-muted-foreground flex-1">
          <div>{getQuickDescription()}</div>
          <div className="font-mono truncate">{asset.host}</div>
        </div>
        
        <div className="mt-4 pt-3 border-t border-border flex justify-between items-center">
          <div className="flex items-center space-x-1">
            {asset.features.slice(0, 2).map(feature => (
              <Badge key={feature} variant="outline" className="text-xs px-1 py-0">
                {feature}
              </Badge>
            ))}
            {asset.features.length > 2 && (
              <span className="text-xs text-muted-foreground">
                +{asset.features.length - 2}
              </span>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleOpenUrl}
            className="h-7 w-7"
            title="Open URL"
          >
            <ExternalLink className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface AssetCardsGridProps {
  assets: Asset[];
  onAssetClick: (asset: Asset) => void;
}

export function AssetCardsGrid({ assets, onAssetClick }: AssetCardsGridProps) {
  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {assets.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            onClick={() => onAssetClick(asset)}
          />
        ))}
      </div>
    </div>
  );
}
