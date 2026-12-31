import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CalendarClock,
  Check,
  Clock,
  Compass,
  Droplets,
  FolderOpen,
  Globe,
  Heart,
  Hourglass,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Link as LinkIcon,
  ListTodo,
  MessageSquareHeart,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  StickyNote,
  Sun,
  Timer,
  Type,
  Volume2,
  Watch,
} from 'lucide-react';
import {
  AppLanguage,
  BackgroundSource,
  CustomUserFont,
  detectBrowserLanguage,
  OnboardingPresetId,
  SettingsTheme,
  SUPPORTED_LANGUAGES,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WidgetFontFamily,
  WidgetType,
} from '../../types/app';
import {
  BUILTIN_WALLPAPERS,
  DEFAULT_TRANSITION_DIRECTIONS,
  DEFAULT_TRANSITION_DURATIONS,
} from '../../data/defaults';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../../i18n/translations';
import { ONBOARDING_COPY } from '../../i18n/onboarding';
import { FEATURE_COPY } from '../../i18n/features';
import { BUILTIN_FONT_OPTIONS, resolveFontFamily } from '../../utils/fonts';
import {
  ENHANCE_LABELS,
  TRANSITION_DIRECTIONS_MAP,
  WALLPAPER_TRANSITION_LIST,
} from '../../utils/layoutPresets';
import {
  ONBOARDING_PRESET_WIDGETS,
  ONBOARDING_RECOMMENDED_WIDGETS,
  ONBOARDING_SKIP_WIDGETS,
  ONBOARDING_WIDGET_ORDER,
} from '../../utils/onboardingLayout';
import { TransitionPreview } from '../settings/TransitionPreview';
import {
  isExtensionEnvironment,
  requestHostPermission,
} from '../../utils/storage';

export interface OnboardingResult {
  language: AppLanguage;
  settingsTheme: SettingsTheme;
  globalFont: WidgetFontFamily;
  selectedPreset: OnboardingPresetId | null;
  selectedWidgets: WidgetType[];
  background: {
    source: BackgroundSource;
    builtinIndex: number;
    unsplashQuery: string;
    customUrl: string;
    transitionType: WallpaperTransitionType;
    transitionDirection: WallpaperTransitionDirection;
    transitionDurationMs: number;
  };
}

interface OnboardingFlowProps {
  initialLanguage: AppLanguage;
  initialSettingsTheme: SettingsTheme;
  initialFont: WidgetFontFamily;
  customFonts?: CustomUserFont[];
  initialSource: BackgroundSource;
  initialBuiltinIndex: number;
  initialUnsplashQuery: string;
  initialCustomUrl: string;
  initialTransitionType: WallpaperTransitionType;
  initialTransitionDirections: Record<WallpaperTransitionType, WallpaperTransitionDirection>;
  initialTransitionDurations: Record<WallpaperTransitionType, number>;
  initialStep?: number;
  exiting: boolean;
  onLanguagePreview?: (lang: AppLanguage) => void;
  onSettingsThemePreview?: (theme: SettingsTheme) => void;
  onComplete: (result: OnboardingResult) => void;
}

const TOTAL_STEPS = 6;

const BG_SOURCES: BackgroundSource[] = ['picsum', 'builtin', 'unsplash', 'customUrl', 'local'];
const PRESET_ORDER: OnboardingPresetId[] = ['minimal', 'professional', 'horizon'];

const WIDGET_ICONS: Record<WidgetType, React.ReactNode> = {
  clock: <Clock className="w-4 h-4" />,
  search: <Search className="w-4 h-4" />,
  topSites: <LayoutGrid className="w-4 h-4" />,
  saludo: <MessageSquareHeart className="w-4 h-4" />,
  edad: <Hourglass className="w-4 h-4" />,
  euforia: <Sparkles className="w-4 h-4" />,
  latidos: <Heart className="w-4 h-4" />,
  viaje: <Compass className="w-4 h-4" />,
  note: <StickyNote className="w-4 h-4" />,
  countdown: <CalendarClock className="w-4 h-4" />,
  quickLinks: <Link2 className="w-4 h-4" />,
  iframe: <Globe className="w-4 h-4" />,
  pomodoro: <Timer className="w-4 h-4" />,
  timer: <Watch className="w-4 h-4" />,
  todo: <ListTodo className="w-4 h-4" />,
  water: <Droplets className="w-4 h-4" />,
  ambientSounds: <Volume2 className="w-4 h-4" />,
  calculator: <Calculator className="w-4 h-4" />,
};

const SOURCE_ICONS: Record<BackgroundSource, React.ReactNode> = {
  picsum: <RefreshCw className="w-4 h-4" />,
  builtin: <ImageIcon className="w-4 h-4" />,
  unsplash: <Search className="w-4 h-4" />,
  customUrl: <LinkIcon className="w-4 h-4" />,
  local: <FolderOpen className="w-4 h-4" />,
};

const PresetWireframe: React.FC<{ preset: OnboardingPresetId; active: boolean }> = ({
  preset,
  active,
}) => {
  const accent = active ? 'var(--ui-primary)' : 'var(--ui-secondary)';
  const block = active ? 'var(--ui-on-primary-container)' : 'var(--ui-text-muted)';
  return (
    <svg
      viewBox="0 0 160 96"
      className="w-full h-24 rounded-lg bg-[var(--ui-input)] border border-[var(--ui-border-subtle)]"
      aria-hidden="true"
    >
      {preset === 'minimal' && (
        <>
          <rect x="52" y="18" width="56" height="16" rx="4" fill={accent} opacity="0.85" />
          <rect x="40" y="40" width="80" height="10" rx="5" fill={block} opacity="0.45" />
          <rect x="56" y="72" width="48" height="12" rx="4" fill={accent} opacity="0.55" />
        </>
      )}
      {preset === 'professional' && (
        <>
          <rect x="54" y="12" width="52" height="14" rx="4" fill={accent} opacity="0.85" />
          <rect x="42" y="31" width="76" height="9" rx="4.5" fill={block} opacity="0.45" />
          <g fill={block} opacity="0.38">
            <rect x="48" y="45" width="14" height="8" rx="3" />
            <rect x="65" y="45" width="14" height="8" rx="3" />
            <rect x="82" y="45" width="14" height="8" rx="3" />
            <rect x="99" y="45" width="14" height="8" rx="3" />
          </g>
          <rect x="10" y="64" width="44" height="22" rx="4" fill={accent} opacity="0.55" />
        </>
      )}
      {preset === 'horizon' && (
        <>
          <rect x="54" y="10" width="52" height="13" rx="4" fill={accent} opacity="0.85" />
          <rect x="44" y="27" width="72" height="8" rx="4" fill={block} opacity="0.45" />
          <g fill={block} opacity="0.35">
            <rect x="50" y="39" width="12" height="7" rx="2.5" />
            <rect x="65" y="39" width="12" height="7" rx="2.5" />
            <rect x="80" y="39" width="12" height="7" rx="2.5" />
            <rect x="95" y="39" width="12" height="7" rx="2.5" />
          </g>
          <g fill={accent} opacity="0.55">
            <rect x="10" y="66" width="24" height="20" rx="3" />
            <rect x="39" y="66" width="24" height="20" rx="3" />
            <rect x="68" y="66" width="24" height="20" rx="3" />
            <rect x="97" y="66" width="24" height="20" rx="3" />
            <rect x="126" y="66" width="24" height="20" rx="3" />
          </g>
        </>
      )}
    </svg>
  );
};

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialLanguage,
  initialSettingsTheme,
  initialFont,
  customFonts = [],
  initialSource,
  initialBuiltinIndex,
  initialUnsplashQuery,
  initialCustomUrl,
  initialTransitionType,
  initialTransitionDirections,
  initialTransitionDurations,
  initialStep = 0,
  exiting,
  onLanguagePreview,
  onSettingsThemePreview,
  onComplete,
}) => {
  const [step, setStep] = useState(initialStep);
  const [language, setLanguage] = useState<AppLanguage>(initialLanguage);
  const [settingsTheme, setSettingsTheme] = useState<SettingsTheme>(initialSettingsTheme);
  const [detectedLang] = useState<AppLanguage>(() => detectBrowserLanguage());
  const [globalFont, setGlobalFont] = useState<WidgetFontFamily>(initialFont);
  const [selectedPreset, setSelectedPreset] = useState<OnboardingPresetId | null>('minimal');
  const [presetCustomized, setPresetCustomized] = useState(false);
  const [selectedWidgets, setSelectedWidgets] = useState<WidgetType[]>(
    ONBOARDING_PRESET_WIDGETS.minimal
  );
  const [source, setSource] = useState<BackgroundSource>(initialSource);
  const [builtinIndex, setBuiltinIndex] = useState<number>(initialBuiltinIndex);
  const [unsplashQuery, setUnsplashQuery] = useState<string>(initialUnsplashQuery);
  const [customUrl, setCustomUrl] = useState<string>(initialCustomUrl);
  const [transitionType, setTransitionType] =
    useState<WallpaperTransitionType>(initialTransitionType);
  const [directions, setDirections] = useState<
    Record<WallpaperTransitionType, WallpaperTransitionDirection>
  >({
    ...DEFAULT_TRANSITION_DIRECTIONS,
    ...initialTransitionDirections,
  });
  const [durations, setDurations] = useState<Record<WallpaperTransitionType, number>>({
    ...DEFAULT_TRANSITION_DURATIONS,
    ...initialTransitionDurations,
  });

  const copy = ONBOARDING_COPY[language];
  const fcopy = FEATURE_COPY[language];
  const t = TRANSLATIONS[language];
  const enh = ENHANCE_LABELS[language];

  const themeClass = settingsTheme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark';

  useEffect(() => {
    const resolved = resolveFontFamily('default', globalFont, [], customFonts);
    document.documentElement.style.setProperty('--font-ui', resolved);
    document.documentElement.style.setProperty('--font-widget', resolved);
    document.body.style.fontFamily = resolved;
  }, [globalFont, customFonts]);

  const handleSelectLanguage = (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    onLanguagePreview?.(nextLang);
  };

  const handleSelectTheme = (nextTheme: SettingsTheme) => {
    setSettingsTheme(nextTheme);
    onSettingsThemePreview?.(nextTheme);
  };

  const handleSelectPreset = (preset: OnboardingPresetId) => {
    setSelectedPreset(preset);
    setPresetCustomized(false);
    setSelectedWidgets(ONBOARDING_PRESET_WIDGETS[preset]);
  };

  const toggleWidget = (type: WidgetType) => {
    setPresetCustomized(true);
    setSelectedWidgets((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const handleSkipWidgetsStep = () => {
    setPresetCustomized(true);
    setSelectedWidgets(ONBOARDING_SKIP_WIDGETS);
    setStep(5);
  };

  const handleSourceSelect = (nextSrc: BackgroundSource) => {
    setSource(nextSrc);
    if (isExtensionEnvironment() && (nextSrc === 'picsum' || nextSrc === 'unsplash')) {
      const origin =
        nextSrc === 'picsum' ? 'https://picsum.photos/*' : 'https://api.unsplash.com/*';
      // Call synchronously inside click handler so Firefox preserves user activation.
      void requestHostPermission(origin);
    }
  };

  const handleFinish = async () => {
    if (isExtensionEnvironment() && (source === 'picsum' || source === 'unsplash')) {
      const origin =
        source === 'picsum' ? 'https://picsum.photos/*' : 'https://api.unsplash.com/*';
      // Call synchronously before any await so Firefox preserves user activation.
      await requestHostPermission(origin);
    }
    const effectiveWidgets =
      selectedWidgets.length > 0 ? selectedWidgets : ONBOARDING_SKIP_WIDGETS;
    onComplete({
      language,
      settingsTheme,
      globalFont,
      selectedPreset: presetCustomized ? null : selectedPreset,
      selectedWidgets: effectiveWidgets,
      background: {
        source,
        builtinIndex,
        unsplashQuery: unsplashQuery.trim() || 'minimalist landscape',
        customUrl: customUrl.trim(),
        transitionType,
        transitionDirection:
          directions[transitionType] ?? DEFAULT_TRANSITION_DIRECTIONS[transitionType],
        transitionDurationMs:
          durations[transitionType] ?? DEFAULT_TRANSITION_DURATIONS[transitionType],
      },
    });
  };

  const currentTone =
    BUILTIN_WALLPAPERS[builtinIndex % BUILTIN_WALLPAPERS.length]?.tone || '#131924';
  const activeDirections = TRANSITION_DIRECTIONS_MAP[transitionType] || [];
  const activeDirection =
    directions[transitionType] ?? DEFAULT_TRANSITION_DIRECTIONS[transitionType];
  const activeDuration =
    durations[transitionType] ?? DEFAULT_TRANSITION_DURATIONS[transitionType];

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <div className="flex flex-col items-center text-center py-6 sm:py-10 px-2 max-w-xl mx-auto">
            <img
              src="./icons/EifokladkaLogo.svg"
              alt={t.appName}
              className="w-20 h-16 object-contain mb-7 drop-shadow-[0_8px_24px_rgba(213,138,120,0.28)] select-none"
            />
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
              {copy.welcome.title}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[var(--ui-text)] [text-wrap:balance]">
              {copy.welcome.subtitle}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-[var(--ui-text-muted)] max-w-md">
              {copy.welcome.body}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[var(--ui-text-subtle)]">
              {copy.welcome.highlights.map((item, idx) => (
                <React.Fragment key={item}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
                {copy.language.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ui-text-muted)]">{copy.language.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((langCode) => {
                const active = language === langCode;
                const isDetected = detectedLang === langCode;
                return (
                  <button
                    key={langCode}
                    type="button"
                    onClick={() => handleSelectLanguage(langCode)}
                    className={`group flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer min-h-[58px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                      active
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {LANGUAGE_LABELS[langCode]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--ui-text-subtle)] flex items-center gap-1.5">
                        <span className="uppercase tracking-wider">{langCode}</span>
                        {isDetected && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{copy.language.autoDetected}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        active
                          ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                          : 'border border-[var(--ui-border)]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Settings Panel Theme Selector on the same page as Language */}
            <div className="pt-4 border-t border-[var(--ui-border-subtle)] space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--ui-text-strong)]">
                  {fcopy.theme.label}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--ui-text-muted)]">{fcopy.theme.hint}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['dark', 'light'] as SettingsTheme[]).map((mode) => {
                  const active = settingsTheme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectTheme(mode)}
                      className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--ui-secondary-container)] border-[var(--ui-secondary)] text-[var(--ui-on-secondary-container)]'
                          : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {mode === 'dark' ? (
                          <Moon className="w-4 h-4 shrink-0" />
                        ) : (
                          <Sun className="w-4 h-4 shrink-0" />
                        )}
                        <span className="text-sm font-semibold">
                          {mode === 'dark' ? fcopy.theme.dark : fcopy.theme.light}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[var(--ui-secondary)] text-[var(--ui-on-secondary)]'
                            : 'border border-[var(--ui-border)]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
                {copy.fonts.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ui-text-muted)]">{copy.fonts.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto eifokladka-scroll pr-1">
              {/* Default stack with clear 3-font explanation */}
              <button
                type="button"
                onClick={() => setGlobalFont('default')}
                className={`sm:col-span-2 flex items-start justify-between gap-4 px-4 py-4 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                  globalFont === 'default'
                    ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                    : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-[var(--ui-secondary)] shrink-0" />
                    <span className="text-sm font-semibold">{copy.fonts.defaultLabel}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ui-text-muted)]">
                    {fcopy.defaultFontMix.summary}
                  </p>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] text-[var(--ui-text-subtle)]">
                    <div className="rounded-md bg-[var(--ui-input)]/70 px-2 py-1 border border-[var(--ui-border-subtle)]">
                      {fcopy.defaultFontMix.cyrillicPart}
                    </div>
                    <div className="rounded-md bg-[var(--ui-input)]/70 px-2 py-1 border border-[var(--ui-border-subtle)]">
                      {fcopy.defaultFontMix.numbersPart}
                    </div>
                    <div className="rounded-md bg-[var(--ui-input)]/70 px-2 py-1 border border-[var(--ui-border-subtle)]">
                      {fcopy.defaultFontMix.restPart}
                    </div>
                  </div>
                  <p
                    className="mt-2.5 text-lg text-[var(--ui-text-strong)] tabular-nums"
                    style={{ fontFamily: resolveFontFamily('default', 'default', [], customFonts) }}
                  >
                    {copy.fonts.sampleText}
                  </p>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    globalFont === 'default'
                      ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                      : 'border border-[var(--ui-border)]'
                  }`}
                >
                  {globalFont === 'default' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>

              {BUILTIN_FONT_OPTIONS.map((font) => {
                const active = globalFont === font.id;
                const cssFamily = resolveFontFamily('default', font.id, [], customFonts);
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => setGlobalFont(font.id)}
                    className={`flex items-start justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                      active
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{font.label}</div>
                      <div className="mt-0.5 text-xs text-[var(--ui-text-subtle)]">
                        {copy.fonts.builtinDescs[font.id]}
                      </div>
                      <div
                        className="mt-2 text-base text-[var(--ui-text-strong)] truncate tabular-nums"
                        style={{ fontFamily: cssFamily }}
                      >
                        {copy.fonts.sampleText}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        active
                          ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                          : 'border border-[var(--ui-border)]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                );
              })}

              {customFonts.length > 0 && (
                <>
                  <div className="sm:col-span-2 pt-2 text-xs font-medium text-[var(--ui-text-subtle)]">
                    {copy.fonts.personalHeading}
                  </div>
                  {customFonts.map((uf) => {
                    const key: WidgetFontFamily = `userfont:${uf.id}`;
                    const active = globalFont === key;
                    return (
                      <button
                        key={uf.id}
                        type="button"
                        onClick={() => setGlobalFont(key)}
                        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                            : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{uf.name}</div>
                          <div
                            className="mt-1 text-base text-[var(--ui-text-strong)] truncate"
                            style={{ fontFamily: resolveFontFamily('default', key, [], customFonts) }}
                          >
                            {copy.fonts.sampleText}
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                              : 'border border-[var(--ui-border)]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[var(--ui-text-subtle)] border-t border-[var(--ui-border-subtle)] pt-3.5">
              {copy.fonts.noMixNote}
            </p>
          </div>
        );

      case 3:
        return (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
                {fcopy.onboardingPresets.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ui-text-muted)]">
                {fcopy.onboardingPresets.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {PRESET_ORDER.map((presetId) => {
                const active = selectedPreset === presetId && !presetCustomized;
                const meta = fcopy.onboardingPresets.presets[presetId];
                return (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => handleSelectPreset(presetId)}
                    className={`flex flex-col gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                      active
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <PresetWireframe preset={presetId} active={active} />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{meta.name}</div>
                        <div className="text-[11px] text-[var(--ui-text-subtle)]">
                          {meta.tagline}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          active
                            ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                            : 'border border-[var(--ui-border)]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--ui-text-muted)]">
                      {meta.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[var(--ui-text-subtle)] border-t border-[var(--ui-border-subtle)] pt-3.5">
              {fcopy.onboardingPresets.customizeNote}
            </p>
          </div>
        );

      case 4:
        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
                  {copy.widgets.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--ui-text-muted)] max-w-xl">
                  {copy.widgets.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPresetCustomized(true);
                    setSelectedWidgets(ONBOARDING_RECOMMENDED_WIDGETS);
                  }}
                  className="text-[var(--ui-secondary)] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {copy.widgets.selectRecommended}
                </button>
                <span aria-hidden="true" className="opacity-35">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPresetCustomized(true);
                    setSelectedWidgets(ONBOARDING_WIDGET_ORDER);
                  }}
                  className="text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {copy.widgets.selectAll}
                </button>
                <span aria-hidden="true" className="opacity-35">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPresetCustomized(true);
                    setSelectedWidgets(ONBOARDING_SKIP_WIDGETS);
                  }}
                  className="text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {copy.widgets.clearAll}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto eifokladka-scroll pr-1">
              {ONBOARDING_WIDGET_ORDER.map((type) => {
                const selected = selectedWidgets.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleWidget(type)}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer min-h-[76px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                      selected
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 ${
                        selected ? 'text-[var(--ui-secondary)]' : 'text-[var(--ui-text-subtle)]'
                      }`}
                    >
                      {WIDGET_ICONS[type]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold truncate">
                          {t.widgets.types[type]}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                              : 'border border-[var(--ui-border)]'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[var(--ui-text-muted)] line-clamp-2">
                        {t.widgets.descriptions[type]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ui-text-subtle)] border-t border-[var(--ui-border-subtle)] pt-3.5">
              <span className="tabular-nums">
                {selectedWidgets.length > 0
                  ? copy.widgets.selectedCount(selectedWidgets.length)
                  : copy.widgets.emptyWarning}
              </span>
              <span>{copy.widgets.skipNote}</span>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-5 max-h-[62vh] overflow-y-auto eifokladka-scroll pr-1">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text-strong)] [text-wrap:balance]">
                {copy.background.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ui-text-muted)]">{copy.background.subtitle}</p>
            </div>

            {/* Source picker */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[var(--ui-text-muted)]">
                {copy.background.sourceLabel}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {BG_SOURCES.map((src) => {
                  const active = source === src;
                  const meta = copy.background.sources[src];
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => handleSourceSelect(src)}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)]/70 ${
                        active
                          ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                          : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 shrink-0 ${
                          active ? 'text-[var(--ui-secondary)]' : 'text-[var(--ui-text-subtle)]'
                        }`}
                      >
                        {SOURCE_ICONS[src]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{meta.title}</div>
                        <p className="mt-0.5 text-[11px] leading-snug text-[var(--ui-text-muted)]">
                          {meta.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {source === 'builtin' && (
                <div className="pt-2 space-y-2">
                  <div className="text-xs text-[var(--ui-text-muted)]">
                    {copy.background.builtinPickLabel}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {BUILTIN_WALLPAPERS.map((wp, idx) => {
                      const active = builtinIndex % BUILTIN_WALLPAPERS.length === idx;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() => setBuiltinIndex(idx)}
                          className={`relative aspect-[16/10] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--ui-primary)] ring-2 ring-[var(--ui-primary)]/40'
                              : 'border-[var(--ui-border)] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={wp.url}
                            alt={wp.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-[10px] font-medium text-white text-left truncate">
                            {wp.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {source === 'unsplash' && (
                <div className="pt-2 space-y-1.5">
                  <label className="block text-xs text-[var(--ui-text-muted)]">
                    {copy.background.unsplashQueryLabel}
                  </label>
                  <input
                    type="text"
                    value={unsplashQuery}
                    onChange={(e) => setUnsplashQuery(e.target.value)}
                    placeholder="minimalist landscape"
                    className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-3 py-2 text-sm text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)]"
                  />
                  <p className="text-[11px] text-[var(--ui-text-subtle)]">
                    {copy.background.unsplashKeyHint}
                  </p>
                </div>
              )}

              {source === 'customUrl' && (
                <div className="pt-2 space-y-1.5">
                  <label className="block text-xs text-[var(--ui-text-muted)]">
                    {copy.background.customUrlLabel}
                  </label>
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder={copy.background.customUrlPlaceholder}
                    className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-3 py-2 text-sm text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)]"
                  />
                </div>
              )}

              {source === 'local' && (
                <p className="pt-1 text-xs text-[var(--ui-text-subtle)]">
                  {copy.background.localHint}
                </p>
              )}
            </div>

            {/* Animation picker + live local preview */}
            <div className="border-t border-[var(--ui-border-subtle)] pt-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <div className="text-xs font-medium text-[var(--ui-text-muted)]">
                  {copy.background.animLabel}
                </div>
                <div className="text-[11px] text-[var(--ui-text-subtle)]">
                  {copy.background.previewHint}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-4 items-start">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {WALLPAPER_TRANSITION_LIST.map((tType) => {
                      const active = transitionType === tType;
                      return (
                        <button
                          key={tType}
                          type="button"
                          onClick={() => setTransitionType(tType)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium text-center transition-colors cursor-pointer whitespace-nowrap truncate ${
                            active
                              ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                              : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)]'
                          }`}
                        >
                          {enh.transitions.types[tType]}
                        </button>
                      );
                    })}
                  </div>

                  {activeDirections.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[var(--ui-text-subtle)]">
                        {copy.background.animDirectionLabel}:
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeDirections.map((dir) => {
                          const active = activeDirection === dir;
                          return (
                            <button
                              key={dir}
                              type="button"
                              onClick={() =>
                                setDirections((prev) => ({ ...prev, [transitionType]: dir }))
                              }
                              className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[var(--ui-secondary-container)] border-[var(--ui-secondary)] text-[var(--ui-on-secondary-container)]'
                                  : 'bg-[var(--ui-card)] border-[var(--ui-border)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                              }`}
                            >
                              {enh.transitions.directions[dir]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {transitionType !== 'none' && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[var(--ui-text-subtle)] shrink-0">
                        {copy.background.animDurationLabel}:
                      </span>
                      <input
                        type="range"
                        min={200}
                        max={2000}
                        step={50}
                        value={activeDuration}
                        onChange={(e) =>
                          setDurations((prev) => ({
                            ...prev,
                            [transitionType]: Number(e.target.value),
                          }))
                        }
                        className="m3-slider flex-1"
                      />
                      <span className="text-xs text-[var(--ui-text)] tabular-nums w-14 text-right shrink-0">
                        {activeDuration} ms
                      </span>
                    </div>
                  )}
                </div>

                <TransitionPreview
                  transitionType={transitionType}
                  transitionDirection={activeDirection}
                  durationMs={activeDuration}
                  label={enh.transitions.types[transitionType]}
                  playLabel={enh.transitions.previewBtn}
                  active={!exiting}
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`${themeClass} fixed inset-0 z-[1500] flex items-center justify-center p-4 sm:p-6 overflow-y-auto ${
        exiting ? 'ob-overlay-exit pointer-events-none' : ''
      }`}
      style={{
        background:
          settingsTheme === 'light'
            ? `radial-gradient(circle at 50% 25%, ${currentTone}44 0%, #e7ecf4 58%, #dce3ee 100%)`
            : `radial-gradient(circle at 50% 25%, ${currentTone}cc 0%, #0d1119 58%, #07090e 100%)`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.appName}
    >
      <div className="w-full max-w-[840px] rounded-[24px] bg-[var(--ui-shell)] border border-[var(--ui-border)] shadow-[var(--ui-shadow)] backdrop-blur-xl overflow-hidden flex flex-col max-h-[92vh] text-[var(--ui-text)]">
        {/* Quiet progress header */}
        <div className="px-6 sm:px-8 pt-5 pb-4 border-b border-[var(--ui-border-subtle)] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="./icons/EifokladkaLogo.svg" alt="" className="w-6 h-5 object-contain shrink-0" />
            <span className="text-sm font-semibold text-[var(--ui-text-strong)] whitespace-nowrap truncate">
              {t.appName}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-[var(--ui-text-subtle)] tabular-nums whitespace-nowrap">
              {copy.stepOf(step + 1, TOTAL_STEPS)}
            </span>
            <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-200 ${
                    idx === step
                      ? 'w-6 bg-[var(--ui-primary)]'
                      : idx < step
                      ? 'w-4 bg-[var(--ui-secondary)]'
                      : 'w-3 bg-[var(--ui-track)]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Main animated step body */}
        <div className="px-6 sm:px-8 py-6 flex-1 min-h-0 overflow-y-auto eifokladka-scroll">
          <div key={step} className="ob-step-enter">
            {renderStepContent()}
          </div>
        </div>

        {/* Footer controls */}
        <div className="px-6 sm:px-8 py-4 border-t border-[var(--ui-border-subtle)] bg-[var(--ui-rail)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{copy.back}</span>
              </button>
            ) : (
              <div />
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {step === 4 && (
              <button
                type="button"
                onClick={handleSkipWidgetsStep}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.widgets.skipToBasic}
              </button>
            )}

            {step < TOTAL_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-sm font-semibold transition-opacity cursor-pointer whitespace-nowrap shadow-sm"
              >
                <span>{step === 0 ? copy.startBtn : copy.next}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleFinish()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-sm font-semibold transition-opacity cursor-pointer whitespace-nowrap shadow-sm"
              >
                <span>{copy.finish}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
