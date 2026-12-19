import type { LiveFaalPoem } from './ganjoorClient';
import { loadStorage, saveStorage } from './yaldaHelpers';

export type FaalSource = 'group' | 'pomegranate';

export interface FaalHistoryEntry {
  id: string;
  guest: string;
  intention?: string;
  note?: string;
  source: FaalSource;
  time: string;
  createdAt: number;
  isFavorite?: boolean;
  poem: LiveFaalPoem;
}

const HISTORY_STORAGE_KEY = 'noqte-maks:yalda-faal-history-v1';
const MAX_HISTORY_ITEMS = 80;

type Listener = (items: FaalHistoryEntry[]) => void;

const listeners = new Set<Listener>();
let cache: FaalHistoryEntry[] | null = null;

function normalizeEntry(raw: Partial<FaalHistoryEntry>): FaalHistoryEntry | null {
  if (!raw || !raw.poem || !Array.isArray(raw.poem.couplets)) return null;
  return {
    id: String(raw.id || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
    guest: String(raw.guest || 'مهمان شب').trim() || 'مهمان شب',
    intention: raw.intention ? String(raw.intention).trim() : undefined,
    note: raw.note ? String(raw.note) : undefined,
    source: raw.source === 'pomegranate' ? 'pomegranate' : 'group',
    time: String(raw.time || ''),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    isFavorite: Boolean(raw.isFavorite),
    poem: raw.poem,
  };
}

function readAll(): FaalHistoryEntry[] {
  if (cache !== null) return cache;
  if (typeof window === 'undefined') return [];
  const stored = loadStorage<Array<Partial<FaalHistoryEntry>>>(HISTORY_STORAGE_KEY, []);
  cache = Array.isArray(stored)
    ? stored.map(normalizeEntry).filter((x): x is FaalHistoryEntry => x !== null)
    : [];
  return cache;
}

function writeAll(next: FaalHistoryEntry[]): void {
  cache = next.slice(0, MAX_HISTORY_ITEMS);
  saveStorage(HISTORY_STORAGE_KEY, cache);
  const snap = [...cache];
  listeners.forEach((cb) => cb(snap));
}

export function getFaalHistory(): FaalHistoryEntry[] {
  return [...readAll()];
}

export function subscribeFaalHistory(cb: Listener): () => void {
  listeners.add(cb);
  cb([...readAll()]);
  return () => {
    listeners.delete(cb);
  };
}

export function addFaalHistoryEntry(input: {
  guest: string;
  poem: LiveFaalPoem;
  intention?: string;
  source: FaalSource;
}): FaalHistoryEntry {
  const existing = readAll();
  const nowMs = Date.now();
  const guestName = input.guest.trim() || (input.source === 'pomegranate' ? 'آیین انار' : 'مهمان شب');

  // Guard against accidental double-recording of the same poem for the same guest within 4s
  const latest = existing[0];
  if (
    latest &&
    latest.poem.id === input.poem.id &&
    latest.guest === guestName &&
    latest.source === input.source &&
    nowMs - latest.createdAt < 4000
  ) {
    return latest;
  }

  const timeStr = new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(nowMs));

  const entry: FaalHistoryEntry = {
    id: `${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    guest: guestName,
    intention: input.intention?.trim() || undefined,
    source: input.source,
    time: timeStr,
    createdAt: nowMs,
    isFavorite: false,
    poem: input.poem,
  };

  writeAll([entry, ...existing]);
  return entry;
}

export function toggleFaalFavorite(id: string): void {
  const next = readAll().map((item) =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
  );
  writeAll(next);
}

export function updateFaalNote(id: string, note: string): void {
  const clean = note.slice(0, 240);
  const next = readAll().map((item) =>
    item.id === id ? { ...item, note: clean.trim() ? clean : undefined } : item
  );
  writeAll(next);
}

export function removeFaalHistoryEntry(id: string): void {
  const next = readAll().filter((item) => item.id !== id);
  writeAll(next);
}

export function clearFaalHistory(): void {
  writeAll([]);
}
