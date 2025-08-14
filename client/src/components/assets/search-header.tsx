import { useState, useCallback } from "react";
import { Search, Table, LayoutGrid } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SearchHeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  viewMode: 'table' | 'card';
  onViewModeChange: (mode: 'table' | 'card') => void;
  resultCount: number;
  totalCount: number;
  showSearch?: boolean;
}

export function SearchHeader({
  searchValue,
  onSearchChange,
  viewMode,
  onViewModeChange,
  resultCount,
  totalCount,
  showSearch = true
}: SearchHeaderProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      (e.currentTarget as HTMLInputElement).focus();
    }
  }, []);

  return (
    <div className="flex items-center justify-between space-x-4">
      {showSearch && (
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-muted-foreground" />
            </div>
            <Input
              type="text"
              placeholder="Search assets by protocol, codec, resolution..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              className="pl-10 pr-20 py-2.5 bg-muted border border-border focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <kbd className="px-2 py-1 text-xs bg-muted-foreground/20 text-muted-foreground rounded">
                {navigator.platform.includes('Mac') ? '⌘K' : 'Ctrl+K'}
              </kbd>
            </div>
          </div>
        </div>
      )}
      
      {!showSearch && (
        <div className="text-sm text-muted-foreground">
          Showing {resultCount.toLocaleString()} of {totalCount.toLocaleString()} assets
        </div>
      )}

      <div className="flex items-center space-x-3">
        {/* View Toggle */}
        <div className="flex items-center bg-muted rounded-lg p-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewModeChange('table')}
            className={cn(
              "p-1.5 h-auto",
              viewMode === 'table' && "bg-background text-foreground shadow-sm"
            )}
          >
            <Table className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewModeChange('card')}
            className={cn(
              "p-1.5 h-auto",
              viewMode === 'card' && "bg-background text-foreground shadow-sm"
            )}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
        </div>

        {/* Result Count */}
        <div className="text-sm text-muted-foreground whitespace-nowrap">
          Showing <span className="font-medium text-foreground">{resultCount}</span> of{" "}
          <span className="font-medium text-foreground">{totalCount}</span> assets
        </div>
      </div>
    </div>
  );
}
