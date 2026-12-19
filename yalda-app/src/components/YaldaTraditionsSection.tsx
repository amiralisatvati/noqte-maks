import { useState } from 'react';
import { Check, Copy, RefreshCw, Send } from 'lucide-react';
import { playYaldaSound } from '../utils/yaldaHelpers';
import { copyTextSafely } from '../utils/shareHelper';

interface YaldaTraditionsSectionProps {
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

const TRADITIONS = [
  {
    index: '۰۱',
    title: 'چرا شب یلدا و چله؟',
    body: 'یلدا برگرفته از واژه‌ای سریانی به‌معنای زایش است؛ ایرانیان باستان آخرین شب پاییز را تولد دوبارهٔ مهر (خورشید) و آغاز چلهٔ بزرگ می‌دانستند و تا دمیدن صبح کنار آتش و نور می‌نشستند.',
  },
  {
    index: '۰۲',
    title: 'انار و هندوانه، نشانهٔ گرما',
    body: 'رنگ سرخ انار و هندوانه یادآور سرخیِ سپیده‌دم، تندرستی و برکت در میانهٔ سرمای زمستان است. تقسیم کردن آن‌ها روی یک سفره بهانهٔ همدلی و باهم بودن جمع است.',
  },
  {
    index: '۰۳',
    title: 'آجیل و خوراک‌های شب بلند',
    body: 'ترکیب پسته، بادام، گردو، کشمش، انجیر و خرما برای گرم‌ماندن بدن و طولانی‌شدن شب‌نشینی برگزیده می‌شده؛ تا گفت‌وگو و قصه‌گویی تا نیمه‌شب بی‌شتاب ادامه یابد.',
  },
  {
    index: '۰۴',
    title: 'دیوان حافظ و شاهنامه‌خوانی',
    body: 'در نبودِ هیاهوی امروز، کتاب ستونِ شب‌نشینی بود: فال از دیوان حافظ برای اندیشیدن به حال و فردا، و خواندن شاهنامه و گلستان برای نگهداشتن زبان و خاطرهٔ مشترک.',
  },
];

const GOLDEN_COUPLETS = [
  {
    line1: 'صحبتِ حُکّام ظلمتِ شبِ یلداست',
    line2: 'نور ز خورشید جوی بو که برآید',
    poet: 'حافظ',
  },
  {
    line1: 'برآید یکی چشمه زین تیره خاک',
    line2: 'که شوید همی زنگِ دل‌های پاک',
    poet: 'نقل از ادب کهن',
  },
  {
    line1: 'دوش وقتِ سحر از غصّه نجاتم دادند',
    line2: 'واندر آن ظلمتِ شب، آبِ حیاتم دادند',
    poet: 'حافظ',
  },
  {
    line1: 'شب است و شاهد و شمع و شراب و شیرینی',
    line2: 'غنیمت است چنین شب که دوستان بینی',
    poet: 'سعدی',
  },
  {
    line1: 'بنشین بر لبِ جوی و گذرِ عمر ببین',
    line2: 'کاین اشارت ز جهانِ گذران ما را بس',
    poet: 'حافظ',
  },
];

export function YaldaTraditionsSection({
  soundEnabled,
  onAfterShare,
}: YaldaTraditionsSectionProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const quote = GOLDEN_COUPLETS[quoteIdx];
  const fullQuote = `${quote.line1}\n${quote.line2}\n— ${quote.poet}\n#شب_یلدا`;
  const shareUrl =
    typeof window !== 'undefined' ? window.location.href.split('#')[0] : 'https://amiralisatvati.github.io/noqte-maks/yalda.html';

  const handleCopy = async () => {
    const ok = await copyTextSafely(fullQuote);
    if (ok) {
      setCopied(true);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setCopied(false), 2000);
      onAfterShare?.('بیت برگزیده برای ارسال کپی شد');
    }
  };

  return (
    <section
      id="traditions"
      aria-labelledby="traditions-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs text-[#D6AE68] mb-3">فرهنگ و پیشینه</p>
          <h2
            id="traditions-title"
            className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
          >
            آیین‌ها و نشانه‌های یلدا
          </h2>
          <p className="text-base text-[#B7B0A3] leading-[1.85]">
            چرا طولانی‌ترین شب سال برای ما جشنِ بودن، شعر خواندن و امید به روشنایی است؟
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-16">
          {TRADITIONS.map((item) => (
            <article key={item.index} className="pt-5 border-t border-[#F4EFE6]/15 space-y-3">
              <p className="text-xs text-[#D6AE68] tabular-nums">{item.index}</p>
              <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">{item.title}</h3>
              <p className="text-sm text-[#B7B0A3] leading-[1.9]">{item.body}</p>
            </article>
          ))}
        </div>

        {/* Golden Shareable Couplet Strip */}
        <div className="rounded-2xl border border-[#D6AE68]/22 bg-[#0F1523]/80 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs text-[#D6AE68]">بیت برگزیده برای پیام یلدا · {quote.poet}</p>
            <p aria-live="polite" className="font-poetry text-2xl sm:text-3xl leading-[1.9] text-[#F4EFE6]">
              {quote.line1}
              <br />
              <span className="text-[#E6DAC2]">{quote.line2}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setQuoteIdx((i) => (i + 1) % GOLDEN_COUPLETS.length);
                playYaldaSound('tap', soundEnabled);
              }}
              className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>بیت دیگر</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'کپی شد' : 'کپی بیت'}</span>
            </button>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(fullQuote)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onAfterShare?.('ممنون که بیت یلدا را در تلگرام فرستادی')}
              className="px-4 py-2.5 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
              <span>ارسال به تلگرام</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
