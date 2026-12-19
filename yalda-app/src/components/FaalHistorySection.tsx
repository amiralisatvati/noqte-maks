import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ImagePlus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { ShareFaalModal } from './ShareFaalModal';
import type { FaalToCardPayload } from './GroupFaalSection';
import {
  clearFaalHistory,
  removeFaalHistoryEntry,
  subscribeFaalHistory,
  toggleFaalFavorite,
  updateFaalNote,
  type FaalHistoryEntry,
} from '../utils/faalHistoryStore';
import { copyTextSafely } from '../utils/shareHelper';
import { downloadTextFile, playYaldaSound, toFa } from '../utils/yaldaHelpers';

interface FaalHistorySectionProps {
  soundEnabled: boolean;
  onSendToCard: (payload: FaalToCardPayload) => void;
  onAfterShare?: (label: string) => void;
}

type HistoryFilter = 'all' | 'favorites' | 'group' | 'pomegranate';

function formatEntryText(entry: FaalHistoryEntry): string {
  const verses = entry.poem.couplets.map((c) => `${c.first}\n${c.second}`).join('\n\n');
  return [
    `فال حافظ برای ${entry.guest} (${entry.time})`,
    entry.poem.title,
    entry.intention ? `نیت: ${entry.intention}` : '',
    verses,
    `برداشت ادبی:\n${entry.poem.interpretation}`,
    entry.note ? `یادداشت این شب‌نشینی: ${entry.note}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function FaalHistorySection({
  soundEnabled,
  onSendToCard,
  onAfterShare,
}: FaalHistorySectionProps) {
  const [entries, setEntries] = useState<FaalHistoryEntry[]>([]);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareEntry, setShareEntry] = useState<FaalHistoryEntry | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    return subscribeFaalHistory(setEntries);
  }, []);

  const stats = useMemo(() => {
    const favorites = entries.filter((e) => e.isFavorite).length;
    const uniqueGuests = new Set(entries.map((e) => e.guest)).size;
    return { total: entries.length, favorites, uniqueGuests };
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter === 'favorites' && !item.isFavorite) return false;
      if (filter === 'group' && item.source !== 'group') return false;
      if (filter === 'pomegranate' && item.source !== 'pomegranate') return false;
      if (!q) return true;
      return (
        item.guest.toLowerCase().includes(q) ||
        item.poem.title.toLowerCase().includes(q) ||
        (item.intention || '').toLowerCase().includes(q) ||
        (item.note || '').toLowerCase().includes(q) ||
        item.poem.couplets.some(
          (c) => c.first.toLowerCase().includes(q) || c.second.toLowerCase().includes(q)
        )
      );
    });
  }, [entries, filter, query]);

  const handleCopy = async (entry: FaalHistoryEntry) => {
    const ok = await copyTextSafely(formatEntryText(entry));
    if (ok) {
      setCopiedId(entry.id);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2200);
      onAfterShare?.('متن فال ذخیره‌شده کپی شد');
    }
  };

  const handleExportAll = () => {
    if (entries.length === 0) return;
    const header = 'دفترچهٔ فال‌های حافظ شب‌نشینی یلدا · نقطه‌مکث\n' + '═'.repeat(36) + '\n\n';
    const body = entries.map((e, i) => `«${toFa(i + 1)}»\n${formatEntryText(e)}`).join('\n\n' + '─'.repeat(28) + '\n\n');
    downloadTextFile('yalda-faal-journal-noqte-maks.txt', header + body);
    playYaldaSound('success', soundEnabled);
    onAfterShare?.('دفترچهٔ کامل فال‌های امشب ذخیره شد');
  };

  const handleSendCard = (entry: FaalHistoryEntry) => {
    const first = entry.poem.couplets[0];
    if (!first) return;
    onSendToCard({
      recipient: entry.guest.startsWith('مهمان ') || entry.guest === 'آیین انار' ? '' : entry.guest,
      line1: first.first,
      line2: first.second,
      poet: `حافظ · ${entry.poem.title}`,
    });
  };

  return (
    <section
      id="faal-history"
      aria-labelledby="faal-history-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/55"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading + Quiet Stats */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs text-[#D6AE68] mb-3 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>یادگار فال‌های این شب‌نشینی</span>
            </p>
            <h2
              id="faal-history-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
            >
              دفترچهٔ تاریخچهٔ فال‌های حافظ
            </h2>
            <p className="text-sm sm:text-base text-[#B7B0A3] leading-[1.85]">
              هر فالی که در «آیین انار» یا «فال گروهی» گرفته شود، خودکار اینجا ثبت و نگهداری می‌شود. می‌توانید یادداشت بگذارید، برگزیده‌ها را نشان‌دار کنید یا همه را یک‌جا ذخیره کنید.
            </p>
          </div>

          <div className="flex items-center gap-6 sm:gap-8 text-right border-t lg:border-t-0 pt-4 lg:pt-0 border-[#F4EFE6]/10 shrink-0">
            <div>
              <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#F4EFE6] tabular-nums">
                {toFa(stats.total)}
              </p>
              <p className="text-xs text-[#8E887C]">فال ثبت‌شده</p>
            </div>
            <div className="h-8 w-px bg-[#F4EFE6]/12" aria-hidden="true" />
            <div>
              <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#D6AE68] tabular-nums">
                {toFa(stats.favorites)}
              </p>
              <p className="text-xs text-[#8E887C]">نشان‌دار</p>
            </div>
            <div className="h-8 w-px bg-[#F4EFE6]/12" aria-hidden="true" />
            <div>
              <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#F4EFE6] tabular-nums">
                {toFa(stats.uniqueGuests)}
              </p>
              <p className="text-xs text-[#8E887C]">همراهِ امشب</p>
            </div>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#F4EFE6]/15 bg-[#0F1523]/70 p-8 sm:p-12 text-center space-y-4">
            <p className="font-poetry text-2xl text-[#F4EFE6]">
              هنوز فالی در دفترچهٔ امشب ثبت نشده است
            </p>
            <p className="text-sm text-[#B7B0A3] max-w-md mx-auto leading-relaxed">
              انار را بگشایید یا نخستین فال گروهی شب‌نشینی را بگیرید تا خودکار با نام، ساعت و متن غزل اینجا نگهداری شود.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#group-faal"
                className="px-5 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] transition-colors"
              >
                رفتن به فال گروهی
              </a>
              <a
                href="#pomegranate-section"
                className="px-5 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] transition-colors"
              >
                گشودن انار
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Search & Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {(
                  [
                    { id: 'all', label: 'همه' },
                    { id: 'favorites', label: 'نشان‌دارها' },
                    { id: 'group', label: 'فال جمعی' },
                    { id: 'pomegranate', label: 'آیین انار' },
                  ] as Array<{ id: HistoryFilter; label: string }>
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFilter(tab.id);
                        playYaldaSound('tap', soundEnabled);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#192338] border-[#D6AE68]/70 text-[#D6AE68] font-medium'
                          : 'bg-[#0F1523] border-[#F4EFE6]/12 text-[#B7B0A3] hover:text-[#F4EFE6]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  className="w-4 h-4 text-[#8E887C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جست‌وجو در نام، شعر یا یادداشت…"
                  aria-label="جست‌وجو در تاریخچه فال‌ها"
                  className="w-full h-10 pr-10 pl-3 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs sm:text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
              </div>
            </div>

            {/* History List */}
            {filtered.length === 0 ? (
              <p className="text-sm text-[#8E887C] py-10 text-center">
                موردی با این فیلتر پیدا نشد.
              </p>
            ) : (
              <div className="space-y-4">
                {filtered.map((entry) => {
                  const isOpen = expandedId === entry.id;
                  const first = entry.poem.couplets[0];
                  return (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-[#F4EFE6]/12 bg-[#0F1523]/90 hover:border-[#D6AE68]/35 transition-colors p-4 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            <span className="text-[#D6AE68] font-medium">{entry.guest}</span>
                            <span className="text-[#8E887C]">·</span>
                            <span className="text-[#E8DFCE]">{entry.poem.title}</span>
                            <span className="text-[#8E887C]">·</span>
                            <span className="text-[#8E887C]">
                              {entry.source === 'pomegranate' ? 'آیین انار' : 'فال جمعی'}
                            </span>
                            <span className="text-[#8E887C] tabular-nums mr-auto sm:mr-0">
                              {entry.time}
                            </span>
                          </div>
                          {first && (
                            <p className="font-poetry text-lg sm:text-xl text-[#F4EFE6] leading-relaxed">
                              {first.first} / {first.second}
                            </p>
                          )}
                          {entry.intention && (
                            <p className="text-xs text-[#B7B0A3]">نیت: {entry.intention}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              toggleFaalFavorite(entry.id);
                              playYaldaSound('star', soundEnabled);
                            }}
                            aria-label={entry.isFavorite ? 'برداشتن نشان' : 'نشان‌دار کردن فال'}
                            aria-pressed={Boolean(entry.isFavorite)}
                            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                              entry.isFavorite
                                ? 'bg-[#2A2212] border-[#D6AE68] text-[#D6AE68]'
                                : 'bg-[#090D16] border-[#F4EFE6]/12 text-[#8E887C] hover:text-[#F4EFE6]'
                            }`}
                          >
                            <Bookmark
                              className="w-4 h-4"
                              fill={entry.isFavorite ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : entry.id)}
                            aria-expanded={isOpen}
                            className="h-9 px-3 rounded-lg border border-[#F4EFE6]/12 bg-[#090D16] hover:border-[#D6AE68]/60 text-xs text-[#F4EFE6] inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <span>{isOpen ? 'بستن متن' : 'متن کامل'}</span>
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="pt-4 border-t border-[#F4EFE6]/10 space-y-5">
                          <div className="font-poetry text-lg sm:text-xl leading-[2.1] text-[#F4EFE6] space-y-3">
                            {entry.poem.couplets.map((c, idx) => (
                              <div
                                key={idx}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5"
                              >
                                <p>{c.first}</p>
                                <p className="sm:text-left text-[#E8DFCE]">{c.second}</p>
                              </div>
                            ))}
                          </div>

                          <div className="pt-3 border-t border-[#F4EFE6]/8">
                            <p className="text-xs text-[#D6AE68] mb-1">برداشت ادبی</p>
                            <p className="text-sm text-[#B7B0A3] leading-[1.9]">
                              {entry.poem.interpretation}
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor={`note-${entry.id}`}
                              className="block text-xs text-[#B7B0A3] mb-1.5"
                            >
                              یادداشت و خاطرهٔ این فال
                            </label>
                            <textarea
                              id={`note-${entry.id}`}
                              rows={2}
                              maxLength={240}
                              value={entry.note || ''}
                              onChange={(e) => updateFaalNote(entry.id, e.target.value)}
                              placeholder="مثلاً: همه سر میز گفتند چقدر به حال‌و‌هوای امشب می‌خورد…"
                              className="w-full p-3 rounded-xl bg-[#090D16] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs sm:text-sm text-[#F4EFE6] placeholder:text-[#8E887C] resize-none leading-relaxed"
                            />
                          </div>
                        </div>
                      )}

                      {/* Compact Entry Action Row */}
                      <div className="pt-3 border-t border-[#F4EFE6]/8 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleCopy(entry)}
                            className="h-8 px-3 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-xs text-[#F4EFE6] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            {copiedId === entry.id ? (
                              <Check className="w-3.5 h-3.5 text-[#D6AE68]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === entry.id ? 'کپی شد' : 'کپی'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShareEntry(entry)}
                            className="h-8 px-3 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-xs text-[#F4EFE6] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>اشتراک</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendCard(entry)}
                            className="h-8 px-3 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-xs text-[#F4EFE6] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <ImagePlus className="w-3.5 h-3.5" />
                            <span>کارت تبریک</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            removeFaalHistoryEntry(entry.id);
                            playYaldaSound('tap', soundEnabled);
                          }}
                          aria-label={`حذف فال ${entry.guest}`}
                          className="h-8 px-2.5 rounded-lg text-xs text-[#8E887C] hover:text-[#FF9AA6] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">حذف</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Utility Footer Row */}
            <div className="pt-4 border-t border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExportAll}
                className="px-4 py-2.5 rounded-lg border border-[#D6AE68]/45 bg-[#141C2E] hover:border-[#D6AE68] text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#D6AE68]" />
                <span>دانلود دفترچهٔ کامل فال‌ها (TXT)</span>
              </button>

              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#E68A96]">همهٔ فال‌ها پاک شوند؟</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearFaalHistory();
                      setConfirmClear(false);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#B82E46] text-xs text-[#F4EFE6] cursor-pointer"
                  >
                    بله، پاک شود
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 rounded-lg border border-[#F4EFE6]/15 text-xs text-[#B7B0A3] cursor-pointer"
                  >
                    انصراف
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/12 hover:border-[#D6415C]/70 text-xs text-[#8E887C] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>پاک کردن تاریخچه</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {shareEntry && (
        <ShareFaalModal
          open={Boolean(shareEntry)}
          onClose={() => setShareEntry(null)}
          poem={shareEntry.poem}
          defaultName={shareEntry.guest}
          soundEnabled={soundEnabled}
          onAfterShare={onAfterShare}
        />
      )}
    </section>
  );
}
