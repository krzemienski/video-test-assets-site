import { useState, useCallback } from 'react';
import { FilterState, Protocol, Codec, Hdr, Container } from '@/types/asset';

export function useFilters() {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const toggleArrayFilter = useCallback(<T extends string>(
    filters: FilterState,
    updateFilter: (key: keyof FilterState, value: any) => void,
    filterKey: keyof FilterState,
    value: T
  ) => {
    const currentValues = filters[filterKey] as T[];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    
    updateFilter(filterKey, newValues);
  }, []);

  const removeFilter = useCallback((
    filters: FilterState,
    updateFilter: (key: keyof FilterState, value: any) => void,
    filterKey: keyof FilterState,
    value?: string
  ) => {
    if (filterKey === 'search') {
      updateFilter('search', '');
    } else {
      const currentValues = filters[filterKey] as string[];
      const newValues = value 
        ? currentValues.filter(v => v !== value)
        : [];
      updateFilter(filterKey, newValues);
    }
  }, []);

  const getActiveFilterCount = (filters: FilterState): number => {
    let count = 0;
    if (filters.search) count++;
    count += filters.protocols.length;
    count += filters.codecs.length;
    count += filters.resolutions.length;
    count += filters.hdr.length;
    count += filters.containers.length;
    count += filters.hosts.length;
    return count;
  };

  return {
    viewMode,
    setViewMode,
    toggleArrayFilter,
    removeFilter,
    getActiveFilterCount
  };
}
