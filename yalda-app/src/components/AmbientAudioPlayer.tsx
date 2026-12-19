import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AMBIENT_TRACKS,
  persianAmbientAudio,
  type AmbientInstrumentMode,
} from '../utils/persianAmbientAudio';

const MODES: Array<{ id: AmbientInstrumentMode; label: string }> = [
  { id: 'duet', label: 'سنتور و نی' },
  { id: 'santur', label: 'تک‌نوازی سنتور' },
  { id: 'ney', label: 'دمِ نی' },
];

export function AmbientAudioPlayer() {
  const [audio, setAudio] = useState(() => persianAmbientAudio.getState());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    return persianAmbientAudio.subscribe(setAudio);
  }, []);

  const currentTrack =
    AMBIENT_TRACKS.find((t) => t.id === audio.trackId) || AMBIENT_TRACKS[0];

  return (
    <aside
      aria-label="پخش‌کنندهٔ موسیقی شب یلدا"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:bottom-5 sm:right-5 z-40 max-w-[calc(100vw-1.5rem)]"
    >
      {/* Expanded Multi-Track Playlist Panel */}
      {expanded && (
        <div className="mb-2.5 w-[min(calc(100vw-1.5rem),21rem)] rounded-2xl bg-[#0F1523]/97 backdrop-blur-xl border border-[#D6AE68]/30 shadow-[0_18px_50px_rgba(0,0,0,0.65)] p-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#D6AE68]">پلی‌لیست آرام شب یلدا</p>
              <p className="text-xs text-[#B7B0A3] mt-0.5">{currentTrack.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="بستن پنل صدا"
              className="p-1.5 text-[#8E887C] hover:text-[#F4EFE6] transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Transport Controls (RTL-intuitive skip buttons) */}
          <div className="flex items-center justify-center gap-3 py-1">
            <button
              type="button"
              onClick={() => persianAmbientAudio.prevTrack()}
              aria-label="قطعهٔ قبلی"
              className="w-11 h-11 rounded-full border border-[#F4EFE6]/15 hover:border-[#D6AE68]/60 text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => persianAmbientAudio.toggle()}
              aria-pressed={audio.isPlaying}
              aria-label={audio.isPlaying ? 'توقف موسیقی یلدا' : 'پخش موسیقی یلدا'}
              className={`w-12 h-12 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                audio.isPlaying
                  ? 'bg-[#D6AE68] text-[#090D16] hover:bg-[#E2BF7D]'
                  : 'bg-[#B82E46] text-[#F4EFE6] hover:bg-[#D6415C]'
              }`}
            >
              {audio.isPlaying ? (
                <Pause className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Play className="w-5 h-5 -mr-0.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => persianAmbientAudio.nextTrack()}
              aria-label="قطعهٔ بعدی"
              className="w-11 h-11 rounded-full border border-[#F4EFE6]/15 hover:border-[#D6AE68]/60 text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* 4-Track Traditional Yalda Playlist */}
          <div className="space-y-1 max-h-44 overflow-y-auto">
            {AMBIENT_TRACKS.map((track) => {
              const active = track.id === audio.trackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => persianAmbientAudio.setTrack(track.id, true)}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#192338] border-[#D6AE68]/45 text-[#F4EFE6]'
                      : 'bg-[#090D16]/55 border-transparent text-[#B7B0A3] hover:bg-[#141C2E] hover:text-[#F4EFE6]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate flex items-center gap-1.5">
                      <span>{track.title}</span>
                      {track.rainLevel > 0.25 && (
                        <CloudRain className="w-3 h-3 text-[#8FC5DE] shrink-0" aria-hidden="true" />
                      )}
                      <span className="text-xs font-normal text-[#D6AE68]/75 shrink-0">
                        · {track.styleTag}
                      </span>
                    </p>
                    <p className="text-xs text-[#8E887C] truncate mt-0.5">
                      {track.subtitle}
                    </p>
                  </div>
                  {active && audio.isPlaying && (
                    <span className="inline-flex items-end gap-[2px] h-3 w-3 shrink-0" aria-hidden="true">
                      <span className="eq-bar w-[2px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '720ms' } as React.CSSProperties} />
                      <span className="eq-bar w-[2px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '540ms' } as React.CSSProperties} />
                      <span className="eq-bar w-[2px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '860ms' } as React.CSSProperties} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instrument Mode Selector */}
          <div
            role="group"
            aria-label="انتخاب ساز"
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#090D16]/70 border border-[#F4EFE6]/8"
          >
            {MODES.map((m) => {
              const active = audio.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => persianAmbientAudio.setMode(m.id)}
                  className={`min-h-[40px] py-1.5 px-1 rounded-lg text-xs text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1B263B] text-[#D6AE68] font-medium border border-[#D6AE68]/35'
                      : 'text-[#B7B0A3] hover:text-[#F4EFE6] border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Volume Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#B7B0A3]">
              <span className="inline-flex items-center gap-1.5">
                {audio.volume <= 0.01 ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#8E887C]" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#D6AE68]" aria-hidden="true" />
                )}
                <span>بلندی نوا</span>
              </span>
              {audio.ducked && audio.isPlaying && (
                <span className="text-[#D6AE68]">کاهش خودکار حین خوانش شعر</span>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={audio.volume}
              onChange={(e) => persianAmbientAudio.setVolume(Number(e.target.value))}
              aria-label="تنظیم بلندی صدای موسیقی یلدا"
              className="w-full h-1.5 rounded-full accent-[#D6AE68] bg-[#1E2942] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Compact Single-Line Trigger Bar */}
      <div className="flex items-center gap-2 rounded-full bg-[#0F1523]/94 backdrop-blur-xl border border-[#F4EFE6]/15 hover:border-[#D6AE68]/45 px-2 py-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.5)] transition-colors">
        <button
          type="button"
          onClick={() => persianAmbientAudio.toggle()}
          aria-pressed={audio.isPlaying}
          aria-label={audio.isPlaying ? 'توقف موسیقی یلدا' : 'پخش نوای شب یلدا'}
          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68] ${
            audio.isPlaying
              ? 'bg-[#D6AE68] text-[#090D16] hover:bg-[#E2BF7D]'
              : 'bg-[#B82E46] text-[#F4EFE6] hover:bg-[#D6415C]'
          }`}
        >
          {audio.isPlaying ? (
            <Pause className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 -mr-0.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="pl-2 pr-1 py-1 flex items-center gap-2 text-right cursor-pointer whitespace-nowrap"
        >
          <span className="flex flex-col leading-tight">
            <span className="text-xs font-medium text-[#F4EFE6] inline-flex items-center gap-1.5">
              {audio.isPlaying ? (
                <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5" aria-hidden="true">
                  <span className="eq-bar w-[3px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '720ms' } as React.CSSProperties} />
                  <span className="eq-bar w-[3px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '540ms' } as React.CSSProperties} />
                  <span className="eq-bar w-[3px] h-full bg-[#D6AE68] rounded-sm" style={{ '--eq-dur': '860ms' } as React.CSSProperties} />
                </span>
              ) : (
                <Music className="w-3.5 h-3.5 text-[#D6AE68]" aria-hidden="true" />
              )}
              <span>{currentTrack.title}</span>
            </span>
            <span className="text-xs text-[#8E887C]">
              {audio.isPlaying ? 'در حال پخش · ۴ قطعه' : 'موسیقی سنتی شب یلدا'}
            </span>
          </span>
          <ChevronUp
            className={`w-4 h-4 text-[#8E887C] transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>
    </aside>
  );
}
