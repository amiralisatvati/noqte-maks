import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudSnow,
  Compass,
  Music2,
  Pause,
  Play,
  PlayCircle,
  RefreshCw,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { MELODY_TRACKS, type MelodyId } from '../lib/audioEngine';
import { CITY_PRESETS, type HolidayTip, type LiveWeather } from '../lib/freeLiveApis';
import type { StormMode } from './SnowCanvas';
import { toPersianDigits } from '../data/santaContent';

interface MagicControlDockProps {
  soundOn: boolean;
  musicPlaying: boolean;
  trackId: MelodyId;
  volume: number;
  stormMode: StormMode;
  windDirection: 1 | -1;
  syncWeatherWind: boolean;
  selectedCityId: string;
  weather: LiveWeather | null;
  weatherLoading: boolean;
  holidayTip: HolidayTip | null;
  onToggleMusic: () => void;
  onSelectTrack: (id: MelodyId) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onStormModeChange: (mode: StormMode) => void;
  onToggleWindDir: () => void;
  onToggleSyncWeather: () => void;
  onSelectCity: (cityId: string) => void;
  onRefreshWeather: () => void;
  onAskSantaWeather: () => void;
  onShakeGlobe: () => void;
  onReplayIntro: () => void;
}

export function MagicControlDock({
  soundOn,
  musicPlaying,
  trackId,
  volume,
  stormMode,
  windDirection,
  syncWeatherWind,
  selectedCityId,
  weather,
  weatherLoading,
  holidayTip,
  onToggleMusic,
  onSelectTrack,
  onVolumeChange,
  onToggleMute,
  onStormModeChange,
  onToggleWindDir,
  onToggleSyncWeather,
  onSelectCity,
  onRefreshWeather,
  onAskSantaWeather,
  onShakeGlobe,
  onReplayIntro,
}: MagicControlDockProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'music' | 'storm' | 'weather'>('music');

  const currentTrack = MELODY_TRACKS.find((t) => t.id === trackId) ?? MELODY_TRACKS[0];
  const volumePercent = Math.round(volume * 100);

  const stormOptions: Array<{ id: StormMode; label: string }> = [
    { id: 'calm', label: 'برف آرام' },
    { id: 'festive', label: 'برف شاد' },
    { id: 'blizzard', label: 'طوفان قطبی' },
  ];

  const formatTemp = (t: number) =>
    t < 0 ? `−${toPersianDigits(Math.abs(t))}°` : `${toPersianDigits(t)}°`;

  return (
    <div className="fixed bottom-3 right-3 md:bottom-4 md:right-4 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-24px)]">
      {/* Expanded Jewel-Box Control Drawer */}
      {open && (
        <section
          aria-label="تنظیمات موسیقی، طوفان برفی و آب‌وهوای قطب شمال"
          className="speech-in w-[310px] sm:w-[340px] rounded-2xl bg-[#081324]/95 border border-[#FFB703]/38 shadow-[0_22px_55px_rgba(0,0,0,0.72),0_0_30px_rgba(255,183,3,0.12)] overflow-hidden"
        >
          {/* Drawer Header & Tabs */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-[#0D1E36]/90">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#FFE082]">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB703]" />
              <span>اتاق کنترل جادویی</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن پنل کنترل"
              className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1.5 bg-[#060F1D]/90 border-b border-white/10">
            {[
              { id: 'music' as const, label: 'موسیقی', icon: Music2 },
              { id: 'storm' as const, label: 'طوفان برف', icon: Wind },
              { id: 'weather' as const, label: 'قطب شمال', icon: CloudSnow },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[11px] font-bold transition whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-gradient-to-b from-[#FFD166] to-[#FFB703] text-[#1A1203] shadow-[0_4px_12px_rgba(255,183,3,0.3)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-3.5">
            {/* TAB 1: MUSIC BOX JUKEBOX */}
            {activeTab === 'music' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">{currentTrack.titleFa}</div>
                    <div className="text-[10px] text-amber-100/70 truncate">{currentTrack.subtitleFa}</div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition ${
                      musicPlaying
                        ? 'bg-gradient-to-b from-[#FFD166] to-[#D98A00] text-[#1A1203] shadow-[0_0_18px_rgba(255,183,3,0.5)]'
                        : 'bg-white/10 text-[#FFE082] hover:bg-white/20 border border-[#FFB703]/40'
                    }`}
                    aria-label={musicPlaying ? 'توقف موسیقی' : 'پخش موسیقی'}
                  >
                    {musicPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current mr-0.5" />}
                  </button>
                </div>

                {/* Volume slider */}
                <div className="flex items-center gap-2.5 bg-white/5 rounded-xl px-3 py-2 border border-white/10">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    aria-label={soundOn ? 'بی‌صدا کردن' : 'روشن کردن صدا'}
                    className="text-[#FFD166] hover:text-[#FFE082] transition shrink-0"
                  >
                    {soundOn && volume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={soundOn ? volumePercent : 0}
                    onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                    aria-label="تنظیم ولوم صدا"
                    className="flex-1 accent-[#FFB703] h-1.5 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-amber-100 tabular-nums w-9 text-left">
                    {toPersianDigits(soundOn ? volumePercent : 0)}٪
                  </span>
                </div>

                {/* Track list */}
                <div className="grid grid-cols-1 gap-1.5 max-h-[175px] overflow-y-auto pr-0.5">
                  {MELODY_TRACKS.map((track) => {
                    const active = track.id === trackId;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => onSelectTrack(track.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-right transition border ${
                          active
                            ? 'bg-[#FFB703]/16 border-[#FFB703]/55 text-[#FFE082]'
                            : 'bg-white/[0.04] border-white/8 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{track.titleFa}</div>
                          <div className="text-[10px] text-slate-400 truncate">{track.subtitleFa}</div>
                        </div>
                        {active && musicPlaying ? (
                          <div className="flex items-end gap-[2px] h-3.5 shrink-0" aria-hidden="true">
                            <span className="w-[3px] h-2 rounded-full bg-[#FFB703] ai-dot-1" />
                            <span className="w-[3px] h-3.5 rounded-full bg-[#FFD166] ai-dot-2" />
                            <span className="w-[3px] h-2.5 rounded-full bg-[#FFB703] ai-dot-3" />
                          </div>
                        ) : (
                          <Music2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#FFB703]' : 'text-slate-500'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: 3D SNOWSTORM & GLOBE SHAKE */}
            {activeTab === 'storm' && (
              <div className="flex flex-col gap-3">
                <div className="text-[11px] text-slate-300 leading-relaxed">
                  بوم برف سه‌بعدی با حرکت ماوس، لمس و نگه داشتن انگشت، گردباد و موج یخی می‌سازد!
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {stormOptions.map((opt) => {
                    const active = stormMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onStormModeChange(opt.id)}
                        className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition ${
                          active
                            ? 'bg-sky-400/25 border-sky-300 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                            : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleWindDir}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-white/[0.06] border border-white/12 text-slate-200 hover:bg-white/12 transition"
                  >
                    <Compass className="w-3.5 h-3.5 text-sky-300" />
                    <span>جهت باد: {windDirection === 1 ? 'شرق به غرب' : 'غرب به شرق'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleSyncWeather}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold border transition ${
                    syncWeatherWind
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span>همگام‌سازی باد با هوای زنده</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${syncWeatherWind ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]' : 'bg-slate-600'}`} />
                </button>

                <button
                  type="button"
                  onClick={onShakeGlobe}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-l from-[#38BDF8] via-[#60A5FA] to-[#34D399] text-[#05131F] text-xs font-black flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(56,189,248,0.35)] hover:brightness-110 active:scale-[0.98] transition"
                >
                  <Snowflake className="w-4 h-4" />
                  <span>تکان دادن گوی برفی و کولاک!</span>
                </button>

                <div className="pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    className="w-full py-2 px-3 rounded-xl bg-white/[0.06] border border-white/12 text-slate-200 hover:bg-white/12 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <PlayCircle className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                    <span>پخش دوباره انیمیشن ورود بابانوئل</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: FREE LIVE API (OPEN-METEO NORTH POLE & IRAN) */}
            {activeTab === 'weather' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={selectedCityId}
                    onChange={(e) => onSelectCity(e.target.value)}
                    aria-label="انتخاب شهر برای آب‌وهوای زنده"
                    className="flex-1 bg-[#0D1E36] border border-[#FFB703]/35 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white outline-none"
                  >
                    {CITY_PRESETS.map((city) => (
                      <option key={city.id} value={city.id} className="bg-[#081324] text-white">
                        {city.nameFa}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={onRefreshWeather}
                    aria-label="به‌روزرسانی آب‌وهوا"
                    className="p-2 rounded-xl bg-white/[0.06] border border-white/12 text-amber-200 hover:bg-white/12 transition"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {weather && (
                  <div className="rounded-xl bg-[#0D2138]/85 border border-sky-300/25 p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-bold text-sky-200">{weather.cityNameFa}</div>
                        <div className="text-[10px] text-slate-300 mt-0.5">{weather.conditionFa}</div>
                      </div>
                      <div className="text-2xl font-black text-white tabular-nums" dir="ltr">
                        {formatTemp(weather.tempC)}C
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-200">
                        <Wind className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        <span>باد: {toPersianDigits(weather.windKmh)} km/h</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-200">
                        <CloudSnow className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                        <span>برف: {toPersianDigits(weather.snowfallCm)} cm</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onAskSantaWeather}
                      className="mt-1 w-full py-1.5 rounded-lg bg-[#FFB703]/18 border border-[#FFB703]/45 text-[#FFE082] hover:bg-[#FFB703]/28 text-[11px] font-bold transition"
                    >
                      واکنش زنده بابانوئل به این هوا
                    </button>
                  </div>
                )}

                {holidayTip && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-[10px] text-emerald-100/90 leading-relaxed">
                    جشن پیش‌روی دنیا: <strong className="text-emerald-200">{holidayTip.name}</strong> ({holidayTip.countryCode} · {holidayTip.date})
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Compact Always-Accessible Floating Pill */}
      <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#081324]/92 border border-[#FFB703]/40 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onShakeGlobe}
          title="تکان دادن گوی برفی"
          aria-label="تکان دادن گوی برفی"
          className="w-9 h-9 rounded-full bg-sky-400/18 border border-sky-300/35 text-sky-200 hover:bg-sky-400/30 flex items-center justify-center transition shrink-0"
        >
          <Snowflake className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          title={musicPlaying ? 'توقف موسیقی کریسمس' : 'پخش موسیقی کریسمس'}
          aria-label={musicPlaying ? 'توقف موسیقی کریسمس' : 'پخش موسیقی کریسمس'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 ${
            musicPlaying
              ? 'bg-gradient-to-b from-[#FFD166] to-[#D98A00] text-[#1A1203] shadow-[0_0_16px_rgba(255,183,3,0.5)]'
              : 'bg-white/10 text-[#FFE082] hover:bg-white/20'
          }`}
        >
          {musicPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current mr-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 pl-2.5 pr-1.5 h-9 rounded-full hover:bg-white/8 transition text-right"
        >
          <div className="leading-tight hidden sm:block">
            <div className="text-[11px] font-black text-[#FFE082] whitespace-nowrap">
              {musicPlaying ? currentTrack.titleFa : 'آهنگ و طوفان'}
            </div>
            {weather && (
              <div className="text-[9px] text-sky-200/85 tabular-nums whitespace-nowrap">
                {weather.cityNameFa.split(' ')[0]} · {formatTemp(weather.tempC)}
              </div>
            )}
          </div>
          {open ? (
            <ChevronDown className="w-4 h-4 text-[#FFB703] shrink-0" />
          ) : (
            <ChevronUp className="w-4 h-4 text-[#FFB703] shrink-0" />
          )}
        </button>
      </div>
    </div>
  );
}
