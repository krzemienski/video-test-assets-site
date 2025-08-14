import { useState, useEffect } from "react";
import { SearchHeader } from "@/components/assets/search-header";
import { FilterPills } from "@/components/assets/filter-pills";
import { AssetTable } from "@/components/assets/asset-table";
import { AssetCardsGrid } from "@/components/assets/asset-card";
import { AssetDetailDrawer } from "@/components/assets/asset-detail-drawer";
import { SavedSearches } from "@/components/search/saved-searches";
import { ExportDialog } from "@/components/export/export-dialog";
import { AdvancedSearchInput } from "@/components/search/advanced-search-input";
import { useAssets } from "@/hooks/use-assets";
import { useFilters } from "@/hooks/use-filters";
import { applyAdvancedSearch, type ParsedQuery } from "@/lib/advanced-search";
import { SavedSearch } from "@shared/schema";

export default function Home() {
  const {
    assets,
    filteredAssets,
    filters,
    updateFilter,
    clearAllFilters,
    selectedAsset,
    isDrawerOpen,
    openAssetDetail,
    closeAssetDetail
  } = useAssets();

  const {
    viewMode,
    setViewMode,
    removeFilter,
    getActiveFilterCount
  } = useFilters();

  const [parsedQuery, setParsedQuery] = useState<ParsedQuery | null>(null);
  const [advancedSearchAssets, setAdvancedSearchAssets] = useState(filteredAssets);

  // Apply advanced search on top of regular filters
  useEffect(() => {
    if (parsedQuery) {
      const advancedFiltered = applyAdvancedSearch(filteredAssets, parsedQuery);
      setAdvancedSearchAssets(advancedFiltered);
    } else {
      setAdvancedSearchAssets(filteredAssets);
    }
  }, [filteredAssets, parsedQuery]);

  const handleLoadSavedSearch = (search: SavedSearch) => {
    // Load search query
    if (search.searchQuery) {
      updateFilter('search', search.searchQuery);
    }
    
    // Load filters
    const searchFilters = search.filters as any;
    if (searchFilters.protocols) updateFilter('protocols', searchFilters.protocols);
    if (searchFilters.codecs) updateFilter('codecs', searchFilters.codecs);
    if (searchFilters.resolutions) updateFilter('resolutions', searchFilters.resolutions);
    if (searchFilters.hdrTypes) updateFilter('hdrTypes', searchFilters.hdrTypes);
    if (searchFilters.hosts) updateFilter('hosts', searchFilters.hosts);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for search focus
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        searchInput?.focus();
      }
      
      // Escape to close drawer
      if (e.key === 'Escape' && isDrawerOpen) {
        closeAssetDetail();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeAssetDetail]);

  return (
    <div className="flex flex-col h-full">
      {/* Advanced Search Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex-1 max-w-md">
              <AdvancedSearchInput
                value={filters.search}
                onChange={(value) => updateFilter('search', value)}
                onParsedQueryChange={setParsedQuery}
                placeholder="Search assets... (try: protocol:hls AND codec:h264)"
              />
            </div>
            
            <SavedSearches
              currentQuery={filters.search}
              currentFilters={filters}
              onLoadSearch={handleLoadSavedSearch}
            />
            
            <ExportDialog
              searchQuery={filters.search}
              filters={filters}
              resultCount={advancedSearchAssets.length}
            />
          </div>

          <SearchHeader
            searchValue=""
            onSearchChange={() => {}}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            resultCount={advancedSearchAssets.length}
            totalCount={assets.length}
            showSearch={false}
          />
        </div>
      </div>

      {/* Active Filters */}
      {getActiveFilterCount(filters) > 0 && (
        <FilterPills
          filters={filters}
          onRemoveFilter={(key, value) => removeFilter(filters, updateFilter, key, value)}
          onClearAll={clearAllFilters}
        />
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'table' ? (
          <AssetTable
            assets={advancedSearchAssets}
            onAssetClick={openAssetDetail}
          />
        ) : (
          <AssetCardsGrid
            assets={advancedSearchAssets}
            onAssetClick={openAssetDetail}
          />
        )}
      </div>

      {/* Asset Detail Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        isOpen={isDrawerOpen}
        onClose={closeAssetDetail}
      />
    </div>
  );
}
