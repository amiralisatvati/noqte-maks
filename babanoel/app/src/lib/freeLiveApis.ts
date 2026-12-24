// Free, zero-API-key, CORS-enabled live public APIs for Santa's Magic Box.
// Uses Open-Meteo (no key, generous fair-use) to fetch real-time Arctic weather
// from Santa's Village (Rovaniemi, Lapland) and major Iranian cities, driving the
// 3D snowstorm physics and Santa's live commentary.

export interface CityPreset {
  id: string;
  nameFa: string;
  countryFa: string;
  lat: number;
  lon: number;
  isNorthPole?: boolean;
}

export const CITY_PRESETS: CityPreset[] = [
  { id: 'rovaniemi', nameFa: 'رووانیمی (قطب شمال)', countryFa: 'فنلاند', lat: 66.5436, lon: 25.8472, isNorthPole: true },
  { id: 'tehran', nameFa: 'تهران', countryFa: 'ایران', lat: 35.6892, lon: 51.389 },
  { id: 'tabriz', nameFa: 'تبریز', countryFa: 'ایران', lat: 38.0962, lon: 46.2738 },
  { id: 'mashhad', nameFa: 'مشهد', countryFa: 'ایران', lat: 36.2605, lon: 59.6168 },
  { id: 'isfahan', nameFa: 'اصفهان', countryFa: 'ایران', lat: 32.6546, lon: 51.668 },
  { id: 'shiraz', nameFa: 'شیراز', countryFa: 'ایران', lat: 29.5918, lon: 52.5837 },
];

export interface LiveWeather {
  cityId: string;
  cityNameFa: string;
  tempC: number;
  windKmh: number;
  snowfallCm: number;
  weatherCode: number;
  conditionFa: string;
  stormLevel: 'calm' | 'festive' | 'blizzard';
  isSnowing: boolean;
  source: 'live' | 'fallback';
  fetchedAt: number;
}

function describeWmoCode(code: number): { fa: string; isSnowing: boolean } {
  if (code === 0) return { fa: 'آسمان صاف و پرستاره', isSnowing: false };
  if (code === 1 || code === 2) return { fa: 'کمی ابری با شفق احتمالی', isSnowing: false };
  if (code === 3) return { fa: 'ابری و زمستانی', isSnowing: false };
  if (code === 45 || code === 48) return { fa: 'مه یخی قطبی', isSnowing: false };
  if (code >= 51 && code <= 57) return { fa: 'بارش ریز و سرد', isSnowing: false };
  if (code >= 61 && code <= 67) return { fa: 'باران زمستانی', isSnowing: false };
  if (code >= 71 && code <= 77) return { fa: 'برف جادویی در حال بارش', isSnowing: true };
  if (code >= 85 && code <= 86) return { fa: 'کولاک و برف شدید', isSnowing: true };
  if (code >= 95) return { fa: 'طوفان پرهیجان زمستانی', isSnowing: true };
  return { fa: 'هوای سرد و زمستانی', isSnowing: false };
}

function computeStormLevel(windKmh: number, isSnowing: boolean, snowfallCm: number): 'calm' | 'festive' | 'blizzard' {
  if (windKmh >= 24 || snowfallCm >= 0.8) return 'blizzard';
  if (windKmh >= 10 || isSnowing) return 'festive';
  return 'calm';
}

const FALLBACK_BY_CITY: Record<string, { tempC: number; windKmh: number; snowfallCm: number; code: number }> = {
  rovaniemi: { tempC: -11, windKmh: 16, snowfallCm: 0.4, code: 73 },
  tehran: { tempC: 4, windKmh: 9, snowfallCm: 0, code: 2 },
  tabriz: { tempC: -2, windKmh: 14, snowfallCm: 0.2, code: 71 },
  mashhad: { tempC: 1, windKmh: 11, snowfallCm: 0, code: 3 },
  isfahan: { tempC: 5, windKmh: 8, snowfallCm: 0, code: 1 },
  shiraz: { tempC: 9, windKmh: 7, snowfallCm: 0, code: 0 },
};

const cache = new Map<string, LiveWeather>();

export async function fetchCityWeather(city: CityPreset): Promise<LiveWeather> {
  const cached = cache.get(city.id);
  if (cached && Date.now() - cached.fetchedAt < 5 * 60 * 1000) {
    return cached;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5500);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,wind_speed_10m,snowfall,weather_code&timezone=auto`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        wind_speed_10m?: number;
        snowfall?: number;
        weather_code?: number;
      };
    };
    const cur = data.current;
    if (!cur || typeof cur.temperature_2m !== 'number') {
      throw new Error('Malformed Open-Meteo payload');
    }
    const tempC = Math.round(cur.temperature_2m);
    const windKmh = Math.max(0, Math.round(cur.wind_speed_10m ?? 10));
    const snowfallCm = Number((cur.snowfall ?? 0).toFixed(1));
    const weatherCode = Number(cur.weather_code ?? 3);
    const desc = describeWmoCode(weatherCode);

    const weather: LiveWeather = {
      cityId: city.id,
      cityNameFa: city.nameFa,
      tempC,
      windKmh,
      snowfallCm,
      weatherCode,
      conditionFa: desc.fa,
      isSnowing: desc.isSnowing || snowfallCm > 0,
      stormLevel: computeStormLevel(windKmh, desc.isSnowing, snowfallCm),
      source: 'live',
      fetchedAt: Date.now(),
    };
    cache.set(city.id, weather);
    return weather;
  } catch {
    const fb = FALLBACK_BY_CITY[city.id] ?? FALLBACK_BY_CITY.rovaniemi;
    const desc = describeWmoCode(fb.code);
    return {
      cityId: city.id,
      cityNameFa: city.nameFa,
      tempC: fb.tempC,
      windKmh: fb.windKmh,
      snowfallCm: fb.snowfallCm,
      weatherCode: fb.code,
      conditionFa: desc.fa,
      isSnowing: desc.isSnowing,
      stormLevel: computeStormLevel(fb.windKmh, desc.isSnowing, fb.snowfallCm),
      source: 'fallback',
      fetchedAt: Date.now(),
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function buildSantaWeatherComment(
  persona: 'kind' | 'iranian' | 'grumpy',
  weather: LiveWeather
): string {
  const temp = weather.tempC < 0 ? `منفی ${Math.abs(weather.tempC)} درجه` : `${weather.tempC} درجه`;
  if (persona === 'iranian') {
    if (weather.tempC <= 0) {
      return `ای بابا! الان تو ${weather.cityNameFa} هوا ${temp}‌ست و باد ${weather.windKmh} کیلومتر! بیا یه چای نبات داغ بزنیم یخ نزنیم!`;
    }
    return `سلام از ${weather.cityNameFa}! دمای زنده الان ${temp}‌ست (${weather.conditionFa}). یه انار دون کن تا جعبه‌ها رو وا کنیم!`;
  }
  if (persona === 'grumpy') {
    if (weather.stormLevel === 'blizzard') {
      return `با باد ${weather.windKmh} کیلومتری و دمای ${temp} تو ${weather.cityNameFa}؟ کی به من گفته بود گوزن‌سواری شغل خوبیه!`;
    }
    return `تو ${weather.cityNameFa} هوا ${temp}‌ست و من هنوز باید کادو بپیچم. حداقل قهوه‌م سرد نشده!`;
  }
  if (weather.isSnowing) {
    return `خبر زنده از ${weather.cityNameFa}! دمای الان ${temp}‌ست و ${weather.conditionFa} — بهترین لحظه برای باز کردن جعبه جادویی!`;
  }
  return `دمای زنده ${weather.cityNameFa} الان ${temp} با باد ${weather.windKmh} کیلومتر در ساعته؛ طوفان گوی برفی باهاش هماهنگ شد!`;
}

// Compute live countdown to next Christmas or New Year 2027
export interface CountdownInfo {
  labelFa: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getFestiveCountdown(now = new Date()): CountdownInfo {
  const year = now.getFullYear();
  const christmas = new Date(year, 11, 25, 0, 0, 0);
  const newYear = new Date(year + 1, 0, 1, 0, 0, 0);

  let target = christmas;
  let labelFa = 'تا کریسمس';
  if (now.getTime() >= christmas.getTime()) {
    target = newYear;
    labelFa = `تا سال نو ${year + 1}`;
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { labelFa, days, hours, minutes, seconds };
}

// Free public holiday fun fact (Nager.Date — zero API key, CORS enabled)
export interface HolidayTip {
  name: string;
  countryCode: string;
  date: string;
}

export async function fetchUpcomingHoliday(): Promise<HolidayTip | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch('https://date.nager.at/api/v3/NextPublicHolidaysWorldwide', {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const list = (await res.json()) as Array<{ localName?: string; name?: string; countryCode?: string; date?: string }>;
    if (!Array.isArray(list) || list.length === 0) return null;
    const pick = list.find((item) => /christmas|new year|noel|weihnacht/i.test(`${item.name ?? ''} ${item.localName ?? ''}`)) ?? list[0];
    if (!pick?.name) return null;
    return {
      name: pick.name,
      countryCode: pick.countryCode ?? 'WORLD',
      date: pick.date ?? '',
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
