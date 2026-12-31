import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Command, Lock, Pencil, Pin, Settings } from 'lucide-react';
import {
  AmbientSoundsConfig,
  AppLanguage,
  AppSettings,
  BackgroundSettings,
  CreditsPosition,
  CreditsSize,
  CustomFontMix,
  CustomUserFont,
  DEFAULT_LANGUAGE,
  EuforiaConfig,
  isAppLanguage,
  LayoutSettings,
  NoteConfig,
  NumberFormatId,
  PomodoroConfig,
  PreloadedWallpaper,
  QuickLinksConfig,
  SaludoConfig,
  SavedLayoutProfile,
  SearchConfig,
  ShortcutSite,
  TimerConfig,
  TodoConfig,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WaterConfig,
  WidgetFontFamily,
  WidgetInstance,
  WidgetType,
} from './types/app';
import {
  BUILTIN_WALLPAPERS,
  createInitialSettings,
  createWidgetDefaults,
  DEFAULT_TRANSITION_DIRECTIONS,
  DEFAULT_TRANSITION_DURATIONS,
} from './data/defaults';
import { TRANSLATIONS } from './i18n/translations';
import { UI_EXTRA } from './i18n/uiLabels';
import { FEATURE_COPY } from './i18n/features';
import {
  EUFORIA_LOCALIZED_TITLE,
  injectCustomFontMixStyles,
  injectCustomUserFontStyles,
  LEGACY_ELAPSED_TITLES,
  resolveFontFamily,
} from './utils/fonts';
import { NUMBER_FORMAT_IDS, setActiveNumberFormat } from './utils/numberFormat';
import {
  isDynamicTabTitleMode,
  isTabTitleMode,
  MAX_CUSTOM_TAB_TITLE,
  resolveTabTitle,
} from './utils/tabTitle';
import {
  fetchPicsumBatch,
  fetchPicsumPhoto,
  fetchUnsplashBatch,
  fetchUnsplashRandom,
  preloadImageUrl,
} from './utils/wallpaperServices';
import {
  hasHostPermission,
  isExtensionEnvironment,
  loadFirefoxTopSites,
  loadSettings,
  requestHostPermission,
  safeUrl,
  saveSettings,
  subscribeToExternalSettings,
} from './utils/storage';
import {
  AlignMode,
  Bounds,
  computeAlignedBounds,
  computeDistributedBounds,
  computeMatchedSizeBounds,
  DistributeMode,
  MatchSizeMode,
  projectWidgetBounds,
  rectsIntersect,
  SnapGuides,
  unprojectWidgetBounds,
  ViewportSize,
} from './utils/canvasMath';
import { getNextCycleCopy } from './i18n/nextCycleCopy';
import {
  clearLocalWallpapers,
  getAllLocalWallpapers,
  putLocalWallpaper,
} from './utils/localImageStore';
import {
  clearCustomFontFiles,
  getAllCustomFontFiles,
  StoredFontBlob,
} from './utils/fontFileStore';
import {
  applyLayoutPreset,
  applyThemePresetToWidget,
  ENHANCE_LABELS,
  LayoutPresetId,
  WIDGET_THEME_PRESETS,
  WidgetThemePresetId,
} from './utils/layoutPresets';
import { subscribeMinute } from './utils/scheduler';
import { sanitizeCustomCss } from './utils/settingsSanitizer';
import { WidgetSurface } from './components/widgets/shared/WidgetEngine';
import { ClockWidget } from './components/widgets/core/ClockWidget';
import { SearchWidget } from './components/widgets/core/SearchWidget';
import { TopSitesWidget } from './components/widgets/core/TopSitesWidget';
import { EdadWidget } from './components/widgets/native/EdadWidget';
import { EuforiaWidget } from './components/widgets/native/EuforiaWidget';
import { LatidosWidget } from './components/widgets/native/LatidosWidget';
import { SaludoWidget } from './components/widgets/native/SaludoWidget';
import { ViajeUniversalWidget } from './components/widgets/native/ViajeUniversalWidget';
import { IframeWidget } from './components/widgets/custom/IframeWidget';
import { NoteWidget } from './components/widgets/custom/NoteWidget';
import { CountdownWidget } from './components/widgets/custom/CountdownWidget';
import { QuickLinksWidget } from './components/widgets/custom/QuickLinksWidget';
import { PomodoroWidget } from './components/widgets/custom/PomodoroWidget';
import { TimerWidget } from './components/widgets/custom/TimerWidget';
import { TodoWidget } from './components/widgets/custom/TodoWidget';
import { WaterWidget } from './components/widgets/custom/WaterWidget';
import { AmbientSoundsWidget } from './components/widgets/custom/AmbientSoundsWidget';
import { CalculatorWidget } from './components/widgets/custom/CalculatorWidget';
import { DraggableWidgetFrame } from './components/canvas/DraggableWidgetFrame';
import { CanvasEditToolbar } from './components/canvas/CanvasEditToolbar';
import { CommandPalette } from './components/canvas/CommandPalette';
import { WallpaperCrossfade } from './components/canvas/WallpaperCrossfade';
import type { SettingsTab } from './components/settings/SettingsDrawer';
import { ZeroOpacityConfirmModal } from './components/settings/ZeroOpacityConfirmModal';
import type { OnboardingResult } from './components/onboarding/OnboardingFlow';
import { EditorTooltips } from './components/onboarding/EditorTooltips';
import {
  buildOnboardingPresetLayout,
  buildWidgetsForOnboarding,
} from './utils/onboardingLayout';

const SettingsDrawer = React.lazy(() =>
  import('./components/settings/SettingsDrawer').then((m) => ({ default: m.SettingsDrawer }))
);
const OnboardingFlow = React.lazy(() =>
  import('./components/onboarding/OnboardingFlow').then((m) => ({ default: m.OnboardingFlow }))
);

const SAVE_DEBOUNCE_MS = 400;

/**
 * Strips heavy inline base64 local wallpapers and transient prefetch queues before
 * undo diffing/cloning so the undo stack stays tiny (KB instead of tens of MB).
 */
function stripTransientForUndo(s: AppSettings): AppSettings {
  return {
    ...s,
    background: {
      ...s.background,
      preloadQueues: { unsplash: [], picsum: [] },
      lastUpdated: 0,
      localDataUrl: '',
      localGallery: (s.background.localGallery || []).map((g) => ({
        id: g.id,
        name: g.name,
        dataUrl: '',
      })),
    },
  };
}

function parseHHMM(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((value || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (!Number.isFinite(h) || !Number.isFinite(min) || h < 0 || h > 23 || min < 0 || min > 59) {
    return null;
  }
  return h * 60 + min;
}

function isTimeInWindow(nowMinutes: number, startTime: string, endTime: string): boolean {
  const start = parseHHMM(startTime);
  const end = parseHHMM(endTime);
  if (start === null || end === null) return false;
  if (start === end) return true;
  if (start < end) {
    return nowMinutes >= start && nowMinutes < end;
  }
  // Overnight range (e.g. 22:00 -> 06:00)
  return nowMinutes >= start || nowMinutes < end;
}

function syncActiveLayoutWidgets(
  savedLayouts: SavedLayoutProfile[] | undefined,
  activeLayoutId: string | null | undefined,
  nextWidgets: WidgetInstance[]
): SavedLayoutProfile[] {
  const list = Array.isArray(savedLayouts) ? savedLayouts : [];
  if (!activeLayoutId) return list;
  let found = false;
  const updated = list.map((layout) => {
    if (layout.id !== activeLayoutId) return layout;
    found = true;
    return { ...layout, widgets: nextWidgets };
  });
  return found ? updated : list;
}

interface WidgetCanvasItemProps {
  widget: WidgetInstance;
  displayBounds: Bounds;
  allWidgets: WidgetInstance[];
  allDisplayBounds: Record<string, Bounds>;
  layout: LayoutSettings;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  globalFont: WidgetFontFamily;
  customFontMixes: CustomFontMix[];
  customFonts: CustomUserFont[];
  defaultSearchEngine: string;
  customSearchUrl: string;
  firefoxSites: ShortcutSite[];
  manualSites: ShortcutSite[];
  isEditing: boolean;
  isSelected: boolean;
  selectedIds: string[];
  elevated: boolean;
  isTourTarget: boolean;
  label: string;
  configureLabel: string;
  duplicateLabel: string;
  deleteLabel: string;
  onSelect: (id: string, additive: boolean) => void;
  onUpdateBounds: (id: string, next: Bounds) => void;
  onBatchUpdateBounds: (updates: Record<string, Bounds>) => void;
  onConfigure: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onGuidesChange: (guides: SnapGuides) => void;
  onUpdateWidget: (id: string, patch: Partial<WidgetInstance>) => void;
  onSearchDropdownChange: (id: string, open: boolean) => void;
}

const WidgetCanvasItem: React.FC<WidgetCanvasItemProps> = React.memo(({
  widget,
  displayBounds,
  allWidgets,
  allDisplayBounds,
  layout,
  appLanguage,
  numberFormat,
  globalFont,
  customFontMixes,
  customFonts,
  defaultSearchEngine,
  customSearchUrl,
  firefoxSites,
  manualSites,
  isEditing,
  isSelected,
  selectedIds,
  elevated,
  isTourTarget,
  label,
  configureLabel,
  duplicateLabel,
  deleteLabel,
  onSelect,
  onUpdateBounds,
  onBatchUpdateBounds,
  onConfigure,
  onDuplicate,
  onDelete,
  onGuidesChange,
  onUpdateWidget,
  onSearchDropdownChange,
}) => {
  const widgetRef = useRef(widget);
  widgetRef.current = widget;

  const handleOpenSettings = useCallback(() => {
    onConfigure(widgetRef.current.id);
  }, [onConfigure]);

  const handleChangeEngine = useCallback(
    (engineId: string) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as SearchConfig), engineId } });
    },
    [onUpdateWidget]
  );

  const handleDropdownOpenChange = useCallback(
    (open: boolean) => {
      onSearchDropdownChange(widgetRef.current.id, open);
    },
    [onSearchDropdownChange]
  );

  const handleUpdateNoteConfig = useCallback(
    (patch: Partial<NoteConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as NoteConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdateQuickLinksConfig = useCallback(
    (patch: Partial<QuickLinksConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as QuickLinksConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdatePomodoroConfig = useCallback(
    (patch: Partial<PomodoroConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as PomodoroConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdateTimerConfig = useCallback(
    (patch: Partial<TimerConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as TimerConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdateTodoConfig = useCallback(
    (patch: Partial<TodoConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as TodoConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdateWaterConfig = useCallback(
    (patch: Partial<WaterConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as WaterConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  const handleUpdateAmbientConfig = useCallback(
    (patch: Partial<AmbientSoundsConfig>) => {
      const cur = widgetRef.current;
      onUpdateWidget(cur.id, { config: { ...(cur.config as AmbientSoundsConfig), ...patch } });
    },
    [onUpdateWidget]
  );

  let inner: React.ReactNode = null;
  switch (widget.type) {
    case 'clock':
      inner = <ClockWidget instance={widget} appLanguage={appLanguage} />;
      break;
    case 'search':
      inner = (
        <SearchWidget
          instance={widget}
          appLanguage={appLanguage}
          defaultEngineId={defaultSearchEngine}
          defaultCustomUrl={customSearchUrl}
          onChangeEngine={handleChangeEngine}
          onDropdownOpenChange={handleDropdownOpenChange}
        />
      );
      break;
    case 'topSites':
      inner = (
        <TopSitesWidget
          instance={widget}
          firefoxSites={firefoxSites}
          manualSites={manualSites}
        />
      );
      break;
    case 'edad':
      inner = (
        <EdadWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onOpenSettings={handleOpenSettings}
        />
      );
      break;
    case 'euforia':
      inner = (
        <EuforiaWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          globalFont={globalFont}
          onOpenSettings={handleOpenSettings}
        />
      );
      break;
    case 'latidos':
      inner = (
        <LatidosWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onOpenSettings={handleOpenSettings}
        />
      );
      break;
    case 'saludo':
      inner = <SaludoWidget instance={widget} />;
      break;
    case 'viaje':
      inner = (
        <ViajeUniversalWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
        />
      );
      break;
    case 'iframe':
      inner = (
        <IframeWidget
          instance={widget}
          appLanguage={appLanguage}
          isEditing={isEditing}
          onOpenSettings={handleOpenSettings}
        />
      );
      break;
    case 'note':
      inner = (
        <NoteWidget
          instance={widget}
          appLanguage={appLanguage}
          onUpdateConfig={handleUpdateNoteConfig}
        />
      );
      break;
    case 'countdown':
      inner = (
        <CountdownWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onOpenSettings={handleOpenSettings}
        />
      );
      break;
    case 'quickLinks':
      inner = (
        <QuickLinksWidget
          instance={widget}
          appLanguage={appLanguage}
          onUpdateConfig={handleUpdateQuickLinksConfig}
        />
      );
      break;
    case 'pomodoro':
      inner = (
        <PomodoroWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onUpdateConfig={handleUpdatePomodoroConfig}
        />
      );
      break;
    case 'timer':
      inner = (
        <TimerWidget
          instance={widget}
          appLanguage={appLanguage}
          onUpdateConfig={handleUpdateTimerConfig}
        />
      );
      break;
    case 'todo':
      inner = (
        <TodoWidget
          instance={widget}
          appLanguage={appLanguage}
          onUpdateConfig={handleUpdateTodoConfig}
        />
      );
      break;
    case 'water':
      inner = (
        <WaterWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onUpdateConfig={handleUpdateWaterConfig}
        />
      );
      break;
    case 'ambientSounds':
      inner = (
        <AmbientSoundsWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
          onUpdateConfig={handleUpdateAmbientConfig}
        />
      );
      break;
    case 'calculator':
      inner = (
        <CalculatorWidget
          instance={widget}
          appLanguage={appLanguage}
          numberFormat={numberFormat}
        />
      );
      break;
  }

  return (
    <DraggableWidgetFrame
      instance={widget}
      displayBounds={displayBounds}
      allWidgets={allWidgets}
      allDisplayBounds={allDisplayBounds}
      layout={layout}
      isEditing={isEditing}
      isSelected={isSelected}
      selectedIds={selectedIds}
      elevated={elevated}
      isTourTarget={isTourTarget}
      label={label}
      configureLabel={configureLabel}
      duplicateLabel={duplicateLabel}
      deleteLabel={deleteLabel}
      onSelect={onSelect}
      onUpdateBounds={onUpdateBounds}
      onBatchUpdateBounds={onBatchUpdateBounds}
      onConfigure={onConfigure}
      onDuplicate={onDuplicate}
      onDelete={onDelete}
      onGuidesChange={onGuidesChange}
    >
      <WidgetSurface
        surface={widget.surface}
        globalFont={globalFont}
        customFontMixes={customFontMixes}
        customFonts={customFonts}
        allowOverflow={widget.type === 'search' || widget.surface.fontScale > 2}
      >
        {inner}
      </WidgetSurface>
    </DraggableWidgetFrame>
  );
});

const PREVIEW_HINT: Record<AppLanguage, string> = {
  es: 'Pulsa en cualquier lugar para volver a ajustes',
  en: 'Click anywhere to return to settings',
  ru: 'Нажмите в любом месте, чтобы вернуться в настройки',
  pl: 'Kliknij dowolne miejsce, aby wrócić do ustawień',
  de: 'Klicke irgendwo, um zu den Einstellungen zurückzukehren',
  pt: 'Clique em qualquer lugar para voltar às configurações',
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => createInitialSettings());
  const [hydrated, setHydrated] = useState(false);
  const [firefoxSites, setFirefoxSites] = useState<ShortcutSite[]>([]);

  // Keep global number format utility synchronized for all widgets and sliders
  setActiveNumberFormat(settings.numberFormat || 'auto');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerEverOpened, setDrawerEverOpened] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');
  const [inspectedWidgetId, setInspectedWidgetId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedWidgetIds, setSelectedWidgetIds] = useState<string[]>([]);
  const [searchMenuOpenId, setSearchMenuOpenId] = useState<string | null>(null);
  const [guides, setGuides] = useState<SnapGuides>({ vertical: [], horizontal: [] });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [viewport, setViewport] = useState<ViewportSize>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [marqueeRect, setMarqueeRect] = useState<Bounds | null>(null);
  const marqueeStartRef = useRef<{ x: number; y: number } | null>(null);
  const skipNextCanvasClickRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;
    const onResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setViewport({ width: window.innerWidth, height: window.innerHeight });
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!isEditing && selectedWidgetIds.length > 0) {
      setSelectedWidgetIds([]);
    }
  }, [isEditing, selectedWidgetIds.length]);

  useEffect(() => {
    if (drawerOpen && !drawerEverOpened) {
      setDrawerEverOpened(true);
    }
  }, [drawerOpen, drawerEverOpened]);

  const [zeroOpacityModalOpen, setZeroOpacityModalOpen] = useState(false);
  const [settingsBtnHovered, setSettingsBtnHovered] = useState(false);

  const [bgLoading, setBgLoading] = useState(false);
  const [preloadLoading, setPreloadLoading] = useState(false);
  const [bgError, setBgError] = useState<string | null>(null);
  const [bgFallbackBuiltin, setBgFallbackBuiltin] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [fontBlobs, setFontBlobs] = useState<StoredFontBlob[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [onboardingExiting, setOnboardingExiting] = useState(false);
  const [justCompletedOnboarding, setJustCompletedOnboarding] = useState(false);

  // In-memory-only preview blob URLs for local files/folders selected in the current session (never persisted!)
  const [sessionLocalUrls, setSessionLocalUrls] = useState<Record<string, string>>({});
  const sessionLocalUrlsRef = useRef<Record<string, string>>({});
  sessionLocalUrlsRef.current = sessionLocalUrls;

  const undoStackRef = useRef<AppSettings[]>([]);
  const redoStackRef = useRef<AppSettings[]>([]);
  const prevSettingsRef = useRef<AppSettings | null>(null);
  const lastUndoPushAtRef = useRef<number>(0);
  const isUndoingRef = useRef<boolean>(false);
  const applyingExternalSyncRef = useRef<boolean>(false);

  const refillInFlightRef = useRef<{ unsplash: boolean; picsum: boolean }>({
    unsplash: false,
    picsum: false,
  });
  const photoParamsEpochRef = useRef<{ unsplash: number; picsum: number }>({
    unsplash: 0,
    picsum: 0,
  });
  const didAutoLoadOnTabRef = useRef(false);
  const lastAutoSwitchedLayoutIdRef = useRef<string | null>(null);
  const photoRefreshTimerRef = useRef<number | null>(null);
  const settingsRef = useRef<AppSettings>(settings);
  settingsRef.current = settings;

  const handleRegisterFontBlob = useCallback((blob: StoredFontBlob) => {
    setFontBlobs((prev) => [...prev.filter((b) => b.id !== blob.id), blob]);
  }, []);

  const handleRemoveFontBlob = useCallback((id: string) => {
    setFontBlobs((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Revoke any ephemeral session preview URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(sessionLocalUrlsRef.current).forEach((u) => {
        if (u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
    };
  }, []);

  const handleRegisterSessionLocalUrls = useCallback((nextMap: Record<string, string>) => {
    setSessionLocalUrls((prev) => {
      // Revoke overwritten blob URLs that are no longer referenced
      Object.entries(prev).forEach(([k, u]) => {
        if (u.startsWith('blob:') && nextMap[k] !== u && !Object.values(nextMap).includes(u)) {
          URL.revokeObjectURL(u);
        }
      });
      return { ...prev, ...nextMap };
    });
  }, []);

  // Hydrate persisted settings, IndexedDB local images & custom fonts; migrate legacy values
  useEffect(() => {
    let alive = true;
    (async () => {
      const [saved, dbImages, dbFonts] = await Promise.all([
        loadSettings(),
        getAllLocalWallpapers(),
        getAllCustomFontFiles(),
      ]);
      if (alive) {
        setFontBlobs(dbFonts);
      }
      if (alive && saved && Array.isArray(saved.widgets)) {
        const fresh = createInitialSettings();
        const savedBg = saved.background || ({} as Partial<AppSettings['background']>);
        const savedQueues = savedBg.preloadQueues || { unsplash: [], picsum: [] };

        // Merge IndexedDB media blobs with persisted gallery metadata; migrate legacy inline base64
        const dbMap = new Map(dbImages.map((img) => [img.id, img]));
        const savedGallery = Array.isArray(savedBg.localGallery) ? savedBg.localGallery : [];
        const hydratedGallery = [];
        for (const item of savedGallery) {
          const fromDb = dbMap.get(item.id);
          if (fromDb) {
            hydratedGallery.push(fromDb);
          } else if (item.dataUrl) {
            void putLocalWallpaper(item);
            hydratedGallery.push(item);
          }
        }
        const seenIds = new Set(hydratedGallery.map((g) => g.id));
        for (const img of dbImages) {
          if (!seenIds.has(img.id)) {
            hydratedGallery.push(img);
          }
        }

        const activeLocalItem =
          hydratedGallery.find((g) => g.id === savedBg.localActiveId) || hydratedGallery[0];
        const hydratedLocalDataUrl = activeLocalItem?.dataUrl || savedBg.localDataUrl || '';

        const migratedWidgets: WidgetInstance[] = saved.widgets.map((w) => {
          if (w.type === 'saludo') {
            const cfg = (w.config || {}) as SaludoConfig;
            return {
              ...w,
              surface: {
                ...w.surface,
                fontFamily: w.surface?.fontFamily || 'default',
              },
              config: {
                ...cfg,
                color: cfg.color || '#FFFFFF',
                allowEmoji: cfg.allowEmoji ?? true,
                mixLanguages:
                  Array.isArray(cfg.mixLanguages) && cfg.mixLanguages.length > 0
                    ? cfg.mixLanguages
                    : (['es', 'de', 'ru'] as AppLanguage[]),
                customPhrases: Array.isArray(cfg.customPhrases) ? cfg.customPhrases : [],
                customEntries: Array.isArray(cfg.customEntries) ? cfg.customEntries : [],
                disabledDefaults: Array.isArray(cfg.disabledDefaults) ? cfg.disabledDefaults : [],
                customMode: cfg.customMode === 'exclusive' ? ('exclusive' as const) : ('expand' as const),
                shuffleNonce: cfg.shuffleNonce || 0,
              },
            };
          }
          if (w.type === 'euforia') {
            const cfg = (w.config || {}) as EuforiaConfig;
            const wLang = (w.language === 'mix' ? saved.language || 'es' : w.language) as AppLanguage;
            const rawTitle = (cfg.title || '').trim();
            const migratedTitle =
              !cfg.customTitleEnabled && (!rawTitle || LEGACY_ELAPSED_TITLES.has(rawTitle))
                ? EUFORIA_LOCALIZED_TITLE[wLang] || 'Tiempo'
                : cfg.title;
            return {
              ...w,
              surface: {
                ...w.surface,
                fontFamily: w.surface?.fontFamily || 'default',
              },
              config: {
                ...cfg,
                title: migratedTitle,
                titleFontSize: typeof cfg.titleFontSize === 'number' ? cfg.titleFontSize : 1.0,
              },
            };
          }
          return {
            ...w,
            surface: {
              ...w.surface,
              fontFamily: w.surface?.fontFamily || 'default',
            },
          };
        });

        // Migrate legacy directional wallpaper transition types into unified type + direction
        const rawTrans = String(savedBg.transitionType || 'fade');
        let migratedType: WallpaperTransitionType = 'fade';
        const migratedDirs: Record<WallpaperTransitionType, WallpaperTransitionDirection> = {
          ...DEFAULT_TRANSITION_DIRECTIONS,
          ...(savedBg.transitionDirections || {}),
        };
        if (rawTrans === 'zoomIn') {
          migratedType = 'zoom';
          migratedDirs.zoom = 'in';
        } else if (rawTrans === 'zoomOut') {
          migratedType = 'zoom';
          migratedDirs.zoom = 'out';
        } else if (rawTrans === 'slideLeft') {
          migratedType = 'slide';
          migratedDirs.slide = 'left';
        } else if (rawTrans === 'slideUp') {
          migratedType = 'slide';
          migratedDirs.slide = 'up';
        } else if (
          rawTrans === 'none' ||
          rawTrans === 'fade' ||
          rawTrans === 'zoom' ||
          rawTrans === 'slide' ||
          rawTrans === 'blurFade' ||
          rawTrans === 'curtain' ||
          rawTrans === 'flip' ||
          rawTrans === 'iris' ||
          rawTrans === 'split' ||
          rawTrans === 'random'
        ) {
          migratedType = rawTrans;
        }

        const nextSettings: AppSettings = {
          ...fresh,
          ...saved,
          language: isAppLanguage(saved.language) ? saved.language : DEFAULT_LANGUAGE,
          numberFormat:
            saved.numberFormat && NUMBER_FORMAT_IDS.includes(saved.numberFormat)
              ? saved.numberFormat
              : 'auto',
          settingsTheme: saved.settingsTheme === 'light' ? 'light' : 'dark',
          tabTitleMode: isTabTitleMode(saved.tabTitleMode) ? saved.tabTitleMode : 'appName',
          customTabTitle:
            typeof saved.customTabTitle === 'string'
              ? saved.customTabTitle.slice(0, MAX_CUSTOM_TAB_TITLE)
              : '',
          globalFont: saved.globalFont || 'default',
          customFontMixes: Array.isArray(saved.customFontMixes) ? saved.customFontMixes : [],
          customFonts: Array.isArray(saved.customFonts) ? saved.customFonts : [],
          layout: {
            ...fresh.layout,
            ...(saved.layout || {}),
            snapToWidgets: saved.layout?.snapToWidgets ?? true,
            responsiveMode: saved.layout?.responsiveMode === 'fixed' ? 'fixed' : 'adaptive',
            referenceWidth:
              typeof saved.layout?.referenceWidth === 'number' && saved.layout.referenceWidth >= 320
                ? saved.layout.referenceWidth
                : window.innerWidth,
            referenceHeight:
              typeof saved.layout?.referenceHeight === 'number' && saved.layout.referenceHeight >= 240
                ? saved.layout.referenceHeight
                : window.innerHeight,
            showEditShortcutOnHover: saved.layout?.showEditShortcutOnHover ?? true,
          },
          savedLayouts: Array.isArray(saved.savedLayouts) ? saved.savedLayouts : [],
          activeLayoutId: typeof saved.activeLayoutId === 'string' ? saved.activeLayoutId : undefined,
          autoSwitchLayoutsByTime: Boolean(saved.autoSwitchLayoutsByTime ?? false),
          background: {
            ...fresh.background,
            ...savedBg,
            locked: Boolean(savedBg.locked ?? false),
            history: Array.isArray(savedBg.history) ? savedBg.history.slice(-20) : [],
            historyIndex:
              typeof savedBg.historyIndex === 'number' ? savedBg.historyIndex : -1,
            autoLoadOnNewTab: Boolean(savedBg.autoLoadOnNewTab ?? false),
            rotationMinutes:
              typeof savedBg.rotationMinutes === 'number' ? Math.max(0, savedBg.rotationMinutes) : 0,
            preloadCount:
              typeof savedBg.preloadCount === 'number'
                ? Math.max(1, Math.min(5, savedBg.preloadCount))
                : 2,
            preloadQueues: {
              unsplash: Array.isArray(savedQueues.unsplash) ? savedQueues.unsplash.slice(0, 5) : [],
              picsum: Array.isArray(savedQueues.picsum) ? savedQueues.picsum.slice(0, 5) : [],
            },
            transitionType: migratedType,
            transitionDirections: migratedDirs,
            transitionDurations: {
              ...DEFAULT_TRANSITION_DURATIONS,
              ...(savedBg.transitionDurations || {}),
            },
            creditsVisible: savedBg.creditsVisible ?? true,
            creditsShowControls: savedBg.creditsShowControls ?? true,
            creditsHoverOnly: savedBg.creditsHoverOnly ?? false,
            creditsPosition: savedBg.creditsPosition || 'bottom-left',
            creditsOpacity:
              typeof savedBg.creditsOpacity === 'number'
                ? Math.max(10, Math.min(100, savedBg.creditsOpacity))
                : 55,
            creditsSize: savedBg.creditsSize || 'xs',
            localMode: savedBg.localMode === 'folder' ? 'folder' : 'single',
            localFilePath: typeof savedBg.localFilePath === 'string' ? savedBg.localFilePath : '',
            localFolderPath: typeof savedBg.localFolderPath === 'string' ? savedBg.localFolderPath : '',
            localFolderEntries: Array.isArray(savedBg.localFolderEntries)
              ? savedBg.localFolderEntries
              : [],
            localActiveFolderEntry:
              typeof savedBg.localActiveFolderEntry === 'string'
                ? savedBg.localActiveFolderEntry
                : '',
            customUrlList: Array.isArray(savedBg.customUrlList) ? savedBg.customUrlList : [],
            localGallery: hydratedGallery,
            localActiveId: activeLocalItem?.id || savedBg.localActiveId || '',
            localDataUrl: hydratedLocalDataUrl,
            picsumAuthorUrl: savedBg.picsumAuthorUrl || '',
            unsplash: {
              ...fresh.background.unsplash,
              ...(savedBg.unsplash || {}),
              accessKey: savedBg.unsplash?.accessKey ?? savedBg.unsplashAccessKey ?? '',
              query: savedBg.unsplash?.query ?? savedBg.unsplashQuery ?? 'minimalist landscape',
            },
            picsum: {
              ...fresh.background.picsum,
              ...(savedBg.picsum || {}),
              format: savedBg.picsum?.format || 'jpg',
            },
          },
          // Keep widgets anchored at their exact configured coordinates/sizes across window resizes
          widgets: migratedWidgets,
          // Existing saved configs default to completed so updates don't interrupt current users
          onboardingCompleted:
            typeof saved.onboardingCompleted === 'boolean' ? saved.onboardingCompleted : true,
          editorTourCompleted:
            typeof saved.editorTourCompleted === 'boolean' ? saved.editorTourCompleted : true,
          settingsTourCompleted:
            typeof saved.settingsTourCompleted === 'boolean' ? saved.settingsTourCompleted : true,
        };
        prevSettingsRef.current = nextSettings;
        setSettings(nextSettings);
      } else if (alive && dbImages.length > 0) {
        setSettings((prev) => {
          const next = {
            ...prev,
            background: {
              ...prev.background,
              localGallery: dbImages,
              localActiveId: dbImages[0].id,
              localDataUrl: dbImages[0].dataUrl,
            },
          };
          prevSettingsRef.current = next;
          return next;
        });
      }
      const top = await loadFirefoxTopSites(12);
      if (alive && top) {
        setFirefoxSites(top);
      }
      if (alive) setHydrated(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Inject custom uploaded/system fonts, unicode-range mixes, and apply global font to UI + widgets
  useEffect(() => {
    const userFonts = settings.customFonts || [];
    const blobMap: Record<string, StoredFontBlob> = {};
    for (const b of fontBlobs) {
      blobMap[b.id] = b;
    }
    injectCustomUserFontStyles(userFonts, blobMap);
    injectCustomFontMixStyles(settings.customFontMixes, userFonts, blobMap);
    const resolved = resolveFontFamily(
      'default',
      settings.globalFont,
      settings.customFontMixes,
      userFonts
    );
    document.documentElement.style.setProperty('--font-ui', resolved);
    document.documentElement.style.setProperty('--font-widget', resolved);
    document.body.style.fontFamily = resolved;
  }, [settings.globalFont, settings.customFontMixes, settings.customFonts, fontBlobs]);

  // Inject sanitized user Custom CSS as the VERY LAST <style> element in document.head
  useEffect(() => {
    const STYLE_ID = 'eifokladka-custom-css';
    let styleEl = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
    const enabled = settings.customCssEnabled ?? true;
    const css = sanitizeCustomCss(settings.customCss || '').trim();
    if (!enabled || !css) {
      if (styleEl) styleEl.remove();
      return;
    }
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
    }
    if (styleEl.textContent !== css) {
      styleEl.textContent = css;
    }
    if (document.head.lastElementChild !== styleEl) {
      // Always move to the end of <head> so cascade order wins over all bundled styles
      document.head.appendChild(styleEl);
    }
  }, [settings.customCss, settings.customCssEnabled]);

  // Record lightweight global undo snapshots & clear redo stack on fresh edits
  useEffect(() => {
    if (!hydrated) {
      prevSettingsRef.current = settings;
      return;
    }
    const prev = prevSettingsRef.current;
    prevSettingsRef.current = settings;

    if (isUndoingRef.current) {
      isUndoingRef.current = false;
      return;
    }
    if (!prev || prev === settings) return;

    const strippedPrev = stripTransientForUndo(prev);
    const strippedNext = stripTransientForUndo(settings);
    if (JSON.stringify(strippedPrev) === JSON.stringify(strippedNext)) return;

    const now = Date.now();
    if (now - lastUndoPushAtRef.current > 650 || undoStackRef.current.length === 0) {
      undoStackRef.current = [...undoStackRef.current.slice(-29), structuredClone(strippedPrev)];
      setCanUndo(true);
    }
    if (redoStackRef.current.length > 0) {
      redoStackRef.current = [];
      setCanRedo(false);
    }
    lastUndoPushAtRef.current = now;
  }, [settings, hydrated]);

  const restoreSnapshotWithMedia = useCallback((snapshot: AppSettings): AppSettings => {
    const currentGallery = settingsRef.current.background.localGallery || [];
    const dataUrlById = new Map<string, string>();
    for (const item of currentGallery) {
      if (item.dataUrl) dataUrlById.set(item.id, item.dataUrl);
    }
    const restoredGallery = (snapshot.background.localGallery || []).map((g) => ({
      ...g,
      dataUrl: dataUrlById.get(g.id) || g.dataUrl || '',
    }));
    const activeItem =
      restoredGallery.find((g) => g.id === snapshot.background.localActiveId && g.dataUrl) ||
      restoredGallery.find((g) => g.dataUrl);

    return {
      ...snapshot,
      background: {
        ...snapshot.background,
        preloadQueues: settingsRef.current.background.preloadQueues,
        localGallery: restoredGallery,
        localDataUrl: activeItem?.dataUrl || settingsRef.current.background.localDataUrl || '',
      },
    };
  }, []);

  const handleUndo = useCallback(() => {
    if (undoStackRef.current.length === 0) return;
    const prevSnapshot = undoStackRef.current.pop()!;
    const currentStripped = structuredClone(stripTransientForUndo(settingsRef.current));
    redoStackRef.current = [...redoStackRef.current.slice(-29), currentStripped];
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(true);
    isUndoingRef.current = true;
    lastUndoPushAtRef.current = 0;
    setSettings(restoreSnapshotWithMedia(prevSnapshot));
  }, [restoreSnapshotWithMedia]);

  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    const nextSnapshot = redoStackRef.current.pop()!;
    const currentStripped = structuredClone(stripTransientForUndo(settingsRef.current));
    undoStackRef.current = [...undoStackRef.current.slice(-29), currentStripped];
    setCanRedo(redoStackRef.current.length > 0);
    setCanUndo(true);
    isUndoingRef.current = true;
    lastUndoPushAtRef.current = 0;
    setSettings(restoreSnapshotWithMedia(nextSnapshot));
  }, [restoreSnapshotWithMedia]);

  // Debounced persistence (400ms) with immediate flush on tab hide / unload so edits are never lost
  const pendingSaveRef = useRef<AppSettings | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Live cross-tab sync: reflect edits made in other open tabs immediately without echo loops
  useEffect(() => {
    if (!hydrated) return;
    return subscribeToExternalSettings((incoming) => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      pendingSaveRef.current = null;
      applyingExternalSyncRef.current = true;
      isUndoingRef.current = true;
      setSettings((prev) => {
        const merged = restoreSnapshotWithMedia({
          ...prev,
          ...incoming,
          layout: {
            ...prev.layout,
            ...(incoming.layout || {}),
          },
          background: {
            ...prev.background,
            ...(incoming.background || {}),
            localGallery: incoming.background?.localGallery ?? prev.background.localGallery ?? [],
          },
          widgets: Array.isArray(incoming.widgets) ? incoming.widgets : prev.widgets,
        });
        prevSettingsRef.current = merged;
        return merged;
      });
    });
  }, [hydrated, restoreSnapshotWithMedia]);

  useEffect(() => {
    if (!hydrated) return;
    if (applyingExternalSyncRef.current) {
      applyingExternalSyncRef.current = false;
      return;
    }
    pendingSaveRef.current = settings;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    let active = true;
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      const toSave = pendingSaveRef.current;
      pendingSaveRef.current = null;
      if (!toSave) return;
      void saveSettings(toSave).then((res) => {
        if (!active) return;
        setStorageWarning(res.ok ? null : res.error || 'quota');
      });
    }, SAVE_DEBOUNCE_MS);
    return () => {
      active = false;
    };
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const flushNow = () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const toSave = pendingSaveRef.current;
      if (toSave) {
        pendingSaveRef.current = null;
        void saveSettings(toSave);
      }
    };
    const onVisibility = () => {
      if (document.hidden) flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
      flushNow();
    };
  }, [hydrated]);

  // Resolve active reference viewport & projected live display bounds for all enabled widgets
  const activeLayoutProfile = useMemo(
    () => (settings.savedLayouts || []).find((l) => l.id === settings.activeLayoutId),
    [settings.savedLayouts, settings.activeLayoutId]
  );

  const refViewport = useMemo<ViewportSize>(
    () => ({
      width:
        activeLayoutProfile?.referenceWidth ||
        settings.layout.referenceWidth ||
        viewport.width,
      height:
        activeLayoutProfile?.referenceHeight ||
        settings.layout.referenceHeight ||
        viewport.height,
    }),
    [
      activeLayoutProfile?.referenceHeight,
      activeLayoutProfile?.referenceWidth,
      settings.layout.referenceHeight,
      settings.layout.referenceWidth,
      viewport.height,
      viewport.width,
    ]
  );

  const responsiveMode = settings.layout.responsiveMode === 'fixed' ? 'fixed' : 'adaptive';

  const displayBoundsById = useMemo<Record<string, Bounds>>(() => {
    const map: Record<string, Bounds> = {};
    for (const w of settings.widgets) {
      map[w.id] = projectWidgetBounds(
        { x: w.x, y: w.y, width: w.width, height: w.height },
        refViewport,
        viewport,
        responsiveMode
      );
    }
    return map;
  }, [refViewport, responsiveMode, settings.widgets, viewport]);

  const batchUpdateWidgetBounds = useCallback(
    (liveUpdates: Record<string, Bounds>) => {
      const ids = Object.keys(liveUpdates);
      if (ids.length === 0) return;
      setSettings((prev) => {
        const activeProf = (prev.savedLayouts || []).find((l) => l.id === prev.activeLayoutId);
        const rVp: ViewportSize = {
          width: activeProf?.referenceWidth || prev.layout.referenceWidth || window.innerWidth,
          height: activeProf?.referenceHeight || prev.layout.referenceHeight || window.innerHeight,
        };
        const liveVp: ViewportSize = { width: window.innerWidth, height: window.innerHeight };
        const mode = prev.layout.responsiveMode === 'fixed' ? 'fixed' : 'adaptive';

        const nextWidgets = prev.widgets.map((w) => {
          const liveNext = liveUpdates[w.id];
          if (!liveNext) return w;
          const stored = unprojectWidgetBounds(liveNext, rVp, liveVp, mode);
          return { ...w, ...stored };
        });
        return {
          ...prev,
          widgets: nextWidgets,
          savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
        };
      });
    },
    []
  );

  // Global keyboard shortcuts: Ctrl/Cmd+K palette, Ctrl/Cmd+, settings, Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z / Ctrl+Y redo, arrows nudge, Ctrl/Cmd+A select all
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!settings.onboardingCompleted) return;
      if (previewMode) {
        if (e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          setPreviewMode(false);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (commandPaletteOpen) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
      } else if (
        (e.ctrlKey || e.metaKey) &&
        ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')
      ) {
        if (!isEditable && redoStackRef.current.length > 0) {
          e.preventDefault();
          handleRedo();
        }
      } else if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'z' &&
        !e.shiftKey
      ) {
        if (!isEditable && undoStackRef.current.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        isEditing &&
        !drawerOpen &&
        !isEditable &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'a'
      ) {
        e.preventDefault();
        setSelectedWidgetIds(settings.widgets.filter((w) => w.enabled).map((w) => w.id));
      } else if (
        isEditing &&
        !drawerOpen &&
        !isEditable &&
        !settings.layout.locked &&
        selectedWidgetIds.length > 0 &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        const baseStep =
          settings.layout.movementMode === 'grid' && settings.layout.gridSize > 1
            ? settings.layout.gridSize
            : 1;
        const step = e.shiftKey ? Math.max(10, baseStep * 2) : baseStep;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;

        const updates: Record<string, Bounds> = {};
        for (const id of selectedWidgetIds) {
          const b = displayBoundsById[id];
          if (!b) continue;
          updates[id] = {
            ...b,
            x: Math.max(0, Math.min(viewport.width - b.width, b.x + dx)),
            y: Math.max(0, Math.min(viewport.height - b.height, b.y + dy)),
          };
        }
        batchUpdateWidgetBounds(updates);
      } else if (e.key === 'Escape') {
        if (zeroOpacityModalOpen) {
          setZeroOpacityModalOpen(false);
        } else if (inspectedWidgetId) {
          setInspectedWidgetId(null);
        } else if (drawerOpen) {
          setDrawerOpen(false);
        } else if (isEditing && selectedWidgetIds.length > 0) {
          setSelectedWidgetIds([]);
        } else if (isEditing) {
          setIsEditing(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    batchUpdateWidgetBounds,
    commandPaletteOpen,
    displayBoundsById,
    drawerOpen,
    handleRedo,
    handleUndo,
    inspectedWidgetId,
    isEditing,
    previewMode,
    selectedWidgetIds,
    settings.layout.gridSize,
    settings.layout.locked,
    settings.layout.movementMode,
    settings.onboardingCompleted,
    settings.widgets,
    viewport.height,
    viewport.width,
    zeroOpacityModalOpen,
  ]);

  const t = TRANSLATIONS[settings.language];
  const ux = UI_EXTRA[settings.language];

  const updateSettings = useCallback((updater: (prev: AppSettings) => AppSettings) => {
    setSettings((prev) => updater(prev));
  }, []);

  const updateWidget = useCallback((id: string, patch: Partial<WidgetInstance>) => {
    setSettings((prev) => {
      const nextWidgets = prev.widgets.map((w) => (w.id === id ? { ...w, ...patch } : w));
      return {
        ...prev,
        widgets: nextWidgets,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
  }, []);

  const updateWidgetBounds = useCallback(
    (id: string, next: Bounds) => {
      batchUpdateWidgetBounds({ [id]: next });
    },
    [batchUpdateWidgetBounds]
  );

  const handleSelectWidget = useCallback((id: string, additive: boolean) => {
    setSelectedWidgetIds((prev) => {
      if (additive) {
        return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return [id];
    });
  }, []);

  const handleAlignSelected = useCallback(
    (mode: AlignMode) => {
      const items = selectedWidgetIds
        .map((id) => (displayBoundsById[id] ? { id, bounds: displayBoundsById[id] } : null))
        .filter((x): x is { id: string; bounds: Bounds } => Boolean(x));
      batchUpdateWidgetBounds(computeAlignedBounds(items, mode));
    },
    [batchUpdateWidgetBounds, displayBoundsById, selectedWidgetIds]
  );

  const handleDistributeSelected = useCallback(
    (mode: DistributeMode) => {
      const items = selectedWidgetIds
        .map((id) => (displayBoundsById[id] ? { id, bounds: displayBoundsById[id] } : null))
        .filter((x): x is { id: string; bounds: Bounds } => Boolean(x));
      batchUpdateWidgetBounds(computeDistributedBounds(items, mode));
    },
    [batchUpdateWidgetBounds, displayBoundsById, selectedWidgetIds]
  );

  const handleMatchSizeSelected = useCallback(
    (mode: MatchSizeMode) => {
      const items = selectedWidgetIds
        .map((id) => (displayBoundsById[id] ? { id, bounds: displayBoundsById[id] } : null))
        .filter((x): x is { id: string; bounds: Bounds } => Boolean(x));
      batchUpdateWidgetBounds(computeMatchedSizeBounds(items, mode, viewport));
    },
    [batchUpdateWidgetBounds, displayBoundsById, selectedWidgetIds, viewport]
  );

  const handleReanchorCanvas = useCallback(() => {
    const liveVp: ViewportSize = { width: window.innerWidth, height: window.innerHeight };
    setSettings((prev) => {
      const activeProf = (prev.savedLayouts || []).find((l) => l.id === prev.activeLayoutId);
      const rVp: ViewportSize = {
        width: activeProf?.referenceWidth || prev.layout.referenceWidth || liveVp.width,
        height: activeProf?.referenceHeight || prev.layout.referenceHeight || liveVp.height,
      };
      const mode = prev.layout.responsiveMode === 'fixed' ? 'fixed' : 'adaptive';
      const bakedWidgets = prev.widgets.map((w) => {
        const projected = projectWidgetBounds(
          { x: w.x, y: w.y, width: w.width, height: w.height },
          rVp,
          liveVp,
          mode
        );
        return { ...w, ...projected };
      });
      const updatedLayouts = (prev.savedLayouts || []).map((l) =>
        l.id === prev.activeLayoutId
          ? { ...l, widgets: bakedWidgets, referenceWidth: liveVp.width, referenceHeight: liveVp.height }
          : l
      );
      return {
        ...prev,
        widgets: bakedWidgets,
        savedLayouts: updatedLayouts,
        layout: {
          ...prev.layout,
          referenceWidth: liveVp.width,
          referenceHeight: liveVp.height,
        },
      };
    });
  }, []);

  const openWidgetInspector = useCallback((id: string) => {
    setPreviewMode(false);
    setInspectedWidgetId(id);
    setDrawerOpen(true);
  }, []);

  const handleAddWidget = useCallback((type: WidgetType) => {
    const id = `w-${type}-${Date.now()}`;
    setSettings((prev) => {
      const maxZ = prev.widgets.reduce((m, w) => Math.max(m, w.zIndex), 1);
      const offset = (prev.widgets.length % 6) * 26;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const widget = createWidgetDefaults(
        type,
        id,
        Math.max(32, Math.round(vw / 2 - 180 + offset)),
        Math.max(48, Math.round(vh / 2 - 80 + offset)),
        maxZ + 1,
        prev.language
      );
      const nextWidgets = [...prev.widgets, widget];
      return {
        ...prev,
        widgets: nextWidgets,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
    if (type === 'todo') {
      setInspectedWidgetId(id);
    }
  }, []);

  const handleDuplicateWidget = useCallback((id: string) => {
    setSettings((prev) => {
      const orig = prev.widgets.find((w) => w.id === id);
      if (!orig) return prev;
      const maxZ = prev.widgets.reduce((m, w) => Math.max(m, w.zIndex), 1);
      const copy: WidgetInstance = {
        ...orig,
        id: `w-${orig.type}-${Date.now()}`,
        x: Math.min(window.innerWidth - orig.width, orig.x + 28),
        y: Math.min(window.innerHeight - orig.height, orig.y + 28),
        zIndex: maxZ + 1,
        surface: { ...orig.surface },
        config: structuredClone(orig.config),
      };
      const nextWidgets = [...prev.widgets, copy];
      return {
        ...prev,
        widgets: nextWidgets,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
  }, []);

  const handleDeleteWidget = useCallback((id: string) => {
    setSettings((prev) => {
      const nextWidgets = prev.widgets.filter((w) => w.id !== id);
      return {
        ...prev,
        widgets: nextWidgets,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
    setInspectedWidgetId((cur) => (cur === id ? null : cur));
    setSelectedWidgetIds((cur) => cur.filter((item) => item !== id));
  }, []);

  const handleMoveLayer = useCallback((id: string, dir: 'up' | 'down') => {
    setSettings((prev) => {
      const sorted = [...prev.widgets].sort((a, b) => a.zIndex - b.zIndex);
      const idx = sorted.findIndex((w) => w.id === id);
      if (idx === -1) return prev;
      const swapIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const tmp = sorted[idx];
      sorted[idx] = sorted[swapIdx];
      sorted[swapIdx] = tmp;
      const reassigned = sorted.map((w, i) => ({ ...w, zIndex: i + 1 }));
      return {
        ...prev,
        widgets: reassigned,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, reassigned),
      };
    });
  }, []);

  const handleCreateLayoutProfile = useCallback((name: string) => {
    const cleanName = name.trim().slice(0, 48);
    if (!cleanName) return;
    setSettings((prev) => {
      const existing = syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, prev.widgets);
      const id = `layout-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const profile: SavedLayoutProfile = {
        id,
        name: cleanName,
        widgets: structuredClone(prev.widgets),
        scheduleEnabled: false,
        startTime: '08:00',
        endTime: '18:00',
        referenceWidth: prev.layout.referenceWidth || window.innerWidth,
        referenceHeight: prev.layout.referenceHeight || window.innerHeight,
      };
      return {
        ...prev,
        activeLayoutId: id,
        savedLayouts: [...existing, profile],
      };
    });
  }, []);

  const handleSwitchLayoutProfile = useCallback((id: string) => {
    setSettings((prev) => {
      const synced = syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, prev.widgets);
      const target = synced.find((l) => l.id === id);
      if (!target) return prev;
      return {
        ...prev,
        activeLayoutId: target.id,
        savedLayouts: synced,
        widgets: structuredClone(target.widgets),
      };
    });
    setSelectedWidgetIds([]);
    setInspectedWidgetId(null);
  }, []);

  const handleUpdateLayoutProfile = useCallback(
    (id: string, patch: Partial<SavedLayoutProfile>) => {
      setSettings((prev) => ({
        ...prev,
        savedLayouts: (prev.savedLayouts || []).map((l) =>
          l.id === id ? { ...l, ...patch } : l
        ),
      }));
    },
    []
  );

  const handleDuplicateLayoutProfile = useCallback((id: string) => {
    setSettings((prev) => {
      const synced = syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, prev.widgets);
      const orig = synced.find((l) => l.id === id);
      if (!orig) return prev;
      const copy: SavedLayoutProfile = {
        ...orig,
        id: `layout-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${orig.name} (2)`.slice(0, 48),
        widgets: structuredClone(orig.widgets),
        scheduleEnabled: false,
      };
      return {
        ...prev,
        savedLayouts: [...synced, copy],
      };
    });
  }, []);

  const handleDeleteLayoutProfile = useCallback((id: string) => {
    setSettings((prev) => {
      const remaining = (prev.savedLayouts || []).filter((l) => l.id !== id);
      return {
        ...prev,
        savedLayouts: remaining,
        activeLayoutId: prev.activeLayoutId === id ? undefined : prev.activeLayoutId,
      };
    });
  }, []);

  /**
   * Keeps `preloadCount` extra photos warmed in the browser cache for Unsplash or Picsum.
   * Unsplash uses the official `count` parameter so prefetching 5 photos only costs 1 API call.
   */
  const refillPreloadQueue = useCallback(
    async (source: 'unsplash' | 'picsum', forceBg?: BackgroundSettings) => {
      const currentBg = forceBg || settingsRef.current.background;
      const targetCount = Math.max(1, Math.min(5, currentBg.preloadCount || 2));
      const existing = currentBg.preloadQueues?.[source] || [];
      const needed = targetCount - existing.length;
      if (needed <= 0) return;
      if (refillInFlightRef.current[source]) return;

      if (source === 'unsplash' && !currentBg.unsplash.accessKey.trim()) return;
      if (source === 'picsum' && currentBg.picsum.mode === 'id') return;

      if (isExtensionEnvironment()) {
        const origin =
          source === 'unsplash' ? 'https://api.unsplash.com/*' : 'https://picsum.photos/*';
        const permitted = await hasHostPermission(origin);
        if (!permitted) return;
      }

      const startEpoch = photoParamsEpochRef.current[source];
      refillInFlightRef.current[source] = true;
      setPreloadLoading(true);
      try {
        const fetched =
          source === 'unsplash'
            ? await fetchUnsplashBatch(currentBg.unsplash, needed)
            : await fetchPicsumBatch(currentBg.picsum, needed);

        // Warm browser cache before accepting into queue (zero black screen guarantee)
        const warmResults = await Promise.allSettled(
          fetched.map(async (item) => {
            const ok = await preloadImageUrl(item.url);
            return ok ? item : null;
          })
        );
        const warmed = warmResults
          .map((r) => (r.status === 'fulfilled' ? r.value : null))
          .filter((item): item is PreloadedWallpaper => item !== null);

        if (photoParamsEpochRef.current[source] !== startEpoch) {
          return;
        }
        if (warmed.length > 0) {
          setSettings((prev) => {
            const prevQueue = prev.background.preloadQueues?.[source] || [];
            const seen = new Set(prevQueue.map((q) => q.url));
            const merged = [...prevQueue];
            for (const item of warmed) {
              if (!seen.has(item.url)) {
                merged.push(item);
                seen.add(item.url);
              }
            }
            const maxCap = Math.max(1, Math.min(5, prev.background.preloadCount || 2));
            return {
              ...prev,
              background: {
                ...prev.background,
                preloadQueues: {
                  ...prev.background.preloadQueues,
                  [source]: merged.slice(0, maxCap),
                },
              },
            };
          });
        }
      } catch {
        // Offline / rate-limit / invalid key: keep existing cached photos & builtin fallback
      } finally {
        refillInFlightRef.current[source] = false;
        setPreloadLoading(false);
      }
    },
    []
  );

  const pickNextBuiltinIndex = (currentIdx: number) => {
    if (BUILTIN_WALLPAPERS.length <= 1) return 0;
    let next = Math.floor(Math.random() * BUILTIN_WALLPAPERS.length);
    if (next === currentIdx) {
      next = (currentIdx + 1) % BUILTIN_WALLPAPERS.length;
    }
    return next;
  };

  /**
   * Advances wallpaper for the active source, ALWAYS preferring preloaded cached photos first
   * to prevent black screens, and falling back to one of the 4 built-in photos if offline.
   */
  const advanceWallpaper = useCallback(
    async (options?: {
      manual?: boolean;
      silentError?: boolean;
      bypassQueue?: boolean;
      skipPermissionRequest?: boolean;
    }) => {
      if (options?.manual) {
        setBgError(null);
      }
      setBgFallbackBuiltin(false);
      const currentBg = settingsRef.current.background;

      if (currentBg.source === 'unsplash') {
        const queue = currentBg.preloadQueues?.unsplash || [];
        if (queue.length > 0 && !options?.bypassQueue) {
          const [nextPhoto, ...rest] = queue;
          setSettings((prev) => ({
            ...prev,
            background: {
              ...prev.background,
              unsplashCurrentUrl: nextPhoto.url,
              unsplashAuthor: nextPhoto.author,
              unsplashAuthorUrl: nextPhoto.authorUrl || 'https://unsplash.com',
              preloadQueues: {
                ...prev.background.preloadQueues,
                unsplash: rest,
              },
              history: [...(prev.background.history || []).slice(0, (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1), nextPhoto].slice(-20),
              historyIndex: Math.min(19, ((prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1)),
              lastUpdated: Date.now(),
            },
          }));
          void refillPreloadQueue('unsplash', {
            ...currentBg,
            preloadQueues: { ...currentBg.preloadQueues, unsplash: rest },
          });
          return;
        }

        if (!currentBg.unsplash.accessKey.trim()) {
          if (!options?.silentError) {
            setBgError(t.background.unsplashKeyHint);
          }
          setBgFallbackBuiltin(true);
          return;
        }

        if (isExtensionEnvironment()) {
          const origin = 'https://api.unsplash.com/*';
          // Call permissions.request directly (no prior contains await) to preserve Firefox user activation.
          const permitted =
            options?.manual && !options?.skipPermissionRequest
              ? await requestHostPermission(origin)
              : await hasHostPermission(origin);
          if (!permitted) {
            setBgFallbackBuiltin(true);
            return;
          }
        }

        setBgLoading(true);
        try {
          const result = await fetchUnsplashRandom(currentBg.unsplash);
          await preloadImageUrl(result.url);
          const entry: PreloadedWallpaper = {
            url: result.url,
            author: result.author,
            authorUrl: result.authorUrl || 'https://unsplash.com',
            source: 'unsplash',
            createdAt: Date.now(),
          };
          setSettings((prev) => {
            const baseHist = (prev.background.history || []).slice(
              0,
              (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1
            );
            const nextHist = [...baseHist, entry].slice(-20);
            return {
              ...prev,
              background: {
                ...prev.background,
                unsplashCurrentUrl: result.url,
                unsplashAuthor: result.author,
                unsplashAuthorUrl: result.authorUrl || 'https://unsplash.com',
                history: nextHist,
                historyIndex: nextHist.length - 1,
                lastUpdated: Date.now(),
              },
            };
          });
          void refillPreloadQueue('unsplash', currentBg);
        } catch {
          if (!options?.silentError) {
            setBgError(t.background.unsplashError);
          }
          setBgFallbackBuiltin(true);
          setSettings((prev) => ({
            ...prev,
            background: {
              ...prev.background,
              builtinIndex: pickNextBuiltinIndex(prev.background.builtinIndex),
            },
          }));
        } finally {
          setBgLoading(false);
        }
        return;
      }

      if (currentBg.source === 'picsum') {
        const queue = currentBg.preloadQueues?.picsum || [];
        if (queue.length > 0 && currentBg.picsum.mode !== 'id' && !options?.bypassQueue) {
          const [nextPhoto, ...rest] = queue;
          setSettings((prev) => {
            const baseHist = (prev.background.history || []).slice(
              0,
              (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1
            );
            const nextHist = [...baseHist, nextPhoto].slice(-20);
            return {
              ...prev,
              background: {
                ...prev.background,
                picsumCurrentUrl: nextPhoto.url,
                picsumAuthor: nextPhoto.author,
                picsumAuthorUrl: nextPhoto.authorUrl || 'https://picsum.photos',
                preloadQueues: {
                  ...prev.background.preloadQueues,
                  picsum: rest,
                },
                history: nextHist,
                historyIndex: nextHist.length - 1,
                lastUpdated: Date.now(),
              },
            };
          });
          void refillPreloadQueue('picsum', {
            ...currentBg,
            preloadQueues: { ...currentBg.preloadQueues, picsum: rest },
          });
          return;
        }

        if (isExtensionEnvironment()) {
          const origin = 'https://picsum.photos/*';
          // Call permissions.request directly (no prior contains await) to preserve Firefox user activation.
          const permitted =
            options?.manual && !options?.skipPermissionRequest
              ? await requestHostPermission(origin)
              : await hasHostPermission(origin);
          if (!permitted) {
            setBgFallbackBuiltin(true);
            return;
          }
        }

        setBgLoading(true);
        try {
          const result = await fetchPicsumPhoto(currentBg.picsum);
          const ok = await preloadImageUrl(result.url);
          if (!ok) {
            throw new Error('Failed to load Picsum image');
          }
          const entry: PreloadedWallpaper = {
            url: result.url,
            author: result.author,
            authorUrl: result.authorUrl || 'https://picsum.photos',
            source: 'picsum',
            createdAt: Date.now(),
          };
          setSettings((prev) => {
            const baseHist = (prev.background.history || []).slice(
              0,
              (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1
            );
            const nextHist = [...baseHist, entry].slice(-20);
            return {
              ...prev,
              background: {
                ...prev.background,
                picsumCurrentUrl: result.url,
                picsumAuthor: result.author,
                picsumAuthorUrl: result.authorUrl || 'https://picsum.photos',
                history: nextHist,
                historyIndex: nextHist.length - 1,
                lastUpdated: Date.now(),
              },
            };
          });
          if (currentBg.picsum.mode !== 'id') {
            void refillPreloadQueue('picsum', currentBg);
          }
        } catch {
          if (!options?.silentError) {
            setBgError(t.background.unsplashError);
          }
          setBgFallbackBuiltin(true);
        } finally {
          setBgLoading(false);
        }
        return;
      }

      if (currentBg.source === 'customUrl') {
        const list = (currentBg.customUrlList || []).filter(Boolean);
        if (list.length > 1) {
          const candidates = list.filter((u) => u !== currentBg.customUrl);
          const pool = candidates.length > 0 ? candidates : list;
          const nextUrl = pool[Math.floor(Math.random() * pool.length)];
          const entry: PreloadedWallpaper = {
            url: nextUrl,
            author: '',
            source: 'customUrl',
            createdAt: Date.now(),
          };
          setSettings((prev) => {
            const baseHist = (prev.background.history || []).slice(
              0,
              (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1
            );
            const nextHist = [...baseHist, entry].slice(-20);
            return {
              ...prev,
              background: {
                ...prev.background,
                customUrl: nextUrl,
                history: nextHist,
                historyIndex: nextHist.length - 1,
                lastUpdated: Date.now(),
              },
            };
          });
          pool.slice(0, currentBg.preloadCount || 5).forEach((u) => {
            void preloadImageUrl(u);
          });
        } else if (list.length === 1 && !currentBg.customUrl) {
          setSettings((prev) => ({
            ...prev,
            background: { ...prev.background, customUrl: list[0], lastUpdated: Date.now() },
          }));
        }
        return;
      }

      if (currentBg.source === 'local') {
        const gallery = (currentBg.localGallery || []).filter((g) => Boolean(g.dataUrl));
        if (gallery.length > 1) {
          const candidates = gallery.filter((g) => g.id !== currentBg.localActiveId);
          const pool = candidates.length > 0 ? candidates : gallery;
          const picked = pool[Math.floor(Math.random() * pool.length)];
          setSettings((prev) => ({
            ...prev,
            background: {
              ...prev.background,
              localActiveId: picked.id,
              localDataUrl: picked.dataUrl,
              lastUpdated: Date.now(),
            },
          }));
        } else if (gallery.length === 1) {
          setSettings((prev) => ({
            ...prev,
            background: {
              ...prev.background,
              localActiveId: gallery[0].id,
              localDataUrl: gallery[0].dataUrl,
              lastUpdated: Date.now(),
            },
          }));
        }
        return;
      }

      setSettings((prev) => {
        const nextIdx = pickNextBuiltinIndex(prev.background.builtinIndex);
        const wp = BUILTIN_WALLPAPERS[nextIdx];
        const entry: PreloadedWallpaper = {
          url: wp.url,
          author: wp.title,
          source: 'builtin',
          createdAt: Date.now(),
        };
        const baseHist = (prev.background.history || []).slice(
          0,
          (prev.background.historyIndex ?? (prev.background.history?.length || 0) - 1) + 1
        );
        const nextHist = [...baseHist, entry].slice(-20);
        return {
          ...prev,
          background: {
            ...prev.background,
            builtinIndex: nextIdx,
            history: nextHist,
            historyIndex: nextHist.length - 1,
            lastUpdated: Date.now(),
          },
        };
      });
    },
    [refillPreloadQueue, t.background.unsplashError, t.background.unsplashKeyHint]
  );

  const applyHistoryItem = useCallback((item: PreloadedWallpaper, idx: number) => {
    setBgFallbackBuiltin(false);
    setSettings((prev) => {
      if (item.source === 'unsplash') {
        return {
          ...prev,
          background: {
            ...prev.background,
            source: 'unsplash',
            unsplashCurrentUrl: item.url,
            unsplashAuthor: item.author,
            unsplashAuthorUrl: item.authorUrl || 'https://unsplash.com',
            historyIndex: idx,
          },
        };
      }
      if (item.source === 'picsum') {
        return {
          ...prev,
          background: {
            ...prev.background,
            source: 'picsum',
            picsumCurrentUrl: item.url,
            picsumAuthor: item.author,
            picsumAuthorUrl: item.authorUrl || 'https://picsum.photos',
            historyIndex: idx,
          },
        };
      }
      if (item.source === 'customUrl') {
        return {
          ...prev,
          background: {
            ...prev.background,
            source: 'customUrl',
            customUrl: item.url,
            historyIndex: idx,
          },
        };
      }
      const bIdx = BUILTIN_WALLPAPERS.findIndex((w) => w.url === item.url);
      return {
        ...prev,
        background: {
          ...prev.background,
          source: 'builtin',
          builtinIndex: bIdx >= 0 ? bIdx : prev.background.builtinIndex,
          historyIndex: idx,
        },
      };
    });
  }, []);

  const handlePrevWallpaper = useCallback(() => {
    const curBg = settingsRef.current.background;
    const hist = curBg.history || [];
    const curIdx = typeof curBg.historyIndex === 'number' ? curBg.historyIndex : hist.length - 1;
    if (hist.length === 0 || curIdx <= 0) return;
    const prevIdx = curIdx - 1;
    applyHistoryItem(hist[prevIdx], prevIdx);
  }, [applyHistoryItem]);

  const handleNextWallpaper = useCallback(
    (skipPermissionRequest?: boolean) => {
      const curBg = settingsRef.current.background;
      const hist = curBg.history || [];
      const curIdx = typeof curBg.historyIndex === 'number' ? curBg.historyIndex : hist.length - 1;
      if (hist.length > 0 && curIdx >= 0 && curIdx < hist.length - 1) {
        const nextIdx = curIdx + 1;
        applyHistoryItem(hist[nextIdx], nextIdx);
        return;
      }
      void advanceWallpaper({
        manual: true,
        silentError: false,
        skipPermissionRequest: skipPermissionRequest === true,
      });
    },
    [advanceWallpaper, applyHistoryItem]
  );

  const handleToggleLockWallpaper = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      background: { ...prev.background, locked: !prev.background.locked },
    }));
  }, []);

  const handleRefillPreload = useCallback(() => {
    const src = settingsRef.current.background.source;
    if (src === 'unsplash' || src === 'picsum') {
      void refillPreloadQueue(src);
    }
  }, [refillPreloadQueue]);

  // Immediately invalidate cached photos & fetch a fresh photo when Picsum/Unsplash options change
  const handlePhotoParamsChanged = useCallback(
    (source: 'picsum' | 'unsplash', immediate: boolean) => {
      photoParamsEpochRef.current[source] += 1;
      if (photoRefreshTimerRef.current !== null) {
        window.clearTimeout(photoRefreshTimerRef.current);
        photoRefreshTimerRef.current = null;
      }
      const delay = immediate ? 40 : 450;
      photoRefreshTimerRef.current = window.setTimeout(() => {
        photoRefreshTimerRef.current = null;
        const curBg = settingsRef.current.background;
        if (curBg.source !== source) return;
        if (source === 'unsplash' && !curBg.unsplash.accessKey.trim()) return;
        void advanceWallpaper({ manual: false, silentError: true, bypassQueue: true });
      }, delay);
    },
    [advanceWallpaper]
  );

  useEffect(() => {
    return () => {
      if (photoRefreshTimerRef.current !== null) {
        window.clearTimeout(photoRefreshTimerRef.current);
      }
    };
  }, []);

  // Auto-load a photo ONCE when opening a new tab (after onboarding finishes)
  useEffect(() => {
    if (!hydrated || !settings.onboardingCompleted || didAutoLoadOnTabRef.current) return;
    didAutoLoadOnTabRef.current = true;
    const needsInitialPicsum =
      settings.background.source === 'picsum' && !settings.background.picsumCurrentUrl;
    if ((settings.background.autoLoadOnNewTab || needsInitialPicsum) && !settings.background.locked) {
      void advanceWallpaper({ silentError: true });
    }
  }, [
    hydrated,
    settings.onboardingCompleted,
    settings.background.autoLoadOnNewTab,
    settings.background.source,
    settings.background.picsumCurrentUrl,
    settings.background.locked,
    advanceWallpaper,
  ]);

  // Automatically maintain `preloadCount` extra photos ready in background
  useEffect(() => {
    if (!hydrated || !settings.onboardingCompleted || settings.background.locked) return;
    const { source, autoLoadOnNewTab, rotationMinutes, preloadCount, preloadQueues, picsum, unsplash } =
      settings.background;
    const needsAuto = autoLoadOnNewTab || rotationMinutes > 0;
    if (!needsAuto) return;
    if (source === 'unsplash' && unsplash.accessKey.trim()) {
      if ((preloadQueues?.unsplash?.length || 0) < Math.min(5, preloadCount || 2)) {
        void refillPreloadQueue('unsplash');
      }
    } else if (source === 'picsum' && picsum.mode !== 'id') {
      if ((preloadQueues?.picsum?.length || 0) < Math.min(5, preloadCount || 2)) {
        void refillPreloadQueue('picsum');
      }
    }
  }, [hydrated, settings.onboardingCompleted, settings.background, refillPreloadQueue]);

  // Timed wallpaper rotation via shared visibility-aware minute scheduler (pauses in hidden tabs)
  useEffect(() => {
    if (!hydrated || !settings.onboardingCompleted || settings.background.locked) return;
    const mins = settings.background.rotationMinutes || 0;
    if (mins < 1) return;
    const targetMs = mins * 60_000;
    const checkRotation = (nowMs: number) => {
      const curBg = settingsRef.current.background;
      if (curBg.locked) return;
      const last = curBg.lastUpdated || 0;
      if (nowMs - last >= targetMs) {
        void advanceWallpaper({ silentError: true });
      }
    };
    return subscribeMinute(checkRotation);
  }, [
    hydrated,
    settings.onboardingCompleted,
    settings.background.locked,
    settings.background.rotationMinutes,
    settings.background.source,
    advanceWallpaper,
  ]);

  // Time-of-day automatic saved layout switching (only the active layout's widgets are rendered)
  useEffect(() => {
    if (
      !hydrated ||
      !settings.onboardingCompleted ||
      !settings.autoSwitchLayoutsByTime ||
      (settings.savedLayouts?.length || 0) === 0
    ) {
      lastAutoSwitchedLayoutIdRef.current = null;
      return;
    }

    const evaluateSchedule = (nowMs: number) => {
      const cur = settingsRef.current;
      if (!cur.autoSwitchLayoutsByTime) return;
      const list = cur.savedLayouts || [];
      if (list.length === 0) return;
      const d = new Date(nowMs);
      const nowMinutes = d.getHours() * 60 + d.getMinutes();
      const matched = list.find(
        (p) => p.scheduleEnabled && isTimeInWindow(nowMinutes, p.startTime || '', p.endTime || '')
      );
      if (!matched) {
        lastAutoSwitchedLayoutIdRef.current = null;
        return;
      }
      if (cur.activeLayoutId === matched.id) {
        lastAutoSwitchedLayoutIdRef.current = matched.id;
        return;
      }
      if (lastAutoSwitchedLayoutIdRef.current === matched.id) {
        return;
      }
      lastAutoSwitchedLayoutIdRef.current = matched.id;
      handleSwitchLayoutProfile(matched.id);
    };

    evaluateSchedule(Date.now());
    return subscribeMinute(evaluateSchedule);
  }, [
    hydrated,
    settings.onboardingCompleted,
    settings.autoSwitchLayoutsByTime,
    settings.savedLayouts,
    handleSwitchLayoutProfile,
  ]);

  // Keep browser tab title (document.title) synced with user's chosen mode
  useEffect(() => {
    const mode = settings.tabTitleMode || 'appName';
    const activeLayoutName =
      (settings.savedLayouts || []).find((l) => l.id === settings.activeLayoutId)?.name || '';

    const applyTitle = (nowMs: number) => {
      document.title = resolveTabTitle({
        mode,
        customTitle: settings.customTabTitle,
        language: settings.language,
        numberFormat: settings.numberFormat || 'auto',
        activeLayoutName,
        nowMs,
      });
    };

    applyTitle(Date.now());
    if (!isDynamicTabTitleMode(mode)) return;
    return subscribeMinute(applyTitle);
  }, [
    settings.tabTitleMode,
    settings.customTabTitle,
    settings.language,
    settings.numberFormat,
    settings.activeLayoutId,
    settings.savedLayouts,
  ]);

  const handleApplyLayoutPreset = useCallback((preset: LayoutPresetId) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setSettings((prev) => {
      const nextWidgets = applyLayoutPreset(prev.widgets, preset, vw, vh);
      return {
        ...prev,
        widgets: nextWidgets,
        layout: { ...prev.layout, referenceWidth: vw, referenceHeight: vh },
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
  }, []);

  const handleApplyThemePreset = useCallback((themeId: WidgetThemePresetId) => {
    const preset = WIDGET_THEME_PRESETS.find((p) => p.id === themeId);
    if (!preset) return;
    setSettings((prev) => {
      const nextWidgets = prev.widgets.map((w) => applyThemePresetToWidget(w, preset));
      return {
        ...prev,
        widgets: nextWidgets,
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
  }, []);

  const handleResetLayout = useCallback(() => {
    const fresh = createInitialSettings();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setSettings((prev) => {
      const nextWidgets = prev.widgets.map((w) => {
        const def = fresh.widgets.find((fw) => fw.id === w.id);
        return def
          ? { ...w, x: def.x, y: def.y, width: def.width, height: def.height, zIndex: def.zIndex, enabled: true }
          : w;
      });
      return {
        ...prev,
        widgets: nextWidgets,
        layout: { ...prev.layout, referenceWidth: vw, referenceHeight: vh },
        savedLayouts: syncActiveLayoutWidgets(prev.savedLayouts, prev.activeLayoutId, nextWidgets),
      };
    });
  }, []);

  const handleCompleteOnboarding = useCallback((result: OnboardingResult) => {
    const builtWidgets = result.selectedPreset
      ? buildOnboardingPresetLayout(result.selectedPreset, result.language, result.globalFont)
      : buildWidgetsForOnboarding(result.selectedWidgets, result.language, result.globalFont);
    didAutoLoadOnTabRef.current = false;
    setBgFallbackBuiltin(false);
    setJustCompletedOnboarding(true);
    setOnboardingExiting(true);
    setIsEditing(true);
    setDrawerOpen(false);
    setInspectedWidgetId(null);
    setPreviewMode(false);

    setSettings((prev) => ({
      ...prev,
      language: result.language,
      settingsTheme: result.settingsTheme || prev.settingsTheme || 'dark',
      globalFont: result.globalFont,
      widgets: builtWidgets,
      savedLayouts: [],
      activeLayoutId: undefined,
      autoSwitchLayoutsByTime: false,
      onboardingCompleted: true,
      editorTourCompleted: false,
      settingsTourCompleted: false,
      background: {
        ...prev.background,
        source: result.background.source,
        builtinIndex: result.background.builtinIndex,
        unsplashQuery: result.background.unsplashQuery,
        unsplash: {
          ...prev.background.unsplash,
          query: result.background.unsplashQuery,
        },
        customUrl: safeUrl(result.background.customUrl || '') || '',
        transitionType: result.background.transitionType,
        transitionDirections: {
          ...DEFAULT_TRANSITION_DIRECTIONS,
          ...(prev.background.transitionDirections || {}),
          [result.background.transitionType]: result.background.transitionDirection,
        },
        transitionDurations: {
          ...DEFAULT_TRANSITION_DURATIONS,
          ...(prev.background.transitionDurations || {}),
          [result.background.transitionType]: result.background.transitionDurationMs,
        },
        lastUpdated: Date.now(),
      },
    }));

    window.setTimeout(() => {
      setOnboardingExiting(false);
    }, 500);
  }, []);

  const handleFinishEditorTour = useCallback(() => {
    setSettings((prev) => ({ ...prev, editorTourCompleted: true }));
  }, []);

  const handleFinishSettingsTour = useCallback(() => {
    setSettings((prev) => ({ ...prev, settingsTourCompleted: true }));
  }, []);

  const handleResetAll = useCallback(() => {
    void clearLocalWallpapers();
    void clearCustomFontFiles();
    setFontBlobs([]);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
    setSelectedWidgetIds([]);
    didAutoLoadOnTabRef.current = false;
    setOnboardingExiting(false);
    setJustCompletedOnboarding(false);
    const fresh = createInitialSettings();
    setSettings(fresh);
    setDrawerOpen(false);
    setPreviewMode(false);
    setInspectedWidgetId(null);
    setIsEditing(false);
    setStorageWarning(null);
  }, []);

  // Resolve current background URL & fallback tone (never leaves a black screen)
  const bg = settings.background;
  const bgSelectionKey = [
    bg.source,
    bg.builtinIndex,
    bg.customUrl.trim(),
    bg.localActiveId || '',
    bg.localDataUrl ? `${bg.localDataUrl.length}:${bg.localDataUrl.slice(-24)}` : '',
    bg.picsumCurrentUrl || '',
    bg.unsplashCurrentUrl || '',
  ].join('|');

  // Clear builtin fallback whenever the user changes source, uploads a local image,
  // picks a different photo, or updates the active URL so the background updates immediately.
  useEffect(() => {
    setBgFallbackBuiltin(false);
  }, [bgSelectionKey]);

  const builtinWp = BUILTIN_WALLPAPERS[bg.builtinIndex % BUILTIN_WALLPAPERS.length];
  const localizedBuiltinTitle =
    ux.wallpaperTitles[builtinWp.id as keyof typeof ux.wallpaperTitles] || builtinWp.title;
  let activeBgUrl = builtinWp.url;
  if (!bgFallbackBuiltin) {
    if (bg.source === 'unsplash' && bg.unsplashCurrentUrl) {
      activeBgUrl = safeUrl(bg.unsplashCurrentUrl) || builtinWp.url;
    } else if (bg.source === 'picsum' && bg.picsumCurrentUrl) {
      activeBgUrl = safeUrl(bg.picsumCurrentUrl) || builtinWp.url;
    } else if (bg.source === 'customUrl' && bg.customUrl.trim()) {
      activeBgUrl = safeUrl(bg.customUrl.trim()) || builtinWp.url;
    } else if (bg.source === 'local') {
      const gallery = bg.localGallery || [];
      const activeItem =
        gallery.find((g) => g.id === bg.localActiveId && g.dataUrl) ||
        gallery.find((g) => g.dataUrl);
      const sessionUrl = sessionLocalUrls['single'] || '';
      if (activeItem?.dataUrl) {
        activeBgUrl = activeItem.dataUrl;
      } else if (sessionUrl) {
        activeBgUrl = sessionUrl;
      } else if (bg.localDataUrl) {
        activeBgUrl = bg.localDataUrl;
      }
    }
  }

  const handleWallpaperError = useCallback(() => {
    const curBg = settingsRef.current.background;
    const curBuiltin = BUILTIN_WALLPAPERS[curBg.builtinIndex % BUILTIN_WALLPAPERS.length];
    if (activeBgUrl !== curBuiltin.url) {
      if (
        (curBg.source === 'unsplash' || curBg.source === 'picsum') &&
        (curBg.preloadQueues?.[curBg.source]?.length || 0) > 0
      ) {
        void advanceWallpaper({ silentError: true });
      } else {
        setBgFallbackBuiltin(true);
      }
    }
  }, [activeBgUrl, advanceWallpaper]);

  const handleSearchDropdownChange = useCallback((id: string, open: boolean) => {
    setSearchMenuOpenId(open ? id : null);
  }, []);

  const enabledWidgets = useMemo(
    () => settings.widgets.filter((w) => w.enabled),
    [settings.widgets]
  );

  // Settings icon effective opacity (honors zero-opacity setting + optional hover reveal)
  const rawIconOpacity = settings.layout.settingsIconOpacity / 100;
  const effectiveIconOpacity =
    settingsBtnHovered && settings.layout.settingsIconHoverReveal
      ? Math.max(0.45, rawIconOpacity)
      : rawIconOpacity;

  // Hold back the new-tab canvas completely while hydrating or during first-run onboarding
  if (!hydrated) {
    return <div className="fixed inset-0 bg-[#0b0f17]" />;
  }

  if (!settings.onboardingCompleted) {
    return (
      <Suspense fallback={<div className="fixed inset-0 bg-[#0b0f17]" />}>
        <OnboardingFlow
          initialLanguage={settings.language}
          initialSettingsTheme={settings.settingsTheme || 'dark'}
          initialFont={settings.globalFont}
          customFonts={settings.customFonts}
          initialSource={bg.source}
          initialBuiltinIndex={bg.builtinIndex}
          initialUnsplashQuery={bg.unsplash?.query || bg.unsplashQuery || 'minimalist landscape'}
          initialCustomUrl={bg.customUrl || ''}
          initialTransitionType={bg.transitionType || 'fade'}
          initialTransitionDirections={
            bg.transitionDirections || DEFAULT_TRANSITION_DIRECTIONS
          }
          initialTransitionDurations={
            bg.transitionDurations || DEFAULT_TRANSITION_DURATIONS
          }
          exiting={false}
          onLanguagePreview={(lang) =>
            setSettings((prev) => ({ ...prev, language: lang }))
          }
          onSettingsThemePreview={(theme) =>
            setSettings((prev) => ({ ...prev, settingsTheme: theme }))
          }
          onComplete={handleCompleteOnboarding}
        />
      </Suspense>
    );
  }

  const firstWidgetId = enabledWidgets[0]?.id || null;
  const nc = getNextCycleCopy(settings.language);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isEditing || settings.layout.locked || drawerOpen || previewMode) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('.eifokladka-widget')) return;
    marqueeStartRef.current = { x: e.clientX, y: e.clientY };
    setMarqueeRect(null);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = marqueeStartRef.current;
    if (!start) return;
    const x = Math.min(start.x, e.clientX);
    const y = Math.min(start.y, e.clientY);
    const width = Math.abs(e.clientX - start.x);
    const height = Math.abs(e.clientY - start.y);
    if (width < 6 && height < 6) return;
    const rect: Bounds = { x, y, width, height };
    setMarqueeRect(rect);
    const hits = enabledWidgets
      .filter((w) => {
        const b = displayBoundsById[w.id];
        return b ? rectsIntersect(rect, b) : false;
      })
      .map((w) => w.id);
    setSelectedWidgetIds(hits);
  };

  const handleCanvasPointerUp = () => {
    if (marqueeStartRef.current && marqueeRect) {
      skipNextCanvasClickRef.current = true;
    }
    marqueeStartRef.current = null;
    setMarqueeRect(null);
  };

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden ${
        justCompletedOnboarding ? 'ob-canvas-reveal' : ''
      }`}
      style={{ backgroundColor: builtinWp.tone }}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      onClick={() => {
        if (skipNextCanvasClickRef.current) {
          skipNextCanvasClickRef.current = false;
          return;
        }
        if (isEditing) setSelectedWidgetIds([]);
      }}
    >
      {/* Animated Background Photo Layer (never leaves a black screen) */}
      <WallpaperCrossfade
        src={activeBgUrl}
        alt={localizedBuiltinTitle}
        blur={bg.blur}
        brightness={bg.brightness}
        saturation={bg.saturation}
        transitionType={bg.transitionType || 'fade'}
        transitionDirection={
          bg.transitionDirections?.[bg.transitionType || 'fade'] ??
          DEFAULT_TRANSITION_DIRECTIONS[bg.transitionType || 'fade']
        }
        transitionDurationMs={
          bg.transitionDurations?.[bg.transitionType || 'fade'] ??
          DEFAULT_TRANSITION_DURATIONS[bg.transitionType || 'fade']
        }
        onError={handleWallpaperError}
      />

      {/* Measured Contrast Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(8,10,16,${(
            bg.scrimOpacity / 120
          ).toFixed(2)}) 0%, rgba(5,7,12,${(bg.scrimOpacity / 100).toFixed(2)}) 100%)`,
        }}
      />

      {/* Optional Grid Overlay while Editing */}
      {isEditing && settings.layout.showGridOverlay && settings.layout.movementMode === 'grid' && (
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: `${settings.layout.gridSize}px ${settings.layout.gridSize}px`,
          }}
        />
      )}

      {/* Smart Center & Neighbor Alignment Guides */}
      {isEditing &&
        guides.vertical.map((vx) => (
          <div
            key={`vg-${vx}`}
            className="absolute top-0 bottom-0 w-px bg-[#438F91]/85 pointer-events-none z-[950]"
            style={{ left: `${vx}px` }}
          />
        ))}
      {isEditing &&
        guides.horizontal.map((hy) => (
          <div
            key={`hg-${hy}`}
            className="absolute left-0 right-0 h-px bg-[#438F91]/85 pointer-events-none z-[950]"
            style={{ top: `${hy}px` }}
          />
        ))}

      {/* Marquee Selection Box */}
      {isEditing && marqueeRect && (
        <div
          className="fixed pointer-events-none z-[958] rounded-md border border-[#D58A78]/85 bg-[#D58A78]/14"
          style={{
            left: `${marqueeRect.x}px`,
            top: `${marqueeRect.y}px`,
            width: `${marqueeRect.width}px`,
            height: `${marqueeRect.height}px`,
          }}
        />
      )}

      {/* Widgets Canvas */}
      <main className="relative w-full h-full z-10">
        {enabledWidgets.map((w) => (
          <WidgetCanvasItem
            key={w.id}
            widget={w}
            displayBounds={
              displayBoundsById[w.id] || { x: w.x, y: w.y, width: w.width, height: w.height }
            }
            allWidgets={settings.widgets}
            allDisplayBounds={displayBoundsById}
            layout={settings.layout}
            appLanguage={settings.language}
            numberFormat={settings.numberFormat}
            globalFont={settings.globalFont}
            customFontMixes={settings.customFontMixes}
            customFonts={settings.customFonts || []}
            defaultSearchEngine={settings.defaultSearchEngine}
            customSearchUrl={settings.customSearchUrl}
            firefoxSites={firefoxSites}
            manualSites={settings.manualSites}
            isEditing={isEditing && !previewMode}
            isSelected={selectedWidgetIds.includes(w.id)}
            selectedIds={selectedWidgetIds}
            elevated={searchMenuOpenId === w.id}
            isTourTarget={firstWidgetId === w.id}
            label={t.widgets.types[w.type]}
            configureLabel={t.configure}
            duplicateLabel={t.duplicate}
            deleteLabel={t.delete}
            onSelect={handleSelectWidget}
            onUpdateBounds={updateWidgetBounds}
            onBatchUpdateBounds={batchUpdateWidgetBounds}
            onConfigure={openWidgetInspector}
            onDuplicate={handleDuplicateWidget}
            onDelete={handleDeleteWidget}
            onGuidesChange={setGuides}
            onUpdateWidget={updateWidget}
            onSearchDropdownChange={handleSearchDropdownChange}
          />
        ))}
      </main>

      {/* Edit Mode Floating Alignment & Undo/Redo Toolbar */}
      {isEditing && !drawerOpen && !previewMode && (
        <CanvasEditToolbar
          language={settings.language}
          selectedCount={selectedWidgetIds.length}
          totalWidgets={enabledWidgets.length}
          canUndo={canUndo}
          canRedo={canRedo}
          responsiveMode={responsiveMode}
          doneLabel={t.doneEditing}
          onAlign={handleAlignSelected}
          onDistribute={handleDistributeSelected}
          onMatchSize={handleMatchSizeSelected}
          onSelectAll={() => setSelectedWidgetIds(enabledWidgets.map((w) => w.id))}
          onClearSelection={() => setSelectedWidgetIds([])}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onToggleResponsive={() =>
            updateSettings((prev) => ({
              ...prev,
              layout: {
                ...prev.layout,
                responsiveMode: prev.layout.responsiveMode === 'fixed' ? 'adaptive' : 'fixed',
              },
            }))
          }
          onDone={() => setIsEditing(false)}
        />
      )}

      {/* Configurable Photo Attribution + History / Lock Controls (.eifokladka-photo-credits) */}
      {!previewMode && (() => {
        const showCredits = bg.creditsVisible ?? true;
        const showControls = bg.creditsShowControls ?? true;
        if (!showCredits && !showControls) return null;

        const enh = ENHANCE_LABELS[settings.language];
        const hist = bg.history || [];
        const histIdx = typeof bg.historyIndex === 'number' ? bg.historyIndex : hist.length - 1;
        const canPrev = hist.length > 0 && histIdx > 0;
        const pos: CreditsPosition = bg.creditsPosition || 'bottom-left';
        const size: CreditsSize = bg.creditsSize || 'xs';
        const hoverOnly = Boolean(bg.creditsHoverOnly);
        const opacityFrac = Math.max(0.1, Math.min(1, (bg.creditsOpacity ?? 55) / 100));

        const posClass: Record<CreditsPosition, string> = {
          'bottom-left': 'bottom-4 left-5',
          'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
          'bottom-right': 'bottom-4 right-16',
          'top-left': 'top-4 left-5',
          'top-right': 'top-4 right-5',
        };
        const sizeClass: Record<CreditsSize, string> = {
          xs: 'text-[11px]',
          sm: 'text-[13px]',
          md: 'text-[15px]',
        };

        const creditLabel =
          bg.source === 'unsplash' && bg.unsplashAuthor && bg.unsplashCurrentUrl
            ? {
                href: safeUrl(bg.unsplashAuthorUrl || '') || 'https://unsplash.com',
                text: `${t.background.photoBy} ${bg.unsplashAuthor} · Unsplash`,
              }
            : bg.source === 'picsum' && bg.picsumCurrentUrl
            ? {
                href: safeUrl(bg.picsumAuthorUrl || '') || 'https://picsum.photos',
                text: `${t.background.photoBy} ${bg.picsumAuthor || 'Picsum Photos'} · Picsum`,
              }
            : null;

        return (
          <div
            className={`fixed z-20 flex items-center gap-2 group transition-opacity duration-200 ${posClass[pos]} ${
              hoverOnly ? 'opacity-0 hover:opacity-100 focus-within:opacity-100' : ''
            }`}
          >
            {showControls && (
              <div className="eifokladka-wallpaper-controls flex items-center gap-0.5 rounded-full bg-black/30 backdrop-blur-md border border-white/10 px-1 py-0.5 opacity-35 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                <button
                  type="button"
                  onClick={handlePrevWallpaper}
                  disabled={!canPrev}
                  title={enh.wallpaperControls.previousPhoto}
                  aria-label={enh.wallpaperControls.previousPhoto}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white/85 hover:bg-white/15 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleLockWallpaper}
                  title={
                    bg.locked
                      ? enh.wallpaperControls.unlockPhoto
                      : enh.wallpaperControls.lockPhoto
                  }
                  aria-label={
                    bg.locked
                      ? enh.wallpaperControls.unlockPhoto
                      : enh.wallpaperControls.lockPhoto
                  }
                  className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    bg.locked
                      ? 'text-amber-300 bg-amber-500/20'
                      : 'text-white/85 hover:bg-white/15'
                  }`}
                >
                  {bg.locked ? <Lock className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleNextWallpaper()}
                  title={enh.wallpaperControls.nextPhoto}
                  aria-label={enh.wallpaperControls.nextPhoto}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white/85 hover:bg-white/15 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {showCredits && creditLabel && (
              <a
                href={creditLabel.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`eifokladka-photo-credits ${sizeClass[size]} text-white hover:underline transition-opacity duration-200 whitespace-nowrap`}
                style={{ opacity: opacityFrac }}
              >
                {creditLabel.text}
              </a>
            )}
          </div>
        );
      })()}

      {/* Bottom-Right Settings Icon + Hover-Only Edit Mode Shortcut */}
      {!previewMode && (
        <div
          className="fixed bottom-3.5 right-3.5 z-[970] flex items-center gap-1.5 group/corner"
          onMouseEnter={() => setSettingsBtnHovered(true)}
          onMouseLeave={() => setSettingsBtnHovered(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCommandPaletteOpen(true);
            }}
            aria-label={nc.commandPalette.openTitle}
            title={nc.commandPalette.openTitle}
            className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-black/35 backdrop-blur-md border border-white/15 shadow-lg opacity-0 pointer-events-none group-hover/corner:opacity-100 group-hover/corner:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto hover:bg-black/55 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
          >
            <Command className="w-[15px] h-[15px] drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]" />
          </button>
          {!isEditing &&
            !settings.layout.locked &&
            (settings.layout.showEditShortcutOnHover ?? true) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                  setDrawerOpen(false);
                  setPreviewMode(false);
                }}
                aria-label={FEATURE_COPY[settings.language].editShortcut.tooltip}
                title={FEATURE_COPY[settings.language].editShortcut.tooltip}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-black/35 backdrop-blur-md border border-white/15 shadow-lg opacity-0 pointer-events-none group-hover/corner:opacity-100 group-hover/corner:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto hover:bg-black/55 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
              >
                <Pencil className="w-[15px] h-[15px] drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]" />
              </button>
            )}
          <button
            id="tour-settings-btn"
            type="button"
            onClick={() => {
              setInspectedWidgetId(null);
              setDrawerOpen(true);
            }}
            aria-label={t.settings}
            title={t.settings}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
            style={{ opacity: effectiveIconOpacity }}
          >
            <Settings className="w-[18px] h-[18px] drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]" />
          </button>
        </div>
      )}

      {/* Quick Preview Overlay — click anywhere to return to the exact Settings view */}
      {previewMode && (
        <div
          onClick={() => setPreviewMode(false)}
          className="fixed inset-0 z-[1100] cursor-pointer flex items-start justify-center pt-5 px-4"
        >
          <div className="px-4 py-2 rounded-full bg-[#111318]/72 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90 shadow-lg pointer-events-none">
            {PREVIEW_HINT[settings.language]}
          </div>
        </div>
      )}

      {/* Settings Drawer (lazy-loaded on first open; stays mounted during previewMode) */}
      {(drawerOpen || drawerEverOpened) && (
        <Suspense fallback={null}>
          <SettingsDrawer
            open={drawerOpen}
            hidden={previewMode}
            activeTab={settingsTab}
            inspectedWidgetId={inspectedWidgetId}
            settings={settings}
            isEditing={isEditing}
            bgLoading={bgLoading}
            bgError={bgError}
            preloadLoading={preloadLoading}
            storageWarning={storageWarning}
            canGoPrevWallpaper={
              (bg.history?.length || 0) > 0 &&
              (typeof bg.historyIndex === 'number' ? bg.historyIndex : (bg.history?.length || 0) - 1) > 0
            }
            onChangeTab={setSettingsTab}
            onInspectWidget={setInspectedWidgetId}
            onClose={() => {
              setDrawerOpen(false);
              setInspectedWidgetId(null);
              setPreviewMode(false);
            }}
            onPreview={() => setPreviewMode(true)}
            onToggleEditing={() => {
              setIsEditing((v) => !v);
              setDrawerOpen(false);
              setPreviewMode(false);
            }}
            onUpdateSettings={updateSettings}
            onUpdateWidget={updateWidget}
            onAddWidget={handleAddWidget}
            onDuplicateWidget={handleDuplicateWidget}
            onDeleteWidget={handleDeleteWidget}
            onMoveLayer={handleMoveLayer}
            onPrevWallpaper={handlePrevWallpaper}
            onNextWallpaper={handleNextWallpaper}
            onToggleLockWallpaper={handleToggleLockWallpaper}
            onRefillPreload={handleRefillPreload}
            onPhotoParamsChanged={handlePhotoParamsChanged}
            onApplyLayoutPreset={handleApplyLayoutPreset}
            onApplyThemePreset={handleApplyThemePreset}
            onRegisterSessionLocalUrls={handleRegisterSessionLocalUrls}
            onRegisterFontBlob={handleRegisterFontBlob}
            onRemoveFontBlob={handleRemoveFontBlob}
            onRefreshTopSites={() => {
              void loadFirefoxTopSites(12).then((top) => setFirefoxSites(top || []));
            }}
            onCreateLayoutProfile={handleCreateLayoutProfile}
            onSwitchLayoutProfile={handleSwitchLayoutProfile}
            onUpdateLayoutProfile={handleUpdateLayoutProfile}
            onDuplicateLayoutProfile={handleDuplicateLayoutProfile}
            onDeleteLayoutProfile={handleDeleteLayoutProfile}
            canUndo={canUndo}
            onUndo={handleUndo}
            canRedo={canRedo}
            onRedo={handleRedo}
            onReanchorCanvas={handleReanchorCanvas}
            onResetLayout={handleResetLayout}
            onResetAll={handleResetAll}
            onRequestZeroOpacity={() => setZeroOpacityModalOpen(true)}
            showTour={Boolean(settings.onboardingCompleted && !settings.settingsTourCompleted)}
            onFinishTour={handleFinishSettingsTour}
          />
        </Suspense>
      )}

      {/* Command Palette (Ctrl/Cmd + K) */}
      <CommandPalette
        open={commandPaletteOpen}
        settings={settings}
        isEditing={isEditing}
        canUndo={canUndo}
        canRedo={canRedo}
        canGoPrevWallpaper={
          (bg.history?.length || 0) > 0 &&
          (typeof bg.historyIndex === 'number' ? bg.historyIndex : (bg.history?.length || 0) - 1) > 0
        }
        onClose={() => setCommandPaletteOpen(false)}
        onToggleEditing={() => {
          setIsEditing((v) => !v);
          setDrawerOpen(false);
          setPreviewMode(false);
        }}
        onOpenSettingsTab={(tab) => {
          setInspectedWidgetId(null);
          setSettingsTab(tab);
          setDrawerOpen(true);
          setPreviewMode(false);
        }}
        onInspectWidget={(id) => openWidgetInspector(id)}
        onSwitchLayout={handleSwitchLayoutProfile}
        onToggleTheme={() =>
          updateSettings((prev) => ({
            ...prev,
            settingsTheme: prev.settingsTheme === 'light' ? 'dark' : 'light',
          }))
        }
        onToggleResponsive={() =>
          updateSettings((prev) => ({
            ...prev,
            layout: {
              ...prev.layout,
              responsiveMode: prev.layout.responsiveMode === 'fixed' ? 'adaptive' : 'fixed',
            },
          }))
        }
        onNextWallpaper={handleNextWallpaper}
        onPrevWallpaper={handlePrevWallpaper}
        onToggleLockWallpaper={handleToggleLockWallpaper}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Smooth exit overlay while revealing the newly configured tab */}
      {onboardingExiting && (
        <Suspense fallback={null}>
          <OnboardingFlow
            initialLanguage={settings.language}
            initialSettingsTheme={settings.settingsTheme || 'dark'}
            initialFont={settings.globalFont}
            customFonts={settings.customFonts}
            initialSource={bg.source}
            initialBuiltinIndex={bg.builtinIndex}
            initialUnsplashQuery={bg.unsplash?.query || bg.unsplashQuery || 'minimalist landscape'}
            initialCustomUrl={bg.customUrl || ''}
            initialTransitionType={bg.transitionType || 'fade'}
            initialTransitionDirections={
              bg.transitionDirections || DEFAULT_TRANSITION_DIRECTIONS
            }
            initialTransitionDurations={
              bg.transitionDurations || DEFAULT_TRANSITION_DURATIONS
            }
            initialStep={5}
            exiting={true}
            onComplete={() => {}}
          />
        </Suspense>
      )}

      {/* First-time Edit Mode Tooltips shown right after onboarding */}
      <EditorTooltips
        active={Boolean(
          settings.onboardingCompleted &&
            !settings.editorTourCompleted &&
            !onboardingExiting &&
            isEditing &&
            !drawerOpen &&
            !previewMode
        )}
        language={settings.language}
        settingsTheme={settings.settingsTheme || 'dark'}
        onFinish={handleFinishEditorTour}
      />

      {/* Confirmation dialog before making settings icon completely transparent (0%) */}
      <ZeroOpacityConfirmModal
        open={zeroOpacityModalOpen}
        language={settings.language}
        settingsTheme={settings.settingsTheme || 'dark'}
        onCancel={() => setZeroOpacityModalOpen(false)}
        onConfirm={() => {
          updateSettings((prev) => ({
            ...prev,
            layout: { ...prev.layout, settingsIconOpacity: 0 },
          }));
          setZeroOpacityModalOpen(false);
        }}
      />
    </div>
  );
}
