import { useState } from "react";
import { ExternalLink, Copy, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Asset } from "@/types/asset";
import { protocolColors, codecColors, hdrColors, resolutionColors } from "@/lib/asset-data";
import { QualityScore } from "@/components/quality/quality-score";
import { VideoPlayer } from "@/components/video/video-player";

interface AssetTableProps {
  assets: Asset[];
  onAssetClick: (asset: Asset) => void;
}

type SortField = 'category' | 'protocol' | 'codec' | 'resolution' | 'hdr' | 'host';
type SortDirection = 'asc' | 'desc';

export function AssetTable({ assets, onAssetClick }: AssetTableProps) {
  const { toast } = useToast();
  const [sortField, setSortField] = useState<SortField>('category');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedAssets = [...assets].sort((a, b) => {
    let aValue: string, bValue: string;

    switch (sortField) {
      case 'category':
        aValue = a.category;
        bValue = b.category;
        break;
      case 'protocol':
        aValue = a.protocol[0] || '';
        bValue = b.protocol[0] || '';
        break;
      case 'codec':
        aValue = a.codec?.[0] || '';
        bValue = b.codec?.[0] || '';
        break;
      case 'resolution':
        aValue = a.resolution?.label || '';
        bValue = b.resolution?.label || '';
        break;
      case 'hdr':
        aValue = a.hdr;
        bValue = b.hdr;
        break;
      case 'host':
        aValue = a.host;
        bValue = b.host;
        break;
      default:
        aValue = a.category;
        bValue = b.category;
    }

    const result = aValue.localeCompare(bValue);
    return sortDirection === 'asc' ? result : -result;
  });

  const handleCopyUrl = async (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(url);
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

  const handleOpenUrl = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const toggleAssetSelection = (assetId: string) => {
    const newSelection = new Set(selectedAssets);
    if (newSelection.has(assetId)) {
      newSelection.delete(assetId);
    } else {
      newSelection.add(assetId);
    }
    setSelectedAssets(newSelection);
  };

  const toggleAllSelection = () => {
    if (selectedAssets.size === assets.length) {
      setSelectedAssets(new Set());
    } else {
      setSelectedAssets(new Set(assets.map(a => a.id)));
    }
  };

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center space-x-1 hover:text-foreground transition-colors group text-left w-full"
    >
      <span>{children}</span>
      {sortField === field && (
        sortDirection === 'asc' ? 
          <ChevronUp className="w-4 h-4" /> : 
          <ChevronDown className="w-4 h-4" />
      )}
    </button>
  );

  return (
    <div className="h-full overflow-auto">
      <table className="w-full">
        <thead className="sticky top-0 bg-muted/95 backdrop-blur border-b border-border z-10">
          <tr className="text-left">
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground w-8">
              <Checkbox
                checked={selectedAssets.size === assets.length && assets.length > 0}
                onCheckedChange={toggleAllSelection}
              />
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground min-w-0">
              <SortHeader field="category">Category</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground">
              <SortHeader field="protocol">Protocol</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground">
              <SortHeader field="codec">Codec</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground">
              <SortHeader field="resolution">Resolution</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground">
              <SortHeader field="hdr">HDR</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground">
              <SortHeader field="host">Host</SortHeader>
            </th>
            <th className="px-4 py-3 text-sm font-medium text-muted-foreground w-32">Quality & Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedAssets.map((asset) => (
            <tr
              key={asset.id}
              className="hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => onAssetClick(asset)}
            >
              <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedAssets.has(asset.id)}
                  onCheckedChange={() => toggleAssetSelection(asset.id)}
                />
              </td>
              <td className="px-4 py-4">
                <div className="min-w-0">
                  <div className="font-medium text-sm text-foreground truncate">
                    {asset.category}
                  </div>
                  <div className="text-xs text-muted-foreground truncate font-mono">
                    {asset.host}
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-1">
                  {asset.protocol.map((protocol) => (
                    <Badge
                      key={protocol}
                      className={`text-xs ${protocolColors[protocol]}`}
                    >
                      {protocol === 'other' ? asset.rawData.formatProtocol : protocol.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-1">
                  {asset.codec?.map((codec) => (
                    <Badge
                      key={codec}
                      className={`text-xs ${codecColors[codec]}`}
                    >
                      {codec === 'avc' ? 'H.264' : 
                       codec === 'hevc' ? 'HEVC' : 
                       codec === 'other' ? 'Other' : 
                       codec.toUpperCase()}
                    </Badge>
                  )) || (
                    <Badge className="text-xs bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300">
                      N/A
                    </Badge>
                  )}
                </div>
              </td>
              <td className="px-4 py-4">
                {asset.resolution && (
                  <Badge className={`text-xs ${resolutionColors[asset.resolution.label] || 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'}`}>
                    {asset.resolution.label}
                  </Badge>
                )}
              </td>
              <td className="px-4 py-4">
                <Badge className={`text-xs ${hdrColors[asset.hdr]}`}>
                  {asset.hdr === 'dovi' ? 'Dolby Vision' :
                   asset.hdr === 'hdr10' ? 'HDR10' :
                   asset.hdr.toUpperCase()}
                </Badge>
              </td>
              <td className="px-4 py-4">
                <span className="text-sm text-muted-foreground font-mono">{asset.host}</span>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center space-x-2">
                  <QualityScore assetId={asset.id} compact />
                  <VideoPlayer asset={asset} />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleOpenUrl(asset.url, e)}
                    className="h-8 w-8"
                    title="Open URL"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleCopyUrl(asset.url, e)}
                    className="h-8 w-8"
                    title="Copy URL"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
