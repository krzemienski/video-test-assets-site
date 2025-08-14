import { useState, useMemo } from 'react';
import { Asset, FilterState } from '@/types/asset';
import { assets, filterAssets, calculateFacetCounts } from '@/lib/asset-data';
import { SimpleSearch } from '@/lib/search';

const initialFilters: FilterState = {
  search: '',
  protocols: [],
  codecs: [],
  resolutions: [],
  hdr: [],
  containers: [],
  hosts: []
};

export function useAssets() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const search = useMemo(() => new SimpleSearch(assets), []);

  const filteredAssets = useMemo(() => {
    let result = assets;
    
    // Apply search first
    if (filters.search) {
      result = search.search(filters.search);
    }
    
    // Then apply other filters
    result = filterAssets(result, filters);
    
    return result;
  }, [filters, search]);

  const facetCounts = useMemo(() => calculateFacetCounts(assets), []);

  const updateFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    setFilters(initialFilters);
  };

  const openAssetDetail = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDrawerOpen(true);
  };

  const closeAssetDetail = () => {
    setIsDrawerOpen(false);
    setSelectedAsset(null);
  };

  return {
    assets,
    filteredAssets,
    facetCounts,
    filters,
    updateFilter,
    clearAllFilters,
    selectedAsset,
    isDrawerOpen,
    openAssetDetail,
    closeAssetDetail
  };
}
