// Reliable NASA Birthday Sky API (NASA Image & Video Library API — zero key, no DEMO_KEY 503 cap
// + optional fast APOD check) + Astronomical Moon Phase Calculator + Shamsi/Gregorian Converter
// + Personalized Persian Birthday Astrology (طالع‌بینی شب تولد).
import { ASSETS } from '../data/santaContent';

export interface MoonPhaseInfo {
  phase: number; // 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
  illumination: number; // 0..100
  ageDays: number;
  nameFa: string;
  personalityFa: string;
  isWaxing: boolean;
  nasaQuery: string;
}

export interface ZodiacInfo {
  nameFa: string;
  latinName: string;
  elementFa: string;
  planetFa: string;
  colorFa: string;
  traitFa: string;
  forecast2027Fa: string;
  nasaSpaceQuery: string;
}

export interface NasaPhotoItem {
  title: string;
  date: string;
  imageUrl: string;
  captionFa: string;
  badgeFa: string;
}

export interface NasaBirthdaySkyBundle {
  skyPhoto: NasaPhotoItem;
  moonPhoto: NasaPhotoItem | null;
  source: 'nasa-apod' | 'nasa-library';
}

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

export const GREGORIAN_MONTHS = [
  'ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن',
  'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر',
];

// Accurate Solar Hijri (Jalali/Shamsi) to Gregorian conversion (Borkowski/Jalaali algorithm)
export function jalaliToGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  const gy0 = jy <= 979 ? 621 : 1600;
  const jy2 = jy <= 979 ? jy : jy - 979;
  let days =
    365 * jy2 +
    Math.floor(jy2 / 33) * 8 +
    Math.floor(((jy2 % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);

  let gy = gy0 + 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const salA = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 1; gm <= 12; gm++) {
    if (gd <= salA[gm]) break;
    gd -= salA[gm];
  }
  return { gy, gm, gd };
}

export function calculateMoonPhase(date: Date): MoonPhaseInfo {
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const synodic = 29.53058867;
  const refMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - refMs) / 86400000;
  const phase = (((diffDays % synodic) + synodic) % synodic) / synodic;
  const ageDays = Number((phase * synodic).toFixed(1));
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);
  const isWaxing = phase <= 0.5;

  let nameFa = 'ماه نو (محاق)';
  let nasaQuery = 'new moon eclipse space';
  let personalityFa = 'روحی پیشگام، خلاق و آغازگر داری؛ درست مثل ماه نو که شروع یک چرخه تازه در آسمان است، همیشه ایده‌های نو می‌آفرینی و مسیرهای بکر را کشف می‌کنی.';

  if (phase >= 0.03 && phase < 0.22) {
    nameFa = 'هلال افزاینده';
    nasaQuery = 'waxing crescent moon space';
    personalityFa = 'انرژی رو به رشد و کنجکاوی بی‌پایان تو الهام‌بخش اطرافیان است؛ سختی‌ها را به فرصت تبدیل می‌کنی و همیشه یک قدم جلوتر فکر می‌کنی.';
  } else if (phase >= 0.22 && phase < 0.28) {
    nameFa = 'تربیع اول';
    nasaQuery = 'first quarter moon lunar';
    personalityFa = 'مصمم، شجاع و اهل عمل هستی؛ وقتی تصمیمی می‌گیری مثل نیمه‌ماه روشن و قاطع می‌درخشی و در لحظه‌های بحرانی بهترین انتخاب را می‌کنی.';
  } else if (phase >= 0.28 && phase < 0.47) {
    nameFa = 'ماه گوژپشت افزاینده';
    nasaQuery = 'waxing gibbous moon';
    personalityFa = 'نگاه دقیق، قلب مهربان و حس قوی کمال‌طلبی داری؛ هر کاری را که شروع می‌کنی تا به اوج زیبایی و درخشش نرسانی آرام نمی‌نشینی.';
  } else if (phase >= 0.47 && phase < 0.53) {
    nameFa = 'ماه کامل (بدر)';
    nasaQuery = 'full moon night space';
    personalityFa = 'در یکی از جادویی‌ترین شب‌های آسمان به دنیا آمدی! کاریزمای ذاتی، احساس عمیق و حضور درخشان تو مثل ماه کامل تاریکی‌های اطراف را روشن می‌کند.';
  } else if (phase >= 0.53 && phase < 0.72) {
    nameFa = 'ماه گوژپشت کاهنده';
    nasaQuery = 'gibbous moon surface nasa';
    personalityFa = 'خردمند، رازدار و شنونده‌ای فوق‌العاده هستی؛ تجربه‌هایت را به نیکی با دیگران تقسیم می‌کنی و آرامش عمیقی به جمع می‌بخشی.';
  } else if (phase >= 0.72 && phase < 0.78) {
    nameFa = 'تربیع آخر';
    nasaQuery = 'quarter moon craters lunar';
    personalityFa = 'متفکر، مستقل و رها از حاشیه‌ها هستی؛ گذشته را با لبخند می‌پذیری و با قدرت ذهنی بالا آینده‌ای شفاف برای خودت می‌سازی.';
  } else if (phase >= 0.78 && phase < 0.97) {
    nameFa = 'هلال کاهنده';
    nasaQuery = 'crescent moon earth horizon';
    personalityFa = 'شهود قوی، دنیای درونی غنی و قلبی شاعرانه داری؛ خواب‌ها و حس‌های درونی‌ات اغلب درست از آب درمی‌آیند و انرژی‌ات بسیار آرام‌بخش است.';
  }

  return { phase, illumination, ageDays, nameFa, personalityFa, isWaxing, nasaQuery };
}

export function getZodiacForGregorian(gm: number, gd: number): ZodiacInfo {
  const md = gm * 100 + gd;
  if (md >= 321 && md <= 419) {
    return { nameFa: 'حمل (فروردین)', latinName: 'Aries', elementFa: 'آتش', planetFa: 'مریخ', colorFa: 'سرخ یاقوتی', traitFa: 'جسور، پرانرژی و رهبر ذاتی', forecast2027Fa: 'در سال ۲۰۲۷ یک شروع شجاعانه در بهار، مسیر کاری و مالی‌ات را دگرگون می‌کند.', nasaSpaceQuery: 'nebula red stars webb' };
  }
  if (md >= 420 && md <= 520) {
    return { nameFa: 'ثور (اردیبهشت)', latinName: 'Taurus', elementFa: 'خاک', planetFa: 'زهره', colorFa: 'زمردی طلایی', traitFa: 'وفادار، باوقار و عاشق آرامش و زیبایی', forecast2027Fa: '۲۰۲۷ برایت سال ثبات شیرین، درآمد پایدار و ساختن یک خاطره ماندگار خانوادگی است.', nasaSpaceQuery: 'pleiades stars hubble' };
  }
  if (md >= 521 && md <= 620) {
    return { nameFa: 'جوزا (خرداد)', latinName: 'Gemini', elementFa: 'هوا', planetFa: 'عطارد', colorFa: 'زرد کهربایی', traitFa: 'باهوش، خوش‌صحبت و همه‌فن‌حریف', forecast2027Fa: 'یک آشنایی یا خبر ناگهانی در تابستان ۲۰۲۷ دری تازه از سفر و پیشرفت به رویت می‌گشاید.', nasaSpaceQuery: 'binary star cluster hubble' };
  }
  if (md >= 621 && md <= 722) {
    return { nameFa: 'سرطان (تیر)', latinName: 'Cancer', elementFa: 'آب', planetFa: 'ماه', colorFa: 'نقره‌ای مهتابی', traitFa: 'مهربان، شهودی و حامی صمیمی عزیزان', forecast2027Fa: 'در سال ۲۰۲۷ احساساتت به بهترین شکل جواب می‌گیرند و خانه‌ات پر از خنده و برکت می‌شود.', nasaSpaceQuery: 'moon earth glow space' };
  }
  if (md >= 723 && md <= 822) {
    return { nameFa: 'اسد (مرداد)', latinName: 'Leo', elementFa: 'آتش', planetFa: 'خورشید', colorFa: 'طلایی شاهانه', traitFa: 'درخشان، بخشنده و الهام‌بخش جمع', forecast2027Fa: 'نور صحنه در ۲۰۲۷ روی توست؛ یک موفقیت چشمگیر لبخند افتخار را روی لبت می‌آورد.', nasaSpaceQuery: 'solar flare golden sun' };
  }
  if (md >= 823 && md <= 922) {
    return { nameFa: 'سنبله (شهریور)', latinName: 'Virgo', elementFa: 'خاک', planetFa: 'عطارد', colorFa: 'یشمی روشن', traitFa: 'دقیق، قابل‌اعتماد و هنرمند در جزئیات', forecast2027Fa: 'زحمات بی‌صدای گذشته‌ات در ۲۰۲۷ ثمر می‌دهند و نظم ذهنی‌ات آرامش بزرگی می‌آورد.', nasaSpaceQuery: 'spiral galaxy hubble' };
  }
  if (md >= 923 && md <= 1022) {
    return { nameFa: 'میزان (مهر)', latinName: 'Libra', elementFa: 'هوا', planetFa: 'زهره', colorFa: 'آبی نیلی و رزگلد', traitFa: 'متعادل، خوش‌سلیقه و عاشق هماهنگی', forecast2027Fa: 'یک شراکت ارزشمند یا پیوند قلبی صمیمی در نیمه دوم ۲۰۲۷ ورق را به نفع تو برمی‌گرداند.', nasaSpaceQuery: 'pillars of creation webb' };
  }
  if (md >= 1023 && md <= 1121) {
    return { nameFa: 'عقرب (آبان)', latinName: 'Scorpio', elementFa: 'آب', planetFa: 'پلوتو', colorFa: 'عنابی عمیق', traitFa: 'عمیق، پرانگیزه و دارای بصیرت کم‌نظیر', forecast2027Fa: 'قدرت دگرگونی تو در ۲۰۲۷ یک آرزوی دیرینه را از رویا به واقعیت شیرین تبدیل می‌کند.', nasaSpaceQuery: 'tarantula nebula webb' };
  }
  if (md >= 1122 && md <= 1221) {
    return { nameFa: 'قوس (آذر)', latinName: 'Sagittarius', elementFa: 'آتش', planetFa: 'مشتری', colorFa: 'بنفش سلطنتی', traitFa: 'آزادروح، خوش‌بین و عاشق ماجراجویی', forecast2027Fa: 'سفرهای جذاب، فرصت‌های آموزشی و شانس‌های غیرمنتظره در انتظار سال ۲۰۲۷ تو هستند!', nasaSpaceQuery: 'milky way center galaxy' };
  }
  if (md >= 1222 || md <= 119) {
    return { nameFa: 'جدی (دی)', latinName: 'Capricorn', elementFa: 'خاک', planetFa: 'زحل', colorFa: 'سرمه‌ای یخی', traitFa: 'پرتلاش، آینده‌نگر و ستون محکم موفقیت', forecast2027Fa: 'پله به پله به اوج می‌رسی؛ ۲۰۲۷ سال برداشت دسترنج‌های بزرگ و امنیت مالی برایت خواهد بود.', nasaSpaceQuery: 'saturn rings cassini' };
  }
  if (md >= 120 && md <= 218) {
    return { nameFa: 'دلو (بهمن)', latinName: 'Aquarius', elementFa: 'هوا', planetFa: 'اورانوس', colorFa: 'فیروزه‌ای شفق', traitFa: 'خلاق، متفاوت و جلوتر از زمان خود', forecast2027Fa: 'ایده متفاوتی که در سر داری در ۲۰۲۷ شکوفا می‌شود و آدم‌های هم‌فکر جذابی کنارت می‌نشینند.', nasaSpaceQuery: 'aurora borealis space iss' };
  }
  return { nameFa: 'حوت (اسفند)', latinName: 'Pisces', elementFa: 'آب', planetFa: 'نپتون', colorFa: 'آبی اقیانوسی', traitFa: 'خیال‌پرداز، هنرمند و سرشار از مهر', forecast2027Fa: 'در سال ۲۰۲۷ الهام‌های درونی‌ات تو را به سمت یک معجزه لطیف، آرامش و خوش‌شانسی هدایت می‌کنند.', nasaSpaceQuery: 'blue nebula stars nasa' };
}

interface NasaLibraryResponse {
  collection?: {
    items?: Array<{
      data?: Array<{ title?: string; date_created?: string; description?: string; nasa_id?: string }>;
      links?: Array<{ href?: string; render?: string }>;
    }>;
  };
}

async function queryNasaImageLibrary(query: string, seedIndex: number): Promise<NasaPhotoItem | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=12`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const json = (await res.json()) as NasaLibraryResponse;
    const candidates = (json.collection?.items ?? []).filter(
      (it) => it.links?.[0]?.href && it.links[0].render === 'image' && it.data?.[0]?.title
    );
    if (candidates.length === 0) return null;

    const picked = candidates[Math.abs(seedIndex) % candidates.length];
    const meta = picked.data![0];
    const rawHref = picked.links![0].href!;
    // Upgrade small thumbnail to crisp medium photo when available
    const imgUrl = rawHref.replace('~thumb.', '~medium.');
    return {
      title: meta.title ?? 'Deep Space Archive',
      date: (meta.date_created ?? '').slice(0, 10) || 'NASA',
      imageUrl: imgUrl,
      captionFa: 'تصویر واقعی ثبت‌شده توسط تلسکوپ‌ها و مأموریت‌های رسمی ناسا',
      badgeFa: 'تصویر واقعی ناسا',
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchNasaBirthdaySky(
  gy: number,
  gm: number,
  gd: number,
  moon: MoonPhaseInfo,
  zodiac: ZodiacInfo
): Promise<NasaBirthdaySkyBundle> {
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = new Date();
  const minDate = new Date(1995, 5, 16);
  const birthdayObj = new Date(gy, gm - 1, gd);
  const targetDate = birthdayObj < minDate || birthdayObj > today ? new Date(2024, gm - 1, Math.min(gd, 28)) : birthdayObj;
  const dateStr = `${targetDate.getFullYear()}-${pad(targetDate.getMonth() + 1)}-${pad(targetDate.getDate())}`;

  const seed = gy * 31 + gm * 13 + gd * 7;

  // Launch fast NASA Image Library fetches in parallel (always reliable, zero DEMO_KEY limits!)
  const [moonPhoto, skyFallbackPhoto] = await Promise.all([
    queryNasaImageLibrary(moon.nasaQuery, seed),
    queryNasaImageLibrary(zodiac.nasaSpaceQuery, seed + 3),
  ]);

  // Also try exact-date NASA APOD quickly (2.5s timeout); if healthy, use it as the hero photo
  const apodCtrl = new AbortController();
  const apodTimer = window.setTimeout(() => apodCtrl.abort(), 2500);
  try {
    const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&date=${dateStr}`, {
      signal: apodCtrl.signal,
    });
    if (res.ok) {
      const data = (await res.json()) as {
        title?: string;
        url?: string;
        media_type?: string;
        date?: string;
      };
      if (data.media_type === 'image' && data.url) {
        return {
          skyPhoto: {
            title: data.title ?? 'تصویر نجومی شب تولد',
            date: data.date ?? dateStr,
            imageUrl: data.url,
            captionFa: 'تصویر نجومی روز تولد شما از آرشیو رسمی APOD ناسا',
            badgeFa: 'تصویر واقعی ناسا (APOD)',
          },
          moonPhoto,
          source: 'nasa-apod',
        };
      }
    }
  } catch {
    // APOD 503 / rate limited -> seamlessly serve verified NASA Image Library photo
  } finally {
    window.clearTimeout(apodTimer);
  }

  // Real NASA Image Library photo for zodiac constellation / deep space
  if (skyFallbackPhoto) {
    return {
      skyPhoto: {
        ...skyFallbackPhoto,
        captionFa: `تصویر واقعی ناسا ویژه صورت فلکی و انرژی طالع ${zodiac.nameFa}`,
        badgeFa: 'رصدخانه تصاویر واقعی ناسا',
      },
      moonPhoto,
      source: 'nasa-library',
    };
  }

  // Secondary broad moon fallback from NASA Library
  if (moonPhoto) {
    return {
      skyPhoto: moonPhoto,
      moonPhoto,
      source: 'nasa-library',
    };
  }

  return {
    skyPhoto: {
      title: `آسمان پرستاره ${zodiac.nameFa}`,
      date: dateStr,
      imageUrl: ASSETS.storyCardBg,
      captionFa: 'نمای ستارگان شب تولد شما',
      badgeFa: 'رصدخانه کیهانی',
    },
    moonPhoto: null,
    source: 'nasa-library',
  };
}
