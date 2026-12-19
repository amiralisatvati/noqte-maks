import { useState } from 'react';
import { Check, Copy, Heart, Send, Share2, Sparkles } from 'lucide-react';

const WISH_MESSAGES = {
  آرامش: [
    'امیدوارم دلت همیشه آرام باشد؛ حتی وقتی دنیا کمی شلوغ می‌شود. سهمت از روزها، سبکیِ خیال و لبخندهای بی‌دلیل باشد.',
    'آرزو می‌کنم آرامش، مهمان همیشگی خانهٔ دلت باشد و هیچ نگرانی‌ای روشنیِ روزهایت را کم نکند.',
    'کاش شب‌هایت با خیال آسوده به صبح برسند و صبح‌هایت با امیدی تازه شروع شوند.',
  ],
  سلامتی: [
    'برای تو تندرستی، روزهای روشن و لحظه‌هایی آرزو می‌کنم که قدرِ خوب بودن را به یادت بیاورند.',
    'امیدوارم تنت سلامت، دلت گرم و روزگارت سرشار از توان و شادابی باشد.',
    'آرزو می‌کنم همیشه فرصتِ زندگی‌کردنِ آرام و سالم، کنار آدم‌های دوست‌داشتنی‌ات را داشته باشی.',
  ],
  امید: [
    'حتی اگر راه طولانی شد، امیدوارم چراغی در دلت روشن بماند و تو را به روزهای بهتر برساند.',
    'آرزو می‌کنم هیچ شبی آن‌قدر بلند نباشد که امیدِ صبح را از تو بگیرد.',
    'برای تو شروع‌های تازه، اتفاق‌های خوب و دلی که دوباره به فردا اعتماد می‌کند آرزو دارم.',
  ],
  موفقیت: [
    'امیدوارم تلاش‌هایت به بار بنشینند و روزی با لبخند به مسیری که آمده‌ای نگاه کنی.',
    'برای تو فرصت‌های خوب، قدم‌های محکم و موفقیتی آرزو می‌کنم که از جنس رضایتِ خودت باشد.',
    'کاش هر دری که با امید و کوشش به سمتش می‌روی، به تجربه‌ای ارزشمند و نتیجه‌ای شیرین برسد.',
  ],
  عشق: [
    'آرزو می‌کنم دوست داشته شوی، فهمیده شوی و در کنار آدم‌هایی باشی که بودنت را غنیمت می‌دانند.',
    'سهمت از جهان، مهربانیِ بی‌منت و حضوری باشد که دلت کنار آن احساس خانه کند.',
    'امیدوارم عشق در شکل‌های ساده و واقعی‌اش، هر روز در زندگی‌ات پیدا شود.',
  ],
  شادی: [
    'برای تو خنده‌هایی از ته دل، خبرهای خوب و روزهایی آرزو می‌کنم که دلت بخواهد طولانی‌تر شوند.',
    'کاش بهانه‌های کوچکِ شادی، بیشتر از همیشه سر راهت قرار بگیرند.',
    'امیدوارم زندگی برایت پر از دیدارهای شیرین، لحظه‌های سبک و خاطره‌های ماندگار باشد.',
  ],
} as const;

type WishMood = keyof typeof WISH_MESSAGES;

const MOODS: WishMood[] = ['آرامش', 'سلامتی', 'امید', 'موفقیت', 'عشق', 'شادی'];

export function WishForSomeoneSection() {
  const [recipient, setRecipient] = useState('');
  const [mood, setMood] = useState<WishMood>('آرامش');
  const [message, setMessage] = useState('');
  const [generated, setGenerated] = useState(false);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const cleanRecipient = recipient.trim();
  const shareText = `برای ${cleanRecipient || 'عزیزِ دلم'} 🌙

${message}

یلدات روشن و دلت گرم.
— نقطه‌مکث`;
  const pageUrl = typeof window !== 'undefined'
    ? window.location.href.split('#')[0] + '#wish-for-someone'
    : 'https://amiralisatvati.github.io/noqte-maks/yalda.html#wish-for-someone';
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareText)}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + '\n' + pageUrl)}`;

  const createWish = () => {
    if (!cleanRecipient) {
      setStatus('اول نام کسی را بنویس که امشب به یادش افتادی.');
      return;
    }

    const options = WISH_MESSAGES[mood];
    const next = options[Math.floor(Math.random() * options.length)];
    setMessage(next);
    setGenerated(true);
    setCopied(false);
    setStatus('آرزویت آماده شد؛ می‌توانی متنش را تغییر بدهی یا برایش بفرستی.');
  };

  const copyWish = async () => {
    if (!generated || !message.trim()) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setStatus('آرزو کپی شد؛ حالا می‌توانی آن را در پیام‌رسانت بفرستی.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatus('کپی خودکار در این مرورگر در دسترس نیست؛ متن را انتخاب و کپی کن.');
    }
  };

  const shareWish = async () => {
    if (!generated || !message.trim()) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'یک آرزوی یلدایی از نقطه‌مکث',
          text: shareText,
          url: pageUrl,
        });
        setStatus('پنجرهٔ اشتراک‌گذاری باز شد.');
      } else {
        await navigator.clipboard.writeText(shareText + '\n' + pageUrl);
        setStatus('متن آرزو و پیوند صفحه کپی شد تا در هرجا خواستی بفرستی.');
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        setStatus('اشتراک‌گذاری انجام نشد؛ می‌توانی از دکمهٔ تلگرام یا واتساپ استفاده کنی.');
      }
    }
  };

  return (
    <section
      id="wish-for-someone"
      aria-labelledby="wish-for-someone-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs text-[#D6AE68] mb-3">۰۷ · یک آرزو برای دیگری</p>
            <h2
              id="wish-for-someone-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
            >
              امشب، برای کسی آرزو کن
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.95] max-w-xl mb-7">
              شاید کسی دور باشد، شاید مدتی از او بی‌خبر مانده باشی. نامش را بنویس، یک آرزوی خوب برایش بساز و همین امشب به دستش برسان.
            </p>

            <div className="flex flex-wrap gap-2">
              {MOODS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setMood(item);
                    setGenerated(false);
                    setStatus('');
                  }}
                  aria-pressed={mood === item}
                  className={`px-4 py-2 rounded-full border text-xs transition-colors cursor-pointer ${
                    mood === item
                      ? 'border-[#D6AE68]/70 bg-[#D6AE68]/12 text-[#F6D897]'
                      : 'border-[#F4EFE6]/15 bg-[#F4EFE6]/[0.03] text-[#B7B0A3] hover:border-[#D6AE68]/50 hover:text-[#F4EFE6]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <p className="mt-7 text-xs text-[#8E887C] leading-relaxed flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#D6415C]" aria-hidden="true" />
              این آرزو خصوصی می‌ماند و فقط با انتخاب خودت به اشتراک گذاشته می‌شود.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-[#D6AE68]/25 bg-gradient-to-br from-[#171C2B] via-[#101725] to-[#25131F] p-6 sm:p-9 shadow-2xl shadow-black/20">
              <div aria-hidden="true" className="absolute -top-20 -left-16 w-56 h-56 rounded-full bg-[#D6AE68]/[0.07] blur-3xl" />
              <div aria-hidden="true" className="absolute -bottom-20 -right-10 w-56 h-56 rounded-full bg-[#B82E46]/[0.11] blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-4 mb-7">
                  <div>
                    <p className="text-[11px] text-[#D6AE68] mb-1">یک پیام از دل شب</p>
                    <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">برای عزیزت</h3>
                  </div>
                  <div className="w-11 h-11 rounded-full border border-[#D6AE68]/35 bg-[#D6AE68]/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-[#F6D897]" aria-hidden="true" />
                  </div>
                </div>

                <label htmlFor="wish-recipient" className="block text-xs text-[#B7B0A3] mb-2">
                  نام کسی که می‌خواهی خوشحالش کنی
                </label>
                <input
                  id="wish-recipient"
                  type="text"
                  maxLength={32}
                  value={recipient}
                  onChange={(event) => {
                    setRecipient(event.target.value);
                    setGenerated(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') createWish();
                  }}
                  placeholder="مثلاً: مادر، سارا، دوست خوبم..."
                  className="w-full h-12 px-4 rounded-xl bg-[#090D16]/65 border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />

                <div className="mt-5 mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#B7B0A3]">آرزوی تو برای او</p>
                  <span className="text-[11px] text-[#8E887C]">{mood}</span>
                </div>

                {generated ? (
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    aria-label="متن آرزو برای ویرایش"
                    className="w-full p-4 rounded-xl bg-[#090D16]/65 border border-[#D6AE68]/30 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] leading-[2] resize-y"
                  />
                ) : (
                  <div className="min-h-[136px] rounded-xl border border-dashed border-[#F4EFE6]/15 bg-[#090D16]/35 p-5 flex items-center justify-center text-center">
                    <p className="text-sm text-[#8E887C] leading-[1.9]">
                      بعد از نوشتن نام و زدن دکمهٔ ساخت آرزو، اینجا یک پیام گرم و شخصی می‌بینی.
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={createWish}
                    className="px-5 py-3 rounded-xl bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{generated ? 'آرزوی تازه بساز' : 'ساخت آرزو'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!generated || !message.trim()}
                    onClick={copyWish}
                    className="px-4 py-3 rounded-xl border border-[#F4EFE6]/15 hover:border-[#D6AE68]/60 disabled:opacity-40 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'کپی شد' : 'کپی آرزو'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!generated || !message.trim()}
                    onClick={shareWish}
                    className="px-4 py-3 rounded-xl bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 disabled:opacity-40 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                    <span>اشتراک‌گذاری</span>
                  </button>
                </div>

                {generated && (
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                    <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="text-[#9FD0E8] hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      فرستادن با تلگرام
                    </a>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-[#9FD0E8] hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      فرستادن با واتساپ
                    </a>
                  </div>
                )}

                {status && (
                  <p role="status" aria-live="polite" className="mt-4 text-xs text-[#F6D897] leading-relaxed">
                    {status}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
