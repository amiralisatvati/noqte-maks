import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import {
  persianAmbientAudio,
  type AmbientInstrumentMode,
} from '../utils/persianAmbientAudio';

const MODES: Array<{ id: AmbientInstrumentMode; label: string; desc: string }> = [
  { id: 'duet', label: 'سنتور و نی', desc: 'هم‌نوازی شبانه در مایهٔ همایون' },
  { id: 'santur', label: 'نوای سنتور', desc: 'تک‌نوازی آرام و بلورین سنتور' },
  { id: 'ney', label: 'دمِ نی', desc: 'آوای گرم و نفس‌دار نی در سکوت شب' },
];

export function AmbientAudioPlayer() {
  const [audio, setAudio] = useState(() => persianAmbientAudio.getState());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    return persianAmbientAudio.subscribe(setAudio);
  }, []);

  const currentMode = MODES.find((m) => m.id === audio.mode) || MODES[0];

  return (
    <aside
      aria-label="پخش‌کنندهٔ موسیقی شب یلدا"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 max-w-[calc(100vw-2rem)]"
    >
      {/* Expanded Controls Panel */}
      {expanded && (
        <div className="mb-2.5 w-72 sm:w-80 rounded-2xl bg-[#0F1523]/95 backdrop-blur-xl border border-[#D6AE68]/25 shadow-[0_18px_50px_rgba(0,0,0,0.6)] p-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#D6AE68]">موسیقی سنتی شب‌نشینی</p>
              <p className="text-[11px] text-[#8E887C] mt-0.5">{currentMode.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="بستن پنل صدا"
              className="p-1 text-[#8E887C] hover:text-[#F4EFE6] transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Instrument Mode Selector */}
          <div
            role="group"
            aria-label="انتخاب ساز"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#090D16]/70 border border-[#F4EFE6]/8"
          >
            {MODES.map((m) => {
              const active = audio.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => persianAmbientAudio.setMode(m.id)}
                  className={`py-2 px-1.5 rounded-lg text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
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
            <div className="flex items-center justify-between text-[11px] text-[#B7B0A3]">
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
              aria-label="تنظیم بلندی صدای سنتور و نی"
              className="w-full h-1.5 rounded-full accent-[#D6AE68] bg-[#1E2942] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Compact Single-Line Trigger Bar (respects 15% mobile sticky cap) */}
      <div className="flex items-center gap-2 rounded-full bg-[#0F1523]/92 backdrop-blur-xl border border-[#F4EFE6]/15 hover:border-[#D6AE68]/45 px-2 py-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.5)] transition-colors">
        <button
          type="button"
          onClick={() => persianAmbientAudio.toggle()}
          aria-label={audio.isPlaying ? 'توقف موسیقی یلدا' : 'پخش نوای سنتور و نی'}
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68] ${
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
              <span>{currentMode.label}</span>
            </span>
            <span className="text-[10px] text-[#8E887C]">
              {audio.isPlaying ? 'در حال نواختن · همایون' : 'موسیقی شب یلدا'}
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
