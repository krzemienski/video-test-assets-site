# Video Test Assets Portal — PRD & Technical Specification

**Version:** v0.1\
**Date:** 2025-08-14\
**Owner:** (TBD)\
**Status:** Draft — ready for review

---

## 1) Executive summary

A developer-focused, statically built web application that consolidates video test assets (streams and files) into one browsable, searchable, and filterable resource. The site ingests a large CSV (>1,000 rows) and renders an ultra-fast, client-side experience using a shadcn/ui layout (Blocks → **sidebar-05**). Deployment is fully static for maximum performance and low operational overhead.

**Why now:** teams evaluating players, encoders, manifests, HDR/HLG, and network behavior need a single place with consistent metadata and direct links to assets.

**Primary outcomes:**

- One canonical, searchable index of test assets (HLS, DASH, CMAF, files, etc.).
- Clear facet filters (protocols, codecs, resolution, HDR/HLG…) and quick-copy links.
- No server dependency: build-time ingestion → static JSON; client-only UI.

---

## 2) Goals & non‑goals

### Goals

1. **Static site**: Zero server runtime; pre-generate JSON from CSV at build time.
2. **Fast discovery**: Faceted filter + full‑text search across >1k assets.
3. **Credible metadata**: Normalize free‑text CSV fields into consistent facets (protocol, codec, resolution, HDR flavor, container, host domain).
4. **Developer ergonomics**: Copy‑ready URLs, manifest examples, and quick filters for common validations.
5. **Accessible, responsive UI**: Keyboard‑navigable, WCAG 2.2 AA, mobile→desktop.
6. **Low maintenance**: New CSV in → rebuild → deploy. No manual curation needed.

### Non‑goals

- Serving media via our domain (all assets link out to origin hosts).
- User accounts, write APIs, or runtime databases.
- Complex editorial workflows (beyond CSV updates).

---

## 3) Users & top jobs‑to‑be‑done

- **Video engineers / QA**: find specific streams (e.g., *HLS HEVC HDR10 4K*) quickly; verify player behaviors; regressions.
- **Encoding / packaging engineers**: validate manifests, codecs, renditions, CMAF/HDR variants.
- **Player/SDK developers**: test protocol support, buffer/ABR, subtitle tracks.
- **SRE/Support**: reproduce issues with known public assets.

**JTBD examples**

- “Show me **DASH + AV1 + 1080p** assets hosted on public CDNs.”
- “List **HLG** assets and indicate whether they are HLS or DASH.”
- “Give me **4K HDR10** streams and **MP4** samples for offline decoder tests.”

---

## 4) Source data & early profiling (from provided CSV)

**CSV file:** `FINAL-consolidated-video-test-assets.csv`\
**Rows:** \~1,100\
**Columns:** `URL`, `Category`, `Format/Protocol`, `Notes`

**Observed coverage (text‑matched from Format/Protocol + Notes):**

- Protocol facets: **HLS ≈118**, **DASH ≈119**, **CMAF ≈9**, **Smooth ≈4** (HDS: 0).
- Codecs: **H.264 ≈517**, **HEVC ≈120**, **AV1 ≈18**, **VP9 ≈21**, **VVC ≈1**, **MPEG‑2/TS mentions ≈102**.
- Resolutions: **4K/UHD ≈185**, **8K ≈32**, generic resolution mentions ≈423.
- HDR flags: **HDR (generic) ≈55**, **HLG ≈15**, **Dolby Vision ≈15**.
- URL schemes: **https ≈845**, **http ≈145**, **ftp 2**, **rtmp 1**, **rtsp 1**, \~105 missing scheme (need normalization).
- Top host examples: `github.com`, `media.xiph.org`, `devstreaming-cdn.apple.com`, `bitmovin-a.akamaihd.net`, `ultravideo.fi`, `storage.googleapis.com`, `4kmedia.org`.

> **Implication:** a normalization step is required to extract reliable facets; we’ll parse and enrich at build time.

---

## 5) Information architecture & navigation

- **Global shell:** shadcn/ui *Blocks → sidebar‑05* layout.
  - **Left sidebar:**
    - Sections: *All Assets*, *Streaming Protocols*, *Video Specs*, *Advanced Features*, *Resources*.
    - Within each section, links to saved facet views (e.g., *HLS*, *DASH*, *CMAF*, *HDR10*, *HLG*, *Dolby Vision*, *4K*, *8K*, *AV1*, etc.).
  - **Top bar (content region):** search input, quick filters, view toggle (Table ⟷ Cards).
- **Primary views:**
  1. **Browse (default)** — Faceted grid/table of all assets.
  2. **Detail drawer** — On row/card click: full metadata + copy links.
  3. **Resources** — docs: how to test players/encoders, common tools, glossary.

---

## 6) Functional requirements

### 6.1 Search

- Client‑side fuzzy search over `Category`, `Format/Protocol`, `Notes`, and `host`.
- Highlight matched tokens; debounce input; keyboard focus management.

### 6.2 Faceted filtering

- **Protocols:** HLS, DASH, Smooth, CMAF.
- **Codecs:** H.264/AVC, HEVC/H.265, AV1, VP9, MPEG‑2, VVC.
- **Resolution:** 240p, 360p, 480p, 720p, 1080p, 1440p, 2160p (4K), 4320p (8K); detect WxH.
- **HDR:** HDR (unspecified), HDR10, HLG, Dolby Vision.
- **Container:** MP4, TS, MKV, WebM, MOV, YUV/raw.
- **Host domain:** top 20 common hosts + “Other”.
- **Scheme:** https/http/ftp/rtmp/rtsp.
- **Category:** free‑text chips (typeahead) from CSV `Category`.

> Multiple facets are AND‑ed; multiple selections within a facet are OR‑ed.

### 6.3 Sorting

- Alphabetical (Category), Host domain, Protocol, Codec, Resolution (asc/desc), “Most feature‑rich” (derived score: HDR + codec tier + resolution + modern protocol).

### 6.4 Views & interactions

- **Table view** (default for desktop): virtualized rows (\~1k+ scalable), sticky header, column show/hide.
- **Card view** (default for mobile): responsive grid.
- **Row/card actions:**
  - Open link in new tab.
  - Copy URL to clipboard.
  - Copy a short summary (e.g., `HLS • HEVC • 4K • HDR10`).
- **Detail drawer:** full parsed metadata; raw CSV fields; badges for facets; quick‑copy manifest snippets if applicable.

### 6.5 Resources area

- Quick start: “How to test playback (HLS/DASH)”
- Tools: ffplay, mpv, ExoPlayer demo, AVPlayer dev tips, Shaka Player demo links.
- Glossary: CMAF, CENC, PQ vs HLG, Dolby Vision profiles.

### 6.6 CSV download & versioning

- Provide a **Download CSV** link (the exact file or a generated/normalized CSV).
- Display dataset **version**, **build timestamp**, and source checksum.

---

## 7) Non‑functional requirements

- **Performance:** First contentful paint <1.2s on mid‑tier laptop; bundle <200KB JS for first paint; search library lazy‑loaded.
- **Accessibility:** WCAG 2.2 AA; keyboard tab order; focus rings; aria labels; contrast.
- **SEO:** Static HTML, descriptive titles, OpenGraph, sitemap.xml, robots.txt.
- **Security:** All external links `rel="noopener noreferrer"`; no third‑party scripts beyond analytics (if enabled).
- **Reliability:** No runtime servers; build reproducibility; deterministic data pipeline.

---

## 8) System architecture (static)

**Build time**

1. Parse CSV → normalize → produce `assets.json` (records) + `facets.json` (precomputed counts) + optional `search-index.json`.
2. Generate static pages (Next.js App Router SSG *or* Astro). No SSR.

**Runtime** (client only)

- Load `assets.json` on first interaction or via `<link rel="preload">`.
- Apply filters/search on the client; virtualize long lists.

**Recommended stack**

- **Framework:** Next.js 14+ (App Router) with static export (`output: 'export'`) or **Astro**.
- **UI:** Tailwind + **shadcn/ui**, base layout from **Blocks ▶ sidebar‑05**.
- **Table:** @tanstack/react-table + react-virtual.
- **Search:** Fuse.js or FlexSearch, lazy‑loaded.
- **Type safety:** TypeScript.

**Deployment (static):** GitHub Pages, Netlify, Vercel Static, or Cloudflare Pages. Artifacts: `/dist` or `/out`.

---

## 9) Data model & normalization

### 9.1 Raw CSV schema

- `URL` *(string, required)* — direct link to asset (http/https/ftp/rtmp/rtsp). Some rows miss schemes.
- `Category` *(string)* — human label (often unique per row; \~1,092 unique across \~1,100 rows).
- `Format/Protocol` *(string)* — mixed descriptors: container, codec, resolution, protocol.
- `Notes` *(string)* — free‑text hints (e.g., HDR flavor, dataset lineage, bitrate, frame rate).

### 9.2 Normalized asset record (derived)

```ts
export type Protocol = 'hls' | 'dash' | 'smooth' | 'cmaf' | 'file' | 'other';
export type Codec = 'avc' | 'hevc' | 'av1' | 'vp9' | 'mpeg2' | 'vvc' | 'other';
export type Hdr = 'hdr10' | 'hlg' | 'dovi' | 'hdr' | 'sdr';
export interface Asset {
  id: string;               // stable hash of URL
  url: string;
  host: string;             // derived from URL
  scheme: 'https'|'http'|'ftp'|'rtmp'|'rtsp'|'other';
  category: string;         // from CSV `Category`
  protocol: Protocol[];     // 0..n (e.g., ['hls','cmaf'])
  container?: 'mp4'|'ts'|'mkv'|'webm'|'mov'|'yuv'|'other';
  codec?: Codec[];          // 0..n
  resolution?: { width: number; height: number; label?: string }; // 640x480 → {640,480,'480p'}
  hdr?: Hdr;                // hdr10/hlg/dovi/generic hdr/sdr
  notes?: string;           // raw CSV notes
  features: string[];       // free tags discovered (e.g., '8k','stereo','multiaudio')
}
```

### 9.3 Normalization rules (regex-driven)

- **Protocol:** `/\bHLS\b/ → 'hls'`, `/\bDASH\b/ → 'dash'`, `/CMAF/ → 'cmaf'`, `/Smooth( Streaming)?|MSS|.ism/ → 'smooth'`.
- **Codec:** `H.264|AVC → 'avc'`, `H.265|HEVC → 'hevc'`, `AV1 → 'av1'`, `VP9 → 'vp9'`, `MPEG-2 → 'mpeg2'`, `H.266|VVC → 'vvc'`.
- **Container:** `.mp4`, `.ts`, `.mkv`, `.webm`, `.mov`, `.yuv` by URL suffix or notes.
- **Resolution:** match `\b(\d{3,4})[×x](\d{3,4})\b` or `\b(720|1080|1440|2160|4320)p\b`.
- **HDR:** `HDR10|PQ → 'hdr10'`, `HLG → 'hlg'`, `Dolby\s*Vision|DoVi → 'dovi'`, `HDR → 'hdr'` else `sdr`.
- **Host/scheme:** via URL parse; if missing scheme, default prepend `https://` at build time when safe.

### 9.4 Facet precomputation

- Build `facets.json`: counts for each Protocol/Codec/Resolution bin/HDR/Container/Host.
- Store min/max resolution; top hosts; scheme distribution.

### 9.5 Data quality checks

- URL missing/invalid → flagged; still listed but disabled “open” button.
- Duplicate URLs (none observed) → de‑dupe.
- Host allow‑list? (optional) → flag suspicious domains.

---

## 10) UI/UX specification

### 10.1 Layout

- **Sidebar (sidebar‑05)**
  - Collapsible sections with icons: *All Assets*, *Protocols*, *Video Specs*, *Advanced Features*, *Resources*.
  - Saved views (e.g., *HLS*, *DASH*, *4K*, *HDR10*, *HLG*, *Dolby Vision*).
- **Header**
  - Search input (Ctrl/⌘+K focus), facet “pills”, result count.
  - View toggle: Table/Card.
- **Content**
  - **Table**: columns — Category, Protocol, Codec, Resolution, HDR, Container, Host, Actions.
  - **Cards**: badges row, title (Category), two‑line details, action buttons.

### 10.2 Interaction details

- **Filtering**: changes are instant; URL querystring reflects state (shareable links).
- **Keyboard**: ↑/↓ in list, Enter opens drawer; `c` copies URL.
- **Copy**: toast confirmation.
- \*\*No re
