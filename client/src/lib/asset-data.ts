import { Asset, FacetCounts, FilterState, Protocol, Codec, Hdr, Container } from '@/types/asset';
import assetsData from '@/data/assets.json';

export const assets: Asset[] = assetsData as Asset[];

export function calculateFacetCounts(filteredAssets: Asset[]): FacetCounts {
  const counts: FacetCounts = {
    protocols: {} as Record<Protocol, number>,
    codecs: {} as Record<Codec, number>,
    resolutions: {},
    hdr: {} as Record<Hdr, number>,
    containers: {} as Record<Container, number>,
    hosts: {},
    total: filteredAssets.length
  };

  filteredAssets.forEach(asset => {
    // Count protocols
    asset.protocol.forEach(protocol => {
      counts.protocols[protocol] = (counts.protocols[protocol] || 0) + 1;
    });

    // Count codecs
    if (asset.codec) {
      asset.codec.forEach(codec => {
        counts.codecs[codec] = (counts.codecs[codec] || 0) + 1;
      });
    }

    // Count resolutions
    if (asset.resolution?.label) {
      counts.resolutions[asset.resolution.label] = (counts.resolutions[asset.resolution.label] || 0) + 1;
    }

    // Count HDR
    counts.hdr[asset.hdr] = (counts.hdr[asset.hdr] || 0) + 1;

    // Count containers
    if (asset.container) {
      counts.containers[asset.container] = (counts.containers[asset.container] || 0) + 1;
    }

    // Count hosts
    counts.hosts[asset.host] = (counts.hosts[asset.host] || 0) + 1;
  });

  return counts;
}

export function filterAssets(assets: Asset[], filters: FilterState): Asset[] {
  return assets.filter(asset => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const searchableText = [
        asset.category,
        asset.host,
        asset.notes || '',
        asset.rawData.formatProtocol,
        asset.rawData.notes,
        ...asset.features,
        ...(asset.codec || []),
        ...(asset.protocol || []),
        asset.resolution?.label || ''
      ].join(' ').toLowerCase();
      
      if (!searchableText.includes(searchLower)) {
        return false;
      }
    }

    // Protocol filter
    if (filters.protocols.length > 0) {
      const hasMatchingProtocol = asset.protocol.some(p => filters.protocols.includes(p));
      if (!hasMatchingProtocol) return false;
    }

    // Codec filter
    if (filters.codecs.length > 0 && asset.codec) {
      const hasMatchingCodec = asset.codec.some(c => filters.codecs.includes(c));
      if (!hasMatchingCodec) return false;
    }

    // Resolution filter
    if (filters.resolutions.length > 0) {
      if (!asset.resolution?.label || !filters.resolutions.includes(asset.resolution.label)) {
        return false;
      }
    }

    // HDR filter
    if (filters.hdr.length > 0) {
      if (!filters.hdr.includes(asset.hdr)) return false;
    }

    // Container filter
    if (filters.containers.length > 0) {
      if (!asset.container || !filters.containers.includes(asset.container)) {
        return false;
      }
    }

    // Host filter
    if (filters.hosts.length > 0) {
      if (!filters.hosts.includes(asset.host)) return false;
    }

    return true;
  });
}

export const protocolColors: Record<Protocol, string> = {
  hls: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  dash: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  smooth: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
  cmaf: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  file: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300',
  other: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
};

export const codecColors: Record<Codec, string> = {
  avc: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  hevc: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  av1: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
  vp9: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300',
  mpeg2: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  vvc: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300',
  other: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
};

export const hdrColors: Record<Hdr, string> = {
  hdr10: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  hlg: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  dovi: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  hdr: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
  sdr: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
};

export const resolutionColors: Record<string, string> = {
  '4K': 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
  '1080p': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  '720p': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  '8K': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  'Multi-res': 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
};
