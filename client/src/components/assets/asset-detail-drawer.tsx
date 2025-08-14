import { X, ExternalLink, Copy, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Asset } from "@/types/asset";
import { protocolColors, codecColors, hdrColors, resolutionColors } from "@/lib/asset-data";
import { VideoPlayer } from "@/components/video/video-player";
import { QualityScore } from "@/components/quality/quality-score";
import { AssetRecommendations } from "@/components/recommendations/asset-recommendations";

interface AssetDetailDrawerProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AssetDetailDrawer({ asset, isOpen, onClose }: AssetDetailDrawerProps) {
  const { toast } = useToast();

  if (!asset) return null;

  const handleCopyUrl = async () => {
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

  const handleCopyQuickDesc = async () => {
    const parts = [];
    
    asset.protocol.forEach(p => parts.push(p.toUpperCase()));
    if (asset.codec?.[0]) parts.push(asset.codec[0].toUpperCase());
    if (asset.resolution?.label) parts.push(asset.resolution.label);
    if (asset.hdr !== 'sdr') parts.push(asset.hdr.toUpperCase());
    
    const quickDesc = parts.join(' • ');
    
    try {
      await navigator.clipboard.writeText(quickDesc);
      toast({
        title: "Description copied",
        description: "Quick description copied to clipboard",
      });
    } catch {
      toast({
        title: "Copy failed",
        description: "Failed to copy description to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleOpenUrl = () => {
    window.open(asset.url, '_blank', 'noopener,noreferrer');
  };

  const getTestingTip = () => {
    const protocol = asset.protocol[0];
    const codec = asset.codec?.[0];
    const hdr = asset.hdr;
    
    if (protocol === 'hls') {
      return {
        title: "HLS Testing",
        tip: "Use Safari, VLC, or FFplay to test this HLS stream. Check for adaptive bitrate behavior and segment loading."
      };
    } else if (protocol === 'dash') {
      return {
        title: "DASH Testing",
        tip: "Use dash.js reference player, ExoPlayer, or Shaka Player to test this DASH manifest. Verify MPD parsing and segment requests."
      };
    } else if (hdr === 'dovi') {
      return {
        title: "Dolby Vision Testing",
        tip: "Use appropriate Dolby Vision tools to analyze metadata. Ensure your display and player support Dolby Vision Profile 5 or 8."
      };
    } else if (hdr === 'hlg') {
      return {
        title: "HLG Testing",
        tip: "Test HLG tone mapping with compatible displays. Use FFmpeg or professional tools to verify HLG transfer characteristics."
      };
    } else if (codec === 'hevc') {
      return {
        title: "HEVC Testing",
        tip: "Verify HEVC decoding support across different devices. Check for Main10 profile support if HDR content."
      };
    } else {
      return {
        title: "General Testing",
        tip: "Use FFprobe to analyze technical specifications. Test playback across multiple devices and browsers."
      };
    }
  };

  const testingTip = getTestingTip();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-96 bg-background border-l border-border transform transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-lg font-semibold">Asset Details</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {/* Summary */}
              <div>
                <h3 className="font-medium mb-3">Summary</h3>
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Category</div>
                    <div className="text-sm">{asset.category}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Host</div>
                    <div className="text-sm font-mono">{asset.host}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Quick Description</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {asset.protocol.map((protocol) => (
                        <Badge key={protocol} className={`text-xs ${protocolColors[protocol]}`}>
                          {protocol === 'other' ? asset.rawData.formatProtocol : protocol.toUpperCase()}
                        </Badge>
                      ))}
                      {asset.codec?.map((codec) => (
                        <Badge key={codec} className={`text-xs ${codecColors[codec]}`}>
                          {codec === 'avc' ? 'H.264' : codec === 'hevc' ? 'HEVC' : codec.toUpperCase()}
                        </Badge>
                      ))}
                      {asset.resolution && (
                        <Badge className={`text-xs ${resolutionColors[asset.resolution.label] || 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'}`}>
                          {asset.resolution.label}
                        </Badge>
                      )}
                      <Badge className={`text-xs ${hdrColors[asset.hdr]}`}>
                        {asset.hdr === 'dovi' ? 'Dolby Vision' : asset.hdr.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Specs */}
              <div>
                <h3 className="font-medium mb-3">Technical Specifications</h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Protocol</span>
                    <div className="flex gap-1">
                      {asset.protocol.map((protocol) => (
                        <Badge key={protocol} className={`text-xs ${protocolColors[protocol]}`}>
                          {protocol === 'other' ? asset.rawData.formatProtocol : protocol.toUpperCase()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Codec</span>
                    <div className="flex gap-1">
                      {asset.codec?.map((codec) => (
                        <Badge key={codec} className={`text-xs ${codecColors[codec]}`}>
                          {codec === 'avc' ? 'H.264' : codec === 'hevc' ? 'HEVC' : codec.toUpperCase()}
                        </Badge>
                      )) || <span className="text-sm">N/A</span>}
                    </div>
                  </div>
                  
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Resolution</span>
                    {asset.resolution ? (
                      <Badge className={`text-xs ${resolutionColors[asset.resolution.label] || 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'}`}>
                        {asset.resolution.label}
                        {asset.resolution.width && asset.resolution.height && (
                          <span className="ml-1 opacity-70">
                            ({asset.resolution.width}x{asset.resolution.height})
                          </span>
                        )}
                      </Badge>
                    ) : (
                      <span className="text-sm">N/A</span>
                    )}
                  </div>
                  
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">HDR</span>
                    <Badge className={`text-xs ${hdrColors[asset.hdr]}`}>
                      {asset.hdr === 'dovi' ? 'Dolby Vision' : 
                       asset.hdr === 'hdr10' ? 'HDR10' : 
                       asset.hdr.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Container</span>
                    <span className="text-sm">{asset.container?.toUpperCase() || 'N/A'}</span>
                  </div>
                  
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Scheme</span>
                    <span className="text-sm font-mono">{asset.scheme}</span>
                  </div>
                </div>
              </div>

              {/* URL & Actions */}
              <div>
                <h3 className="font-medium mb-3">URL & Actions</h3>
                <div className="space-y-3">
                  <div className="bg-muted rounded-lg p-3">
                    <div className="text-xs text-muted-foreground mb-1">Full URL</div>
                    <div className="text-sm font-mono break-all">{asset.url}</div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      onClick={handleOpenUrl}
                      className="flex-1 flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open URL
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={handleCopyUrl}
                      className="flex-1 flex items-center justify-center"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy URL
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleCopyQuickDesc}
                    className="w-full flex items-center justify-center"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Copy Quick Description
                  </Button>
                </div>
              </div>

              {/* Raw Metadata */}
              <div>
                <h3 className="font-medium mb-3">Raw CSV Data</h3>
                <div className="bg-muted rounded-lg p-3 text-xs font-mono space-y-2">
                  <div>
                    <span className="text-muted-foreground">Category:</span> {asset.rawData.category}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Format/Protocol:</span> {asset.rawData.formatProtocol}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Notes:</span> {asset.rawData.notes}
                  </div>
                </div>
              </div>

              {/* Video Preview */}
              <div>
                <h3 className="font-medium mb-3">Video Preview</h3>
                <VideoPlayer asset={asset} />
              </div>

              {/* Quality Score */}
              <div>
                <h3 className="font-medium mb-3">Quality Assessment</h3>
                <QualityScore assetId={asset.id} />
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="font-medium mb-3">Similar & Related Assets</h3>
                <AssetRecommendations 
                  assetId={asset.id} 
                  onAssetSelect={(assetId) => {
                    // Find asset and update drawer
                    const newAsset = {} as Asset; // This would come from the assets context
                    console.log('Navigate to asset:', assetId);
                  }}
                />
              </div>

              {/* Features */}
              {asset.features.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3">Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {asset.features.map(feature => (
                      <Badge key={feature} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Testing Tips */}
              <div>
                <h3 className="font-medium mb-3">Testing Tips</h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <div className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">
                        {testingTip.title}
                      </p>
                      <p className="text-blue-600 dark:text-blue-400">
                        {testingTip.tip}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>
    </>
  );
}
