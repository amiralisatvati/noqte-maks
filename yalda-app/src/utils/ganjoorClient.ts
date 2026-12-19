import { HAFEZ_GHAZALS, SHAHNAMEH_SECTIONS, type HafezPoem } from '../data/yaldaData';

export interface GanjoorRecitation {
  id: number;
  audioArtist: string;
  audioTitle: string;
  mp3Url: string;
  xmlUrl?: string;
  inSyncWithText?: boolean;
}

export interface GanjoorCouplet {
  first: string;
  second: string;
  summary?: string;
}

export interface LiveFaalPoem {
  id: string;
  ganjoorId?: number;
  title: string;
  fullTitle: string;
  couplets: GanjoorCouplet[];
  interpretation: string;
  sourceUrl: string;
  recitations: GanjoorRecitation[];
  isLive: boolean;
}

export interface SyncPoint {
  verseOrder: number; // 0-based hemistich order or 1-based depending on Ganjoor XML
  timeSec: number;
}

export interface LiveShahnameh {
  id?: number;
  title: string;
  url: string;
  verses: Array<[string, string]>;
  recitations: GanjoorRecitation[];
  isLive: boolean;
}

interface RawGanjoorVerse {
  vOrder?: number;
  coupletIndex?: number;
  versePosition?: number;
  text?: string;
  coupletSummary?: string | null;
}

interface RawGanjoorRecitation {
  id?: number;
  audioArtist?: string;
  audioTitle?: string;
  mp3Url?: string;
  xmlText?: string;
  xmlUrl?: string;
  inSyncWithText?: boolean;
}

interface RawGanjoorResponse {
  id?: number;
  title?: string;
  fullTitle?: string;
  fullUrl?: string;
  poemSummary?: string | null;
  verses?: RawGanjoorVerse[];
  recitations?: RawGanjoorRecitation[];
}

function cleanSummary(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/^(هوش\s*مصنوعی\s*:\s*)/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function groupVersesToCouplets(verses: RawGanjoorVerse[] = []): GanjoorCouplet[] {
  const byCouplet = new Map<number, { first?: string; second?: string; summary?: string }>();
  for (const v of verses) {
    const idx = typeof v.coupletIndex === 'number' ? v.coupletIndex : Math.floor(((v.vOrder ?? 1) - 1) / 2);
    const text = (v.text || '').trim();
    if (!text) continue;
    const entry = byCouplet.get(idx) || {};
    if (v.versePosition === 0 || !entry.first) {
      entry.first = text;
    } else if (!entry.second) {
      entry.second = text;
    } else {
      entry.second = `${entry.second} ${text}`;
    }
    if (v.coupletSummary && !entry.summary) {
      entry.summary = cleanSummary(v.coupletSummary);
    }
    byCouplet.set(idx, entry);
  }
  return Array.from(byCouplet.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, c]) => ({
      first: c.first || '',
      second: c.second || '',
      summary: c.summary,
    }))
    .filter((c) => c.first.length > 0);
}

export function fromFallbackPoem(poem: HafezPoem): LiveFaalPoem {
  return {
    id: poem.id,
    title: poem.title,
    fullTitle: `حافظ · ${poem.title}`,
    couplets: poem.couplets.map(([first, second]) => ({ first, second })),
    interpretation: poem.interpretation,
    sourceUrl: poem.sourceUrl,
    recitations: [],
    isLive: false,
  };
}

export function pickRandomFallbackFaal(excludeId?: string): LiveFaalPoem {
  const pool = HAFEZ_GHAZALS.filter((p) => p.id !== excludeId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || HAFEZ_GHAZALS[0];
  return fromFallbackPoem(chosen);
}

export async function fetchGanjoorFaal(signal?: AbortSignal): Promise<LiveFaalPoem> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);
  const abortHandler = () => controller.abort();
  signal?.addEventListener('abort', abortHandler, { once: true });

  try {
    const res = await fetch('https://api.ganjoor.net/api/ganjoor/hafez/faal', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as RawGanjoorResponse;

    const couplets = groupVersesToCouplets(data.verses);
    if (couplets.length === 0) throw new Error('Empty poem');

    const recitations: GanjoorRecitation[] = (data.recitations || [])
      .filter((r): r is RawGanjoorRecitation & { mp3Url: string; id: number } =>
        Boolean(r.mp3Url && r.mp3Url.startsWith('https://') && typeof r.id === 'number')
      )
      .slice(0, 8)
      .map((r) => ({
        id: r.id,
        audioArtist: (r.audioArtist || 'راوی گنجور').trim(),
        audioTitle: (r.audioTitle || data.title || 'غزل حافظ').trim(),
        mp3Url: r.mp3Url,
        xmlUrl: r.xmlText || r.xmlUrl,
        inSyncWithText: r.inSyncWithText,
      }));

    // Prioritize studio narrators with inSyncWithText when available
    recitations.sort((a, b) => Number(Boolean(b.inSyncWithText)) - Number(Boolean(a.inSyncWithText)));

    const cleanTitle = (data.title || 'غزل حافظ').trim();
    const matchedLocal = HAFEZ_GHAZALS.find(
      (p) => data.fullUrl && p.sourceUrl.endsWith(data.fullUrl)
    );
    const interp =
      cleanSummary(data.poemSummary) ||
      matchedLocal?.interpretation ||
      'این غزل دعوتی به مکث، نگاه دوباره به دل و یافتن معنایی شخصی از میان تصویرهای شاعر است. خوانش آن را به نیت خودت و حال امشب پیوند بزن.';

    return {
      id: `ganjoor-${data.id || Date.now()}`,
      ganjoorId: data.id,
      title: cleanTitle,
      fullTitle: (data.fullTitle || `حافظ » غزلیات » ${cleanTitle}`).trim(),
      couplets,
      interpretation: interp,
      sourceUrl: data.fullUrl ? `https://ganjoor.net${data.fullUrl}` : 'https://ganjoor.net/hafez',
      recitations,
      isLive: true,
    };
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abortHandler);
  }
}

/**
 * Fetches Ganjoor audio synchronization XML and maps AudioMiliseconds to
 * approximate couplet start times for live karaoke-style verse highlighting.
 */
export async function fetchRecitationSyncMap(
  recitation: GanjoorRecitation,
  coupletsCount: number
): Promise<Array<{ coupletIndex: number; timeSec: number }>> {
  const xmlEndpoint =
    recitation.xmlUrl && recitation.xmlUrl.includes('api.ganjoor.net')
      ? recitation.xmlUrl
      : `https://api.ganjoor.net/api/audio/xml/${recitation.id}`;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(xmlEndpoint, { signal: controller.signal });
    if (!res.ok) return [];
    const text = await res.text();
    // Ganjoor returns XML wrapped in a JSON string or raw XML depending on endpoint
    const xmlStr = text.trim().startsWith('"') ? (JSON.parse(text) as string) : text;

    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlStr, 'application/xml');
    const nodes = Array.from(doc.getElementsByTagName('SyncInfo'));
    if (nodes.length === 0) return [];

    const rawPoints: SyncPoint[] = nodes
      .map((node) => {
        const orderText = node.getElementsByTagName('VerseOrder')[0]?.textContent;
        const msText = node.getElementsByTagName('AudioMiliseconds')[0]?.textContent;
        const verseOrder = Number(orderText);
        const ms = Number(msText);
        if (!Number.isFinite(verseOrder) || !Number.isFinite(ms)) return null;
        return { verseOrder, timeSec: ms / 1000 };
      })
      .filter((x): x is SyncPoint => x !== null && x.verseOrder >= 0)
      .sort((a, b) => a.timeSec - b.timeSec);

    if (rawPoints.length === 0) return [];

    // Convert verseOrder (hemistich order) into coupletIndex.
    // Ganjoor normally puts verseOrder=0 as title/intro, verseOrder=1 as first hemistich of couplet 0
    const hasZero = rawPoints.some((p) => p.verseOrder === 0);
    const coupletStarts = new Map<number, number>();
    for (const p of rawPoints) {
      if (hasZero && p.verseOrder === 0) continue;
      const zeroBasedHemistich = hasZero ? p.verseOrder - 1 : p.verseOrder;
      const cIdx = Math.floor(zeroBasedHemistich / 2);
      if (cIdx >= 0 && cIdx < coupletsCount && !coupletStarts.has(cIdx)) {
        coupletStarts.set(cIdx, p.timeSec);
      }
    }

    return Array.from(coupletStarts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([coupletIndex, timeSec]) => ({ coupletIndex, timeSec }));
  } catch {
    return [];
  } finally {
    window.clearTimeout(timeout);
  }
}

const SHAHNAMEH_AUDIO_PATHS = [
  '/ferdousi/shahname/aghaz/sh1',
  '/ferdousi/shahname/aghaz/sh2',
  '/ferdousi/shahname/aghaz/sh3',
  '/ferdousi/shahname/zahak/sh1',
  '/ferdousi/shahname/fereydoon/sh1',
  '/ferdousi/shahname/tahmoores/sh1',
  '/ferdousi/shahname/jamshid/sh1',
  '/ferdousi/shahname/sohrab/sh1',
  '/ferdousi/shahname/sohrab/sh2',
];

function extractRecitations(rawRecs: RawGanjoorRecitation[] | undefined, fallbackTitle: string): GanjoorRecitation[] {
  const list: GanjoorRecitation[] = (rawRecs || [])
    .filter((r): r is RawGanjoorRecitation & { mp3Url: string; id: number } =>
      Boolean(r.mp3Url && r.mp3Url.startsWith('https://') && typeof r.id === 'number')
    )
    .slice(0, 8)
    .map((r) => ({
      id: r.id,
      audioArtist: (r.audioArtist || 'راوی شاهنامه').trim(),
      audioTitle: (r.audioTitle || fallbackTitle).trim(),
      mp3Url: r.mp3Url,
      xmlUrl: r.xmlText || r.xmlUrl,
      inSyncWithText: r.inSyncWithText,
    }));

  list.sort((a, b) => Number(Boolean(b.inSyncWithText)) - Number(Boolean(a.inSyncWithText)));
  return list;
}

export async function fetchGanjoorShahnameh(excludeUrl?: string): Promise<LiveShahnameh> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);

  const candidates = SHAHNAMEH_AUDIO_PATHS.filter(
    (p) => !excludeUrl || !excludeUrl.endsWith(p)
  );
  const chosenPath =
    candidates[Math.floor(Math.random() * candidates.length)] || SHAHNAMEH_AUDIO_PATHS[0];

  try {
    const res = await fetch(
      `https://api.ganjoor.net/api/ganjoor/poem?url=${encodeURIComponent(chosenPath)}`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as RawGanjoorResponse;
    const couplets = groupVersesToCouplets(data.verses);
    if (couplets.length < 3) throw new Error('Too few couplets');

    // Start from couplet 0 so human recitation & XML sync match from the very first line
    const slice = couplets.slice(0, 6).map<[string, string]>((c) => [c.first, c.second]);

    const shortTitle = (data.fullTitle || data.title || 'شاهنامه')
      .replace(/^فردوسی\s*»\s*شاهنامه\s*»\s*/, '')
      .trim();

    const recitations = extractRecitations(data.recitations, shortTitle);

    return {
      id: data.id,
      title: shortTitle,
      url: data.fullUrl ? `https://ganjoor.net${data.fullUrl}` : `https://ganjoor.net${chosenPath}`,
      verses: slice,
      recitations,
      isLive: true,
    };
  } catch {
    const fallback = SHAHNAMEH_SECTIONS[Math.floor(Math.random() * SHAHNAMEH_SECTIONS.length)];
    return {
      title: fallback.title,
      url: fallback.url,
      verses: fallback.verses.slice(0, 6),
      recitations: [],
      isLive: false,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
