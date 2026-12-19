import { useEffect, useState } from 'react';
import { Check, PartyPopper, RotateCcw } from 'lucide-react';
import { NIGHT_PLAN } from '../data/yaldaData';
import {
  getTehranNow,
  loadStorage,
  playYaldaSound,
  saveStorage,
  spawnCelebrationConfetti,
  toFa,
} from '../utils/yaldaHelpers';

interface NightPlanSectionProps {
  soundEnabled: boolean;
  onCelebrate: () => void;
}

const PLAN_STORAGE_KEY = 'noqte-maks:yalda-plan-v2';

export function NightPlanSection({ soundEnabled, onCelebrate }: NightPlanSectionProps) {
  const [doneIndices, setDoneIndices] = useState<number[]>(() =>
    loadStorage<number[]>(PLAN_STORAGE_KEY, [])
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = getTehranNow();
      const key = `noqte-maks:mid-${now.year}-${now.month}-${now.day}`;
      if (now.month === 10 && now.day === 1 && now.hour === 0 && now.minute < 5) {
        if (!window.localStorage.getItem(key)) {
          window.localStorage.setItem(key, '1');
          spawnCelebrationConfetti();
          onCelebrate();
        }
      }
    }, 30000);
    return () => window.clearInterval(id);
  }, [onCelebrate]);

  const toggleStep = (idx: number) => {
    setDoneIndices((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      saveStorage(PLAN_STORAGE_KEY, next);
      return next;
    });
    playYaldaSound('tap', soundEnabled);
  };

  const resetPlan = () => {
    setDoneIndices([]);
    saveStorage(PLAN_STORAGE_KEY, []);
    playYaldaSound('tap', soundEnabled);
  };

  return (
    <section
      id="night-plan"
      aria-labelledby="night-plan-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Header & Midnight Celebration */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-[#D6AE68] mb-3">برنامهٔ سادهٔ دورهمی</p>
              <h2
                id="night-plan-title"
                className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
              >
                برنامهٔ شب
              </h2>
              <p className="text-sm sm:text-base text-[#B7B0A3] leading-[1.9]">
                هر بخش را که در دورهمی انجام دادید تیک بزن؛ وضعیت برنامه در همین مرورگر ذخیره می‌شود.
              </p>
            </div>

            <div className="pt-6 border-t border-[#F4EFE6]/10 space-y-4">
              <p className="text-xs text-[#D6AE68]">جشن نیمه‌شب</p>
              <p className="text-sm text-[#D5CFC3] leading-[1.85]">
                رأس ساعت ۰۰:۰۰ آغاز چلهٔ بزرگ و اول دی‌ماه، پیام تبریک و بارش کاغذرنگی همراهتان می‌شود.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    spawnCelebrationConfetti();
                    playYaldaSound('success', soundEnabled);
                    onCelebrate();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#D6AE68] hover:bg-[#E2BF7D] text-[#090D16] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <PartyPopper className="w-4 h-4" aria-hidden="true" />
                  <span>پیش‌نمایش جشن نیمه‌شب</span>
                </button>
                <button
                  type="button"
                  onClick={resetPlan}
                  className="px-3.5 py-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/60 text-xs text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>پاک کردن تیک‌ها</span>
                </button>
              </div>
              <p className="text-xs text-[#8E887C] tabular-nums">
                {toFa(doneIndices.length)} از {toFa(NIGHT_PLAN.length)} برنامه انجام شده
              </p>
            </div>
          </div>

          {/* Checklist Timeline */}
          <div className="lg:col-span-7 divide-y divide-[#F4EFE6]/10 border-t border-b border-[#F4EFE6]/10">
            {NIGHT_PLAN.map((step, idx) => {
              const checked = doneIndices.includes(idx);
              return (
                <button
                  key={step.time}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  aria-pressed={checked}
                  className="w-full py-5 flex items-start sm:items-center justify-between gap-4 text-right group cursor-pointer transition-colors hover:bg-[#0F1523]/55 px-2 -mx-2 rounded-lg"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#D6AE68] border-[#D6AE68] text-[#090D16]'
                          : 'border-[#F4EFE6]/25 group-hover:border-[#D6AE68]/70'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm sm:text-base transition-colors ${
                          checked ? 'text-[#8E887C] line-through' : 'text-[#F4EFE6]'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-[#8E887C] mt-1">{step.note}</p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm text-[#D6AE68] tabular-nums whitespace-nowrap shrink-0">
                    {step.time}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
