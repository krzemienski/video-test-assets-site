import { Asset } from '@/types/asset';

export class SimpleSearch {
  private assets: Asset[];

  constructor(assets: Asset[]) {
    this.assets = assets;
  }

  search(query: string, limit?: number): Asset[] {
    if (!query.trim()) return this.assets;

    const searchTerms = query.toLowerCase().split(/\s+/);
    
    const results = this.assets.map(asset => {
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

      let score = 0;
      searchTerms.forEach(term => {
        const matches = (searchableText.match(new RegExp(term, 'g')) || []).length;
        score += matches;
        
        // Boost exact matches in category
        if (asset.category.toLowerCase().includes(term)) {
          score += 2;
        }
        
        // Boost exact matches in protocol/codec
        if (asset.protocol.some(p => p.includes(term))) {
          score += 2;
        }
        
        if (asset.codec?.some(c => c.includes(term))) {
          score += 2;
        }
      });

      return { asset, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ asset }) => asset);

    return limit ? results.slice(0, limit) : results;
  }
}
