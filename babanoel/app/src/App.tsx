import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, Gift, MessageCircleHeart, Sparkles } from 'lucide-react';
import {
  PERSONAS,
  pickRandomGiftCard,
  pickRandomNaughtyNice,
  toPersianDigits,
  type BoxThemeId,
  type GiftCardData,
  type NaughtyNiceResult,
  type PersonaId,
} from './data/santaContent';
import { audioEngine, type MelodyId } from './lib/audioEngine';
import { getFreeSantaWhisper } from './lib/freeSantaBrain';
import {
  CITY_PRESETS,
  buildSantaWeatherComment,
  fetchCityWeather,
  fetchUpcomingHoliday,
  getFestiveCountdown,
  type HolidayTip,
  type LiveWeather,
} from './lib/freeLiveApis';
import { WinterBackdrop } from './components/WinterBackdrop';
import { SnowCanvas, type SnowCanvasHandle, type StormMode } from './components/SnowCanvas';
import { LivingSanta } from './components/LivingSanta';
import { GiftBoxStage } from './components/GiftBoxStage';
import { FingerprintScanner } from './components/FingerprintScanner';
import { HolographicCard } from './components/HolographicCard';
import { ShareFriendModal } from './components/ShareFriendModal';
import { SantaChatModal, type ChatSeed } from './components/SantaChatModal';
import { MagicControlDock } from './components/MagicControlDock';
import { SantaIntroOverlay } from './components/SantaIntroOverlay';
import { BirthdayCosmosModal } from './components/BirthdayCosmosModal';
import { IceOracleModal } from './components/IceOracleModal';

type AppPhase = 'SELECTING' | 'UNWRAPPING' | 'SCANNING' | 'COSMOS' | 'ORACLE' | 'BURSTING' | 'REVEALED';

const EMPTY_LOCKED: BoxThemeId[] = [];

export default function App() {
  const snowRef = useRef<SnowCanvasHandle | null>(null);

  const senderFromUrl = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const name = params.get('from')?.trim();
    return name ? name.slice(0, 32) : null;
  }, []);

  const [persona, setPersona] = useState<PersonaId>('kind');
  const [soundOn, setSoundOn] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [trackId, setTrackId] = useState<MelodyId>(() => audioEngine.getTrackId());
  const [volume, setVolume] = useState<number>(() => audioEngine.getVolume());
  const [beatPulse, setBeatPulse] = useState(0);

  const [stormMode, setStormMode] = useState<StormMode>('festive');
  const [windDirection, setWindDirection] = useState<1 | -1>(1);
  const [syncWeatherWind, setSyncWeatherWind] = useState(true);
  const [selectedCityId, setSelectedCityId] = useState('rovaniemi');
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [holidayTip, setHolidayTip] = useState<HolidayTip | null>(null);
  const [countdown, setCountdown] = useState(() => getFestiveCountdown());

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [phase, setPhase] = useState<AppPhase>('SELECTING');

  const [selectedBox, setSelectedBox] = useState<BoxThemeId | null>(null);

  const [tapStage, setTapStage] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [hatClicks, setHatClicks] = useState(0);
  const [vipUnlocked, setVipUnlocked] = useState(false);
  const [userName, setUserName] = useState('');

  const [naughtyNice, setNaughtyNice] = useState<NaughtyNiceResult>(() => pickRandomNaughtyNice());
  const [giftCard, setGiftCard] = useState<GiftCardData>(() => pickRandomGiftCard(false, 'gold'));
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [chatSeed, setChatSeed] = useState<ChatSeed | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const santaClickIndexRef = useRef<Record<PersonaId, number>>({ kind: 0, iranian: 0, grumpy: 0 });

  const [santaMessage, setSantaMessage] = useState<string>(() =>
    getFreeSantaWhisper('kind', 'greet', senderFromUrl)
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setParallax({ x: nx, y: ny });
    };
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      const ny = Math.max(-1, Math.min(1, (e.beta - 40) / 28));
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, []);

  const loadWeatherForCity = useCallback(
    async (cityId: string, announce = false) => {
      const preset = CITY_PRESETS.find((c) => c.id === cityId) ?? CITY_PRESETS[0];
      setWeatherLoading(true);
      const data = await fetchCityWeather(preset);
      setWeather(data);
      setWeatherLoading(false);
      if (syncWeatherWind) {
        setStormMode(data.stormLevel);
      }
      if (announce) {
        setSantaMessage(buildSantaWeatherComment(persona, data));
      }
    },
    [persona, syncWeatherWind]
  );

  // Initial free public API fetch (Open-Meteo North Pole + Nager.Date Holiday)
  useEffect(() => {
    void loadWeatherForCity(selectedCityId, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCityId]);

  useEffect(() => {
    void fetchUpcomingHoliday().then((tip) => {
      if (tip) setHolidayTip(tip);
    });
  }, []);

  // Live festive countdown tick
  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getFestiveCountdown()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Aurora subtle pulse on musical beats
  useEffect(() => {
    let decayTimer: number | null = null;
    const unsub = audioEngine.subscribeBeat((intensity) => {
      setBeatPulse(intensity);
      if (decayTimer !== null) window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => setBeatPulse(0), 210);
    });
    return () => {
      unsub();
      if (decayTimer !== null) window.clearTimeout(decayTimer);
    };
  }, []);

  const handleShakeGlobe = useCallback(() => {
    snowRef.current?.triggerGlobeShake();
    audioEngine.playBlizzardWhoosh();
    try {
      navigator.vibrate?.([24, 30, 18]);
    } catch {
      // ignore unsupported
    }
    showToast('گوی برفی تکون خورد! کولاک جادویی شروع شد!');
  }, [showToast]);

  // Real mobile shake detection via accelerometer
  useEffect(() => {
    let lastShake = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      if (mag > 22 && Date.now() - lastShake > 1800) {
        lastShake = Date.now();
        handleShakeGlobe();
      }
    };
    window.addEventListener('devicemotion', onMotion, { passive: true });
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [handleShakeGlobe]);

  const handleToggleSound = () => {
    const next = audioEngine.toggle();
    setSoundOn(next);
    setMusicPlaying(next);
    showToast(next ? 'جعبه موسیقی کریسمس و زنگوله‌ها روشن شد!' : 'صدا بی‌صدا شد');
  };

  const handleToggleMusic = () => {
    const playing = audioEngine.toggleMusic();
    setSoundOn(audioEngine.isEnabled());
    setMusicPlaying(playing);
    showToast(playing ? 'ملودی کریسمس شروع شد' : 'موسیقی متوقف شد');
  };

  const handleSelectTrack = (id: MelodyId) => {
    setTrackId(id);
    audioEngine.selectTrack(id, true);
    setSoundOn(true);
    setMusicPlaying(true);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    audioEngine.setVolume(val);
    if (val > 0 && !soundOn) {
      audioEngine.toggle();
      setSoundOn(true);
      setMusicPlaying(audioEngine.isMusicPlaying());
    }
  };

  const handleSwitchPersona = (nextPersona: PersonaId) => {
    setPersona(nextPersona);
    audioEngine.playPersonaSwitch(nextPersona);
    const p = PERSONAS[nextPersona];
    if (phase === 'REVEALED') {
      setSantaMessage(p.cardReveal);
    } else if (selectedBox) {
      setSantaMessage(p.boxSelected[selectedBox]);
    } else {
      setSantaMessage(getFreeSantaWhisper(nextPersona, 'greet', senderFromUrl));
    }
  };

  const handleSantaClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const lines = PERSONAS[persona].clickLines;
    const idx = santaClickIndexRef.current[persona] % lines.length;
    santaClickIndexRef.current[persona] = idx + 1;
    setSantaMessage(lines[idx]);
    audioEngine.playPersonaSwitch(persona);
    snowRef.current?.triggerBurst(
      e.clientX || window.innerWidth * 0.5,
      e.clientY || window.innerHeight * 0.34,
      'sparkle'
    );
  };

  const handleHatClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight * 0.28;
    if (vipUnlocked) {
      snowRef.current?.triggerBurst(x, y, 'vip');
      audioEngine.playHatClick(3);
      return;
    }
    const nextClicks = hatClicks + 1;
    setHatClicks(nextClicks);
    audioEngine.playHatClick(nextClicks);

    if (nextClicks >= 3) {
      setVipUnlocked(true);
      snowRef.current?.triggerBurst(x, y, 'vip');
      showToast('راز کلاه بابانوئل کشف شد! حالت VIP طلایی فعال شد!');
      setSantaMessage(getFreeSantaWhisper(persona, 'hat_vip'));
    } else {
      setSantaMessage(PERSONAS[persona].hatClicks[nextClicks - 1]);
      snowRef.current?.triggerBurst(x, y, 'sparkle');
    }
  };

  const handleSelectBox = (id: BoxThemeId) => {
    audioEngine.playBoxSelect();
    setSelectedBox(id);
    setTapStage(0);
    setPhase('UNWRAPPING');
    // Do NOT lock the other 2 boxes yet — allow free swapping before Tap 1!
    setSantaMessage(PERSONAS[persona].boxSelected[id]);
  };

  const handleLockedClick = () => {
    audioEngine.playLockedClink();
    const lines = PERSONAS[persona].boxLocked;
    setSantaMessage(lines[Math.floor(Math.random() * lines.length)]);
    showToast('این جعبه تا فردا قفل یخی شده!');
  };

  const handleShake = () => {
    if (phase !== 'UNWRAPPING') return;
    audioEngine.playShakeRattle(1.0 + tapStage * 0.2);
    setIsShaking(true);
    setSantaMessage(getFreeSantaWhisper(persona, 'shake'));
    try {
      navigator.vibrate?.([18, 28, 18]);
    } catch {
      // ignore unsupported
    }
    window.setTimeout(() => setIsShaking(false), 540);
  };

  const handleTapBox = (clientX: number, clientY: number) => {
    if (phase !== 'UNWRAPPING') return;
    const nextTap = tapStage + 1;

    if (nextTap === 1) {
      audioEngine.playTapRibbon();
      setTapStage(1);
      setSantaMessage(getFreeSantaWhisper(persona, 'tap1'));
      snowRef.current?.triggerBurst(clientX, clientY, 'sparkle');
    } else if (nextTap === 2) {
      audioEngine.playTapIntensify();
      setTapStage(2);
      setSantaMessage(getFreeSantaWhisper(persona, 'tap2'));
      snowRef.current?.triggerBurst(clientX, clientY, 'sparkle');
    } else {
      audioEngine.playRevealExplosion(selectedBox === 'gold' || vipUnlocked);
      snowRef.current?.triggerBurst(clientX, clientY, selectedBox === 'silver' ? 'vip' : 'gift');
      if (selectedBox === 'silver') {
        setSantaMessage('دروازه رصدخانه ناسا باز شد! تاریخ تولدت رو وارد کن تا ماه و ستاره اون شب رو ببینی!');
        setPhase('COSMOS');
      } else if (selectedBox === 'ice') {
        setSantaMessage('بلور یخی شکوفا شد! یکی از سه بلور رو لمس کن تا فال و گوی آرزوت نمایان بشه!');
        setPhase('ORACLE');
      } else {
        setSantaMessage(PERSONAS[persona].tap3);
        setPhase('SCANNING');
      }
    }
  };

  const handleScannerStart = () => {
    setSantaMessage(PERSONAS[persona].scannerHold);
  };

  const handleScannerComplete = (
    payload: { naughtyNice: NaughtyNiceResult; card: GiftCardData; santaNote: string },
    enteredName: string
  ) => {
    if (enteredName) setUserName(enteredName);
    setGiftCard(payload.card);
    setNaughtyNice(payload.naughtyNice);
    setSantaMessage(payload.santaNote);
    setPhase('BURSTING');
    setTapStage(3);

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.56;
    snowRef.current?.triggerBurst(cx, cy, 'gift');
    window.setTimeout(() => {
      snowRef.current?.triggerBurst(cx - 120, cy - 40, 'vip');
      snowRef.current?.triggerBurst(cx + 120, cy - 40, 'vip');
    }, 220);

    audioEngine.playRevealExplosion(payload.card.rarity === 'legendary' || vipUnlocked);

    window.setTimeout(() => {
      setPhase('REVEALED');
      setSantaMessage(payload.santaNote);
    }, 950);
  };

  const handleReset = () => {
    setPhase('SELECTING');
    setSelectedBox(null);
    setTapStage(0);
    setIsShaking(false);
    setSantaMessage(getFreeSantaWhisper(persona, 'greet', senderFromUrl));
  };

  const handleShareCopied = () => {
    setSantaMessage(PERSONAS[persona].shareCopied);
    showToast('لینک جادویی برای دوستت کپی شد!');
  };

  const personaOrder: PersonaId[] = ['kind', 'iranian', 'grumpy'];

  const effectiveWindKmh = syncWeatherWind && weather ? weather.windKmh : stormMode === 'blizzard' ? 28 : stormMode === 'calm' ? 5 : 13;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col"
      onDoubleClick={(e) => {
        snowRef.current?.triggerBurst(e.clientX, e.clientY, 'sparkle');
        audioEngine.playShakeRattle(0.75);
      }}
    >
      {/* Cinematic Santa Sleigh Opening Animation */}
      {showIntro && <SantaIntroOverlay onComplete={() => setShowIntro(false)} />}

      {/* Cinema-grade Snow Globe Backdrop + Beat-Reactive Aurora + Shooting Stars */}
      <WinterBackdrop
        parallax={parallax}
        vipUnlocked={vipUnlocked}
        beatPulse={beatPulse}
        isBlizzard={stormMode === 'blizzard'}
      />

      {/* True 3D Perspective Snowstorm + Cursor/Touch Vortex + Burst Confetti Canvas */}
      <SnowCanvas
        ref={snowRef}
        stormMode={stormMode}
        windKmh={effectiveWindKmh}
        windDirection={windDirection}
      />

      {/* Sleek Single-Row Top Header (solid translucent surface over WebGL, no heavy blur stalls) */}
      <header className="relative z-30 w-full max-w-6xl mx-auto px-3 sm:px-4 md:px-6 pt-3 pb-1 md:pt-4 flex items-center justify-between gap-2 md:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 min-w-0">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFB703] shrink-0" />
          <h1 className="text-sm sm:text-base md:text-xl font-black tracking-tight text-white drop-shadow whitespace-nowrap">
            جعبه جادویی بابانوئل
          </h1>
        </div>

        {/* Desktop 3-State Santa Switcher */}
        <nav
          aria-label="انتخاب حالت بابانوئل"
          className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-[#0A1526]/88 border border-[#FFB703]/30 shrink-0"
        >
          {personaOrder.map((id) => {
            const active = persona === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSwitchPersona(id)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-b from-[#FFD166] to-[#FFB703] text-[#1A1203] shadow-[0_4px_14px_rgba(255,183,3,0.4)]'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {PERSONAS[id].shortLabel}
              </button>
            );
          })}
        </nav>

        {/* Action Icons: Chat + Golden Bell Audio */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setChatModalOpen(true)}
            aria-label="گفتگو با بابانوئل"
            title="گفتگوی رایگان با بابانوئل"
            className="h-9 w-9 sm:w-auto sm:h-10 md:h-11 sm:px-3 md:px-4 rounded-full bg-[#0A1526]/88 border border-emerald-400/40 text-emerald-300 hover:bg-[#102438] inline-flex items-center justify-center gap-1.5 text-xs font-bold transition whitespace-nowrap shrink-0"
          >
            <MessageCircleHeart className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">گفتگو</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'قطع صدا' : 'پخش صدای جادویی'}
            title={soundOn ? 'قطع صدا' : 'پخش صدای برف و زنگوله'}
            className={`w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 ${
              soundOn
                ? 'bg-gradient-to-b from-[#FFD166] to-[#D98A00] text-[#1A1203] shadow-[0_0_24px_rgba(255,183,3,0.6)]'
                : 'bg-[#0A1526]/88 border border-[#FFB703]/35 text-[#FFD166] hover:bg-[#102438]'
            }`}
          >
            {soundOn ? <Bell className="w-4 h-4 sm:w-5 sm:h-5" /> : <BellOff className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile 3-State Switcher */}
      <div className="relative z-30 flex md:hidden justify-center px-4 pt-1 pb-1">
        <div
          role="tablist"
          aria-label="انتخاب حالت بابانوئل"
          className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#0A1526]/88 border border-[#FFB703]/30"
        >
          {personaOrder.map((id) => {
            const active = persona === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSwitchPersona(id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-b from-[#FFD166] to-[#FFB703] text-[#1A1203]'
                    : 'text-slate-200'
                }`}
              >
                {PERSONAS[id].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Living Snow Globe & Real 3D WebGL Gift Stage */}
      <main className="relative z-20 flex-1 w-full max-w-6xl mx-auto px-2 md:px-6 flex flex-col items-center justify-center py-1">
        {senderFromUrl && phase !== 'REVEALED' && (
          <div className="mb-1.5 text-center text-xs md:text-sm font-bold text-[#FFE082] flex items-center justify-center gap-1.5">
            <Gift className="w-4 h-4 shrink-0" />
            <span>«{senderFromUrl}» برات یک جعبه جادویی فرستاده!</span>
          </div>
        )}

        {phase !== 'REVEALED' && (
          <LivingSanta
            persona={persona}
            message={santaMessage}
            hatClicks={hatClicks}
            vipUnlocked={vipUnlocked}
            onHatClick={handleHatClick}
            onSantaClick={handleSantaClick}
            onOpenChat={() => setChatModalOpen(true)}
          />
        )}

        {phase !== 'REVEALED' ? (
          <GiftBoxStage
            selectedBox={selectedBox}
            lockedBoxes={EMPTY_LOCKED}
            tapStage={tapStage}
            isShaking={isShaking}
            vipUnlocked={vipUnlocked}
            onSelectBox={handleSelectBox}
            onLockedClick={handleLockedClick}
            onShake={handleShake}
            onTapBox={handleTapBox}
          />
        ) : (
          <HolographicCard
            card={giftCard}
            naughtyNice={naughtyNice}
            initialUserName={userName}
            vipUnlocked={vipUnlocked}
            onOpenShareModal={() => setShareModalOpen(true)}
            onOpenChat={() => setChatModalOpen(true)}
            onReset={handleReset}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Quiet Footer + Live New Year / Christmas Countdown */}
      <footer className="relative z-30 w-full max-w-4xl mx-auto px-4 pb-16 sm:pb-5 pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-300/85">
        {phase !== 'REVEALED' && (
          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-[#FFD166] hover:text-[#FFE082] font-semibold transition-colors underline underline-offset-4 decoration-[#FFB703]/45 hover:decoration-[#FFB703]"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>ارسال جعبه مهروموم‌شده برای دوست</span>
          </button>
        )}
        <span className="hidden sm:inline text-white/25" aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5 text-sky-200/90 tabular-nums font-medium">
          <span>{countdown.labelFa}:</span>
          <span className="text-[#FFE082] font-bold">
            {toPersianDigits(countdown.days)} روز و {toPersianDigits(String(countdown.hours).padStart(2, '0'))}:{toPersianDigits(String(countdown.minutes).padStart(2, '0'))}:{toPersianDigits(String(countdown.seconds).padStart(2, '0'))}
          </span>
        </span>
      </footer>

      {/* Collapsible Floating Control Dock: Christmas Jukebox, 3D Blizzard & Live North Pole API */}
      <MagicControlDock
        soundOn={soundOn}
        musicPlaying={musicPlaying}
        trackId={trackId}
        volume={volume}
        stormMode={stormMode}
        windDirection={windDirection}
        syncWeatherWind={syncWeatherWind}
        selectedCityId={selectedCityId}
        weather={weather}
        weatherLoading={weatherLoading}
        holidayTip={holidayTip}
        onToggleMusic={handleToggleMusic}
        onSelectTrack={handleSelectTrack}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleSound}
        onStormModeChange={(m) => {
          setSyncWeatherWind(false);
          setStormMode(m);
        }}
        onToggleWindDir={() => setWindDirection((d) => (d === 1 ? -1 : 1))}
        onToggleSyncWeather={() => {
          setSyncWeatherWind((prev) => {
            const next = !prev;
            if (next && weather) setStormMode(weather.stormLevel);
            return next;
          });
        }}
        onSelectCity={(cityId) => {
          setSelectedCityId(cityId);
          void loadWeatherForCity(cityId, true);
        }}
        onRefreshWeather={() => void loadWeatherForCity(selectedCityId, true)}
        onAskSantaWeather={() => {
          if (weather) {
            setSantaMessage(buildSantaWeatherComment(persona, weather));
            showToast('بابانوئل هوای زنده رو چک کرد!');
          }
        }}
        onShakeGlobe={handleShakeGlobe}
        onReplayIntro={() => setShowIntro(true)}
      />

      {phase === 'SCANNING' && (
        <FingerprintScanner
          persona={persona}
          boxTheme={selectedBox ?? 'gold'}
          vipUnlocked={vipUnlocked}
          initialName={userName}
          onStartScan={handleScannerStart}
          onComplete={handleScannerComplete}
          onClose={() => setPhase('UNWRAPPING')}
        />
      )}

      <SantaChatModal
        isOpen={chatModalOpen}
        persona={persona}
        userName={userName}
        seededTopic={chatSeed}
        onClose={() => setChatModalOpen(false)}
      />

      <ShareFriendModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        onCopied={handleShareCopied}
      />

      <BirthdayCosmosModal
        isOpen={phase === 'COSMOS'}
        persona={persona}
        userName={userName}
        onClose={handleReset}
        onNotify={showToast}
        onChatWithSanta={(userText, santaReply) => {
          setChatSeed({ id: Date.now(), userText, santaReply });
          handleReset();
          setChatModalOpen(true);
        }}
      />

      <IceOracleModal
        isOpen={phase === 'ORACLE'}
        persona={persona}
        userName={userName}
        onClose={handleReset}
        onNotify={showToast}
        onChatWithSanta={(userText, santaReply) => {
          setChatSeed({ id: Date.now(), userText, santaReply });
          handleReset();
          setChatModalOpen(true);
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-in fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1B1408]/95 border border-[#FFB703] rounded-2xl px-5 py-3 text-xs md:text-sm font-bold text-[#FFE082] whitespace-nowrap shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
