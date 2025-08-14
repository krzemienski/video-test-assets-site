import { useState, useEffect } from "react";
import { SearchHeader } from "@/components/assets/search-header";
import { FilterPills } from "@/components/assets/filter-pills";
import { AssetTable } from "@/components/assets/asset-table";
import { AssetCardsGrid } from "@/components/assets/asset-card";
import { AssetDetailDrawer } from "@/components/assets/asset-detail-drawer";
import { useAssets } from "@/hooks/use-assets";
import { useFilters } from "@/hooks/use-filters";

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
      {/* Search Header */}
      <SearchHeader
        searchValue={filters.search}
        onSearchChange={(value) => updateFilter('search', value)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={filteredAssets.length}
        totalCount={assets.length}
      />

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
            assets={filteredAssets}
            onAssetClick={openAssetDetail}
          />
        ) : (
          <AssetCardsGrid
            assets={filteredAssets}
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
