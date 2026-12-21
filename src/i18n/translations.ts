export type AppLanguage = 'ar' | 'en';

export interface Translations {
  // Header & Status
  channelsActive: (count: number) => string;
  confirmedLive: string;
  hybridEpg: string;
  demoEpg: string;
  updatedAt: (time: string) => string;

  // Search & Filters
  searchPlaceholder: string;
  favorites: string;
  tonight: string;
  allCategories: string;
  allChannels: string;
  premieresTitle: string;
  startingSoonTitle: string;
  nextRepeatTitle: string;
  settingsTitle: string;
  languageLabel: string;
  appearanceLabel: string;
  darkMode: string;
  lightMode: string;
  liveOnlyLabel: string;
  liveOnlySub: string;
  checkUpdateBtn: string;
  upToDateMsg: string;
  newUpdateAvailable: (ver: string) => string;
  dualReminderBtn: string;
  liveNow: string;
  upNextLabel: string;
  noSourceAvailable: string;
  noSourceSub: string;
  startsAt: (time: string) => string;
  endsAt: (time: string) => string;
  startsNow: string;

  // Days
  today: string;
  tomorrow: string;
  dayAfterTomorrow: string;

  // Tabs
  tabNow: string;
  tabTimeline: string;
  tabCategories: string;
  tabReminders: string;

  // Timeline
  hours24: string;
  jumpToNow: string;
  nowShort: string;
  premiereShort: string;

  // Categories Tab & Modal
  customizeCategoriesTitle: string;
  customizeCategoriesSub: string;
  categoryModalTitle: string;
  categoryModalSub: string;
  saveAndApply: string;
  channelCount: (count: number) => string;
  enabled: string;
  hidden: string;
  openCategoryTimeline: (catName: string) => string;
  keepOneCategoryAlert: string;

  // Detail Modal
  premiereBadge: string;
  repeatBadge: string;
  minutesUnit: string;
  showtimeLabel: string;
  synopsisTitle: string;
  castAndDirectorTitle: string;
  directorLabel: string;
  castLabel: string;
  addToWatchlist: string;
  inWatchlist: string;
  reminderActiveText: (mins: number, suffix: string) => string;
  addedToCalendarSuffix: string;
  exportedIcsSuffix: string;
  cancelReminderBtn: string;
  webSaveAndIcsBtn: string;
  nativeRemindAndCalBtn: (mins: number) => string;
  webSaveOnlyBtn: string;
  nativeRemindOnlyBtn: (mins: number) => string;
  currentlyAiringNote: string;
  endedNote: string;

  // Reminders & Watchlist Tab
  myRemindersSection: string;
  myWatchlistSection: string;
  recentlyViewedSection: string;
  noRemindersTitle: string;
  noRemindersSub: string;
  noWatchlistTitle: string;
  noWatchlistSub: string;
  beforeMins: (mins: number) => string;
  icsFileTag: string;
  inCalendarTag: string;

  // Empty & Alerts
  noMatchesTitle: string;
  noMatchesSub: string;
  alertReminderSet: string;
  alertNotice: string;
  alertCancelledTitle: string;
  alertCancelledMsg: string;
  alertCancelPromptTitle: string;
  alertCancelPromptMsg: (title: string) => string;
  alertRemindPromptTitle: (mins: number) => string;
  alertNo: string;
  alertYesCancel: string;
  alertCancel: string;
  alertWebSave: string;
  alertNotifyOnly: string;
  alertWebSaveIcs: string;
  alertNotifyAndCal: string;

  // Network Taglines
  networkTaglines: Record<string, string>;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  ar: {
    channelsActive: (count) => `${count} قناة`,
    confirmedLive: 'جدول بث مؤكد (Live EPG)',
    hybridEpg: 'دليل هجين (متصل بـ elCinema)',
    demoEpg: 'جدول تجريبي محلي (Demo EPG)',
    updatedAt: (time) => `تحديث ${time}`,

    searchPlaceholder: 'ابحث بالفيلم، الممثل، المخرج، أو القناة...',
    favorites: 'المفضلة',
    tonight: 'سهرة الليلة',
    allCategories: 'كل الفئات',
    allChannels: 'كل القنوات',
    premieresTitle: 'عروض أولى مميزة',
    startingSoonTitle: 'يبدأ خلال 30 دقيقة',
    nextRepeatTitle: 'موعد الإعادة القادمة',
    settingsTitle: 'الإعدادات',
    languageLabel: 'اللغة والاتجاه',
    appearanceLabel: 'المظهر',
    darkMode: 'داكن',
    lightMode: 'فاتح',
    liveOnlyLabel: 'القنوات الحية فقط',
    liveOnlySub: 'إخفاء القنوات التي لا يتوفر لها جدول بث مباشر حالياً',
    checkUpdateBtn: 'فحص التحديثات (V2.0.0)',
    upToDateMsg: 'أنت على أحدث إصدار (V2.0.0) ✅',
    newUpdateAvailable: (ver) => `يتوفر تحديث جديد (${ver}) — اضغط للتحميل`,
    dualReminderBtn: 'تذكير (قبل 15 دقيقة + عند بداية الفيلم)',
    liveNow: 'يُعرض الآن',
    upNextLabel: 'القادم',
    noSourceAvailable: 'لا يوجد مصدر بث مباشر متاح حالياً',
    noSourceSub: 'هذه القناة لا تنشر جدول EPG عام مجاني حتى الآن',
    startsAt: (time) => `يبدأ ${time}`,
    endsAt: (time) => `ينتهي ${time}`,
    startsNow: 'يبدأ الآن',

    today: 'اليوم',
    tomorrow: 'غداً',
    dayAfterTomorrow: 'بعد غد',

    tabNow: 'الآن والقادم',
    tabTimeline: 'Timeline',
    tabCategories: 'الفئات',
    tabReminders: 'قائمتي',

    hours24: '24 ساعة',
    jumpToNow: 'العودة للآن',
    nowShort: '● الآن',
    premiereShort: 'أول',

    customizeCategoriesTitle: 'تخصيص الفئات والقنوات المفضلة',
    customizeCategoriesSub:
      'اضغط على أي قناة لفتح الـ Timeline الخاص بها، أو اضغط مطولاً لتثبيتها في المفضلة.',
    categoryModalTitle: 'اختر الفئات المفضلة',
    categoryModalSub: 'فعّل الفئات التي ترغب بظهورها في الدليل والـ Timeline:',
    saveAndApply: 'حفظ وتطبيق',
    channelCount: (count) => `${count} قناة`,
    enabled: 'مفعّلة',
    hidden: 'مخفية',
    openCategoryTimeline: (catName) => `فتح Timeline فئة ${catName}`,
    keepOneCategoryAlert: 'يجب إبقاء فئة واحدة على الأقل مفعّلة.',

    premiereBadge: 'عرض أول',
    repeatBadge: 'إعادة',
    minutesUnit: 'دقيقة',
    showtimeLabel: 'موعد العرض',
    synopsisTitle: 'قصة العمل',
    castAndDirectorTitle: 'الإخراج والبطولة',
    directorLabel: 'المخرج',
    castLabel: 'النجوم',
    addToWatchlist: 'إضافة لقائمة المشاهدة',
    inWatchlist: 'في قائمة المشاهدة',
    reminderActiveText: (mins, suffix) =>
      `التذكير مفعّل قبل العرض بـ ${mins} دقيقة${suffix}`,
    addedToCalendarSuffix: ' + مضاف للتقويم',
    exportedIcsSuffix: ' + تم تنزيل ملف .ics',
    cancelReminderBtn: 'إلغاء التذكير',
    webSaveAndIcsBtn: 'حفظ تذكير + تنزيل ملف التقويم (.ics)',
    nativeRemindAndCalBtn: (mins) => `تذكير قبل ${mins} د + إضافة للتقويم`,
    webSaveOnlyBtn: 'حفظ في قائمة تذكيراتي فقط',
    nativeRemindOnlyBtn: (mins) => `تذكير إشعار فقط (قبل ${mins} دقيقة)`,
    currentlyAiringNote: 'العرض يبث حالياً على القناة.',
    endedNote: 'انتهى وقت هذا العرض.',

    myRemindersSection: 'تذكيراتي (قبل 15 دقيقة)',
    myWatchlistSection: 'قائمة المشاهدة (Watchlist)',
    recentlyViewedSection: 'شوهد مؤخراً',
    noRemindersTitle: 'لا توجد تذكيرات حالياً',
    noRemindersSub:
      'اضغط على أي فيلم أو برنامج قادم واضبط تذكير قبل العرض بـ 15 دقيقة مع إمكانية إضافته للتقويم.',
    noWatchlistTitle: 'قائمة المشاهدة فارغة',
    noWatchlistSub: 'احفظ الأفلام والبرامج التي تهمك من نافذة التفاصيل للرجوع إليها سريعاً.',
    beforeMins: (mins) => `قبل ${mins} د`,
    icsFileTag: 'ملف .ics',
    inCalendarTag: 'مضاف للتقويم',

    noMatchesTitle: 'لا توجد عروض مطابقة',
    noMatchesSub: 'جرّب تغيير الشبكة أو إلغاء الفلاتر أو البحث بكلمة أخرى.',
    alertReminderSet: 'تم ضبط التذكير',
    alertNotice: 'تنبيه',
    alertCancelledTitle: 'تم الإلغاء',
    alertCancelledMsg: 'تم إلغاء التذكير بنجاح.',
    alertCancelPromptTitle: 'إلغاء التذكير؟',
    alertCancelPromptMsg: (title) => `هل تريد إلغاء التذكير لـ ${title}؟`,
    alertRemindPromptTitle: (mins) => `تذكير قبل ${mins} دقيقة`,
    alertNo: 'لا',
    alertYesCancel: 'نعم، إلغاء',
    alertCancel: 'إلغاء',
    alertWebSave: 'حفظ بالقائمة',
    alertNotifyOnly: 'إشعار فقط',
    alertWebSaveIcs: 'حفظ + تنزيل تقويم (.ics)',
    alertNotifyAndCal: 'إشعار + التقويم',

    networkTaglines: {
      all: 'دليل البث المباشر — أفلام • أطفال • وثائقيات',
      bein: 'beIN Movies 1–4 • Star Movies • Star Action',
      osn: 'أقوى أفلام هوليوود (OSN Movies + TCM)',
      mbc: 'MBC 2 للأفلام و MBC 3 للأطفال',
      mix: 'Mix Movies • Mix One • Mix Hollywood • 5 Movies',
      kids: 'Spacetoon • MBC 3 • Cartoon Network • Jeem • Cartoonito • Baraem • 5 Kids',
      docs: 'National Geographic • Al Jazeera Doc • Discovery',
    },
  },
  en: {
    channelsActive: (count) => `${count} Channels`,
    confirmedLive: 'Confirmed Live EPG',
    hybridEpg: 'Hybrid Guide (elCinema Linked)',
    demoEpg: 'Local Demo Schedule (Offline EPG)',
    updatedAt: (time) => `Updated ${time}`,

    searchPlaceholder: 'Search movie, actor, director, or channel...',
    favorites: 'Favorites',
    tonight: 'Tonight',
    allCategories: 'All Categories',
    allChannels: 'All Channels',
    premieresTitle: 'Featured Premieres',
    startingSoonTitle: 'Starting Soon (< 30m)',
    nextRepeatTitle: 'Next Repeat Airing',
    settingsTitle: 'Settings',
    languageLabel: 'Language & Direction',
    appearanceLabel: 'Appearance',
    darkMode: 'Dark',
    lightMode: 'Light',
    liveOnlyLabel: 'Live Channels Only',
    liveOnlySub: 'Hide channels that currently have no live EPG feed',
    checkUpdateBtn: 'Check for Updates (V2.0.0)',
    upToDateMsg: 'You are on the latest version (V2.0.0) ✅',
    newUpdateAvailable: (ver) => `Update ${ver} available — tap to download`,
    dualReminderBtn: 'Remind (15m Before + At Start Time)',
    liveNow: 'LIVE NOW',
    upNextLabel: 'UP NEXT',
    noSourceAvailable: 'No live EPG source available',
    noSourceSub: 'This channel does not currently publish a free public TV schedule',
    startsAt: (time) => `Starts ${time}`,
    endsAt: (time) => `Ends ${time}`,
    startsNow: 'Starting now',

    today: 'Today',
    tomorrow: 'Tomorrow',
    dayAfterTomorrow: 'Day After',

    tabNow: 'Now & Next',
    tabTimeline: 'Timeline',
    tabCategories: 'Categories',
    tabReminders: 'My Watchlist',

    hours24: '24 Hours',
    jumpToNow: 'Jump to Now',
    nowShort: '● LIVE',
    premiereShort: 'NEW',

    customizeCategoriesTitle: 'Customize Categories & Favorites',
    customizeCategoriesSub:
      'Tap any channel to open its Timeline, or long-press to pin it to Favorites.',
    categoryModalTitle: 'Choose Your Categories',
    categoryModalSub: 'Enable the categories you want visible in the Guide & Timeline:',
    saveAndApply: 'Save & Apply',
    channelCount: (count) => `${count} channels`,
    enabled: 'Active',
    hidden: 'Hidden',
    openCategoryTimeline: (catName) => `Open ${catName} Timeline`,
    keepOneCategoryAlert: 'At least one category must remain enabled.',

    premiereBadge: 'Premiere',
    repeatBadge: 'Repeat',
    minutesUnit: 'min',
    showtimeLabel: 'Broadcast Time',
    synopsisTitle: 'Synopsis',
    castAndDirectorTitle: 'Cast & Crew',
    directorLabel: 'Director',
    castLabel: 'Starring',
    addToWatchlist: 'Add to Watchlist',
    inWatchlist: 'In Watchlist',
    reminderActiveText: (mins, suffix) =>
      `Reminder set ${mins} min before airing${suffix}`,
    addedToCalendarSuffix: ' + Added to Calendar',
    exportedIcsSuffix: ' + .ics Downloaded',
    cancelReminderBtn: 'Cancel Reminder',
    webSaveAndIcsBtn: 'Save Reminder + Download Calendar (.ics)',
    nativeRemindAndCalBtn: (mins) => `Remind ${mins}m Before + Add to Calendar`,
    webSaveOnlyBtn: 'Save to My Reminders Only',
    nativeRemindOnlyBtn: (mins) => `Notification Only (${mins}m Before)`,
    currentlyAiringNote: 'This program is currently airing live.',
    endedNote: 'This broadcast has ended.',

    myRemindersSection: 'My Reminders (15m Before)',
    myWatchlistSection: 'My Watchlist',
    recentlyViewedSection: 'Recently Viewed',
    noRemindersTitle: 'No Active Reminders',
    noRemindersSub:
      'Tap any upcoming movie or show to set a 15-minute reminder and add it to your calendar.',
    noWatchlistTitle: 'Your Watchlist is Empty',
    noWatchlistSub: 'Save movies and shows from the detail sheet to track them here.',
    beforeMins: (mins) => `${mins}m before`,
    icsFileTag: '.ics File',
    inCalendarTag: 'In Calendar',

    noMatchesTitle: 'No Matching Programs',
    noMatchesSub: 'Try switching networks, clearing filters, or searching another term.',
    alertReminderSet: 'Reminder Set',
    alertNotice: 'Notice',
    alertCancelledTitle: 'Cancelled',
    alertCancelledMsg: 'Reminder has been cancelled.',
    alertCancelPromptTitle: 'Cancel Reminder?',
    alertCancelPromptMsg: (title) => `Cancel reminder for ${title}?`,
    alertRemindPromptTitle: (mins) => `Remind ${mins}m Before`,
    alertNo: 'No',
    alertYesCancel: 'Yes, Cancel',
    alertCancel: 'Cancel',
    alertWebSave: 'Save to List',
    alertNotifyOnly: 'Notification Only',
    alertWebSaveIcs: 'Save + Download (.ics)',
    alertNotifyAndCal: 'Notify + Calendar',

    networkTaglines: {
      all: 'Live TV Guide — Movies • Kids • Documentaries',
      bein: 'beIN Movies 1–4 • Star Movies • Star Action',
      osn: 'Hollywood Blockbusters (OSN Movies + TCM)',
      mbc: 'MBC 2 Movies & MBC 3 Kids',
      mix: 'Mix Movies • Mix One • Mix Hollywood • 5 Movies',
      kids: 'Spacetoon • MBC 3 • Cartoon Network • Jeem • Cartoonito • Baraem • 5 Kids',
      docs: 'National Geographic • Al Jazeera Doc • Discovery',
    },
  },
};

const GENRE_EN_MAP: Record<string, string> = {
  'خيال علمي': 'Sci-Fi',
  'أكشن': 'Action',
  'إثارة': 'Thriller',
  'دراما': 'Drama',
  'جريمة': 'Crime',
  'كوميديا': 'Comedy',
  'رومانسي': 'Romance',
  'موسيقي': 'Musical',
  'سيرة ذاتية': 'Biography',
  'مغامرة': 'Adventure',
  'تاريخي': 'History',
  'تجسس': 'Spy',
  'عائلي': 'Family',
  'أنيميشن': 'Animation',
  'رعب': 'Horror',
  'غموض': 'Mystery',
  'كلاسيك': 'Classic',
  'حرب': 'War',
  'أنمي': 'Anime',
  'رياضة': 'Sports',
  'أطفال': 'Kids',
  'تعليمي': 'Educational',
  'ترفيهي': 'Entertainment',
  'وثائقي': 'Documentary',
  'علوم': 'Science',
  'تاريخ': 'History',
  'آثار': 'Archaeology',
  'فضاء': 'Space',
  'طبيعة': 'Nature',
  'بحار': 'Oceans',
  'ثقافة': 'Culture',
  'هندسة': 'Engineering',
  'صناعة': 'Industry',
  'تكنولوجيا': 'Technology',
};

export function translateGenre(genre: string, lang: AppLanguage): string {
  if (lang === 'ar') return genre;
  return GENRE_EN_MAP[genre] || genre;
}
