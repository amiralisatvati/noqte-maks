import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientSky } from './components/AmbientSky';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PomegranateSection } from './components/PomegranateSection';
import { GroupFaalSection, type FaalToCardPayload } from './components/GroupFaalSection';
import { FaalHistorySection } from './components/FaalHistorySection';
import { SofrehSection } from './components/SofrehSection';
import { LiteratureSection } from './components/LiteratureSection';
import { GamesSection } from './components/GamesSection';
import { WishSkySection } from './components/WishSkySection';
import { WishForOthersSection } from './components/WishForOthersSection';
import { NightPlanSection } from './components/NightPlanSection';
import { GreetingCardSection } from './components/GreetingCardSection';
import { Footer } from './components/Footer';
import { AmbientAudioPlayer } from './components/AmbientAudioPlayer';
import { YaldaTraditionsSection } from './components/YaldaTraditionsSection';
import { DonatePrompt } from './components/DonatePrompt';
import { MobileShareSheet } from './components/MobileShareSheet';
import { loadStorage, playYaldaSound, saveStorage } from './utils/yaldaHelpers';

export default function App() {
  const [candleOn, setCandleOn] = useState<boolean>(() =>
    loadStorage<boolean>('noqte-maks:candle-mode', false)
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadStorage<boolean>('noqte-maks:sound-enabled', true)
  );
  const [celebrationBanner, setCelebrationBanner] = useState(false);
  const [cardFromFaal, setCardFromFaal] = useState<FaalToCardPayload | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [donatePromptOpen, setDonatePromptOpen] = useState(false);
  const [donateContextLabel, setDonateContextLabel] = useState('');
  const lastDonateShownAtRef = useRef(0);
  const donateTimerRef = useRef<number | null>(null);
  const donateDismissedRef = useRef<boolean>((() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem('noqte-maks:donate-dismissed') === '1';
    } catch {
      return false;
    }
  })());

  useEffect(() => {
    return () => {
      if (donateTimerRef.current !== null) {
        window.clearTimeout(donateTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('candle-mode', candleOn);
    saveStorage('noqte-maks:candle-mode', candleOn);
  }, [candleOn]);

  useEffect(() => {
    saveStorage('noqte-maks:sound-enabled', soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return setScrollProgress(0);
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle scroll reveal for below-the-fold sections (never hides critical content)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sections = Array.from(document.querySelectorAll('main > section'));
    sections.forEach((sec, idx) => {
      if (idx === 0) return;
      sec.classList.add('reveal-section');
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
    );
    sections.forEach((sec, idx) => {
      if (idx > 0) observer.observe(sec);
    });
    return () => observer.disconnect();
  }, []);

  const handleToggleCandle = () => {
    setCandleOn((prev) => {
      const next = !prev;
      playYaldaSound('candle', soundEnabled);
      return next;
    });
  };

  const handleCelebrate = useCallback(() => {
    setCelebrationBanner(true);
    window.setTimeout(() => setCelebrationBanner(false), 5500);
  }, []);

  const handleSendFaalToCard = useCallback((payload: FaalToCardPayload) => {
    setCardFromFaal({ ...payload });
    const target = document.getElementById('yalda-card');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Show tasteful CoffeeBede suggestion ONLY after share/download, and never again in this session once dismissed
  const handleAfterShare = useCallback((label: string) => {
    if (donateDismissedRef.current) return;
    const now = Date.now();
    if (now - lastDonateShownAtRef.current < 180000) return;
    setDonateContextLabel(label);
    lastDonateShownAtRef.current = now;
    if (donateTimerRef.current !== null) {
      window.clearTimeout(donateTimerRef.current);
    }
    donateTimerRef.current = window.setTimeout(() => {
      if (donateDismissedRef.current) return;
      setDonatePromptOpen(true);
      donateTimerRef.current = null;
    }, 550);
  }, []);

  const handleCloseDonatePrompt = useCallback(() => {
    donateDismissedRef.current = true;
    try {
      window.sessionStorage.setItem('noqte-maks:donate-dismissed', '1');
    } catch {
      // ignore storage refusal
    }
    if (donateTimerRef.current !== null) {
      window.clearTimeout(donateTimerRef.current);
      donateTimerRef.current = null;
    }
    setDonatePromptOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F4EFE6] relative">
      {/* Subtle golden reading depth hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 right-0 h-[2px] z-50 bg-gradient-to-l from-[#D6AE68] via-[#B82E46] to-transparent transition-all duration-150 pointer-events-none"
        style={{ width: `${scrollProgress}%` }}
      />

      <AmbientSky />
      <div className="candle-ambient" aria-hidden="true" />

      <Navbar candleOn={candleOn} onToggleCandle={handleToggleCandle} />

      <main>
        <HeroSection />
        <PomegranateSection
          soundEnabled={soundEnabled}
          onAfterShare={handleAfterShare}
        />
        <GroupFaalSection
          soundEnabled={soundEnabled}
          onSendToCard={handleSendFaalToCard}
          onAfterShare={handleAfterShare}
        />
        <FaalHistorySection
          soundEnabled={soundEnabled}
          onSendToCard={handleSendFaalToCard}
          onAfterShare={handleAfterShare}
        />
        <SofrehSection
          soundEnabled={soundEnabled}
          onAfterShare={handleAfterShare}
        />
        <LiteratureSection soundEnabled={soundEnabled} />
        <YaldaTraditionsSection
          soundEnabled={soundEnabled}
          onAfterShare={handleAfterShare}
        />
        <GamesSection soundEnabled={soundEnabled} />
        <WishSkySection
          soundEnabled={soundEnabled}
          onAfterShare={handleAfterShare}
        />
        <WishForOthersSection
          soundEnabled={soundEnabled}
          onAfterShare={handleAfterShare}
        />
        <GreetingCardSection
          soundEnabled={soundEnabled}
          externalCard={cardFromFaal}
          onAfterShare={handleAfterShare}
        />
        <NightPlanSection
          soundEnabled={soundEnabled}
          onCelebrate={handleCelebrate}
        />
      </main>

      <Footer
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <AmbientAudioPlayer />

      <MobileShareSheet />

      <DonatePrompt
        open={donatePromptOpen}
        contextLabel={donateContextLabel}
        onClose={handleCloseDonatePrompt}
      />

      {celebrationBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-xl bg-[#141C2E]/95 backdrop-blur-md border border-[#D6AE68]/60 shadow-2xl text-center"
        >
          <p className="font-poetry text-xl text-[#F4EFE6]">
            نیمه‌شب شد؛ یلدا و آغاز زمستان مبارک
          </p>
        </div>
      )}
    </div>
  );
}
