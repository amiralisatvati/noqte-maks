export type PersonaId = 'kind' | 'iranian' | 'grumpy';
export type BoxThemeId = 'gold' | 'silver' | 'ice';
export type RarityId = 'common' | 'rare' | 'legendary';
export type EmblemId = 'cocoa' | 'crown' | 'compass' | 'star' | 'pomegranate' | 'ticket' | 'lantern' | 'hourglass';

export const ASSETS = {
  backdrop: '/src/assets/images/snow_globe_backdrop_1798135929215.jpg',
  santaHero: '/src/assets/images/santa_kind_v3.png',
  santaStates: {
    kind: '/src/assets/images/santa_kind_v3.png',
    iranian: '/src/assets/images/santa_iranian_v3.png',
    grumpy: '/src/assets/images/santa_grumpy_v3.png',
  } as Record<PersonaId, string>,
  storyCardBg: '/src/assets/images/story_card_crest_1798135930821.jpg',
};

export function toPersianDigits(input: string | number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

export interface PersonaConfig {
  id: PersonaId;
  shortLabel: string;
  title: string;
  badgeText: string;
  accent: string;
  greetings: string[];
  friendGreeting: (name: string) => string;
  boxSelected: Record<BoxThemeId, string>;
  boxLocked: string[];
  shaking: string[];
  tap1: string;
  tap2: string;
  tap3: string;
  scannerHold: string;
  scannerDone: string;
  hatClicks: [string, string, string];
  clickLines: string[];
  cardReveal: string;
  shareCopied: string;
}

export const PERSONAS: Record<PersonaId, PersonaConfig> = {
  kind: {
    id: 'kind',
    shortLabel: 'مهربان',
    title: 'بابانوئل مهربان',
    badgeText: 'کلاسیک قطب شمال',
    accent: '#FFB703',
    greetings: [
      'هوهوهو! خوش اومدی دوست عزیز! امشب گوی برفی مخصوص تو روشن شده. یکی از جعبه‌ها را انتخاب کن.',
      'سلام به روی ماهت! از قطب شمال برات یک هدیه پر از نور و لبخند آوردم. کدوم جعبه دلت رو می‌بره؟',
    ],
    friendGreeting: (name) => `هوهوهو! «${name}» برات یک جعبه جادویی فرستاده! یک شانس ویژه هم برای تو باز کردم.`,
    boxSelected: {
      gold: 'چه انتخاب درخشانی! جعبه طلایی پر از گرم‌ترین آرزوهای سال ۲۰۲۷ هست.',
      silver: 'جعبه نقره‌ای مهتابی! قلب مهربونت می‌دونست کجا رو انتخاب کنه.',
      ice: 'جعبه یخی شفق قطبی! رازهای درخشان زمستان داخلش چشمک می‌زنن.',
    },
    boxLocked: [
      'اوه! این یکی یخ زده و قفل شده. فردا برگرد یا از یک دوست بخواه برات جعبه بفرسته!',
      'فعلاً مهروموم شده عزیزم، تا جادوی انتخاب اولت دست‌نخورده بمونه.',
    ],
    shaking: [
      'اوهوم... صدای زنگوله و کمی هم خنده از توش میاد! حدس می‌زنم خیلی خوشحالت کنه.',
      'داره می‌درخشه! انگار یک خاطره قشنگ برای سال ۲۰۲۷ توی جعبه می‌چرخه.',
      'تکونش بده، صدای جادویی شبیه بارش برف اول شب یلدا میده!',
    ],
    tap1: 'آفرین! روبان ابریشمی باز شد. یه ضربه دیگه بزن تا نور درونش بیشتر بشه!',
    tap2: 'اوه چقدر هیجان‌انگیز! درِ جعبه داره می‌لرزه. یک ضربه آخر مونده!',
    tap3: 'صبر کن! قبل از باز شدن نهایی، باید تست رسمی بچه خوب بودن رو بدی!',
    scannerHold: 'انگشتت رو آروم ۲ ثانیه روی اسکنر نگه دار تا ستاره‌ها حساب کتاب کنن.',
    scannerDone: 'هوهوهو! نتیجه اومد! آماده‌ای برای ترکیدن جادو؟',
    hatClicks: [
      'هوهو! کلاهم قلقلکم اومد! مواظب منگوله‌ش باش!',
      'ای کلک! داری دنبال رازهای کلاه بابانوئل می‌گردی؟',
      'هوهوهو! راز طلایی کشف شد! حالت ویژه VIP برات فعال شد!',
    ],
    clickLines: [
      'هوهوهو! اگه به من بزنی ستاره می‌باره! امسال خیلی مهربون بودی!',
      'یه راز بهت بگم؟ اسم تو توی لیست ویژه طلایی ۲۰۲۷ هایلایت شده!',
      'هوهو! دلم می‌خواد یه فنجون شکلات داغ با مارشمالو برات بفرستم!',
      'هر وقت خسته شدی برگرد اینجا، برف و لبخند همیشه به راهه!',
      'گوزن‌هام از اون بالا سلام می‌رسونن — گفتن امروز خیلی خوش‌شانسی!',
      'امسال یه خبر خوش ناگهانی مثل برف بی‌صدا می‌شینه روی شونه‌هات!',
    ],
    cardReveal: 'تبریک میگم! کارت کلکسیونی سال ۲۰۲۷ آماده است. اسمت رو روش حکاکی کن!',
    shareCopied: 'لینک جادویی کپی شد! حالا می‌تونی دل یک دوست رو امشب شاد کنی.',
  },
  iranian: {
    id: 'iranian',
    shortLabel: 'ایرانی',
    title: 'بابانوئل ایرانی',
    badgeText: 'حال‌وهوای یلدا و چای داغ',
    accent: '#D90429',
    greetings: [
      'به به سلام! قدمت روی چشم! یک استکان چای نبات ریختم، بشین یکی از این جعبه‌ها رو بردار.',
      'شب زمستونیت بخیر رفیق! از یلدا تا کریسمس همین‌جام. بی تعارف دست ببر سمت جعبه دلخواهت!',
    ],
    friendGreeting: (name) => `به به! «${name}» مرام گذاشته برات یک جعبه جادویی فرستاده! یک شانس اضافه نوش جونت!`,
    boxSelected: {
      gold: 'ایول سلیقه! مثل زعفرون قائنات می‌درخشه این جعبه طلایی!',
      silver: 'جعبه نقره‌ای رو ورداشتی که شبیه برف توچال زیر ماه برق می‌زنه. مبارکت باشه!',
      ice: 'به به جعبه یخی! خنک و باکلاس مثل هندونه شب یلدا!',
    },
    boxLocked: [
      'داداش/آبجی این یکی قفل یخی خورده! بی‌تعارف نمیشه دوتاشو ورداشت، فردا دوباره سر بزن!',
      'این جعبه ماله فرداست، بذار آجیل و شیرینی امشب هضم بشه!',
    ],
    shaking: [
      'آها! صداش شبیه تلق‌تلق نعلبکی توی سینی چای‌خوره‌ست! حتماً خبرهای خوشیه!',
      'بذار گوش بدم... اوه! بوی دارچین و پسته و شانس سال ۲۰۲۷ ازش میاد!',
      'هر چی توشه سبکه ولی قیمتش به دل‌خوشیش می‌ارزه! نکنه فال حافظ باشه؟',
    ],
    tap1: 'باریکلا! گره روبان باز شد مثل گره کارهای ۲۰۲۶ که کم‌کم وا میشه!',
    tap2: 'یا خدا داره می‌ترکه! عین زودپز ننه جون می‌لرزه! یک تق دیگه بزن!',
    tap3: 'وایستا ببینم! قبلش بذار اثر انگشتتو بزنیم ببینیم چقدر چشم‌و‌گوش‌بسته بودی امسال!',
    scannerHold: 'دستت رو ۲ ثانیه سفت بذار اینجا، نترس قبض برق نمیاد برات!',
    scannerDone: 'اوف! همه چی رو شد! بزن بریم ببینیم قسمتت چیه!',
    hatClicks: [
      'هی رفیق! کلاهمو کج نکن، تازه اتو کشیدم!',
      'نکنه می‌خوای زیر کلاهم انار قایم کنی؟ یکم دیگه بزنی رازم لو میره ها!',
      'دمت گرم مچمو گرفتی! کلید VIP طلایی رو برات رو کردم، نوش جونت!',
    ],
    clickLines: [
      'آخیش! بزن روش که چای تازه‌دم نبات‌دارمون سرد نشه رفیق!',
      'یلدا باشه یا کریسمس، دلت که خوش باشه هر شب عیده!',
      'بین خودمون بمونه: پسته و انار امسالت از همه خندون‌تره!',
      'اینقدر که تو باحالی، خودِ گوزن‌هام هم حاضر شدن بیان خواستگاری!',
      'سال ۲۰۲۷ قراره با یه سورپرایز زعفرونی و شیرین شروع شه برات!',
      'تعارف نکن رفیق، یه دکمه بزن تا واست یه جعبه پر از شانس وا کنم!',
    ],
    cardReveal: 'ماشالله چه کارتی درومد! اسمت رو بزن تا با آب طلا حکش کنم، بذار استوری کیف کنن!',
    shareCopied: 'لینک کپی شد! بزن توی گروه فامیل و رفقا تا اونا هم شانشونو امتحان کنن!',
  },
  grumpy: {
    id: 'grumpy',
    shortLabel: 'خسته',
    title: 'بابانوئل خسته',
    badgeText: 'پستچی کم‌خواب قطب شمال',
    accent: '#94A3B8',
    greetings: [
      'آه... سلام. ۸ میلیارد بسته کادو پیچیدم و کمرم دیگه طاقت نداره. سریع‌تر یکی رو بردار بذار برم بخوابم.',
      'بازم کریسمس اومد و خواب من پرید. حداقل تو آدم خوبی باش و بدون تعلل یک جعبه انتخاب کن.',
    ],
    friendGreeting: (name) => `خسته نباشم... «${name}» کارمو بیشتر کرد و برات جعبه فرستاد! باشه بابا، یه شانس اضافه هم گرفتی.`,
    boxSelected: {
      gold: 'طلایی؟ باشه، خوبه حداقل رنگش منو بیدار نگه می‌داره.',
      silver: 'نقره‌ای... لااقل برقش چشممو کمتر می‌زنه. زودتر بازش کن.',
      ice: 'یخی؟ دقیقاً همون‌طوری که حوصله‌م بعد از ۱۲ ساعت سورتمه‌رونی یخ زده.',
    },
    boxLocked: [
      'دست نزن به اون! دوتا دیگه قفله! نمی‌تونی همه چی رو یکجا برداری، فردا برگرد.',
      'اگه اونم باز کنم باید تا صبح اضافه کاری کنم. فعلاً قفله!',
    ],
    shaking: [
      'تکونش نده سرم گیج رفت... اَه، صداش شبیه پیچ و مهره لقِ سورتمه منه!',
      'هر چی توشه امیدوارم قرص کمردرد نباشه چون خودم لازم دارم. حس می‌کنم چیز قشنگیه.',
      'باشه فهمیدیم صدا میده! حالا کمتر تکونش بده قبل اینکه گوزن‌ها بیدار شن.',
    ],
    tap1: 'خب... روبانش باز شد. خدا کنه چسب نواری پنج‌لایه‌ش رو هم بتونی باز کنی.',
    tap2: 'آروم‌تر! کل قطب شمال لرزید. دیگه یک ضربه مونده و بعدش من می‌رم چرت بزنم.',
    tap3: 'نه خیر! قانون اداره پست قطب شماله: اول اسکن اثر انگشت، بعد هدیه!',
    scannerHold: 'انگشتت رو ۲ ثانیه اینجا نگه دار. قول میدم سیستم سریع‌تر از خط مترو کار کنه.',
    scannerDone: 'بالاخره! بیا ببینیم پرونده امسال‌ت چه شکلیه.',
    hatClicks: [
      'آی! به کلاهم دست نزن، بزور روی سرم بنده!',
      'باز که زدی به کلاهم! اگه یه بار دیگه بزنی قول میدم پشیمونت نکنم... شایدم بکنم!',
      'باشه باشه تسلیم! تو زرنگ‌تر از گوزن‌های منی. حالت VIP طلایی باز شد، راضی شدی؟',
    ],
    clickLines: [
      'آه... چیه؟ مگه نمی‌بینی دارم با آخرین ذره‌های قهوه‌م زنده می‌مونم؟',
      'زدی به من که بیدار شم؟ باشه قبول... لبخندت یکم خستگیمو در کرد.',
      'امشب قول میدم هیچ جعبه‌ای رو اشتباهی تحویل همسایه‌تون ندم!',
      'از وقتی تو اومدی اینجا، کمرم ۵ درصد کمتر درد می‌کنه — معجزه‌ست!',
      'اینقدر که کلیک می‌کنی، رفقای اداره‌پست قطب شمال باید استخدامت کنن!',
      'یه اعتراف: با اینکه قیافه‌م خسته‌ست، ولی هنوز کادوی تو رو با عشق پیچیدم!',
    ],
    cardReveal: 'خب اینم از کارت هدیه‌ت. اسمتو بنویس و دانلودش کن، خداییش خوشگل شد!',
    shareCopied: 'لینک کپی شد. حالا برو یکی دیگه رو بفرست سر وقتم تا بیکار نمونم!',
  },
};

export interface BoxConfig {
  id: BoxThemeId;
  name: string;
  subtitle: string;
  bodyGradient: [string, string, string];
  lidGradient: [string, string];
  ribbonGradient: [string, string, string];
  glowColor: string;
  accentHex: string;
}

export const GIFT_BOXES: Record<BoxThemeId, BoxConfig> = {
  gold: {
    id: 'gold',
    name: 'صندوق سلطنتی طلایی',
    subtitle: 'آزمون شیطنت و کارت طلایی',
    bodyGradient: ['#9E6300', '#D99400', '#6E4200'],
    lidGradient: ['#FFD166', '#C98500'],
    ribbonGradient: ['#9E001C', '#E01E37', '#7A0016'],
    glowColor: 'rgba(255, 183, 3, 0.65)',
    accentHex: '#FFB703',
  },
  silver: {
    id: 'silver',
    name: 'جعبه استوانه‌ای نقره‌ای',
    subtitle: 'ماه و ستاره شب تولد (ناسا)',
    bodyGradient: ['#475569', '#94A3B8', '#334155'],
    lidGradient: ['#E2E8F0', '#64748B'],
    ribbonGradient: ['#065F46', '#10B981', '#064E3B'],
    glowColor: 'rgba(226, 232, 240, 0.55)',
    accentHex: '#E2E8F0',
  },
  ice: {
    id: 'ice',
    name: 'بلور شش‌ضلعی یخی',
    subtitle: 'فال کریستالی و گوی آرزو',
    bodyGradient: ['#0C4A6E', '#0284C7', '#082F49'],
    lidGradient: ['#BAE6FD', '#0369A1'],
    ribbonGradient: ['#B45309', '#FFB703', '#92400E'],
    glowColor: 'rgba(56, 189, 248, 0.62)',
    accentHex: '#38BDF8',
  },
};

export interface NaughtyNiceResult {
  nicePercent: number;
  naughtyPercent: number;
  verdictLabel: string;
  reason: string;
}

export const NAUGHTY_NICE_POOL: NaughtyNiceResult[] = [
  {
    nicePercent: 93,
    naughtyPercent: 7,
    verdictLabel: 'تقریباً فرشته!',
    reason: 'دیشب آخرین تکه کیک یخچال رو یواشکی خوردی و انداختی گردن بقیه!',
  },
  {
    nicePercent: 88,
    naughtyPercent: 12,
    verdictLabel: 'خوش‌قلب اما بازیگوش',
    reason: 'چهل‌بار گفتی «از شنبه رژیم و ورزش شروع می‌کنم» ولی هنوز شنبه نرسیده!',
  },
  {
    nicePercent: 79,
    naughtyPercent: 21,
    verdictLabel: 'بچه خوب با چاشنی شیطنت',
    reason: 'وقتی توی پیام نوشتی «تو راهم الان می‌رسم»، هنوز زیر پتو بودی!',
  },
  {
    nicePercent: 96,
    naughtyPercent: 4,
    verdictLabel: 'افتخار قطب شمال',
    reason: 'اون ۴ درصد فقط به خاطر ۳۷ تبِ باز توی مرورگرت هست که می‌ترسی ببندیشون!',
  },
  {
    nicePercent: 84,
    naughtyPercent: 16,
    verdictLabel: 'دوست‌داشتنی و باحال',
    reason: 'زنگ آلارم گوشی رو روی ۶ صبح گذاشتی ولی همیشه ساعت ۸:۴۰ بیدار شدی!',
  },
  {
    nicePercent: 91,
    naughtyPercent: 9,
    verdictLabel: 'مهربون با مجوز شیطنت',
    reason: 'اسکرین‌شات پیام‌ها رو برای مشورت فرستادی و قسم خوردی فقط یک نفر می‌بینه!',
  },
  {
    nicePercent: 72,
    naughtyPercent: 28,
    verdictLabel: 'شیطونِ محبوب بابانوئل',
    reason: 'دیدی یکی دستش بنده ولی بازم از یخچال یه چیپس اضافه برداشتی!',
  },
  {
    nicePercent: 98,
    naughtyPercent: 2,
    verdictLabel: 'الگوی رسمی سال ۲۰۲۷',
    reason: 'فقط اون ۲ درصد به خاطر اینه که دکمه «بعداً می‌بینم» رو صدبار زدی!',
  },
  {
    nicePercent: 86,
    naughtyPercent: 14,
    verdictLabel: 'شیرین‌زبان و پرشیطنت',
    reason: 'گفتی «فقط یه قسمت دیگه سریال می‌بینم» و ساعت ۴ صبح خورشید طلوع کرد!',
  },
  {
    nicePercent: 95,
    naughtyPercent: 5,
    verdictLabel: 'ستاره خوش‌قلب قطب شمال',
    reason: 'اون ۵ درصد فقط به خاطر باز کردن در یخچال برای دهمین بار بدون هدفه!',
  },
  {
    nicePercent: 64,
    naughtyPercent: 36,
    verdictLabel: 'رئیس بخش شیطنت‌های نصفه‌شب',
    reason: 'ساعت ۳ صبح رفتی سراغ چیپس و ماست و هنوزم قسم می‌خوری «صدای گربه بود»!',
  },
  {
    nicePercent: 58,
    naughtyPercent: 42,
    verdictLabel: 'قهرمان بلامنازع بازیگوشی!',
    reason: 'گفتی «گوشی رو گذاشتم کنار بخوابم»، ولی تا ۵ صبح داشتی ریلز می‌دیدی!',
  },
  {
    nicePercent: 76,
    naughtyPercent: 24,
    verdictLabel: 'شیطونِ کاربلد و دوست‌داشتنی',
    reason: 'پیام رو خوندی و از قصد جواب ندادی که «به موقعش پیام بدم» و ۳ روز گذشت!',
  },
  {
    nicePercent: 69,
    naughtyPercent: 31,
    verdictLabel: 'بازیگوشِ شیرین‌زبان ۲۰۲۷',
    reason: 'آخرین دونه پسته درشت ظرف رو برداشتی و پوستش رو گذاشتی قاطی بقیه!',
  },
  {
    nicePercent: 82,
    naughtyPercent: 18,
    verdictLabel: 'خوش‌خنده با سابقه تقلب کوچک',
    reason: 'نوشتی «منم الان تو جلسه مهمم» ولی دقیقاً وسط چرت بعدازظهر بودی!',
  },
  {
    nicePercent: 73,
    naughtyPercent: 27,
    verdictLabel: 'ماجراجوی شیطنت‌های بی‌خطر',
    reason: 'صدبار دکمه Snooze آلارم رو زدی تا رکورد جهانی خواب صبحگاهی رو بشکنی!',
  },
  {
    nicePercent: 61,
    naughtyPercent: 39,
    verdictLabel: 'مظنون شماره یک یخچال!',
    reason: 'یه قاشق از نوتلا یا حلوا برداشتی و با هنر تمام صافش کردی کسی نفهمه!',
  },
];

export interface GiftCardData {
  id: string;
  rarity: RarityId;
  rarityLabel: string;
  title: string;
  fortune: string;
  luckyItem: string;
  luckyMonth: string;
  emblem: EmblemId;
  serialCode: string;
}

const RAW_CARDS: Omit<GiftCardData, 'serialCode'>[] = [
  {
    id: 'hot-cocoa-keeper',
    rarity: 'common',
    rarityLabel: 'معمولی',
    title: 'نگهبان رسمی شکلات داغ و پتو در زمستان ۲۰۲۷',
    fortune: 'در روزهای سرد ابتدای سال ۲۰۲۷، یک خبر خوش از جایی که اصلاً انتظار نداری دلت را گرم می‌کند و یک قرار ساده به بهترین خاطره ماهت تبدیل می‌شود.',
    luckyItem: 'لیوان سرامیکی گرم',
    luckyMonth: 'بهمن',
    emblem: 'cocoa',
  },
  {
    id: 'midnight-lantern',
    rarity: 'common',
    rarityLabel: 'معمولی',
    title: 'فرماندار لبخندهای بی‌دلیل و پیاده‌روی شبانه',
    fortune: 'سال ۲۰۲۷ به تو یاد می‌دهد که کم‌تلاش‌تر، اما هوشمندتر پیش بروی. یک تصمیم کوچک در بهار، آرامشی می‌آورد که مدت‌ها دنبالش بودی.',
    luckyItem: 'شال‌گردن پشمی',
    luckyMonth: 'اردیبهشت',
    emblem: 'lantern',
  },
  {
    id: 'pomegranate-spark',
    rarity: 'rare',
    rarityLabel: 'کمیاب',
    title: 'سفیر انار و خوش‌شانسی از یلدا تا کریسمس',
    fortune: 'در سال ۲۰۲۷ گره‌ای که ماه‌ها در فکرت بود با یک گفتگوی صمیمی باز می‌شود. سه موقعیت طلایی پیش رویت است که یکی از آن‌ها زندگی کاری‌ات را متحول می‌کند.',
    luckyItem: 'دانه انار یاقوتی',
    luckyMonth: 'مهر',
    emblem: 'pomegranate',
  },
  {
    id: 'aurora-compass',
    rarity: 'rare',
    rarityLabel: 'کمیاب',
    title: 'قطب‌نمای طلایی مسیرهای غیرمنتظره',
    fortune: 'یک سفر ناگهانی یا تغییر محیط در نیمه اول ۲۰۲۷ چشم‌انداز تازه‌ای برایت می‌سازد. به شهودت اعتماد کن؛ امسال جاده تو از همیشه روشن‌تر است.',
    luckyItem: 'بلیت دقیقه نود',
    luckyMonth: 'تیر',
    emblem: 'compass',
  },
  {
    id: 'golden-ticket',
    rarity: 'rare',
    rarityLabel: 'کمیاب',
    title: 'دارنده بلیت VIP آرزوهای به تأخیر افتاده',
    fortune: 'تمام کارهایی که سال گذشته هی به هفته بعد موکول کردی، در فصل اول ۲۰۲۷ با سرعتی باورنکردنی به ثمر می‌نشینند و به خودت افتخار می‌کنی.',
    luckyItem: 'ساعت رومیزی قدیمی',
    luckyMonth: 'آذر',
    emblem: 'ticket',
  },
  {
    id: 'imperial-star',
    rarity: 'legendary',
    rarityLabel: 'افسانه‌ای',
    title: 'پادشاه بلامنازع شانس و درخشش در سال ۲۰۲۷',
    fortune: 'ستاره‌های قطبی به ندرت این‌گونه در یک راستا می‌ایستند! سال ۲۰۲۷ سال درخشش بی‌رقیب، رشد مالی چشمگیر و لبخندهایی است که از ته دل برمی‌خیزند.',
    luckyItem: 'سکه طلایی یادگاری',
    luckyMonth: 'اسفند',
    emblem: 'crown',
  },
  {
    id: 'north-star-architect',
    rarity: 'legendary',
    rarityLabel: 'افسانه‌ای',
    title: 'معمار معجزه‌های بزرگ سال ۲۰۲۷',
    fortune: 'آرزویی که شب‌ها بی‌صدا به آن فکر می‌کردی، در میانه سال ۲۰۲۷ واقعی‌تر از همیشه روی میزت قرار می‌گیرد. آمادگی پذیرایی از یک فصل شاهانه را داشته باش.',
    luckyItem: 'قلم فلزی امضادار',
    luckyMonth: 'فروردین',
    emblem: 'star',
  },
  {
    id: 'golden-hourglass',
    rarity: 'legendary',
    rarityLabel: 'افسانه‌ای',
    title: 'دارنده ساعت شنی لحظه‌های طلایی',
    fortune: 'انرژی و وقتت در ۲۰۲۷ دقیقاً به همان سمتی می‌رود که بیشترین بازده و عشق را دارد. یک آشنایی ارزشمند یا شراکت رویایی، ورق را به نفع تو برمی‌گرداند.',
    luckyItem: 'کلید برنجی',
    luckyMonth: 'شهریور',
    emblem: 'hourglass',
  },
  {
    id: 'silver-moon-key',
    rarity: 'legendary',
    rarityLabel: 'افسانه‌ای',
    title: 'نگهبان کلید مهتاب و سفرهای رویایی ۲۰۲۷',
    fortune: 'امسال یک مسیر سبز و پرآرامش جلوی پایت باز می‌شود؛ دوستی‌های عمیق، سفرهای فراموش‌نشدنی و یک شب مهتابی که تا آخر عمر یادت می‌ماند!',
    luckyItem: 'قطب‌نمای نقره‌ای',
    luckyMonth: 'خرداد',
    emblem: 'compass',
  },
];

export function pickRandomNaughtyNice(): NaughtyNiceResult {
  return NAUGHTY_NICE_POOL[Math.floor(Math.random() * NAUGHTY_NICE_POOL.length)];
}

// 100% EXCLUSIVE non-overlapping reward pools — every box hides genuinely different gifts!
const BOX_CARD_POOLS: Record<BoxThemeId, string[]> = {
  gold: ['imperial-star', 'golden-hourglass', 'golden-ticket'],
  silver: ['aurora-compass', 'midnight-lantern', 'silver-moon-key'],
  ice: ['pomegranate-spark', 'hot-cocoa-keeper', 'north-star-architect'],
};

export function pickRandomGiftCard(isVip: boolean, boxTheme: BoxThemeId): GiftCardData {
  const allowedIds = BOX_CARD_POOLS[boxTheme] ?? [];
  const themedPool = RAW_CARDS.filter((c) => allowedIds.includes(c.id));
  const candidatePool = themedPool.length > 0 ? themedPool : RAW_CARDS;

  const roll = Math.random();
  let chosen: Omit<GiftCardData, 'serialCode'>;
  if (isVip) {
    const leg = candidatePool.filter((c) => c.rarity === 'legendary');
    const rare = candidatePool.filter((c) => c.rarity === 'rare');
    const pickFrom = leg.length > 0 && roll < 0.72 ? leg : rare.length > 0 ? rare : candidatePool;
    chosen = pickFrom[Math.floor(Math.random() * pickFrom.length)] || candidatePool[0];
  } else {
    chosen = candidatePool[Math.floor(Math.random() * candidatePool.length)] || RAW_CARDS[0];
  }

  const prefix = boxTheme === 'gold' ? 'GLD' : boxTheme === 'silver' ? 'SLV' : 'ICE';
  const randomNum = 1000 + Math.floor(Math.random() * 8999);
  return {
    ...chosen,
    serialCode: `${prefix}-${toPersianDigits(randomNum)}`,
  };
}

export const RARITY_STYLES: Record<
  RarityId,
  {
    label: string;
    border: string;
    bg: string;
    badgeColor: string;
    glow: string;
    accentHex: string;
    secondaryHex: string;
  }
> = {
  common: {
    label: 'معمولی',
    border: 'rgba(148, 163, 184, 0.55)',
    bg: 'linear-gradient(155deg, rgba(17, 34, 42, 0.96), rgba(9, 19, 24, 0.98))',
    badgeColor: '#CBD5E1',
    glow: 'rgba(148, 163, 184, 0.28)',
    accentHex: '#CBD5E1',
    secondaryHex: '#64748B',
  },
  rare: {
    label: 'کمیاب',
    border: 'rgba(56, 189, 248, 0.75)',
    bg: 'linear-gradient(155deg, rgba(10, 32, 54, 0.96), rgba(11, 29, 34, 0.98))',
    badgeColor: '#7DD3FC',
    glow: 'rgba(56, 189, 248, 0.38)',
    accentHex: '#38BDF8',
    secondaryHex: '#10B981',
  },
  legendary: {
    label: 'افسانه‌ای',
    border: 'rgba(255, 183, 3, 0.9)',
    bg: 'linear-gradient(155deg, rgba(46, 28, 8, 0.96), rgba(20, 14, 18, 0.98))',
    badgeColor: '#FFE082',
    glow: 'rgba(255, 183, 3, 0.52)',
    accentHex: '#FFB703',
    secondaryHex: '#D90429',
  },
};
