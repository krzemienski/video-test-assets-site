import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ExportJob } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { DownloadIcon, FileIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ExportDialogProps {
  searchQuery: string;
  filters: any;
  resultCount: number;
}

export function ExportDialog({ searchQuery, filters, resultCount }: ExportDialogProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [exportType, setExportType] = useState<"json" | "csv">("json");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: exportJobs = [] } = useQuery<ExportJob[]>({
    queryKey: ["/api/exports"],
    refetchInterval: 3000, // Poll every 3 seconds for updates
  });

  const createExportMutation = useMutation({
    mutationFn: async (data: { exportType: string; filters: any; searchQuery?: string }) => {
      return await apiRequest("POST", "/api/exports", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exports"] });
      toast({
        title: "Export started",
        description: "Your export job has been queued and will be processed shortly.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to start export. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleExport = () => {
    createExportMutation.mutate({
      exportType,
      filters,
      searchQuery: searchQuery.trim() || undefined,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case "processing":
        return <ClockIcon className="h-4 w-4 text-blue-500 animate-spin" />;
      case "failed":
        return <XCircleIcon className="h-4 w-4 text-red-500" />;
      default:
        return <ClockIcon className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-50 text-green-700 border-green-200";
      case "processing":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "failed":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <DownloadIcon className="h-4 w-4 mr-2" />
          Export ({resultCount})
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Export Filtered Results</DialogTitle>
          <DialogDescription>
            Export your current search results and filters to a file.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Export Options */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Export Format</Label>
            <RadioGroup value={exportType} onValueChange={(value) => setExportType(value as "json" | "csv")}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="cursor-pointer">
                  JSON - Complete metadata with nested structures
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="cursor-pointer">
                  CSV - Tabular format for spreadsheet applications
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Export Summary */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="text-sm font-medium">Export Summary</div>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>• Results: {resultCount} assets</div>
              {searchQuery && <div>• Search: "{searchQuery}"</div>}
              <div>• Format: {exportType.toUpperCase()}</div>
              <div>• Includes: Asset metadata, URLs, protocols, codecs, quality scores</div>
            </div>
          </div>

          {/* Recent Export Jobs */}
          {exportJobs.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Recent Exports</Label>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Status</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Results</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="w-[100px]">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exportJobs.slice(0, 5).map((job: ExportJob) => (
                      <TableRow key={job.id}>
                        <TableCell>
                          <Badge className={getStatusColor(job.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(job.status)}
                              {job.status}
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <FileIcon className="h-3 w-3" />
                            {job.exportType.toUpperCase()}
                          </div>
                        </TableCell>
                        <TableCell>{job.resultCount || "–"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                        </TableCell>
                        <TableCell>
                          {job.status === "completed" && job.downloadUrl ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2"
                              onClick={() => {
                                // In a real app, this would trigger the download
                                toast({
                                  title: "Download started",
                                  description: "Your file will be downloaded shortly.",
                                });
                              }}
                            >
                              <DownloadIcon className="h-3 w-3" />
                            </Button>
                          ) : job.status === "failed" ? (
                            <span className="text-xs text-red-500">Failed</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Processing...</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={createExportMutation.isPending || resultCount === 0}
          >
            {createExportMutation.isPending ? "Starting Export..." : "Start Export"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}