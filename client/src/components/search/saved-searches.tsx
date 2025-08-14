import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { SavedSearch } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { BookmarkIcon, ChevronDownIcon, TrashIcon, SearchIcon } from "lucide-react";

interface SavedSearchesProps {
  currentQuery: string;
  currentFilters: any;
  onLoadSearch: (search: SavedSearch) => void;
}

export function SavedSearches({ currentQuery, currentFilters, onLoadSearch }: SavedSearchesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: savedSearches = [] } = useQuery<SavedSearch[]>({
    queryKey: ["/api/saved-searches"]
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; searchQuery: string; filters: any }) => {
      return await apiRequest("POST", "/api/saved-searches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-searches"] });
      setIsDialogOpen(false);
      setName("");
      setDescription("");
      toast({
        title: "Search saved",
        description: "Your search has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save search. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/saved-searches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-searches"] });
      toast({
        title: "Search deleted",
        description: "Saved search has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete search. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveSearch = () => {
    if (!name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your saved search.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
      searchQuery: currentQuery,
      filters: currentFilters,
    });
  };

  const handleLoadSearch = (search: SavedSearch) => {
    onLoadSearch(search);
    toast({
      title: "Search loaded",
      description: `Loaded "${search.name}" search.`,
    });
  };

  const hasActiveSearch = currentQuery.trim() || Object.keys(currentFilters).some(key => 
    Array.isArray(currentFilters[key]) ? currentFilters[key].length > 0 : currentFilters[key]
  );

  return (
    <div className="flex items-center gap-2">
      {/* Save Current Search */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasActiveSearch}
            className="h-8"
          >
            <BookmarkIcon className="h-4 w-4 mr-1" />
            Save Search
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Save Current Search</DialogTitle>
            <DialogDescription>
              Save your current search query and filters for quick access later.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-3"
                placeholder="Enter search name..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="col-span-3"
                placeholder="Optional description..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleSaveSearch}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Saving..." : "Save Search"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Load Saved Searches */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <SearchIcon className="h-4 w-4 mr-1" />
            Saved ({savedSearches.length})
            <ChevronDownIcon className="h-4 w-4 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80">
          {savedSearches.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground text-center">
              No saved searches yet
            </div>
          ) : (
            savedSearches.map((search: SavedSearch) => (
              <DropdownMenuItem
                key={search.id}
                className="flex items-start justify-between p-3 cursor-pointer"
                onSelect={(e) => e.preventDefault()}
              >
                <div className="flex-1 min-w-0" onClick={() => handleLoadSearch(search)}>
                  <div className="font-medium truncate">{search.name}</div>
                  {search.description && (
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {search.description}
                    </div>
                  )}
                  {search.searchQuery && (
                    <Badge variant="secondary" className="text-xs mt-1">
                      Query: {search.searchQuery}
                    </Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 ml-2 opacity-50 hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMutation.mutate(search.id);
                  }}
                  disabled={deleteMutation.isPending}
                >
                  <TrashIcon className="h-3 w-3" />
                </Button>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}