export type AppLanguage = 'es' | 'en' | 'ru' | 'pl' | 'de' | 'pt';
export type SaludoLanguage = AppLanguage | 'mix';

export const DEFAULT_LANGUAGE: AppLanguage = 'es';
export const SUPPORTED_LANGUAGES: AppLanguage[] = ['es', 'en', 'ru', 'pl', 'de', 'pt'];

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && SUPPORTED_LANGUAGES.includes(value as AppLanguage);
}

/**
 * Detects the user's preferred browser language mapped to supported languages.
 * Falls back strictly to Spanish ('es') when no supported locale matches.
 */
export function detectBrowserLanguage(): AppLanguage {
  if (typeof navigator === 'undefined') return DEFAULT_LANGUAGE;
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (navigator.language) {
    candidates.push(navigator.language);
  }
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const prefix = raw.toLowerCase().split(/[-_]/)[0];
    if (isAppLanguage(prefix)) {
      return prefix;
    }
  }
  return DEFAULT_LANGUAGE;
}


export type BuiltinFontId =
  | 'comfortaa'
  | 'kalam'
  | 'montserrat'
  | 'playfair'
  | 'mono'
  | 'system';

export type WidgetFontFamily =
  | 'default'
  | BuiltinFontId
  | `custom:${string}`
  | `userfont:${string}`;

export interface CustomUserFont {
  id: string;
  name: string;
  source: 'file' | 'system';
  familyName: string;
  fileFormat?: string;
}

export interface FontMixLayer {
  id: string;
  font: BuiltinFontId | `userfont:${string}`;
  unicodeRange: string;
}

export interface CustomFontMix {
  id: string;
  name: string;
  layers: FontMixLayer[];
}

export type NumberFormatId =
  | 'auto'
  | 'dot_comma'
  | 'comma_dot'
  | 'space_comma'
  | 'space_dot'
  | 'apostrophe_dot'
  | 'none_comma'
  | 'none_dot';

export type WidgetType =
  | 'clock'
  | 'search'
  | 'topSites'
  | 'edad'
  | 'euforia'
  | 'latidos'
  | 'saludo'
  | 'viaje'
  | 'iframe'
  | 'note'
  | 'countdown'
  | 'quickLinks'
  | 'pomodoro'
  | 'timer'
  | 'todo'
  | 'water'
  | 'ambientSounds'
  | 'calculator';

export type SurfaceMode = 'transparent' | 'solid' | 'frosted';

export type ZonePosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type EuforiaElementKey =
  | 'title'
  | 'odometer'
  | 'milestone'
  | 'breakdown'
  | 'percentage'
  | 'startStamp';

export interface EuforiaElementPlacement {
  visible: boolean;
  position: ZonePosition;
}

export type EuforiaElementsLayout = Record<EuforiaElementKey, EuforiaElementPlacement>;

export type FontWeightOption = 300 | 400 | 600 | 700;

export interface WidgetSurfaceConfig {
  mode: SurfaceMode;
  color: string;
  opacity: number; // 0 to 100
  blur: number; // px 0 to 32
  borderEnabled: boolean;
  borderColor?: string;
  borderOpacity: number; // 0 to 60
  radius: number; // px 0 to 36
  textShadow: boolean;
  fontScale: number; // 0.5 to 20
  fontFamily: WidgetFontFamily;
  fontWeight?: FontWeightOption;
  elementWeights?: Record<string, FontWeightOption>;
  padding: number; // px 0 to 36
}

export interface ClockConfig {
  use24Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;
  showWeekday: boolean;
  showYear?: boolean;
  dateFormat?: 'long' | 'short' | 'numeric';
  dateOnTop?: boolean;
  dateColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  letterSpacing?: number; // em * 100 e.g. -2 to 15
  gap?: number; // px
  timeZone: string;
  color: string;
}

export interface SearchConfig {
  engineId: string;
  customUrl: string;
  openInNewTab: boolean;
  placeholder: string;
  accentColor: string;
  textColor?: string;
  showEngineSelector?: boolean;
  showSearchIcon?: boolean;
  clearOnSubmit?: boolean;
  autoFocus?: boolean;
}

export interface TopSitesConfig {
  source: 'auto' | 'manual';
  maxItems: number;
  showLabels: boolean;
  iconStyle: 'rounded' | 'circle' | 'square' | 'squircle' | 'none';
  iconSize?: number; // px 28..84
  itemWidth?: number; // px 48..140
  gap?: number; // px 2..48
  columns?: number; // 0 = auto wrap
  tileBgColor?: string;
  tileBgOpacity?: number; // 0..100
  tileBlur?: number; // px 0..24
  tileBorderEnabled?: boolean;
  labelColor?: string;
  labelSize?: number; // px 9..20
  openInNewTab?: boolean;
  useMonogramOnly?: boolean;
}

export interface EdadConfig {
  birthDate: string;
  birthTime: string;
  timeZone: string;
  decimals: number; // 0..9
  accentColor: string;
  textColor?: string;
  percentageColor?: string;
  showPercentage: boolean;
  showProgressBar: boolean;
  showGlowDot?: boolean;
  barHeight?: number; // px 2..12
  customSuffix: string;
  customTitle?: string;
}

export interface EuforiaConfig {
  startDate: string;
  startTime: string;
  timeZone: string;
  title: string;
  customTitleEnabled?: boolean;
  titleColor?: string;
  titleFontSize?: number; // em multiplier, e.g. 0.7..2.0
  textColor?: string;
  showSparkles: boolean;
  sparkleSize?: number; // px 6..22
  primaryColor: string;
  secondaryColor: string;
  decimals: number; // 0..9
  showMilestones: boolean;
  showBreakdown: boolean;
  showCorners: boolean;
  customSuffix: string;
  customStartPrefix?: string;
  elements?: EuforiaElementsLayout;
}

export interface LatidosConfig {
  birthDate: string;
  birthTime: string;
  timeZone: string;
  bpm: number;
  accentColor: string;
  textColor?: string;
  pulseEnabled: boolean;
  pulseIntensity?: number; // 104..130 (%)
  showHeartIcon?: boolean;
  showBpmHint?: boolean;
  customLabel: string;
}

export type SaludoTimeSlot =
  | 'earlyMorning'
  | 'morning'
  | 'midMorning'
  | 'noon'
  | 'afternoon'
  | 'evening'
  | 'noche';

export interface SaludoCustomEntry {
  id: string;
  text: string;
  slot: 'all' | SaludoTimeSlot;
}

export interface SaludoConfig {
  showShuffleButton?: boolean;
  color: string;
  allowEmoji: boolean;
  mixLanguages?: AppLanguage[];
  customPhrases?: string[];
  customEntries?: SaludoCustomEntry[];
  disabledDefaults?: string[];
  customMode?: 'expand' | 'exclusive';
  shuffleNonce?: number;
  textAlign?: 'left' | 'center' | 'right';
  textTransform?: 'none' | 'uppercase' | 'capitalize';
  letterSpacing?: number; // -2..16
  autoShuffleMinutes?: number; // 0 = off
}

export interface ViajeConfig {
  unit: 'km' | 'mi' | 'au';
  decimals: number;
  accentColor: string;
  textColor?: string;
  speedKmPerSec: number;
  customPrefix: string;
  layout?: 'inline' | 'stacked';
  showSpeedHint?: boolean;
}

export interface IframeConfig {
  url: string;
  title: string;
  sandboxStrict: boolean;
  allowFullscreen: boolean;
  scrollEnabled: boolean;
  showHeader?: boolean;
  headerBgColor?: string;
}

export interface NoteConfig {
  title: string;
  content: string;
  textColor: string;
  showTitle?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number; // 1.1..2.2
  placeholder?: string;
  readOnly?: boolean;
  viewMode?: 'edit' | 'preview';
  showWordCount?: boolean;
}

export interface CountdownConfig {
  title: string;
  targetDate: string;
  targetTime: string;
  timeZone: string;
  accentColor: string;
  titleColor?: string;
  labelColor?: string;
  doneText?: string;
  showSublabel?: boolean;
  format?: 'twoUnits' | 'detailed';
}

export interface QuickLinkItem {
  id: string;
  title: string;
  url: string;
  color?: string;
  group?: string;
}

export interface QuickLinksConfig {
  title: string;
  items: QuickLinkItem[];
  columns: number;
  openInNewTab?: boolean;
  showIcons?: boolean;
  showArrow?: boolean;
  textColor?: string;
  titleColor?: string;
  itemBgColor?: string;
  itemBgOpacity?: number;
  itemRadius?: number;
  gap?: number;
}

export type PomodoroPhase = 'work' | 'shortBreak' | 'longBreak';

export interface PomodoroStats {
  sessions: number;
  focusMinutes: number;
  breaks: number;
}

export interface PomodoroConfig {
  title?: string;
  showTitle?: boolean;
  workMinutes: number; // 1..120
  shortBreakMinutes: number; // 1..60
  longBreakMinutes: number; // 1..90
  cyclesBeforeLongBreak: number; // 1..10
  autoStartBreak: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  showStats: boolean;
  accentColor: string;
  breakColor: string;
  textColor?: string;
  // Persisted lightweight timer state
  phase?: PomodoroPhase;
  completedCycles?: number;
  remainingSeconds?: number;
  running?: boolean;
  endTimestamp?: number | null;
  stats?: PomodoroStats;
}

export type TimerMode = 'countdown' | 'stopwatch';

export interface TimerConfig {
  title?: string;
  showTitle?: boolean;
  mode: TimerMode;
  durationSeconds: number; // Default countdown preset in seconds
  alarmEnabled: boolean;
  alarmRepeat?: boolean;
  showLaps?: boolean;
  accentColor: string;
  textColor?: string;
  // Persisted lightweight timer state
  running?: boolean;
  remainingSeconds?: number;
  elapsedSeconds?: number;
  anchorTimestamp?: number | null;
  laps?: number[];
}

export type TodoPriority = 'normal' | 'medium' | 'high';
export type TodoFilter = 'all' | 'active' | 'done';

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority?: TodoPriority;
}

export interface TodoConfig {
  title: string;
  showTitle?: boolean;
  items: TodoItem[];
  showProgress?: boolean;
  hideCompleted?: boolean;
  filter?: TodoFilter;
  accentColor: string;
  textColor?: string;
}

export interface WaterConfig {
  title: string;
  showTitle?: boolean;
  count: number;
  goal: number; // 1..30 glasses
  glassMl: number; // 50..1000 ml
  showMl?: boolean;
  lastDate: string; // YYYY-MM-DD local date for daily auto-reset
  accentColor: string;
  textColor?: string;
}

export type AmbientSoundId =
  | 'rain'
  | 'thunder'
  | 'birds'
  | 'kitchen'
  | 'city'
  | 'fireplace'
  | 'ocean'
  | 'wind';

export interface AmbientSoundsConfig {
  title: string;
  showTitle?: boolean;
  masterVolume: number; // 0..100
  activeSounds: AmbientSoundId[];
  volumes: Record<AmbientSoundId, number>; // 0..100
  visibleSounds?: AmbientSoundId[];
  showPresets?: boolean;
  compactMode?: boolean;
  accentColor: string;
  textColor?: string;
}

export interface CalculatorConfig {
  title?: string;
  showTitle?: boolean;
  showExpression?: boolean;
  showCopyButton?: boolean;
  compactMode?: boolean;
  maxDecimals?: number; // 2..10
  accentColor: string;
  textColor?: string;
}

export type WidgetSpecificConfig =
  | ClockConfig
  | SearchConfig
  | TopSitesConfig
  | EdadConfig
  | EuforiaConfig
  | LatidosConfig
  | SaludoConfig
  | ViajeConfig
  | IframeConfig
  | NoteConfig
  | CountdownConfig
  | QuickLinksConfig
  | PomodoroConfig
  | TimerConfig
  | TodoConfig
  | WaterConfig
  | AmbientSoundsConfig
  | CalculatorConfig;

export interface WidgetInstance {
  id: string;
  type: WidgetType;
  label?: string;
  enabled: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  language: AppLanguage | SaludoLanguage;
  surface: WidgetSurfaceConfig;
  config: WidgetSpecificConfig;
}

export type BackgroundSource = 'builtin' | 'unsplash' | 'picsum' | 'customUrl' | 'local';

export interface PreloadedWallpaper {
  url: string;
  author: string;
  authorUrl?: string;
  source: BackgroundSource;
  createdAt: number;
}

export interface UnsplashOptions {
  accessKey: string;
  filterMode: 'query' | 'collections';
  query: string;
  collections: string;
  topics: string;
  username: string;
  orientation: 'landscape' | 'portrait' | 'squarish';
  contentFilter: 'low' | 'high';
  featured: boolean;
}

export interface PicsumOptions {
  mode: 'random' | 'seed' | 'id' | 'list';
  seed: string;
  imageId: string;
  width: number;
  height: number;
  format: 'jpg' | 'webp';
  grayscale: boolean;
  blur: number; // 0 = off, 1..10
  listPage: number;
  listLimit: number;
}

export interface LocalWallpaperItem {
  id: string;
  name: string;
  dataUrl: string;
}

export type WallpaperTransitionType =
  | 'none'
  | 'random'
  | 'fade'
  | 'zoom'
  | 'slide'
  | 'blurFade'
  | 'curtain'
  | 'flip'
  | 'iris'
  | 'split';

export type WallpaperTransitionDirection =
  | 'random'
  | 'in'
  | 'out'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'horizontal'
  | 'vertical';

export type CreditsPosition =
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'top-left'
  | 'top-right';

export type CreditsSize = 'xs' | 'sm' | 'md';

export type LocalSourceMode = 'single' | 'folder';

export interface BackgroundSettings {
  source: BackgroundSource;
  builtinIndex: number;
  // Legacy top-level Unsplash fields preserved for migration
  unsplashAccessKey: string;
  unsplashQuery: string;
  unsplashCurrentUrl: string;
  unsplashAuthor: string;
  unsplashAuthorUrl: string;
  unsplash: UnsplashOptions;
  picsum: PicsumOptions;
  picsumCurrentUrl: string;
  picsumAuthor: string;
  picsumAuthorUrl?: string;
  customUrl: string;
  customUrlList?: string[];
  // Local path-only references (no image binary stored in extension storage)
  localMode?: LocalSourceMode;
  localFilePath?: string;
  localFolderPath?: string;
  localFolderEntries?: string[];
  localActiveFolderEntry?: string;
  // Legacy fields retained only for graceful migration / optional display
  localDataUrl: string;
  localActiveId?: string;
  localGallery?: LocalWallpaperItem[];
  locked?: boolean;
  history?: PreloadedWallpaper[];
  historyIndex?: number;
  autoLoadOnNewTab: boolean;
  rotationMinutes: number; // 0 = off, >= 1 when enabled
  preloadCount: number; // default 2, 1..5
  preloadQueues: {
    unsplash: PreloadedWallpaper[];
    picsum: PreloadedWallpaper[];
  };
  transitionType?: WallpaperTransitionType;
  transitionDurations?: Record<WallpaperTransitionType, number>;
  transitionDirections?: Record<WallpaperTransitionType, WallpaperTransitionDirection>;
  creditsVisible?: boolean;
  creditsShowControls?: boolean;
  creditsHoverOnly?: boolean;
  creditsPosition?: CreditsPosition;
  creditsOpacity?: number; // 10..100
  creditsSize?: CreditsSize;
  scrimOpacity: number;
  blur: number;
  brightness: number;
  saturation: number;
  lastUpdated: number;
}

export type SettingsTheme = 'dark' | 'light';

export type TabTitleMode =
  | 'appName'
  | 'newTab'
  | 'clock'
  | 'date'
  | 'clockDate'
  | 'greeting'
  | 'yearProgress'
  | 'activeLayout'
  | 'minimal'
  | 'custom';

export type OnboardingPresetId = 'minimal' | 'professional' | 'horizon';

export interface SavedLayoutProfile {
  id: string;
  name: string;
  widgets: WidgetInstance[];
  scheduleEnabled?: boolean;
  startTime?: string; // HH:MM
  endTime?: string; // HH:MM
  referenceWidth?: number;
  referenceHeight?: number;
}

export type CanvasResponsiveMode = 'adaptive' | 'fixed';

export interface LayoutSettings {
  movementMode: 'grid' | 'free';
  gridSize: number;
  showGridOverlay: boolean;
  showCenterGuides: boolean;
  snapToWidgets?: boolean;
  responsiveMode?: CanvasResponsiveMode;
  referenceWidth?: number;
  referenceHeight?: number;
  locked: boolean;
  settingsIconOpacity: number;
  settingsIconHoverReveal: boolean;
  showEditShortcutOnHover?: boolean;
}

export interface ShortcutSite {
  id: string;
  title: string;
  url: string;
  favicon?: string;
}

export interface AppSettings {
  language: AppLanguage;
  numberFormat?: NumberFormatId;
  settingsTheme?: SettingsTheme;
  tabTitleMode?: TabTitleMode;
  customTabTitle?: string;
  globalFont: WidgetFontFamily;
  customFonts?: CustomUserFont[];
  customFontMixes: CustomFontMix[];
  customCss?: string;
  customCssEnabled?: boolean;
  background: BackgroundSettings;
  layout: LayoutSettings;
  defaultSearchEngine: string;
  customSearchUrl: string;
  manualSites: ShortcutSite[];
  widgets: WidgetInstance[];
  savedLayouts?: SavedLayoutProfile[];
  activeLayoutId?: string;
  autoSwitchLayoutsByTime?: boolean;
  onboardingCompleted?: boolean;
  editorTourCompleted?: boolean;
  settingsTourCompleted?: boolean;
}

export interface SearchEngineDef {
  id: string;
  name: string;
  searchUrl: string;
  homeUrl: string;
}

export interface BuiltinWallpaper {
  id: string;
  title: string;
  location: string;
  url: string;
  tone: string;
}
