import { Asset } from "@/types/asset";

export interface ParsedQuery {
  terms: string[];
  exactPhrases: string[];
  excludedTerms: string[];
  fieldFilters: Record<string, string[]>;
  operators: string[];
}

export function parseAdvancedQuery(query: string): ParsedQuery {
  const result: ParsedQuery = {
    terms: [],
    exactPhrases: [],
    excludedTerms: [],
    fieldFilters: {},
    operators: []
  };

  if (!query.trim()) return result;

  // Extract exact phrases (quoted text)
  const phraseRegex = /"([^"]+)"/g;
  let match;
  while ((match = phraseRegex.exec(query)) !== null) {
    result.exactPhrases.push(match[1]);
    query = query.replace(match[0], '');
  }

  // Extract field filters (field:value)
  const fieldRegex = /(\w+):([^\s]+)/g;
  while ((match = fieldRegex.exec(query)) !== null) {
    const [, field, value] = match;
    if (!result.fieldFilters[field]) {
      result.fieldFilters[field] = [];
    }
    result.fieldFilters[field].push(value);
    query = query.replace(match[0], '');
  }

  // Extract operators
  const operators = ['AND', 'OR', 'NOT'];
  operators.forEach(op => {
    const regex = new RegExp(`\\b${op}\\b`, 'gi');
    const matches = query.match(regex);
    if (matches) {
      result.operators.push(...matches.map(m => m.toUpperCase()));
      query = query.replace(regex, '');
    }
  });

  // Extract excluded terms (-term)
  const excludeRegex = /-(\w+)/g;
  while ((match = excludeRegex.exec(query)) !== null) {
    result.excludedTerms.push(match[1]);
    query = query.replace(match[0], '');
  }

  // Extract remaining terms
  const terms = query.split(/\s+/).filter(term => term.trim().length > 0);
  result.terms = terms;

  return result;
}

export function applyAdvancedSearch(assets: Asset[], parsedQuery: ParsedQuery): Asset[] {
  return assets.filter(asset => {
    // Check exact phrases
    for (const phrase of parsedQuery.exactPhrases) {
      const searchableText = getAssetSearchableText(asset).toLowerCase();
      if (!searchableText.includes(phrase.toLowerCase())) {
        return false;
      }
    }

    // Check excluded terms
    for (const term of parsedQuery.excludedTerms) {
      const searchableText = getAssetSearchableText(asset).toLowerCase();
      if (searchableText.includes(term.toLowerCase())) {
        return false;
      }
    }

    // Check field filters
    for (const [field, values] of Object.entries(parsedQuery.fieldFilters)) {
      if (!checkFieldFilter(asset, field, values)) {
        return false;
      }
    }

    // Check regular terms
    for (const term of parsedQuery.terms) {
      const searchableText = getAssetSearchableText(asset).toLowerCase();
      if (!searchableText.includes(term.toLowerCase())) {
        return false;
      }
    }

    return true;
  });
}

function getAssetSearchableText(asset: Asset): string {
  return [
    asset.name,
    asset.category,
    asset.notes,
    asset.host,
    asset.hdr,
    asset.container || '',
    ...(asset.protocol || []),
    ...(asset.codec || []),
    asset.resolution?.label || '',
    ...(asset.features || [])
  ].join(' ');
}

function checkFieldFilter(asset: Asset, field: string, values: string[]): boolean {
  const fieldValue = getFieldValue(asset, field);
  if (!fieldValue) return false;

  return values.some(value => {
    if (Array.isArray(fieldValue)) {
      return fieldValue.some(v => 
        v.toLowerCase().includes(value.toLowerCase())
      );
    }
    return fieldValue.toLowerCase().includes(value.toLowerCase());
  });
}

function getFieldValue(asset: Asset, field: string): string | string[] | null {
  switch (field.toLowerCase()) {
    case 'protocol':
      return asset.protocol;
    case 'codec':
      return asset.codec;
    case 'resolution':
      return asset.resolution?.label || null;
    case 'hdr':
      return asset.hdr;
    case 'host':
      return asset.host;
    case 'container':
      return asset.container || null;
    default:
      return null;
  }
}

export function buildSearchExamples() {
  return [
    {
      query: 'protocol:hls AND codec:h264',
      description: 'Find HLS streams with H.264 codec'
    },
    {
      query: 'resolution:4k -hdr',
      description: '4K content without HDR'
    },
    {
      query: '"Dolby Vision" OR hdr:hdr10',
      description: 'Content with Dolby Vision or HDR10'
    },
    {
      query: 'host:netflix protocol:dash',
      description: 'Netflix DASH streams'
    },
    {
      query: 'codec:hevc AND resolution:1080p',
      description: 'HEVC codec at 1080p resolution'
    }
  ];
}