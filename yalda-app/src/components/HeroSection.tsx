import { useEffect, useState } from 'react';
import { ArrowDownLeft } from 'lucide-react';
import { YALDA_IMAGES } from '../data/yaldaData';
import {
  getHourlyMessage,
  getTehranNow,
  getYaldaCountdown,
  toFa,
  type YaldaCountdownInfo,
} from '../utils/yaldaHelpers';

const CHAPTER_LINKS = [
  { href: '#pomegranate-section', index: '۰۱', label: 'گشودن انار' },
  { href: '#group-faal', index: '۰۲', label: 'فال گروهی حافظ' },
  { href: '#sofreh', index: '۰۳', label: 'سفرهٔ یلدا' },
  { href: '#shahnameh', index: '۰۴', label: 'شاهنامه و قصه' },
  { href: '#games', index: '۰۵', label: 'بازی و خاطره‌گویی' },
  { href: '#wish-sky', index: '۰۶', label: 'آسمان آرزوها' },
  { href: '#wish-for-others', index: '۰۷', label: 'آرزو برای دیگری' },
  { href: '#yalda-card', index: '۰۸', label: 'کارت تبریک' },
];

export function HeroSection() {
  const [countdown, setCountdown] = useState<YaldaCountdownInfo>(() => getYaldaCountdown());
  const [hourlyText, setHourlyText] = useState(() => getHourlyMessage(getTehranNow().hour));

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setCountdown(getYaldaCountdown(now));
      setHourlyText(getHourlyMessage(getTehranNow(now).hour));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pad = (n: number) => toFa(String(n).padStart(2, '0'));

  return (
    <section
      id="top"
      className="relative min-h-[100svh] sm:min-h-[92vh] flex flex-col justify-between overflow-hidden pt-20 md:pt-28"
    >
      {/* Editorial Full-Bleed Backdrop */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-gradient-to-br from-[#190A14] via-[#090D16] to-[#0D1628]">
          <img
            src={YALDA_IMAGES.heroTable}
            alt="سفرهٔ شب یلدا با انار، شمع، دیوان حافظ و چای"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-60"
          />
        </div>
        {/* Measured scrim for crisp 4.5:1+ contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/65 to-[#090D16]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#090D16]/90 via-[#090D16]/45 to-transparent"
        />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 my-auto py-8 sm:py-12 md:py-16">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm text-[#D6AE68] tracking-wide mb-4 sm:mb-5 flex flex-wrap items-center gap-2">
            <span>ویژه‌نامهٔ شب یلدا</span>
            <span aria-hidden="true" className="text-[#F4EFE6]/30">·</span>
            <span className="text-[#B7B0A3]">یک شب، هزار خاطره</span>
          </p>

          <h1 className="font-poetry text-balance text-[44px] sm:text-6xl lg:text-[74px] font-bold leading-[1.15] text-[#F4EFE6] mb-5 sm:mb-6">
            به بلندای <span className="text-[#D6AE68]">یلدا</span>
          </h1>

          <p className="text-[15px] sm:text-lg text-[#D5CFC3] leading-[1.85] sm:leading-[1.9] max-w-xl mb-8 sm:mb-9">
            برای شبی که قصه‌ها طولانی‌ترند، شعرها نزدیک‌تر و کنار هم بودن، گرم‌تر.
            اینجا یک شب‌نشینی آرام برای فال حافظ، شاهنامه‌خوانی، چیدن سفره و ساختن یادگاری است.
          </p>

          {/* Primary & Quiet Secondary CTAs */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mb-9 sm:mb-12">
            <a
              href="#group-faal"
              className="px-6 py-3 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-[#F4EFE6] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68]"
            >
              <span>شروع شب‌نشینی</span>
              <ArrowDownLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href="#pomegranate-section"
              className="px-6 py-3 rounded-lg border border-[#F4EFE6]/25 hover:border-[#D6AE68]/70 text-[#F4EFE6] hover:text-[#D6AE68] text-sm font-normal text-center transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68]"
            >
              گشودن انار و بیت شب
            </a>
          </div>

          {/* Unboxed Typographic Countdown Strip */}
          <div className="pt-6 border-t border-[#F4EFE6]/15">
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-4">
              <div>
                <p className="text-xs text-[#B7B0A3] mb-1">
                  {countdown.label} · {countdown.sublabel}
                </p>
                <div className="flex items-baseline gap-3 tabular-nums text-[#F4EFE6]">
                  {!countdown.isYaldaTonight && (
                    <>
                      <span className="text-2xl sm:text-3xl font-semibold">
                        {toFa(countdown.days)}
                      </span>
                      <span className="text-xs text-[#8E887C] ml-1">روز</span>
                    </>
                  )}
                  <span className="text-2xl sm:text-3xl font-semibold">
                    {pad(countdown.hours)}:{pad(countdown.minutes)}:{pad(countdown.seconds)}
                  </span>
                </div>
              </div>

              <div className="hidden sm:block h-10 w-px bg-[#F4EFE6]/12" aria-hidden="true" />

              <div className="max-w-xs">
                <p className="text-xs text-[#D6AE68] mb-1">{countdown.chelleTitle}</p>
                <p className="text-sm text-[#B7B0A3] leading-relaxed">{hourlyText}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Horizontal Chapter Navigation Ribbon */}
      <div className="relative z-10 border-t border-[#F4EFE6]/10 bg-[#090D16]/78 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 overflow-x-auto no-scrollbar snap-x">
          <nav
            aria-label="فهرست بخش‌های شب‌نشینی"
            className="flex items-center justify-between gap-5 sm:gap-6 py-3.5 sm:py-4 min-w-max"
          >
            {CHAPTER_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group snap-start flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#B7B0A3] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="text-[#D6AE68]/80 group-hover:text-[#D6AE68] tabular-nums">
                  {item.index}.
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
