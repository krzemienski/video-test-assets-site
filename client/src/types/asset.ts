export type Protocol = 'hls' | 'dash' | 'smooth' | 'cmaf' | 'file' | 'other';
export type Codec = 'avc' | 'hevc' | 'av1' | 'vp9' | 'mpeg2' | 'vvc' | 'other';
export type Hdr = 'hdr10' | 'hlg' | 'dovi' | 'hdr' | 'sdr';
export type Container = 'mp4' | 'ts' | 'mkv' | 'webm' | 'mov' | 'yuv' | 'mxf' | 'other';

export interface Resolution {
  width?: number;
  height?: number;
  label: string;
}

export interface Asset {
  id: string;
  url: string;
  host: string;
  scheme: 'https' | 'http' | 'ftp' | 'rtmp' | 'rtsp' | 'other';
  category: string;
  protocol: Protocol[];
  container?: Container;
  codec?: Codec[];
  resolution?: Resolution;
  hdr: Hdr;
  notes?: string;
  features: string[];
  rawData: {
    category: string;
    formatProtocol: string;
    notes: string;
  };
}

export interface FacetCounts {
  protocols: Record<Protocol, number>;
  codecs: Record<Codec, number>;
  resolutions: Record<string, number>;
  hdr: Record<Hdr, number>;
  containers: Record<Container, number>;
  hosts: Record<string, number>;
  total: number;
}

export interface FilterState {
  search: string;
  protocols: Protocol[];
  codecs: Codec[];
  resolutions: string[];
  hdr: Hdr[];
  containers: Container[];
  hosts: string[];
}
