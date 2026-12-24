import { Lock, Hand, Sparkles, Volume2 } from 'lucide-react';
import { GIFT_BOXES, toPersianDigits, type BoxThemeId } from '../data/santaContent';
import { GiftBox3DCanvas } from './GiftBox3DCanvas';
import { SnowButton } from './SnowButton';

interface GiftBoxStageProps {
  selectedBox: BoxThemeId | null;
  lockedBoxes: BoxThemeId[];
  tapStage: number;
  isShaking: boolean;
  vipUnlocked: boolean;
  onSelectBox: (id: BoxThemeId) => void;
  onLockedClick: () => void;
  onShake: () => void;
  onTapBox: (clientX: number, clientY: number) => void;
}

export function GiftBoxStage({
  selectedBox,
  lockedBoxes,
  tapStage,
  isShaking,
  vipUnlocked,
  onSelectBox,
  onLockedClick,
  onShake,
  onTapBox,
}: GiftBoxStageProps) {
  const boxOrder: BoxThemeId[] = ['gold', 'silver', 'ice'];
  const activeCfg = selectedBox ? GIFT_BOXES[selectedBox] : null;

  const finalTapLabel =
    selectedBox === 'silver'
      ? 'ضربه آخر: باز شدن رصدخانه ناسا و ماه تولد'
      : selectedBox === 'ice'
        ? 'ضربه آخر: باز شدن فال کریستالی و گوی آرزو'
        : 'ضربه آخر: اسکن اثر انگشت و کارت طلایی';

  const tapLabel =
    tapStage === 0
      ? 'ضربه اول: باز کردن روبان سه‌بعدی'
      : tapStage === 1
        ? 'ضربه دوم: آزاد شدن نور و ستاره'
        : finalTapLabel;

  return (
    <div className="relative z-20 w-full max-w-5xl mx-auto px-2 flex flex-col items-center">
      {/* Dramatic Full-Screen Flash Overlay on Burst */}
      {tapStage >= 3 && (
        <div className="flash-burst fixed inset-0 z-50 bg-gradient-to-tr from-[#FFB703]/45 via-white/75 to-[#38BDF8]/40 pointer-events-none" />
      )}

      {/* REAL Interactive Three.js 3D WebGL Gift Boxes */}
      <GiftBox3DCanvas
        selectedBox={selectedBox}
        lockedBoxes={lockedBoxes}
        tapStage={tapStage}
        isShaking={isShaking}
        vipUnlocked={vipUnlocked}
        onSelectBox={onSelectBox}
        onLockedClick={onLockedClick}
        onTapBox={onTapBox}
        onShakeDrag={onShake}
      />

      {/* Selection labels row directly under the 3D boxes */}
      {!selectedBox && (
        <div className="w-full max-w-3xl -mt-3 flex flex-col items-center gap-3">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 md:gap-8 w-full text-center">
            {boxOrder.map((id) => {
              const cfg = GIFT_BOXES[id];
              const isLocked = lockedBoxes.includes(id) && !vipUnlocked;
              const shortName = cfg.name.split(' ').slice(-1)[0];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => (isLocked ? onLockedClick() : onSelectBox(id))}
                  className={`flex flex-col items-center rounded-xl py-1.5 px-1 transition-all ${
                    isLocked ? 'opacity-65 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs md:text-sm font-black text-white whitespace-nowrap">
                    {isLocked && <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-300 shrink-0" />}
                    <span className="sm:hidden">{shortName}</span>
                    <span className="hidden sm:inline">{cfg.name}</span>
                  </span>
                  <span className="text-[9px] sm:text-[11px] text-amber-100/80 mt-0.5 leading-tight">
                    {isLocked ? 'قفل یخی تا فردا' : cfg.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs md:text-sm text-amber-100/90 text-center flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFB703] shrink-0" />
            <span>هر ۳ جعبه باز هستن و هر کدوم یک تجربه کاملاً متفاوت دارن!</span>
          </p>
        </div>
      )}

      {/* Unwrapping Stage Controls */}
      {selectedBox && tapStage < 3 && activeCfg && (
        <div className="-mt-1 flex flex-col items-center gap-3 w-full">
          <div className="flex items-center gap-3 text-xs text-slate-200 tabular-nums">
            <span className="font-bold text-[#FFD166]">{activeCfg.name}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span>مرحله {toPersianDigits(tapStage)} از {toPersianDigits(3)}</span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i < tapStage ? 'w-6 bg-[#FFB703] shadow-[0_0_8px_#FFB703]' : 'w-2 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <SnowButton
              variant={tapStage === 2 ? 'crimson' : 'gold'}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onTapBox(rect.left + rect.width / 2, rect.top - 100);
              }}
            >
              <Hand className="w-4 h-4 shrink-0" />
              <span>{tapLabel}</span>
            </SnowButton>

            <button
              type="button"
              onClick={onShake}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs md:text-sm font-semibold text-slate-100 bg-[#0D1A2B]/90 border border-[#FFB703]/30 hover:bg-[#14253B] transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4 text-[#FFD166] shrink-0" />
              <span>تکان دادن و حدس بابانوئل</span>
            </button>
          </div>

          {tapStage === 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-amber-100/85">
              <span>هنوز می‌تونی جعبه‌ت رو عوض کنی:</span>
              {boxOrder
                .filter((id) => id !== selectedBox)
                .map((id) => {
                  const locked = lockedBoxes.includes(id) && !vipUnlocked;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => (locked ? onLockedClick() : onSelectBox(id))}
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-bold transition ${
                        locked
                          ? 'bg-white/5 border-white/15 text-slate-400 cursor-not-allowed'
                          : 'bg-white/10 border-[#FFB703]/45 text-[#FFE082] hover:bg-[#FFB703]/20'
                      }`}
                    >
                      {GIFT_BOXES[id].name.split(' ').slice(-1)[0]}
                    </button>
                  );
                })}
            </div>
          ) : (
            <p className="text-[11px] text-slate-300/80">
              جعبه سه‌بعدی رو با ماوس یا انگشت بچرخون و تکون بده تا صدای زنگوله‌ها رو بشنوی!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
