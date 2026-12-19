import { useState, useEffect } from 'react';
import { Flame, Menu, X } from 'lucide-react';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

interface NavbarProps {
  candleOn: boolean;
  onToggleCandle: () => void;
}

const NAV_LINKS = [
  { href: '#group-faal', label: 'فال گروهی' },
  { href: '#sofreh', label: 'سفرهٔ یلدا' },
  { href: '#shahnameh', label: 'شاهنامه' },
  { href: '#night-stories', label: 'قصه‌ها' },
  { href: '#yalda-card', label: 'کارت تبریک' },
];

const MOBILE_LINKS = [
  { href: '#pomegranate-section', label: 'گشودن انار' },
  { href: '#group-faal', label: 'فال گروهی حافظ' },
  { href: '#faal-history', label: 'دفترچهٔ فال‌ها' },
  { href: '#sofreh', label: 'سفرهٔ یلدا' },
  { href: '#shahnameh', label: 'شاهنامه و قصه' },
  { href: '#games', label: 'بازی و خاطره‌گویی' },
  { href: '#wish-sky', label: 'آسمان آرزوها' },
  { href: '#wish-for-others', label: 'آرزو برای دیگری' },
  { href: '#yalda-card', label: 'کارت تبریک' },
];

export function Navbar({ candleOn, onToggleCandle }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#090D16]/94 backdrop-blur-md border-b border-[#F4EFE6]/10'
          : 'bg-gradient-to-b from-[#090D16]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-poetry text-[22px] sm:text-2xl md:text-[26px] font-bold tracking-normal text-[#F4EFE6] hover:text-[#D6AE68] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68] rounded-sm"
        >
          نقطه‌مکث
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="ناوبری اصلی"
          className="hidden lg:flex items-center gap-7 text-sm font-normal text-[#B7B0A3]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-0 after:h-[1px] after:bg-[#D6AE68] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleCandle}
            aria-pressed={candleOn}
            aria-label={candleOn ? 'خاموش کردن شمع' : 'روشن کردن شمع'}
            className={`px-3 sm:px-4 h-10 text-xs md:text-sm font-medium rounded-lg border transition-all duration-200 inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68] ${
              candleOn
                ? 'bg-[#D6AE68] text-[#090D16] border-[#D6AE68] hover:bg-[#E2BF7D]'
                : 'bg-[#F4EFE6]/5 text-[#F4EFE6] border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 hover:text-[#D6AE68]'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{candleOn ? 'شمع روشن' : 'روشن کردن شمع'}</span>
            <span className="hidden sm:inline">{candleOn ? 'خاموش کردن شمع' : 'روشن کردن شمع'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#F4EFE6]/15 text-[#F4EFE6] hover:border-[#D6AE68]/60 transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="منوی موبایل"
          className="lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto bg-[#0F1523]/98 backdrop-blur-lg border-b border-[#F4EFE6]/10 px-5 py-3 pb-6"
        >
          <div className="flex flex-col divide-y divide-[#F4EFE6]/8">
            {MOBILE_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-[15px] text-[#F4EFE6] hover:text-[#D6AE68] transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
