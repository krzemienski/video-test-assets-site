import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterState } from "@/types/asset";

interface FilterPillsProps {
  filters: FilterState;
  onRemoveFilter: (filterKey: keyof FilterState, value?: string) => void;
  onClearAll: () => void;
}

export function FilterPills({ filters, onRemoveFilter, onClearAll }: FilterPillsProps) {
  const activeFilters = [
    ...(filters.search ? [{ key: 'search' as const, value: filters.search, label: `"${filters.search}"` }] : []),
    ...filters.protocols.map(p => ({ key: 'protocols' as const, value: p, label: p.toUpperCase() })),
    ...filters.codecs.map(c => ({ key: 'codecs' as const, value: c, label: c.toUpperCase() })),
    ...filters.resolutions.map(r => ({ key: 'resolutions' as const, value: r, label: r })),
    ...filters.hdr.map(h => ({ key: 'hdr' as const, value: h, label: h.toUpperCase() })),
    ...filters.containers.map(c => ({ key: 'containers' as const, value: c, label: c.toUpperCase() })),
    ...filters.hosts.map(h => ({ key: 'hosts' as const, value: h, label: h })),
  ];

  if (activeFilters.length === 0) return null;

  const getFilterColor = (key: string, value: string) => {
    switch (key) {
      case 'protocols':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800';
      case 'codecs':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800';
      case 'resolutions':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800';
      case 'hdr':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-800';
      default:
        return 'bg-muted hover:bg-muted/80';
    }
  };

  return (
    <div className="px-4 pb-4 border-b">
      <div className="flex items-center space-x-3 flex-wrap gap-2">
        <span className="text-sm text-muted-foreground">Filters:</span>
        <div className="flex items-center space-x-2 flex-wrap gap-2">
          {activeFilters.map((filter, index) => (
            <Badge
              key={`${filter.key}-${filter.value}-${index}`}
              variant="secondary"
              className={`${getFilterColor(filter.key, filter.value)} text-sm px-3 py-1 rounded-full flex items-center gap-2`}
            >
              <span>{filter.label}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full"
                onClick={() => onRemoveFilter(filter.key, filter.value)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors h-auto py-1 px-2"
          >
            Clear all
          </Button>
        </div>
      </div>
    </div>
  );
}
