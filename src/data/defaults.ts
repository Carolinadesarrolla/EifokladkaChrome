import {
  AppLanguage,
  AppSettings,
  BuiltinWallpaper,
  DEFAULT_LANGUAGE,
  detectBrowserLanguage,
  EuforiaElementsLayout,
  SearchEngineDef,
  ShortcutSite,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WidgetInstance,
  WidgetSurfaceConfig,
  WidgetType,
} from '../types/app';
import { EUFORIA_LOCALIZED_TITLE } from '../utils/fonts';
import wallpaperAlpineDusk from '../assets/images/wallpaper_alpine_dusk_1797735940962.webp';
import wallpaperDesertTwilight from '../assets/images/wallpaper_desert_twilight_1797735942313.webp';
import wallpaperNordicFjord from '../assets/images/wallpaper_nordic_fjord_1797735941850.webp';
import wallpaperForestMist from '../assets/images/wallpaper_forest_mist_1797735941935.webp';

export const BUILTIN_WALLPAPERS: BuiltinWallpaper[] = [
  {
    id: 'alpine-dusk',
    title: 'Alpine Dusk',
    location: 'Blue Hour',
    url: wallpaperAlpineDusk,
    tone: '#1f2e45',
  },
  {
    id: 'desert-twilight',
    title: 'Desert Twilight',
    location: 'Dune Horizon',
    url: wallpaperDesertTwilight,
    tone: '#1a2030',
  },
  {
    id: 'nordic-fjord',
    title: 'Nordic Fjord',
    location: 'Morning Mist',
    url: wallpaperNordicFjord,
    tone: '#28313e',
  },
  {
    id: 'forest-mist',
    title: 'Forest Mist',
    location: 'Evergreen Canopy',
    url: wallpaperForestMist,
    tone: '#1b2829',
  },
];

export const SEARCH_ENGINES: SearchEngineDef[] = [
  {
    id: 'google',
    name: 'Google',
    searchUrl: 'https://www.google.com/search?q=%s',
    homeUrl: 'https://www.google.com',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    searchUrl: 'https://duckduckgo.com/?q=%s',
    homeUrl: 'https://duckduckgo.com',
  },
  {
    id: 'brave',
    name: 'Brave',
    searchUrl: 'https://search.brave.com/search?q=%s',
    homeUrl: 'https://search.brave.com',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    searchUrl: 'https://www.ecosia.org/search?q=%s',
    homeUrl: 'https://www.ecosia.org',
  },
  {
    id: 'bing',
    name: 'Bing',
    searchUrl: 'https://www.bing.com/search?q=%s',
    homeUrl: 'https://www.bing.com',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    searchUrl: 'https://en.wikipedia.org/wiki/Special:Search?search=%s',
    homeUrl: 'https://wikipedia.org',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    searchUrl: 'https://www.youtube.com/results?search_query=%s',
    homeUrl: 'https://www.youtube.com',
  },
  {
    id: 'custom',
    name: 'Custom',
    searchUrl: '%s',
    homeUrl: '#',
  },
];

const WIKIPEDIA_HOSTS: Record<AppLanguage, string> = {
  es: 'es.wikipedia.org',
  en: 'en.wikipedia.org',
  ru: 'ru.wikipedia.org',
  pl: 'pl.wikipedia.org',
  de: 'de.wikipedia.org',
  pt: 'pt.wikipedia.org',
};

export function getWikipediaSearchUrl(lang: AppLanguage): string {
  const host = WIKIPEDIA_HOSTS[lang] || 'en.wikipedia.org';
  return `https://${host}/wiki/Special:Search?search=%s`;
}

export const COMMON_TIMEZONES: string[] = [
  '',
  'Europe/Madrid',
  'Europe/Berlin',
  'Europe/Warsaw',
  'Europe/Moscow',
  'Europe/Lisbon',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  'America/Mexico_City',
  'America/Argentina/Buenos_Aires',
  'Asia/Tokyo',
  'UTC',
];

export const DEFAULT_MANUAL_SITES: ShortcutSite[] = [
  { id: 'site-1', title: 'MDN', url: 'https://developer.mozilla.org' },
  { id: 'site-2', title: 'GitHub', url: 'https://github.com' },
  { id: 'site-3', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'site-4', title: 'Wikipedia', url: 'https://www.wikipedia.org' },
  { id: 'site-5', title: 'Unsplash', url: 'https://unsplash.com' },
  { id: 'site-6', title: 'Reddit', url: 'https://www.reddit.com' },
];

export const DEFAULT_EUFORIA_ELEMENTS: EuforiaElementsLayout = {
  title: { visible: true, position: 'top-center' },
  odometer: { visible: true, position: 'center' },
  milestone: { visible: true, position: 'center' },
  breakdown: { visible: true, position: 'center' },
  percentage: { visible: true, position: 'bottom-left' },
  startStamp: { visible: true, position: 'bottom-right' },
};

export const DEFAULT_TRANSITION_DURATIONS: Record<WallpaperTransitionType, number> = {
  none: 0,
  random: 850,
  fade: 700,
  zoom: 850,
  slide: 650,
  blurFade: 900,
  curtain: 800,
  flip: 900,
  iris: 850,
  split: 850,
};

export const DEFAULT_TRANSITION_DIRECTIONS: Record<
  WallpaperTransitionType,
  WallpaperTransitionDirection
> = {
  none: 'in',
  random: 'random',
  fade: 'in',
  zoom: 'in',
  slide: 'left',
  blurFade: 'in',
  curtain: 'left',
  flip: 'left',
  iris: 'in',
  split: 'horizontal',
};

export const DEFAULT_SURFACE: WidgetSurfaceConfig = {
  mode: 'transparent',
  color: '#0c1018',
  opacity: 45,
  blur: 14,
  borderEnabled: false,
  borderColor: '#ffffff',
  borderOpacity: 16,
  radius: 16,
  textShadow: true,
  fontScale: 1,
  fontFamily: 'default',
  padding: 16,
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_WIDGET_TITLES: Record<
  AppLanguage,
  {
    note: string;
    countdown: string;
    quickLinks: string;
    pomodoro: string;
    timer: string;
    todo: string;
    water: string;
    ambientSounds: string;
    calculator: string;
  }
> = {
  es: {
    note: 'Nota',
    countdown: 'Evento',
    quickLinks: 'Enlaces',
    pomodoro: 'Pomodoro',
    timer: 'Temporizador',
    todo: 'Tareas',
    water: 'Agua',
    ambientSounds: 'Sonidos ambiente',
    calculator: 'Calculadora',
  },
  en: {
    note: 'Note',
    countdown: 'Event',
    quickLinks: 'Links',
    pomodoro: 'Pomodoro',
    timer: 'Timer',
    todo: 'To-Do',
    water: 'Water',
    ambientSounds: 'Ambient sounds',
    calculator: 'Calculator',
  },
  ru: {
    note: 'Заметка',
    countdown: 'Событие',
    quickLinks: 'Ссылки',
    pomodoro: 'Помодоро',
    timer: 'Таймер',
    todo: 'Задачи',
    water: 'Вода',
    ambientSounds: 'Фоновые звуки',
    calculator: 'Калькулятор',
  },
  pl: {
    note: 'Notatka',
    countdown: 'Wydarzenie',
    quickLinks: 'Linki',
    pomodoro: 'Pomodoro',
    timer: 'Minutnik',
    todo: 'Zadania',
    water: 'Woda',
    ambientSounds: 'Dźwięki tła',
    calculator: 'Kalkulator',
  },
  de: {
    note: 'Notiz',
    countdown: 'Ereignis',
    quickLinks: 'Links',
    pomodoro: 'Pomodoro',
    timer: 'Timer',
    todo: 'Aufgaben',
    water: 'Wasser',
    ambientSounds: 'Umgebungsgeräusche',
    calculator: 'Rechner',
  },
  pt: {
    note: 'Nota',
    countdown: 'Evento',
    quickLinks: 'Links',
    pomodoro: 'Pomodoro',
    timer: 'Temporizador',
    todo: 'Tarefas',
    water: 'Água',
    ambientSounds: 'Sons ambiente',
    calculator: 'Calculadora',
  },
};

export function createWidgetDefaults(
  type: WidgetType,
  id: string,
  x: number,
  y: number,
  zIndex: number,
  initialLang: AppLanguage = DEFAULT_LANGUAGE
): WidgetInstance {
  const baseSurface: WidgetSurfaceConfig = { ...DEFAULT_SURFACE };
  const defTitles = DEFAULT_WIDGET_TITLES[initialLang] || DEFAULT_WIDGET_TITLES.es;

  switch (type) {
    case 'clock':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 360,
        height: 144,
        zIndex,
        language: initialLang,
        surface: { ...baseSurface, padding: 8 },
        config: {
          use24Hour: true,
          showSeconds: false,
          showDate: true,
          showWeekday: true,
          timeZone: '',
          color: '#FFFFFF',
        },
      };
    case 'search':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 560,
        height: 68,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0c1018',
          opacity: 42,
          blur: 18,
          borderEnabled: true,
          borderOpacity: 18,
          radius: 999,
          padding: 0,
        },
        config: {
          engineId: 'duckduckgo',
          customUrl: '',
          openInNewTab: false,
          placeholder: '',
          accentColor: '#5BCEFA',
        },
      };
    case 'topSites':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 560,
        height: 92,
        zIndex,
        language: initialLang,
        surface: { ...baseSurface, padding: 8 },
        config: {
          source: 'auto',
          maxItems: 6,
          showLabels: true,
          iconStyle: 'rounded',
          iconSize: 44,
          itemWidth: 72,
          gap: 8,
          columns: 0,
          tileBgColor: '#ffffff',
          tileBgOpacity: 10,
          tileBlur: 12,
          tileBorderEnabled: true,
          labelColor: '#ffffff',
          labelSize: 11,
          openInNewTab: false,
          useMonogramOnly: true,
        },
      };
    case 'saludo':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 520,
        height: 90,
        zIndex,
        language: 'mix', // Original ES / DE / RU mixed greeting
        surface: { ...baseSurface, padding: 10 },
        config: {
          color: '#FFFFFF',
          allowEmoji: true,
          mixLanguages: ['es', 'de', 'ru'],
          customPhrases: [],
          customMode: 'expand',
          shuffleNonce: 0,
        },
      };
    case 'edad':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 340,
        height: 112,
        zIndex,
        language: 'ru', // Original language
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 32,
          blur: 12,
          borderEnabled: true,
          borderOpacity: 12,
          radius: 16,
          padding: 16,
        },
        config: {
          birthDate: '', // Empty until configured
          birthTime: '00:00:00',
          timeZone: '',
          decimals: 7,
          accentColor: '#F5A9B8',
          showPercentage: true,
          showProgressBar: true,
          customSuffix: '',
        },
      };
    case 'euforia':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 396,
        height: 176,
        zIndex,
        language: 'ru', // Original language
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 34,
          blur: 12,
          borderEnabled: true,
          borderOpacity: 12,
          radius: 18,
          padding: 16,
        },
        config: {
          startDate: '', // Empty until configured
          startTime: '00:00:00',
          timeZone: 'Europe/Madrid',
          title: EUFORIA_LOCALIZED_TITLE.ru,
          customTitleEnabled: false,
          titleFontSize: 1.0,
          showSparkles: true,
          primaryColor: '#5BCEFA',
          secondaryColor: '#F5A9B8',
          decimals: 7,
          showMilestones: true,
          showBreakdown: true,
          showCorners: true,
          customSuffix: '',
          elements: { ...DEFAULT_EUFORIA_ELEMENTS },
        },
      };
    case 'latidos':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 332,
        height: 92,
        zIndex,
        language: 'de', // Original language
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 32,
          blur: 12,
          borderEnabled: true,
          borderOpacity: 12,
          radius: 16,
          padding: 14,
        },
        config: {
          birthDate: '', // Empty until configured
          birthTime: '00:00:00',
          timeZone: '',
          bpm: 72,
          accentColor: '#ff6464',
          pulseEnabled: true,
          customLabel: '',
        },
      };
    case 'viaje':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 388,
        height: 76,
        zIndex,
        language: 'de', // Original language
        surface: {
          ...baseSurface,
          mode: 'transparent',
          padding: 10,
        },
        config: {
          unit: 'km',
          decimals: 1,
          accentColor: '#FFFFFF',
          speedKmPerSec: 250,
          customPrefix: '',
        },
      };
    case 'iframe':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 380,
        height: 260,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 40,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 16,
          radius: 16,
          padding: 0,
        },
        config: {
          url: '',
          title: 'Iframe',
          sandboxStrict: true,
          allowFullscreen: true,
          scrollEnabled: true,
        },
      };
    case 'note':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 280,
        height: 176,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#10141e',
          opacity: 52,
          blur: 16,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 16,
          padding: 16,
        },
        config: {
          title: defTitles.note,
          content: '',
          textColor: '#FFFFFF',
        },
      };
    case 'countdown':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 300,
        height: 120,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 40,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 16,
          padding: 16,
        },
        config: {
          title: defTitles.countdown,
          targetDate: '',
          targetTime: '00:00:00',
          timeZone: '',
          accentColor: '#5BCEFA',
        },
      };
    case 'quickLinks':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 280,
        height: 168,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 40,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 16,
          padding: 16,
        },
        config: {
          title: defTitles.quickLinks,
          columns: 2,
          items: [
            { id: 'ql-1', title: 'MDN', url: 'https://developer.mozilla.org' },
            { id: 'ql-2', title: 'GitHub', url: 'https://github.com' },
          ],
        },
      };
    case 'pomodoro':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 310,
        height: 210,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 44,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 16,
        },
        config: {
          title: defTitles.pomodoro,
          showTitle: true,
          workMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          cyclesBeforeLongBreak: 4,
          autoStartBreak: false,
          autoStartWork: false,
          soundEnabled: true,
          showStats: true,
          accentColor: '#D58A78',
          breakColor: '#438F91',
          textColor: '#FFFFFF',
          phase: 'work',
          completedCycles: 0,
          remainingSeconds: 25 * 60,
          running: false,
          endTimestamp: null,
          stats: {
            sessions: 0,
            focusMinutes: 0,
            breaks: 0,
          },
        },
      };
    case 'timer':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 290,
        height: 184,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 44,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 16,
        },
        config: {
          title: defTitles.timer,
          showTitle: true,
          mode: 'countdown',
          durationSeconds: 300, // 5 min default
          alarmEnabled: true,
          alarmRepeat: false,
          showLaps: true,
          accentColor: '#5BCEFA',
          textColor: '#FFFFFF',
          running: false,
          remainingSeconds: 300,
          elapsedSeconds: 0,
          anchorTimestamp: null,
          laps: [],
        },
      };
    case 'todo':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 290,
        height: 224,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 46,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 16,
        },
        config: {
          title: defTitles.todo,
          showTitle: true,
          items: [],
          showProgress: true,
          hideCompleted: false,
          accentColor: '#438F91',
          textColor: '#FFFFFF',
        },
      };
    case 'water':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 260,
        height: 168,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 44,
          blur: 14,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 16,
        },
        config: {
          title: defTitles.water,
          showTitle: true,
          count: 0,
          goal: 8,
          glassMl: 250,
          showMl: true,
          lastDate: getLocalDateKey(),
          accentColor: '#5BCEFA',
          textColor: '#FFFFFF',
        },
      };
    case 'ambientSounds':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 340,
        height: 272,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 48,
          blur: 16,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 16,
        },
        config: {
          title: defTitles.ambientSounds,
          showTitle: true,
          masterVolume: 65,
          activeSounds: ['rain'],
          volumes: {
            rain: 70,
            thunder: 45,
            birds: 55,
            kitchen: 55,
            city: 50,
            fireplace: 65,
            ocean: 65,
            wind: 50,
          },
          visibleSounds: ['rain', 'thunder', 'birds', 'kitchen', 'city', 'fireplace', 'ocean', 'wind'],
          showPresets: true,
          compactMode: false,
          accentColor: '#438F91',
          textColor: '#FFFFFF',
        },
      };
    case 'calculator':
      return {
        id,
        type,
        enabled: true,
        x,
        y,
        width: 268,
        height: 316,
        zIndex,
        language: initialLang,
        surface: {
          ...baseSurface,
          mode: 'frosted',
          color: '#0b0f17',
          opacity: 52,
          blur: 16,
          borderEnabled: true,
          borderOpacity: 14,
          radius: 18,
          padding: 14,
        },
        config: {
          title: defTitles.calculator,
          showTitle: false,
          showExpression: true,
          showCopyButton: true,
          compactMode: false,
          maxDecimals: 8,
          accentColor: '#D58A78',
          textColor: '#FFFFFF',
        },
      };
  }
}

export function createInitialSettings(): AppSettings {
  const initialLang = detectBrowserLanguage();
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const cx = Math.max(24, Math.round(vw / 2));

  // Balanced spacious layout centered on the viewport
  const topClockY = Math.max(48, Math.round(vh * 0.08));
  const saludoY = topClockY + 136;
  const searchY = saludoY + 90;
  const topSitesY = searchY + 86;
  const rowWidgetsY = Math.min(vh - 230, Math.max(topSitesY + 114, Math.round(vh * 0.6)));
  const viajeY = Math.min(vh - 96, rowWidgetsY + 190);

  const widgets: WidgetInstance[] = [
    createWidgetDefaults('clock', 'w-clock', cx - 180, topClockY, 2, initialLang),
    createWidgetDefaults('saludo', 'w-saludo', cx - 260, saludoY, 3, initialLang),
    createWidgetDefaults('search', 'w-search', cx - 280, searchY, 4, initialLang),
    createWidgetDefaults('topSites', 'w-topsites', cx - 280, topSitesY, 5, initialLang),
    createWidgetDefaults('edad', 'w-edad', Math.max(28, cx - 568), rowWidgetsY + 32, 6, initialLang),
    createWidgetDefaults('euforia', 'w-euforia', cx - 198, rowWidgetsY, 7, initialLang),
    createWidgetDefaults('latidos', 'w-latidos', Math.min(vw - 360, cx + 230), rowWidgetsY + 42, 8, initialLang),
    createWidgetDefaults('viaje', 'w-viaje', cx - 194, viajeY, 9, initialLang),
  ];

  return {
    language: initialLang,
    numberFormat: 'auto',
    settingsTheme: 'dark',
    tabTitleMode: 'appName',
    customTabTitle: '',
    globalFont: 'default',
    customFonts: [],
    customFontMixes: [],
    customCss: '',
    customCssEnabled: true,
    background: {
      source: 'builtin',
      builtinIndex: 1,
      unsplashAccessKey: '',
      unsplashQuery: 'minimalist landscape',
      unsplashCurrentUrl: '',
      unsplashAuthor: '',
      unsplashAuthorUrl: '',
      unsplash: {
        accessKey: '',
        filterMode: 'query',
        query: 'minimalist landscape',
        collections: '',
        topics: '',
        username: '',
        orientation: 'landscape',
        contentFilter: 'low',
        featured: false,
      },
      picsum: {
        mode: 'random',
        seed: '',
        imageId: '',
        width: 1920,
        height: 1080,
        format: 'jpg',
        grayscale: false,
        blur: 0,
        listPage: 1,
        listLimit: 30,
      },
      picsumCurrentUrl: '',
      picsumAuthor: '',
      picsumAuthorUrl: '',
      customUrl: '',
      customUrlList: [],
      localMode: 'single',
      localFilePath: '',
      localFolderPath: '',
      localFolderEntries: [],
      localActiveFolderEntry: '',
      localDataUrl: '',
      localActiveId: '',
      localGallery: [],
      locked: false,
      history: [],
      historyIndex: -1,
      autoLoadOnNewTab: false,
      rotationMinutes: 0,
      preloadCount: 2,
      preloadQueues: {
        unsplash: [],
        picsum: [],
      },
      transitionType: 'fade',
      transitionDurations: { ...DEFAULT_TRANSITION_DURATIONS },
      transitionDirections: { ...DEFAULT_TRANSITION_DIRECTIONS },
      creditsVisible: true,
      creditsShowControls: true,
      creditsHoverOnly: false,
      creditsPosition: 'bottom-left',
      creditsOpacity: 55,
      creditsSize: 'xs',
      scrimOpacity: 28,
      blur: 0,
      brightness: 96,
      saturation: 100,
      lastUpdated: Date.now(),
    },
    layout: {
      movementMode: 'grid',
      gridSize: 20,
      showGridOverlay: true,
      showCenterGuides: true,
      snapToWidgets: true,
      responsiveMode: 'adaptive',
      referenceWidth: vw,
      referenceHeight: vh,
      locked: false,
      settingsIconOpacity: 42,
      settingsIconHoverReveal: true,
      showEditShortcutOnHover: true,
    },
    defaultSearchEngine: 'duckduckgo',
    customSearchUrl: '',
    manualSites: DEFAULT_MANUAL_SITES,
    widgets,
    savedLayouts: [],
    activeLayoutId: '',
    autoSwitchLayoutsByTime: false,
    onboardingCompleted: false,
    editorTourCompleted: false,
    settingsTourCompleted: false,
  };
}
