// Bilingual dictionary. Every UI string lives here; tests enforce fa/en parity.
export const STRINGS = {
  en: {
    appName: 'Pastel Journal', tagline: 'Your cozy 3D bullet journal & library',
    library: 'Library', planner: 'Planner', trackers: 'Trackers', studio: 'Cover Studio', settings: 'Settings',
    searchPlaceholder: 'Search books and pages…', searchResults: 'Search results', noResults: 'Nothing found.',
    newBook: 'New book', bookTitle: 'Book title', untitled: 'Untitled', collection: 'Collection',
    allCollections: 'All collections', newCollection: 'New collection', collectionName: 'Collection name',
    open: 'Open', rename: 'Rename', delete: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close',
    saved: 'Saved', autosaved: 'All changes saved', pages: 'pages', page: 'Page', addPage: 'Add page',
    deletePage: 'Delete page', pageTitle: 'Page title', writeHere: 'Write something lovely…',
    addEntry: 'Add entry', entryPlaceholder: 'New bullet…', task: 'Task', event: 'Event', note: 'Note',
    stickers: 'Stickers', tapStickerHint: 'Tap a sticker to add it, then drag it around.',
    bigger: 'Bigger', smaller: 'Smaller', rotate: 'Rotate', remove: 'Remove',
    prevPage: 'Previous page', nextPage: 'Next page', backToShelf: 'Back to shelf',
    daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', today: 'Today',
    plannerPlaceholder: 'Plan something…', noPlans: 'Nothing planned yet.',
    habits: 'Habits', mood: 'Mood', addHabit: 'Add habit', habitPlaceholder: 'e.g. Read 10 pages',
    streak: 'day streak', howMood: 'How do you feel today?', moodHistory: 'Last 14 days',
    moodAwful: 'Awful', moodLow: 'Low', moodOkay: 'Okay', moodGood: 'Good', moodGreat: 'Great',
    coverColor: 'Cover color', pattern: 'Pattern', patternNone: 'Plain', patternDots: 'Dots',
    patternStars: 'Stars', patternWaves: 'Waves', patternGrid: 'Grid',
    coverText: 'Cover text', addText: 'Add text layer', applyCover: 'Cover saved to book',
    selectBook: 'Choose a book to design', dragHint: 'Drag layers to arrange them. Tap a layer to edit it.',
    language: 'Language', persian: 'Persian (فارسی)', english: 'English',
    theme: 'Pastel theme', themeRose: 'Rose', themeMint: 'Mint', themeSky: 'Sky', themeLavender: 'Lavender',
    data: 'Your data', exportData: 'Export backup (JSON)', importData: 'Import backup',
    resetData: 'Reset everything', resetConfirm: 'Delete all books, pages and trackers?',
    importOk: 'Backup imported.', importFail: 'That file could not be imported.',
    welcomeTitle: 'Welcome to Pastel Journal', welcomeBody: 'Pick a book from the 3D shelf, open its cover, plan your days, track habits and moods, and decorate everything with stickers.',
    start: 'Start journaling', chooseLanguage: 'Choose your language',
    confirmDeleteBook: 'Delete this book and all its pages?',
    confirmDeletePage: 'Delete this page?',
    shelfHint: 'Tap a book to pick it up and open it.',
    entriesCount: 'entries', doneCount: 'done',
    weekOf: 'Week of', version: 'Version',
    about: 'A bilingual pastel 3D bullet journal. Works offline; your data stays on this device.',
    seedBook1: 'Morning Pages', seedBook2: 'Dream Journal', seedBook3: 'Study Notes',
    seedBook4: 'Travel Memories', seedBook5: 'Gratitude', seedBook6: 'Ideas & Sketches',
    seedCol1: 'Personal', seedCol2: 'Study', seedCol3: 'Memories',
    seedPage1: 'A gentle start', seedEntry1: 'Write three morning lines',
    seedEntry2: 'Drink a glass of water', seedEntry3: 'A small thing that made me smile',
    seedHabit1: 'Read 10 pages', seedHabit2: 'Walk outside', seedHabit3: 'No phone before bed',
  },
  fa: {
    appName: 'دفتر پاستلی', tagline: 'بولت‌ژورنال و کتابخانه‌ی سه‌بعدی دنج شما',
    library: 'کتابخانه', planner: 'برنامه‌ریز', trackers: 'ردیاب‌ها', studio: 'استودیوی جلد', settings: 'تنظیمات',
    searchPlaceholder: 'جست‌وجو در کتاب‌ها و صفحه‌ها…', searchResults: 'نتیجه‌های جست‌وجو', noResults: 'چیزی پیدا نشد.',
    newBook: 'کتاب جدید', bookTitle: 'عنوان کتاب', untitled: 'بدون عنوان', collection: 'مجموعه',
    allCollections: 'همه‌ی مجموعه‌ها', newCollection: 'مجموعه‌ی جدید', collectionName: 'نام مجموعه',
    open: 'باز کردن', rename: 'تغییر نام', delete: 'حذف', save: 'ذخیره', cancel: 'لغو', close: 'بستن',
    saved: 'ذخیره شد', autosaved: 'همه‌ی تغییرها ذخیره شد', pages: 'صفحه', page: 'صفحه', addPage: 'افزودن صفحه',
    deletePage: 'حذف صفحه', pageTitle: 'عنوان صفحه', writeHere: 'یه چیز قشنگ بنویس…',
    addEntry: 'افزودن مورد', entryPlaceholder: 'مورد جدید…', task: 'کار', event: 'رویداد', note: 'یادداشت',
    stickers: 'برچسب‌ها', tapStickerHint: 'روی یه برچسب بزن تا اضافه بشه، بعد بکش و جابه‌جاش کن.',
    bigger: 'بزرگ‌تر', smaller: 'کوچک‌تر', rotate: 'چرخش', remove: 'برداشتن',
    prevPage: 'صفحه‌ی قبلی', nextPage: 'صفحه‌ی بعدی', backToShelf: 'برگشت به قفسه',
    daily: 'روزانه', weekly: 'هفتگی', monthly: 'ماهانه', today: 'امروز',
    plannerPlaceholder: 'یه برنامه بنویس…', noPlans: 'هنوز برنامه‌ای نیست.',
    habits: 'عادت‌ها', mood: 'حال‌وهوا', addHabit: 'افزودن عادت', habitPlaceholder: 'مثلاً ۱۰ صفحه کتاب بخونم',
    streak: 'روز پیاپی', howMood: 'امروز حالت چطوره؟', moodHistory: '۱۴ روز گذشته',
    moodAwful: 'خیلی بد', moodLow: 'کم‌انرژی', moodOkay: 'معمولی', moodGood: 'خوب', moodGreat: 'عالی',
    coverColor: 'رنگ جلد', pattern: 'نقش', patternNone: 'ساده', patternDots: 'خال‌خالی',
    patternStars: 'ستاره‌ای', patternWaves: 'موج‌دار', patternGrid: 'چهارخانه',
    coverText: 'متن روی جلد', addText: 'افزودن لایه‌ی متن', applyCover: 'جلد روی کتاب ذخیره شد',
    selectBook: 'کتابی رو برای طراحی انتخاب کن', dragHint: 'لایه‌ها رو بکش و بچین. برای ویرایش روی لایه بزن.',
    language: 'زبان', persian: 'فارسی', english: 'English (انگلیسی)',
    theme: 'تم پاستلی', themeRose: 'صورتی', themeMint: 'نعنایی', themeSky: 'آسمانی', themeLavender: 'یاسی',
    data: 'داده‌های شما', exportData: 'خروجی پشتیبان (JSON)', importData: 'وارد کردن پشتیبان',
    resetData: 'پاک کردن همه‌چیز', resetConfirm: 'همه‌ی کتاب‌ها، صفحه‌ها و ردیاب‌ها پاک بشن؟',
    importOk: 'پشتیبان وارد شد.', importFail: 'این فایل قابل وارد کردن نبود.',
    welcomeTitle: 'به دفتر پاستلی خوش اومدی', welcomeBody: 'یه کتاب از قفسه‌ی سه‌بعدی بردار، جلدش رو باز کن، روزهات رو برنامه‌ریزی کن، عادت‌ها و حالت رو دنبال کن و همه‌چیز رو با برچسب تزئین کن.',
    start: 'شروع نوشتن', chooseLanguage: 'زبان رو انتخاب کن',
    confirmDeleteBook: 'این کتاب و همه‌ی صفحه‌هاش حذف بشه؟',
    confirmDeletePage: 'این صفحه حذف بشه؟',
    shelfHint: 'روی یه کتاب بزن تا برش داری و بازش کنی.',
    entriesCount: 'مورد', doneCount: 'انجام‌شده',
    weekOf: 'هفته‌ی', version: 'نسخه',
    about: 'یه بولت‌ژورنال پاستلی سه‌بعدی دوزبانه. آفلاین کار می‌کنه و داده‌هات روی همین دستگاه می‌مونن.',
    seedBook1: 'صفحه‌های صبحگاهی', seedBook2: 'دفتر خواب‌ها', seedBook3: 'یادداشت‌های درسی',
    seedBook4: 'خاطره‌های سفر', seedBook5: 'شکرگزاری', seedBook6: 'ایده‌ها و طرح‌ها',
    seedCol1: 'شخصی', seedCol2: 'درس', seedCol3: 'خاطره‌ها',
    seedPage1: 'یه شروع آروم', seedEntry1: 'سه خط صبحگاهی بنویسم',
    seedEntry2: 'یه لیوان آب بخورم', seedEntry3: 'یه چیز کوچیک که لبخند به لبم آورد',
    seedHabit1: '۱۰ صفحه کتاب بخونم', seedHabit2: 'بیرون قدم بزنم', seedHabit3: 'قبل خواب گوشی رو کنار بذارم',
  },
};

export const LANGS = ['fa', 'en'];
export const dirFor = (lang) => (lang === 'fa' ? 'rtl' : 'ltr');
export const localeFor = (lang) => (lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US');

export function t(lang, key) {
  return STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
}
export function fmtNumber(lang, n) {
  return new Intl.NumberFormat(localeFor(lang)).format(n);
}
export function fmtDate(lang, date, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat(localeFor(lang), opts).format(date);
}
export function fmtDayMonth(lang, date) {
  return new Intl.DateTimeFormat(localeFor(lang), { day: 'numeric', month: 'short' }).format(date);
}
