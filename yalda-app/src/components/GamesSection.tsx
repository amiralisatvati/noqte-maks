import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { MEMORY_PROMPTS, QUIZ_VERSES, type QuizItem } from '../data/yaldaData';
import { playYaldaSound, toFa } from '../utils/yaldaHelpers';

interface GamesSectionProps {
  soundEnabled: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function GamesSection({ soundEnabled }: GamesSectionProps) {
  // Verse Quiz state
  const [quizRound, setQuizRound] = useState(0);
  const [quizItem, setQuizItem] = useState<QuizItem>(QUIZ_VERSES[0]);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  // Memory Deck state
  const [promptOrder] = useState<string[]>(() => shuffle(MEMORY_PROMPTS));
  const [promptIndex, setPromptIndex] = useState(0);

  const options = useMemo(() => {
    const distractors = shuffle(
      QUIZ_VERSES.filter((v) => v.second !== quizItem.second)
    )
      .slice(0, 3)
      .map((v) => v.second);
    return shuffle([quizItem.second, ...distractors]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizItem, quizRound]);

  const handleAnswer = (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    setAnswered((prev) => prev + 1);
    const isCorrect = opt === quizItem.second;
    if (isCorrect) {
      setScore((prev) => prev + 1);
      playYaldaSound('success', soundEnabled);
    } else {
      playYaldaSound('tap', soundEnabled);
    }
  };

  const nextQuestion = () => {
    const pool = QUIZ_VERSES.filter((v) => v.first !== quizItem.first);
    const next = pool[Math.floor(Math.random() * pool.length)] || QUIZ_VERSES[0];
    setQuizItem(next);
    setQuizRound((r) => r + 1);
    setSelected(null);
    playYaldaSound('tap', soundEnabled);
  };

  const nextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % promptOrder.length);
    playYaldaSound('shuffle', soundEnabled);
  };

  return (
    <section
      id="games"
      aria-labelledby="games-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs text-[#D6AE68] mb-3">۰۵ · دورهمی و سرگرمی</p>
          <h2
            id="games-title"
            className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
          >
            بازی ادبی و خاطره‌گویی
          </h2>
          <p className="text-base text-[#B7B0A3] leading-[1.85]">
            یک مسابقهٔ کوتاه برای کامل کردن مصرع‌ها و کارت‌های گفت‌وگو برای زنده کردن خاطرات دورهمی.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Verse Completion Quiz */}
          <div className="lg:col-span-7 bg-[#0F1523] border border-[#F4EFE6]/10 rounded-2xl p-6 sm:p-9 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-[#F4EFE6]/10">
              <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                مصرع بعدی چیست؟
              </h3>
              <p className="text-xs text-[#D6AE68] tabular-nums">
                امتیاز: {toFa(score)} از {toFa(answered)}
              </p>
            </div>

            <p className="font-poetry text-2xl sm:text-[26px] leading-[1.9] text-[#F4EFE6] mb-7">
              {quizItem.first} …
            </p>

            <div className="grid grid-cols-1 gap-3 mb-7 flex-1">
              {options.map((opt) => {
                const isChosen = selected === opt;
                const isCorrect = opt === quizItem.second;
                let style =
                  'bg-[#141C2E]/70 border-[#F4EFE6]/12 text-[#E8DFCE] hover:border-[#D6AE68]/60 hover:bg-[#192338]';

                if (selected !== null) {
                  if (isCorrect) {
                    style = 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100';
                  } else if (isChosen && !isCorrect) {
                    style = 'bg-rose-950/60 border-[#D6415C]/70 text-rose-100';
                  } else {
                    style = 'bg-[#0F1523]/50 border-[#F4EFE6]/8 text-[#8E887C]';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={isChosen}
                    disabled={selected !== null}
                    onClick={() => handleAnswer(opt)}
                    className={`w-full min-h-[48px] px-4 py-3.5 rounded-xl border text-right font-poetry text-lg sm:text-xl transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    {selected !== null && isChosen && !isCorrect && (
                      <XCircle className="w-5 h-5 text-[#D6415C] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#F4EFE6]/10">
              <p className="text-xs sm:text-sm text-[#B7B0A3]">
                {selected !== null
                  ? selected === quizItem.second
                    ? `درست گفتی · سرودهٔ ${quizItem.poet}`
                    : `این بار نشد · پاسخ درست از ${quizItem.poet}`
                  : 'یک گزینه را انتخاب کن'}
              </p>
              <button
                type="button"
                onClick={nextQuestion}
                className="px-5 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>پرسش بعدی</span>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Conversation Starter Memory Card */}
          <div className="lg:col-span-5 bg-[#0F1523] border border-[#F4EFE6]/10 rounded-2xl p-6 sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-5 mb-8 border-b border-[#F4EFE6]/10">
                <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                  یک خاطره بگو
                </h3>
                <span className="text-xs text-[#8E887C] tabular-nums">
                  {toFa(promptIndex + 1)} / {toFa(promptOrder.length)}
                </span>
              </div>

              <div className="min-h-[180px] flex items-center justify-center py-6">
                <p
                  aria-live="polite"
                  className="font-poetry text-2xl sm:text-3xl leading-[1.8] text-[#F4EFE6] text-center text-balance"
                >
                  {promptOrder[promptIndex]}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-[#F4EFE6]/10 flex items-center justify-between gap-4">
              <p className="text-xs text-[#B7B0A3]">هر بار یک پرسش؛ نوبتی جواب بدهید.</p>
              <button
                type="button"
                onClick={nextPrompt}
                className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>پرسش بعدی</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
