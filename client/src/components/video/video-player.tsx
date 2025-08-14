import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PlayIcon, AlertTriangleIcon, ExternalLinkIcon, MonitorIcon } from "lucide-react";

interface VideoPlayerProps {
  asset: {
    id: string;
    name: string;
    url: string;
    protocol: string[];
    codec: string[];
    resolution: {
      width: number;
      height: number;
      label: string;
    };
    hdr: string;
    host: string;
  };
}

export function VideoPlayer({ asset }: VideoPlayerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState(asset.url);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Get video URLs based on protocols
  const getVideoUrls = () => {
    const urls = [];
    
    // Primary URL
    urls.push({
      url: asset.url,
      label: `Primary (${asset.protocol[0] || 'Progressive'})`,
      protocol: asset.protocol[0] || 'Progressive'
    });

    // Generate alternative URLs for demonstration
    // In a real app, these would come from the asset data
    if (asset.protocol.includes('HLS')) {
      urls.push({
        url: asset.url.replace(/\.(mp4|webm|mov)$/, '.m3u8'),
        label: 'HLS Stream',
        protocol: 'HLS'
      });
    }
    
    if (asset.protocol.includes('DASH')) {
      urls.push({
        url: asset.url.replace(/\.(mp4|webm|mov)$/, '.mpd'),
        label: 'DASH Stream',
        protocol: 'DASH'
      });
    }

    return urls;
  };

  const videoUrls = getVideoUrls();

  const handleVideoLoad = () => {
    setIsLoading(false);
    setVideoError(null);
  };

  const handleVideoError = () => {
    setIsLoading(false);
    setVideoError("Failed to load video. The stream may not be available or requires special handling.");
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    setVideoError(null);
  };

  useEffect(() => {
    if (isDialogOpen && videoRef.current) {
      // Reset video state when dialog opens
      setVideoError(null);
      setIsLoading(false);
    }
  }, [isDialogOpen]);

  const isStreamingProtocol = (protocol: string) => {
    return ['HLS', 'DASH', 'CMAF'].includes(protocol.toUpperCase());
  };

  const getProtocolDescription = (protocol: string) => {
    switch (protocol.toUpperCase()) {
      case 'HLS':
        return 'HTTP Live Streaming - Adaptive bitrate streaming';
      case 'DASH':
        return 'Dynamic Adaptive Streaming - Industry standard';
      case 'CMAF':
        return 'Common Media Application Format - Low latency';
      case 'PROGRESSIVE':
        return 'Progressive download - Simple HTTP delivery';
      default:
        return 'Standard video delivery';
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8">
          <PlayIcon className="h-4 w-4 mr-1" />
          Preview
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MonitorIcon className="h-5 w-5" />
            Video Preview: {asset.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Video Info */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{asset.resolution.label}</Badge>
            <Badge variant="secondary">{asset.codec[0]}</Badge>
            {asset.hdr !== "None" && (
              <Badge variant="secondary">{asset.hdr}</Badge>
            )}
            <Badge variant="outline">{asset.host}</Badge>
          </div>

          {/* Protocol Selection */}
          {videoUrls.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Streaming Protocol</label>
              <Select value={selectedUrl} onValueChange={setSelectedUrl}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {videoUrls.map((urlInfo, index) => (
                    <SelectItem key={index} value={urlInfo.url}>
                      <div className="flex items-center justify-between w-full">
                        <span>{urlInfo.label}</span>
                        <Badge variant="outline" className="ml-2">
                          {urlInfo.protocol}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getProtocolDescription(videoUrls.find(u => u.url === selectedUrl)?.protocol || '')}
              </p>
            </div>
          )}

          {/* Video Player */}
          <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                <div className="text-white text-sm">Loading video...</div>
              </div>
            )}
            
            {videoError ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white p-4">
                  <AlertTriangleIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{videoError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      window.open(selectedUrl, '_blank');
                    }}
                  >
                    <ExternalLinkIcon className="h-4 w-4 mr-1" />
                    Open in New Tab
                  </Button>
                </div>
              </div>
            ) : (
              <video
                ref={videoRef}
                key={selectedUrl}
                className="w-full h-full"
                controls
                preload="metadata"
                onLoadStart={handleLoadStart}
                onLoadedData={handleVideoLoad}
                onError={handleVideoError}
              >
                <source src={selectedUrl} />
                Your browser does not support the video tag.
              </video>
            )}
          </div>

          {/* Streaming Protocol Warning */}
          {isStreamingProtocol(videoUrls.find(u => u.url === selectedUrl)?.protocol || '') && (
            <Alert>
              <AlertTriangleIcon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                This is a streaming protocol that may require special player support. 
                The preview uses the browser's native video capabilities which may not support all features.
                For full compatibility testing, use specialized video players like VLC, ExoPlayer, or hls.js.
              </AlertDescription>
            </Alert>
          )}

          {/* Technical Details */}
          <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-1">
            <div className="font-medium mb-2">Technical Details</div>
            <div>Resolution: {asset.resolution.width}×{asset.resolution.height} ({asset.resolution.label})</div>
            <div>Codecs: {asset.codec.join(', ')}</div>
            <div>Protocols: {asset.protocol.join(', ')}</div>
            <div>HDR: {asset.hdr}</div>
            <div>Host: {asset.host}</div>
            <div>URL: <span className="font-mono break-all">{selectedUrl}</span></div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}