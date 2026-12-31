import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Globe,
  Grid,
  Image,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Moon,
  Move,
  Pencil,
  Pin,
  Plus,
  Redo2,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  AppSettings,
  BackgroundSource,
  CreditsPosition,
  CreditsSize,
  CustomUserFont,
  EuforiaConfig,
  NumberFormatId,
  PicsumOptions,
  SavedLayoutProfile,
  SettingsTheme,
  SUPPORTED_LANGUAGES,
  TabTitleMode,
  UnsplashOptions,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WidgetFontFamily,
  WidgetInstance,
  WidgetType,
} from '../../types/app';
import {
  BUILTIN_WALLPAPERS,
  DEFAULT_TRANSITION_DIRECTIONS,
  DEFAULT_TRANSITION_DURATIONS,
  SEARCH_ENGINES,
} from '../../data/defaults';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../../i18n/translations';
import { UI_EXTRA } from '../../i18n/uiLabels';
import { getFeatureCopy } from '../../i18n/features';
import { getNextCycleCopy } from '../../i18n/nextCycleCopy';
import {
  BUILTIN_FONT_OPTIONS,
  EUFORIA_LOCALIZED_TITLE,
  resolveFontFamily,
  sanitizeCssFontFamily,
} from '../../utils/fonts';
import {
  deleteCustomFontFile,
  inferFontFormat,
  putCustomFontFile,
  StoredFontBlob,
  validateFontFile,
} from '../../utils/fontFileStore';
import {
  formatNum,
  formatNumCompact,
  formatScale,
  NUMBER_FORMAT_IDS,
} from '../../utils/numberFormat';
import {
  MAX_CUSTOM_TAB_TITLE,
  resolveTabTitle,
  TAB_TITLE_MODES,
} from '../../utils/tabTitle';
import {
  hasHostPermission,
  hasPermission,
  isExtensionEnvironment,
  OptionalExtensionPermission,
  removeHostPermission,
  removePermission,
  requestHostPermission,
  requestPermission,
  safeUrl,
} from '../../utils/storage';
import {
  clearLocalWallpapers,
  deleteLocalWallpaper,
  isSafeLocalWallpaperDataUrl,
  MAX_LOCAL_IMAGE_BYTES,
  putLocalWallpapersBatch,
} from '../../utils/localImageStore';
import { isImageFileName } from '../../utils/localPaths';
import {
  MAX_IMPORT_JSON_BYTES,
  sanitizeImportedSettings,
} from '../../utils/settingsSanitizer';
import {
  ENHANCE_LABELS,
  LayoutPresetId,
  ROTATION_PRESETS,
  TRANSITION_DIRECTIONS_MAP,
  WALLPAPER_TRANSITION_LIST,
  WIDGET_THEME_PRESETS,
  WidgetThemePresetId,
} from '../../utils/layoutPresets';
import { FontMixManager } from './FontMixManager';
import { TransitionPreview } from './TransitionPreview';
import { WidgetInspector } from './WidgetInspector';
import { SettingsQuickTour } from '../onboarding/SettingsQuickTour';

export type SettingsTab = 'general' | 'background' | 'widgets' | 'searchSites' | 'dataExtension';
type GeneralSubTab = 'appearance' | 'layouts' | 'canvas' | 'advanced';
type BackgroundSubTab = 'source' | 'rotation' | 'transitions' | 'appearance';

interface SettingsDrawerProps {
  open: boolean;
  hidden?: boolean;
  activeTab: SettingsTab;
  inspectedWidgetId: string | null;
  settings: AppSettings;
  isEditing: boolean;
  bgLoading: boolean;
  bgError: string | null;
  preloadLoading?: boolean;
  storageWarning?: string | null;
  canGoPrevWallpaper?: boolean;
  onChangeTab: (tab: SettingsTab) => void;
  onInspectWidget: (id: string | null) => void;
  onClose: () => void;
  onPreview: () => void;
  onToggleEditing: () => void;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onUpdateWidget: (id: string, patch: Partial<WidgetInstance>) => void;
  onAddWidget: (type: WidgetType) => void;
  onDuplicateWidget: (id: string) => void;
  onDeleteWidget: (id: string) => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onPrevWallpaper?: () => void;
  onNextWallpaper: (skipPermissionRequest?: boolean) => void;
  onToggleLockWallpaper?: () => void;
  onRefillPreload?: () => void;
  onPhotoParamsChanged?: (source: 'picsum' | 'unsplash', immediate: boolean) => void;
  onApplyLayoutPreset?: (preset: LayoutPresetId) => void;
  onApplyThemePreset?: (themeId: WidgetThemePresetId) => void;
  onRegisterSessionLocalUrls?: (nextMap: Record<string, string>) => void;
  onRegisterFontBlob?: (blob: StoredFontBlob) => void;
  onRemoveFontBlob?: (id: string) => void;
  onRefreshTopSites?: () => void;
  onCreateLayoutProfile?: (name: string) => void;
  onSwitchLayoutProfile?: (id: string) => void;
  onUpdateLayoutProfile?: (id: string, patch: Partial<SavedLayoutProfile>) => void;
  onDuplicateLayoutProfile?: (id: string) => void;
  onDeleteLayoutProfile?: (id: string) => void;
  canUndo?: boolean;
  onUndo?: () => void;
  canRedo?: boolean;
  onRedo?: () => void;
  onReanchorCanvas?: () => void;
  onResetLayout: () => void;
  onResetAll: () => void;
  onRequestZeroOpacity: () => void;
  showTour?: boolean;
  onFinishTour?: () => void;
}

const LANGUAGES: AppLanguage[] = SUPPORTED_LANGUAGES;

const CATALOG_TYPES: WidgetType[] = [
  'clock',
  'search',
  'topSites',
  'quickLinks',
  'saludo',
  'note',
  'pomodoro',
  'timer',
  'todo',
  'water',
  'ambientSounds',
  'calculator',
  'edad',
  'euforia',
  'latidos',
  'viaje',
  'countdown',
  'iframe',
];

const INPUT_CLS =
  'w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)] transition-colors';

const EXTRA_LABELS: Record<
  AppLanguage,
  {
    extensionDefaultFont: string;
    previewBtn: string;
    unsplashFilterMode: string;
    unsplashByQuery: string;
    unsplashByCollections: string;
    unsplashCollections: string;
    unsplashCollectionsPlaceholder: string;
    unsplashTopics: string;
    unsplashTopicsPlaceholder: string;
    unsplashUsername: string;
    unsplashOrientation: string;
    unsplashContentFilter: string;
    unsplashFeatured: string;
    unsplashExclusiveHint: string;
    picsumLabel: string;
    picsumMode: string;
    picsumModes: Record<PicsumOptions['mode'], string>;
    picsumSeed: string;
    picsumId: string;
    picsumWidth: string;
    picsumHeight: string;
    picsumFormat: string;
    picsumGrayscale: string;
    picsumBlur: string;
    picsumListPage: string;
    picsumListLimit: string;
    applyFetchPhoto: string;
    grant: string;
    revoke: string;
    includeKeyLabel: string;
    includeKeyWarn: string;
    versionLabel: string;
  }
> = {
  es: {
    extensionDefaultFont: 'Mezcla por defecto (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Vista previa',
    unsplashFilterMode: 'Filtro principal',
    unsplashByQuery: 'Búsqueda',
    unsplashByCollections: 'Colecciones',
    unsplashCollections: 'IDs de colecciones',
    unsplashCollectionsPlaceholder: 'Ej: 317099, 1114848',
    unsplashTopics: 'Temas (slugs o IDs)',
    unsplashTopicsPlaceholder: 'Ej: wallpapers, nature',
    unsplashUsername: 'Usuario (@opcional)',
    unsplashOrientation: 'Orientación',
    unsplashContentFilter: 'Filtro de contenido',
    unsplashFeatured: 'Solo destacadas',
    unsplashExclusiveHint: 'Según la API de Unsplash, búsqueda y colecciones son excluyentes.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Modo',
    picsumModes: { random: 'Aleatoria', seed: 'Semilla', id: 'ID fija', list: 'Lista v2' },
    picsumSeed: 'Semilla',
    picsumId: 'ID de foto',
    picsumWidth: 'Ancho (px)',
    picsumHeight: 'Alto (px)',
    picsumFormat: 'Formato',
    picsumGrayscale: 'Escala de grises',
    picsumBlur: 'Desenfoque API',
    picsumListPage: 'Página',
    picsumListLimit: 'Límite por página',
    applyFetchPhoto: 'Obtener foto',
    grant: 'Permitir',
    revoke: 'Revocar',
    includeKeyLabel: 'Incluir clave API de Unsplash en la exportación',
    includeKeyWarn: 'No compartas el archivo JSON si activas esta opción.',
    versionLabel: 'Versión 1.1.2',
  },
  en: {
    extensionDefaultFont: 'Default mix (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Preview',
    unsplashFilterMode: 'Main filter',
    unsplashByQuery: 'Query',
    unsplashByCollections: 'Collections',
    unsplashCollections: 'Collection IDs',
    unsplashCollectionsPlaceholder: 'E.g., 317099, 1114848',
    unsplashTopics: 'Topics (slugs or IDs)',
    unsplashTopicsPlaceholder: 'E.g., wallpapers, nature',
    unsplashUsername: 'Username (@optional)',
    unsplashOrientation: 'Orientation',
    unsplashContentFilter: 'Content filter',
    unsplashFeatured: 'Featured only',
    unsplashExclusiveHint: 'Per the Unsplash API, query and collections are mutually exclusive.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Mode',
    picsumModes: { random: 'Random', seed: 'Seed', id: 'Fixed ID', list: 'List v2' },
    picsumSeed: 'Seed',
    picsumId: 'Photo ID',
    picsumWidth: 'Width (px)',
    picsumHeight: 'Height (px)',
    picsumFormat: 'Format',
    picsumGrayscale: 'Grayscale',
    picsumBlur: 'API blur',
    picsumListPage: 'Page',
    picsumListLimit: 'Limit per page',
    applyFetchPhoto: 'Fetch photo',
    grant: 'Allow',
    revoke: 'Revoke',
    includeKeyLabel: 'Include Unsplash API key in export',
    includeKeyWarn: 'Do not share the JSON file if you enable this option.',
    versionLabel: 'Version 1.1.2',
  },
  ru: {
    extensionDefaultFont: 'Смесь по умолчанию (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Предпросмотр',
    unsplashFilterMode: 'Основной фильтр',
    unsplashByQuery: 'Запрос',
    unsplashByCollections: 'Коллекции',
    unsplashCollections: 'ID коллекций',
    unsplashCollectionsPlaceholder: 'Напр.: 317099, 1114848',
    unsplashTopics: 'Темы (slugs или ID)',
    unsplashTopicsPlaceholder: 'Напр.: wallpapers, nature',
    unsplashUsername: 'Автор (@необяз.)',
    unsplashOrientation: 'Ориентация',
    unsplashContentFilter: 'Фильтр контента',
    unsplashFeatured: 'Только избранные',
    unsplashExclusiveHint: 'По спецификации Unsplash, query и collections взаимоисключающие.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Режим',
    picsumModes: { random: 'Случайное', seed: 'Сид', id: 'По ID', list: 'Список v2' },
    picsumSeed: 'Сид (seed)',
    picsumId: 'ID фото',
    picsumWidth: 'Ширина (px)',
    picsumHeight: 'Высота (px)',
    picsumFormat: 'Формат',
    picsumGrayscale: 'Чёрно-белое',
    picsumBlur: 'Размытие API',
    picsumListPage: 'Страница',
    picsumListLimit: 'Лимит на стр.',
    applyFetchPhoto: 'Получить фото',
    grant: 'Разрешить',
    revoke: 'Отозвать',
    includeKeyLabel: 'Включить API-ключ Unsplash в экспорт',
    includeKeyWarn: 'Не передавайте JSON-файл другим, если включите эту опцию.',
    versionLabel: 'Версия 1.1.2',
  },
  pl: {
    extensionDefaultFont: 'Domyślna mieszanka (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Podgląd',
    unsplashFilterMode: 'Główny filtr',
    unsplashByQuery: 'Zapytanie',
    unsplashByCollections: 'Kolekcje',
    unsplashCollections: 'ID kolekcji',
    unsplashCollectionsPlaceholder: 'Np.: 317099, 1114848',
    unsplashTopics: 'Tematy (slugi lub ID)',
    unsplashTopicsPlaceholder: 'Np.: wallpapers, nature',
    unsplashUsername: 'Użytkownik (@opcj.)',
    unsplashOrientation: 'Orientacja',
    unsplashContentFilter: 'Filtr treści',
    unsplashFeatured: 'Tylko wyróżnione',
    unsplashExclusiveHint: 'Wg API Unsplash query i collections wykluczają się.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Tryb',
    picsumModes: { random: 'Losowe', seed: 'Seed', id: 'ID', list: 'Lista v2' },
    picsumSeed: 'Seed',
    picsumId: 'ID zdjęcia',
    picsumWidth: 'Szerokość (px)',
    picsumHeight: 'Wysokość (px)',
    picsumFormat: 'Format',
    picsumGrayscale: 'Skala szarości',
    picsumBlur: 'Rozmycie API',
    picsumListPage: 'Strona',
    picsumListLimit: 'Limit na stronę',
    applyFetchPhoto: 'Pobierz zdjęcie',
    grant: 'Zezwól',
    revoke: 'Cofnij',
    includeKeyLabel: 'Dołącz klucz API Unsplash do eksportu',
    includeKeyWarn: 'Nie udostępniaj pliku JSON, jeśli włączysz tę opcję.',
    versionLabel: 'Wersja 1.1.2',
  },
  de: {
    extensionDefaultFont: 'Standard-Mix (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Vorschau',
    unsplashFilterMode: 'Hauptfilter',
    unsplashByQuery: 'Suche',
    unsplashByCollections: 'Sammlungen',
    unsplashCollections: 'Sammlungs-IDs',
    unsplashCollectionsPlaceholder: 'z. B. 317099, 1114848',
    unsplashTopics: 'Themen (Slugs/IDs)',
    unsplashTopicsPlaceholder: 'z. B. wallpapers, nature',
    unsplashUsername: 'Benutzer (@optional)',
    unsplashOrientation: 'Ausrichtung',
    unsplashContentFilter: 'Inhaltsfilter',
    unsplashFeatured: 'Nur Featured',
    unsplashExclusiveHint: 'Laut Unsplash-API schließen sich Suche und Sammlungen aus.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Modus',
    picsumModes: { random: 'Zufall', seed: 'Seed', id: 'Foto-ID', list: 'Liste v2' },
    picsumSeed: 'Seed',
    picsumId: 'Foto-ID',
    picsumWidth: 'Breite (px)',
    picsumHeight: 'Höhe (px)',
    picsumFormat: 'Format',
    picsumGrayscale: 'Graustufen',
    picsumBlur: 'API-Unschärfe',
    picsumListPage: 'Seite',
    picsumListLimit: 'Limit pro Seite',
    applyFetchPhoto: 'Foto laden',
    grant: 'Erlauben',
    revoke: 'Widerrufen',
    includeKeyLabel: 'Unsplash-API-Schlüssel in Export einschließen',
    includeKeyWarn: 'Teile die JSON-Datei nicht, wenn diese Option aktiv ist.',
    versionLabel: 'Version 1.1.2',
  },
  pt: {
    extensionDefaultFont: 'Mistura padrão (Comfortaa + Kalam + Montserrat)',
    previewBtn: 'Pré-visualizar',
    unsplashFilterMode: 'Filtro principal',
    unsplashByQuery: 'Busca',
    unsplashByCollections: 'Coleções',
    unsplashCollections: 'IDs de coleções',
    unsplashCollectionsPlaceholder: 'Ex: 317099, 1114848',
    unsplashTopics: 'Tópicos (slugs/IDs)',
    unsplashTopicsPlaceholder: 'Ex: wallpapers, nature',
    unsplashUsername: 'Usuário (@opcional)',
    unsplashOrientation: 'Orientação',
    unsplashContentFilter: 'Filtro de conteúdo',
    unsplashFeatured: 'Somente destaques',
    unsplashExclusiveHint: 'Segundo a API do Unsplash, busca e coleções são excludentes.',
    picsumLabel: 'Picsum Photos',
    picsumMode: 'Modo',
    picsumModes: { random: 'Aleatória', seed: 'Seed', id: 'ID fixo', list: 'Lista v2' },
    picsumSeed: 'Seed',
    picsumId: 'ID da foto',
    picsumWidth: 'Largura (px)',
    picsumHeight: 'Altura (px)',
    picsumFormat: 'Formato',
    picsumGrayscale: 'Escala de cinza',
    picsumBlur: 'Desfoque API',
    picsumListPage: 'Página',
    picsumListLimit: 'Limite por página',
    applyFetchPhoto: 'Buscar foto',
    grant: 'Permitir',
    revoke: 'Revogar',
    includeKeyLabel: 'Incluir chave API do Unsplash na exportação',
    includeKeyWarn: 'Não compartilhe o arquivo JSON se ativar esta opção.',
    versionLabel: 'Versão 1.1.2',
  },
};

export const SettingsDrawer: React.FC<SettingsDrawerProps> = React.memo(({
  open,
  hidden = false,
  activeTab,
  inspectedWidgetId,
  settings,
  isEditing,
  bgLoading,
  bgError,
  preloadLoading = false,
  storageWarning = null,
  canGoPrevWallpaper = false,
  onChangeTab,
  onInspectWidget,
  onClose,
  onPreview,
  onToggleEditing,
  onUpdateSettings,
  onUpdateWidget,
  onAddWidget,
  onDuplicateWidget,
  onDeleteWidget,
  onMoveLayer,
  onPrevWallpaper,
  onNextWallpaper,
  onToggleLockWallpaper,
  onRefillPreload,
  onPhotoParamsChanged,
  onApplyThemePreset,
  onRegisterFontBlob,
  onRemoveFontBlob,
  onRefreshTopSites,
  onCreateLayoutProfile,
  onSwitchLayoutProfile,
  onUpdateLayoutProfile,
  onDuplicateLayoutProfile,
  onDeleteLayoutProfile,
  canUndo = false,
  onUndo,
  canRedo = false,
  onRedo,
  onReanchorCanvas,
  onResetLayout,
  onResetAll,
  onRequestZeroOpacity,
  showTour = false,
  onFinishTour,
}) => {
  const t = TRANSLATIONS[settings.language];
  const ex = EXTRA_LABELS[settings.language];
  const ux = UI_EXTRA[settings.language];
  const enh = ENHANCE_LABELS[settings.language];
  const fc = getFeatureCopy(settings.language);
  const nc = getNextCycleCopy(settings.language);
  const activeLangName = LANGUAGE_LABELS[settings.language];
  const isSpanish = settings.language === 'es';
  const searchPlaceholderText = enh.searchSettingsPlaceholder(activeLangName, isSpanish);
  const searchHintText = enh.searchBilingualHint(activeLangName, isSpanish);
  const customFonts = settings.customFonts || [];
  const settingsTheme: SettingsTheme = settings.settingsTheme || 'dark';
  const themeClass = settingsTheme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const fontFileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [generalSubTab, setGeneralSubTab] = useState<GeneralSubTab>('appearance');
  const [bgSubTab, setBgSubTab] = useState<BackgroundSubTab>('source');
  const [newSiteTitle, setNewSiteTitle] = useState('');
  const [newSiteUrl, setNewSiteUrl] = useState('');
  const [newSystemFontName, setNewSystemFontName] = useState('');
  const [newLayoutName, setNewLayoutName] = useState('');
  const [renamingLayoutId, setRenamingLayoutId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [importNotice, setImportNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [includeApiKeyInExport, setIncludeApiKeyInExport] = useState(false);
  const [permState, setPermState] = useState<{
    topSites: boolean;
    search: boolean;
    unsplash: boolean;
    picsum: boolean;
  }>({ topSites: false, search: false, unsplash: false, picsum: false });
  const [settingsQuery, setSettingsQuery] = useState('');
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const [customMinutesDraft, setCustomMinutesDraft] = useState<string>(() => {
    const mins = settings.background.rotationMinutes || 0;
    return mins > 0 && !ROTATION_PRESETS.some((p) => p.minutes === mins) ? String(mins) : '';
  });

  const refreshPermissions = async () => {
    if (!isExtensionEnvironment()) return;
    const [topSites, search, unsplash, picsum] = await Promise.all([
      hasPermission('topSites'),
      hasPermission('search'),
      hasHostPermission('https://api.unsplash.com/*'),
      hasHostPermission('https://picsum.photos/*'),
    ]);
    setPermState({ topSites, search, unsplash, picsum });
  };

  useEffect(() => {
    if (!open || !isExtensionEnvironment()) return;
    void refreshPermissions();
  }, [open, activeTab, bgSubTab]);

  const showToast = (msg: string) => {
    setQuickToast(msg);
    window.setTimeout(() => {
      setQuickToast((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const ensureHostPermission = (kind: 'unsplash' | 'picsum'): Promise<boolean> => {
    if (!isExtensionEnvironment()) return Promise.resolve(true);
    if (permState[kind]) return Promise.resolve(true);
    const origin =
      kind === 'unsplash' ? 'https://api.unsplash.com/*' : 'https://picsum.photos/*';
    // Must invoke browser.permissions.request synchronously inside the user event
    // handler without awaiting permissions.contains() first (Firefox drops user activation).
    return requestHostPermission(origin).then((granted) => {
      setPermState((p) => ({ ...p, [kind]: granted }));
      showToast(granted ? fc.permissions.grantedToast : fc.permissions.deniedToast);
      if (granted && settings.background.source === kind) {
        const hasCurrent =
          kind === 'picsum'
            ? Boolean(settings.background.picsumCurrentUrl)
            : Boolean(settings.background.unsplashCurrentUrl);
        if (!hasCurrent) {
          onPhotoParamsChanged?.(kind, true);
        }
      }
      return granted;
    });
  };

  const ensureOptionalPermission = (kind: 'topSites' | 'search'): Promise<boolean> => {
    if (!isExtensionEnvironment()) return Promise.resolve(true);
    if (permState[kind]) return Promise.resolve(true);
    // Must invoke browser.permissions.request synchronously inside the user event
    // handler without awaiting permissions.contains() first (Firefox drops user activation).
    return requestPermission(kind).then((granted) => {
      setPermState((p) => ({ ...p, [kind]: granted }));
      if (granted && kind === 'topSites') {
        onRefreshTopSites?.();
      }
      showToast(granted ? fc.permissions.grantedToast : fc.permissions.deniedToast);
      return granted;
    });
  };

  if (!open) return null;

  const inspectedWidget = inspectedWidgetId
    ? settings.widgets.find((w) => w.id === inspectedWidgetId) || null
    : null;

  const renderCard = (children: React.ReactNode, className = '') => (
    <section
      className={`rounded-2xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] p-5 space-y-4 min-w-0 ${className}`}
    >
      {children}
    </section>
  );

  const renderToggle = (label: string, checked: boolean, onChange: (v: boolean) => void) => (
    <div className="flex items-center justify-between gap-4 py-1 min-w-0">
      <span className="text-sm text-[var(--ui-text)] leading-snug">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer flex items-center px-0.5 ${
          checked ? 'bg-[var(--ui-primary)]' : 'bg-[var(--ui-track)]'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full transition-transform shadow-sm ${
            checked
              ? 'translate-x-5 bg-[var(--ui-on-primary)]'
              : 'translate-x-0 bg-[var(--ui-text-subtle)]'
          }`}
        />
      </button>
    </div>
  );

  const renderSlider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    suffix: string,
    onChange: (v: number) => void,
    decimals: number = 0
  ) => (
    <div className="space-y-1.5 min-w-0">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[var(--ui-text)] leading-snug">{label}</span>
        <span className="text-[var(--ui-primary)] font-semibold tabular-nums shrink-0 text-xs">
          {formatNumCompact(value, decimals)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full m3-slider"
      />
    </div>
  );

  const updateUnsplash = (patch: Partial<UnsplashOptions>, immediate = false) => {
    onUpdateSettings((prev) => {
      const nextUnsplash = { ...prev.background.unsplash, ...patch };
      return {
        ...prev,
        background: {
          ...prev.background,
          unsplashAccessKey: nextUnsplash.accessKey,
          unsplashQuery: nextUnsplash.query,
          unsplash: nextUnsplash,
          preloadQueues: {
            ...prev.background.preloadQueues,
            unsplash: [],
          },
        },
      };
    });
    if (patch.accessKey === undefined || patch.accessKey.trim().length > 0) {
      onPhotoParamsChanged?.('unsplash', immediate);
    }
  };

  const updatePicsum = (patch: Partial<PicsumOptions>, immediate = false) => {
    onUpdateSettings((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        picsum: { ...prev.background.picsum, ...patch },
        preloadQueues: {
          ...prev.background.preloadQueues,
          picsum: [],
        },
      },
    }));
    onPhotoParamsChanged?.('picsum', immediate);
  };

  const handleGlobalLanguageChange = (nextLang: AppLanguage) => {
    onUpdateSettings((prev) => ({
      ...prev,
      language: nextLang,
      widgets: prev.widgets.map((w) => {
        if (w.type === 'euforia') {
          const cfg = w.config as EuforiaConfig;
          return {
            ...w,
            language: nextLang,
            config: cfg.customTitleEnabled
              ? cfg
              : { ...cfg, title: EUFORIA_LOCALIZED_TITLE[nextLang] },
          };
        }
        return { ...w, language: nextLang };
      }),
    }));
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Read failed'));
      reader.readAsDataURL(file);
    });

  const storeLocalImageFiles = async (files: File[]) => {
    const valid = files.filter(
      (f) =>
        f.size > 0 &&
        f.size <= MAX_LOCAL_IMAGE_BYTES &&
        f.type !== 'image/svg+xml' &&
        !/\.svgz?$/i.test(f.name) &&
        (f.type.startsWith('image/') || isImageFileName(f.name))
    );
    if (valid.length === 0) return;

    const prepared: { id: string; name: string; dataUrl: string }[] = [];
    for (const file of valid.slice(0, 60)) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (!isSafeLocalWallpaperDataUrl(dataUrl)) continue;
        prepared.push({
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name.slice(0, 120),
          dataUrl,
        });
      } catch {
        // Ignore unreadable image file
      }
    }
    if (prepared.length === 0) return;

    const added = await putLocalWallpapersBatch(prepared);
    if (added.length === 0) return;
    const picked = added[added.length - 1];
    onUpdateSettings((prev) => {
      const existing = prev.background.localGallery || [];
      return {
        ...prev,
        background: {
          ...prev.background,
          source: 'local',
          localMode: added.length > 1 ? 'folder' : prev.background.localMode || 'single',
          localGallery: [...existing, ...added],
          localActiveId: picked.id,
          localDataUrl: picked.dataUrl,
          lastUpdated: Date.now(),
        },
      };
    });
  };

  const handleLocalSingleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    void storeLocalImageFiles(files);
  };

  const handleLocalFolderPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    void storeLocalImageFiles(files);
  };

  const handleExportJson = () => {
    const payload: AppSettings = {
      ...settings,
      customSearchUrl: settings.customSearchUrl || '',
      background: {
        ...settings.background,
        unsplashAccessKey: includeApiKeyInExport ? settings.background.unsplashAccessKey : '',
        unsplash: {
          ...settings.background.unsplash,
          accessKey: includeApiKeyInExport ? settings.background.unsplash.accessKey : '',
        },
        localDataUrl: '',
        localGallery: (settings.background.localGallery || []).map((g) => ({
          id: g.id,
          name: g.name,
          dataUrl: '',
        })),
      },
      onboardingCompleted: settings.onboardingCompleted ?? true,
      editorTourCompleted: settings.editorTourCompleted ?? false,
      settingsTourCompleted: settings.settingsTourCompleted ?? false,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eifokladka-config.json';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_JSON_BYTES) {
      setImportNotice({ ok: false, msg: t.dataExtension.importError });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const rawText = String(reader.result || '');
        const validated = sanitizeImportedSettings(rawText, settings);
        onUpdateSettings((prev) => sanitizeImportedSettings(rawText, prev));
        if (validated) {
          setImportNotice({ ok: true, msg: t.dataExtension.importSuccess });
        }
      } catch {
        setImportNotice({ ok: false, msg: t.dataExtension.importError });
      }
    };
    reader.onerror = () => {
      setImportNotice({ ok: false, msg: t.dataExtension.importError });
    };
    reader.readAsText(file);
  };

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newSiteUrl.trim();
    if (!raw) return;
    const validUrl = safeUrl(raw);
    if (!validUrl) return;
    let fallbackTitle = raw;
    try {
      fallbackTitle = new URL(validUrl).hostname.replace(/^www\./, '');
    } catch {
      fallbackTitle = raw;
    }
    const title = (newSiteTitle.trim() || fallbackTitle).slice(0, 100);
    onUpdateSettings((prev) => ({
      ...prev,
      manualSites: [
        ...prev.manualSites,
        {
          id: `site-${Date.now()}`,
          title,
          url: validUrl,
        },
      ],
    }));
    setNewSiteTitle('');
    setNewSiteUrl('');
  };

  const handleIconOpacitySlider = (val: number) => {
    if (val === 0 && settings.layout.settingsIconOpacity > 0) {
      onRequestZeroOpacity();
      return;
    }
    onUpdateSettings((prev) => ({
      ...prev,
      layout: { ...prev.layout, settingsIconOpacity: val },
    }));
  };

  const renderSubTabBar = <T extends string>(
    items: { id: T; label: string }[],
    current: T,
    onSelect: (id: T) => void
  ) => (
    <div className="flex flex-wrap gap-1.5 bg-[var(--ui-rail)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
      {items.map((item) => {
        const active = current === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium leading-tight text-center transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );

  const renderGeneralTab = () => {
    const subTabs: { id: GeneralSubTab; label: string }[] = [
      { id: 'appearance', label: fc.generalSections.appearance },
      { id: 'layouts', label: fc.generalSections.layouts },
      { id: 'canvas', label: fc.generalSections.canvas },
      { id: 'advanced', label: fc.generalSections.advanced },
    ];
    const savedLayouts = settings.savedLayouts || [];
    const lm = fc.layoutsManager;

    return (
      <div className="space-y-4">
        {renderSubTabBar(subTabs, generalSubTab, setGeneralSubTab)}

        {generalSubTab === 'appearance' && (
          <div className="space-y-4">
            {/* Language + Settings Theme */}
            {renderCard(
              <>
                <div>
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                    {t.general.language}
                  </h3>
                  <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                    {t.general.languageSyncHint}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleGlobalLanguageChange(code)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 border ${
                        settings.language === code
                          ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                      }`}
                    >
                      <span>{LANGUAGE_LABELS[code]}</span>
                      <span className="text-[11px] uppercase opacity-60">{code}</span>
                    </button>
                  ))}
                </div>

                {/* Dark / Light Settings Panel Theme */}
                <div className="pt-4 border-t border-[var(--ui-border-subtle)] space-y-2.5">
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--ui-text-strong)]">
                      {fc.theme.label}
                    </h4>
                    <p className="text-xs text-[var(--ui-text-muted)] mt-0.5">{fc.theme.hint}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['dark', 'light'] as SettingsTheme[]).map((mode) => {
                      const active = settingsTheme === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            onUpdateSettings((prev) => ({ ...prev, settingsTheme: mode }))
                          }
                          className={`flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[var(--ui-secondary-container)] border-[var(--ui-secondary)] text-[var(--ui-on-secondary-container)]'
                              : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            {mode === 'dark' ? (
                              <Moon className="w-4 h-4 shrink-0" />
                            ) : (
                              <Sun className="w-4 h-4 shrink-0" />
                            )}
                            <span>{mode === 'dark' ? fc.theme.dark : fc.theme.light}</span>
                          </span>
                          {active && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Global Number Format */}
            {renderCard(
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                      {fc.numberFormat.title}
                    </h3>
                    <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                      {fc.numberFormat.hint}
                    </p>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)] text-xs font-semibold tabular-nums shrink-0">
                    <span className="opacity-75 mr-1.5">{fc.numberFormat.previewLabel}</span>
                    {formatNum(1234.56, 2, settings.language, settings.numberFormat || 'auto')}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {NUMBER_FORMAT_IDS.map((fmtId) => {
                    const active = (settings.numberFormat || 'auto') === fmtId;
                    const opt = fc.numberFormat.options[fmtId];
                    const sampleText =
                      fmtId === 'auto'
                        ? formatNum(1234.56, 2, settings.language, 'auto')
                        : opt.sample;
                    return (
                      <button
                        key={fmtId}
                        type="button"
                        onClick={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            numberFormat: fmtId as NumberFormatId,
                          }))
                        }
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                          active
                            ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                            : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                        }`}
                      >
                        <span className="text-xs font-medium truncate">{opt.label}</span>
                        <span className="text-xs font-semibold tabular-nums opacity-85 shrink-0">
                          {sampleText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* Browser Tab Title */}
            {renderCard(
              (() => {
                const currentMode: TabTitleMode = settings.tabTitleMode || 'appName';
                const activeLayoutName =
                  (settings.savedLayouts || []).find((l) => l.id === settings.activeLayoutId)?.name || '';
                const liveTabTitle = resolveTabTitle({
                  mode: currentMode,
                  customTitle: settings.customTabTitle,
                  language: settings.language,
                  numberFormat: settings.numberFormat || 'auto',
                  activeLayoutName,
                });
                const customValue = settings.customTabTitle || '';

                return (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                          {fc.tabTitle.title}
                        </h3>
                        <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                          {fc.tabTitle.hint}
                        </p>
                      </div>
                    </div>

                    {/* Mini browser tab live preview */}
                    <div className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] px-3 pt-2.5 pb-0 flex flex-col gap-1.5">
                      <span className="text-[11px] font-medium text-[var(--ui-text-muted)]">
                        {fc.tabTitle.previewLabel}
                      </span>
                      <div className="flex items-end gap-2">
                        <div className="inline-flex items-center gap-2 max-w-[260px] px-3 py-1.5 rounded-t-xl bg-[var(--ui-surface)] border border-b-0 border-[var(--ui-border)] text-xs font-medium text-[var(--ui-text-strong)] shadow-xs">
                          <img
                            src="./icons/EifokladkaLogo.svg"
                            alt=""
                            className="w-3.5 h-3.5 shrink-0"
                          />
                          <span className="truncate tabular-nums">{liveTabTitle}</span>
                          <X className="w-3 h-3 opacity-45 shrink-0 ml-1" />
                        </div>
                        <div className="h-6 w-20 rounded-t-lg bg-[var(--ui-hover)] opacity-45 hidden sm:block" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TAB_TITLE_MODES.map((mode) => {
                        const active = currentMode === mode;
                        const meta = fc.tabTitle.modes[mode];
                        const sample =
                          mode === 'custom'
                            ? (customValue.trim() || fc.tabTitle.customPlaceholder)
                            : resolveTabTitle({
                                mode,
                                customTitle: customValue,
                                language: settings.language,
                                numberFormat: settings.numberFormat || 'auto',
                                activeLayoutName,
                              });
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() =>
                              onUpdateSettings((prev) => ({
                                ...prev,
                                tabTitleMode: mode,
                              }))
                            }
                            className={`flex flex-col gap-1 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                              active
                                ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                                : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 w-full min-w-0">
                              <span className="text-xs font-semibold truncate">{meta.label}</span>
                              <span className="text-[11px] font-medium tabular-nums opacity-75 truncate max-w-[125px] shrink-0">
                                {sample}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] leading-snug ${
                                active ? 'opacity-85' : 'text-[var(--ui-text-muted)]'
                              }`}
                            >
                              {meta.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {currentMode === 'custom' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-medium text-[var(--ui-text)]">
                            {fc.tabTitle.customLabel}
                          </label>
                          <span className="text-[11px] tabular-nums text-[var(--ui-text-muted)]">
                            {customValue.length}/{MAX_CUSTOM_TAB_TITLE}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={customValue}
                          maxLength={MAX_CUSTOM_TAB_TITLE}
                          placeholder={fc.tabTitle.customPlaceholder}
                          onChange={(e) => {
                            const val = e.target.value.slice(0, MAX_CUSTOM_TAB_TITLE);
                            onUpdateSettings((prev) => ({
                              ...prev,
                              customTabTitle: val,
                            }));
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-[var(--ui-input)] border border-[var(--ui-border)] text-sm text-[var(--ui-text-strong)] placeholder:text-[var(--ui-text-muted)] focus:outline-none focus:border-[var(--ui-primary)]"
                        />
                        <p className="text-[11px] text-[var(--ui-text-muted)]">
                          {fc.tabTitle.customFallbackHint}
                        </p>
                      </div>
                    )}
                  </>
                );
              })()
            )}

            {/* Global Typography with explicit 3-font default mix breakdown */}
            {renderCard(
              <>
                <div>
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                    {t.general.globalFont}
                  </h3>
                  <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                    {fc.defaultFontMix.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({ ...prev, globalFont: 'default' }))
                    }
                    className={`sm:col-span-2 text-left px-4 py-3.5 rounded-2xl transition-colors cursor-pointer min-w-0 border ${
                      (settings.globalFont || 'default') === 'default'
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight">
                      {ex.extensionDefaultFont}
                    </div>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] opacity-85">
                      <div className="rounded-lg bg-[var(--ui-input)]/75 px-2 py-1 border border-[var(--ui-border-subtle)]">
                        {fc.defaultFontMix.cyrillicPart}
                      </div>
                      <div className="rounded-lg bg-[var(--ui-input)]/75 px-2 py-1 border border-[var(--ui-border-subtle)]">
                        {fc.defaultFontMix.numbersPart}
                      </div>
                      <div className="rounded-lg bg-[var(--ui-input)]/75 px-2 py-1 border border-[var(--ui-border-subtle)]">
                        {fc.defaultFontMix.restPart}
                      </div>
                    </div>
                    <div
                      className="text-xs opacity-75 mt-2 truncate"
                      style={{
                        fontFamily: resolveFontFamily(
                          'default',
                          'default',
                          settings.customFontMixes,
                          customFonts
                        ),
                      }}
                    >
                      Abc · Привет · 1.234,5%
                    </div>
                  </button>

                  {BUILTIN_FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings((prev) => ({ ...prev, globalFont: opt.id }))
                      }
                      className={`text-left px-4 py-3 rounded-2xl transition-colors cursor-pointer min-w-0 border ${
                        settings.globalFont === opt.id
                          ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                      }`}
                    >
                      <div className="text-xs font-medium leading-tight truncate">
                        {opt.id === 'mono' || opt.id === 'system'
                          ? ux.fontNames[opt.id]
                          : opt.label}
                      </div>
                      <div
                        className="text-xs opacity-70 mt-1 truncate"
                        style={{
                          fontFamily: resolveFontFamily(
                            opt.id,
                            opt.id,
                            settings.customFontMixes,
                            customFonts
                          ),
                        }}
                      >
                        {opt.previewSample}
                      </div>
                    </button>
                  ))}

                  {customFonts.map((uf) => {
                    const id = `userfont:${uf.id}` as WidgetFontFamily;
                    return (
                      <button
                        key={uf.id}
                        type="button"
                        onClick={() => onUpdateSettings((prev) => ({ ...prev, globalFont: id }))}
                        className={`text-left px-4 py-3 rounded-2xl transition-colors cursor-pointer min-w-0 border ${
                          settings.globalFont === id
                            ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                            : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                        }`}
                      >
                        <div className="text-xs font-medium leading-tight truncate">{uf.name}</div>
                        <div
                          className="text-xs opacity-70 mt-1 truncate"
                          style={{
                            fontFamily: resolveFontFamily(
                              id,
                              id,
                              settings.customFontMixes,
                              customFonts
                            ),
                          }}
                        >
                          Abc · Привет · 1.234,5
                        </div>
                      </button>
                    );
                  })}

                  {settings.customFontMixes.map((mix) => {
                    const id = `custom:${mix.id}` as WidgetFontFamily;
                    return (
                      <button
                        key={mix.id}
                        type="button"
                        onClick={() => onUpdateSettings((prev) => ({ ...prev, globalFont: id }))}
                        className={`text-left px-4 py-3 rounded-2xl transition-colors cursor-pointer min-w-0 border ${
                          settings.globalFont === id
                            ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                            : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                        }`}
                      >
                        <div className="text-xs font-medium leading-tight truncate">{mix.name}</div>
                        <div
                          className="text-xs opacity-70 mt-1 truncate"
                          style={{
                            fontFamily: resolveFontFamily(
                              id,
                              id,
                              settings.customFontMixes,
                              customFonts
                            ),
                          }}
                        >
                          Abc · Привет · 1.234,5
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {generalSubTab === 'layouts' && (
          <div className="space-y-4">
            {renderCard(
              <>
                <div>
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)] inline-flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[var(--ui-secondary)] shrink-0" />
                    <span>{lm.title}</span>
                  </h3>
                  <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                    {lm.subtitle}
                  </p>
                  <p className="text-[11px] text-[var(--ui-secondary)] mt-1.5">
                    {lm.efficiencyNote}
                  </p>
                </div>

                {/* Save current layout form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = newLayoutName.trim() || `${lm.defaultPrimaryName} ${savedLayouts.length + 1}`;
                    onCreateLayoutProfile?.(trimmed);
                    setNewLayoutName('');
                    showToast(lm.createdToast);
                  }}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={newLayoutName}
                    onChange={(e) => setNewLayoutName(e.target.value)}
                    placeholder={lm.newNamePlaceholder}
                    className={INPUT_CLS}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lm.saveNewBtn}</span>
                  </button>
                </form>

                {/* Auto-switch by time of day master toggle */}
                <div className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] px-3.5 py-2.5 space-y-1">
                  {renderToggle(
                    lm.autoSwitchLabel,
                    Boolean(settings.autoSwitchLayoutsByTime),
                    (v) =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        autoSwitchLayoutsByTime: v,
                      }))
                  )}
                  <p className="text-[11px] text-[var(--ui-text-subtle)]">{lm.autoSwitchHint}</p>
                </div>

                {/* Saved Layout Profiles list */}
                {savedLayouts.length === 0 ? (
                  <p className="text-xs text-[var(--ui-text-muted)] bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] rounded-xl p-4">
                    {lm.emptyState}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {savedLayouts.map((profile) => {
                      const isActive = settings.activeLayoutId === profile.id;
                      const isRenaming = renamingLayoutId === profile.id;
                      return (
                        <div
                          key={profile.id}
                          className={`rounded-2xl p-3.5 border space-y-3 transition-colors ${
                            isActive
                              ? 'bg-[var(--ui-primary-container)]/55 border-[var(--ui-primary)]'
                              : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              {isRenaming ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    const nextName = renameDraft.trim();
                                    if (nextName) {
                                      onUpdateLayoutProfile?.(profile.id, { name: nextName });
                                    }
                                    setRenamingLayoutId(null);
                                  }}
                                  className="flex items-center gap-1.5"
                                >
                                  <input
                                    type="text"
                                    value={renameDraft}
                                    onChange={(e) => setRenameDraft(e.target.value)}
                                    autoFocus
                                    className="bg-[var(--ui-input)] border border-[var(--ui-primary)] rounded-lg px-2.5 py-1 text-xs text-[var(--ui-text-strong)] outline-none flex-1 min-w-0"
                                  />
                                  <button
                                    type="submit"
                                    className="px-2.5 py-1 rounded-lg bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </form>
                              ) : (
                                <>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-[var(--ui-text-strong)] truncate">
                                      {profile.name}
                                    </span>
                                    {isActive && (
                                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ui-primary)]">
                                        · {lm.activeLabel}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-[var(--ui-text-subtle)] tabular-nums mt-0.5">
                                    {lm.widgetsCount(profile.widgets.length)}
                                  </div>
                                </>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {!isActive && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSwitchLayoutProfile?.(profile.id);
                                    showToast(lm.switchedToast);
                                  }}
                                  className="px-3 py-1.5 rounded-full bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer hover:opacity-90"
                                >
                                  {lm.switchBtn}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingLayoutId(profile.id);
                                  setRenameDraft(profile.name);
                                }}
                                title={lm.renameBtn}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDuplicateLayoutProfile?.(profile.id);
                                  showToast(lm.createdToast);
                                }}
                                title={lm.duplicateBtn}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteLayoutProfile?.(profile.id);
                                  showToast(lm.deletedToast);
                                }}
                                title={lm.deleteBtn}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Optional time-of-day window for this layout */}
                          <div className="pt-2 border-t border-[var(--ui-border-subtle)] flex flex-wrap items-center justify-between gap-2">
                            <label className="inline-flex items-center gap-2 text-xs text-[var(--ui-text-muted)] cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={Boolean(profile.scheduleEnabled)}
                                onChange={(e) =>
                                  onUpdateLayoutProfile?.(profile.id, {
                                    scheduleEnabled: e.target.checked,
                                    startTime: profile.startTime || '09:00',
                                    endTime: profile.endTime || '18:00',
                                  })
                                }
                                className="accent-[var(--ui-primary)]"
                              />
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{lm.scheduleToggle}</span>
                            </label>

                            {profile.scheduleEnabled && (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-[var(--ui-text-subtle)]">{lm.fromLabel}</span>
                                <input
                                  type="time"
                                  value={profile.startTime || '09:00'}
                                  onChange={(e) =>
                                    onUpdateLayoutProfile?.(profile.id, {
                                      startTime: e.target.value,
                                    })
                                  }
                                  className="bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2 py-1 text-xs text-[var(--ui-text-strong)] tabular-nums"
                                />
                                <span className="text-[var(--ui-text-subtle)]">{lm.toLabel}</span>
                                <input
                                  type="time"
                                  value={profile.endTime || '18:00'}
                                  onChange={(e) =>
                                    onUpdateLayoutProfile?.(profile.id, {
                                      endTime: e.target.value,
                                    })
                                  }
                                  className="bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2 py-1 text-xs text-[var(--ui-text-strong)] tabular-nums"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {generalSubTab === 'canvas' && (
          <div className="space-y-4">
            {/* Layout & Grid */}
            {renderCard(
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                    {t.general.movementMode}
                  </h3>
                  <button
                    type="button"
                    onClick={onToggleEditing}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isEditing
                        ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                        : 'bg-[var(--ui-secondary-container)] text-[var(--ui-on-secondary-container)] hover:opacity-90'
                    }`}
                  >
                    {isEditing ? t.doneEditing : t.editLayout}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        layout: { ...prev.layout, movementMode: 'grid' },
                      }))
                    }
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                      settings.layout.movementMode === 'grid'
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                    }`}
                  >
                    <Grid className="w-4 h-4 shrink-0" />
                    <span className="leading-tight">{t.general.gridMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        layout: { ...prev.layout, movementMode: 'free' },
                      }))
                    }
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                      settings.layout.movementMode === 'free'
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                    }`}
                  >
                    <Move className="w-4 h-4 shrink-0" />
                    <span className="leading-tight">{t.general.freeMode}</span>
                  </button>
                </div>

                {settings.layout.movementMode === 'grid' &&
                  renderSlider(
                    t.general.gridSize,
                    settings.layout.gridSize,
                    12,
                    48,
                    4,
                    ' px',
                    (v) =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        layout: { ...prev.layout, gridSize: v },
                      }))
                  )}

                <div className="space-y-1.5 pt-1">
                  {renderToggle(t.general.showGrid, settings.layout.showGridOverlay, (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, showGridOverlay: v },
                    }))
                  )}
                  {renderToggle(t.general.showGuides, settings.layout.showCenterGuides, (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, showCenterGuides: v },
                    }))
                  )}
                  {renderToggle(nc.canvas.snapToWidgets, settings.layout.snapToWidgets ?? true, (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, snapToWidgets: v },
                    }))
                  )}
                  {renderToggle(t.general.lockLayout, settings.layout.locked, (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, locked: v },
                    }))
                  )}
                </div>

                {/* Adaptive Canvas Mode */}
                <div className="pt-3 border-t border-[var(--ui-border-subtle)] space-y-2.5">
                  <div>
                    <div className="text-sm font-medium text-[var(--ui-text-strong)] flex items-center gap-2">
                      <Maximize2 className="w-3.5 h-3.5 text-[var(--ui-secondary)]" />
                      <span>{nc.canvas.responsiveTitle}</span>
                    </div>
                    <p className="text-xs text-[var(--ui-text-subtle)] mt-0.5">
                      {nc.canvas.responsiveDesc}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          layout: { ...prev.layout, responsiveMode: 'adaptive' },
                        }))
                      }
                      className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        (settings.layout.responsiveMode || 'adaptive') === 'adaptive'
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {nc.canvas.adaptiveMode}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          layout: { ...prev.layout, responsiveMode: 'fixed' },
                        }))
                      }
                      className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        settings.layout.responsiveMode === 'fixed'
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {nc.canvas.fixedMode}
                    </button>
                  </div>
                  {onReanchorCanvas && (
                    <button
                      type="button"
                      onClick={onReanchorCanvas}
                      className="w-full py-2 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-text-strong)] cursor-pointer transition-colors"
                    >
                      {nc.canvas.reanchorNow}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onResetLayout}
                  className="w-full py-2.5 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-sm font-medium text-[var(--ui-secondary)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.general.resetLayout}
                </button>
              </>
            )}

            {/* Settings Icon Opacity + Edit Mode Hover Shortcut */}
            {renderCard(
              <>
                <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                  {t.general.settingsIconTitle}
                </h3>
                {renderSlider(
                  t.general.settingsIconOpacity,
                  settings.layout.settingsIconOpacity,
                  0,
                  100,
                  1,
                  '%',
                  handleIconOpacitySlider
                )}
                {renderToggle(
                  t.general.settingsIconHoverReveal,
                  settings.layout.settingsIconHoverReveal,
                  (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, settingsIconHoverReveal: v },
                    }))
                )}

                <div className="pt-2 border-t border-[var(--ui-border-subtle)] space-y-1">
                  {renderToggle(
                    fc.editShortcut.toggleLabel,
                    settings.layout.showEditShortcutOnHover ?? true,
                    (v) =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        layout: { ...prev.layout, showEditShortcutOnHover: v },
                      }))
                  )}
                  <p className="text-xs text-[var(--ui-text-muted)] leading-relaxed">
                    {fc.editShortcut.toggleHint}
                  </p>
                </div>

                {settings.layout.settingsIconOpacity > 0 ? (
                  <button
                    type="button"
                    onClick={onRequestZeroOpacity}
                    className="w-full py-2.5 rounded-full bg-[var(--ui-warn-bg)] hover:opacity-90 text-sm font-medium text-[var(--ui-warn-text)] cursor-pointer transition-opacity"
                  >
                    {t.general.makeTransparentBtn}
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[var(--ui-warn-bg)] p-4 text-xs text-[var(--ui-warn-text)] leading-relaxed">
                    {t.general.transparentActiveNote}
                  </div>
                )}
                <p className="text-xs text-[var(--ui-text-muted)] leading-relaxed">
                  {t.general.shortcutHint}
                </p>
              </>
            )}
          </div>
        )}

        {generalSubTab === 'advanced' && (
          <div className="space-y-4">
            {/* Personal Custom Fonts + Font Mixes */}
            {renderCard(
              <>
                <div className="rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[var(--ui-text-strong)] inline-flex items-center gap-2">
                        <Type className="w-4 h-4 text-[var(--ui-secondary)] shrink-0" />
                        <span>{enh.customFonts.title}</span>
                      </div>
                      <p className="text-[11px] text-[var(--ui-text-muted)] mt-0.5 leading-relaxed">
                        {enh.customFonts.hint}
                      </p>
                    </div>
                    <a
                      href="https://fonts.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={enh.customFonts.googleFontsHint}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-[11px] font-medium text-[var(--ui-on-secondary-container)] transition-opacity shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{enh.customFonts.googleFontsLink}</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fontFileInputRef}
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const isValidFont = await validateFontFile(file);
                        if (!isValidFont) {
                          showToast(enh.customFonts.invalidFile);
                          return;
                        }
                        const fmt = inferFontFormat(file.name);
                        const reader = new FileReader();
                        reader.onload = async () => {
                          const dataUrl = String(reader.result || '');
                          if (!dataUrl) return;
                          const id = `uf-${Date.now()}`;
                          const cleanName =
                            file.name.replace(/\.[^.]+$/, '').trim().slice(0, 80) || 'Custom Font';
                          const safeFamily = `EifokladkaUser_${id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
                          const blob: StoredFontBlob = {
                            id,
                            name: cleanName,
                            format: fmt,
                            dataUrl,
                          };
                          await putCustomFontFile(blob);
                          onRegisterFontBlob?.(blob);
                          const nextFont: CustomUserFont = {
                            id,
                            name: cleanName,
                            source: 'file',
                            familyName: safeFamily,
                            fileFormat: fmt,
                          };
                          onUpdateSettings((prev) => ({
                            ...prev,
                            customFonts: [...(prev.customFonts || []), nextFont],
                          }));
                          showToast(enh.customFonts.addedFile);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fontFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-xs font-medium text-[var(--ui-on-secondary-container)] cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{enh.customFonts.uploadBtn}</span>
                    </button>

                    <div className="flex-1 min-w-[200px] flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newSystemFontName}
                        onChange={(e) => setNewSystemFontName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newSystemFontName.trim()) {
                            e.preventDefault();
                            const nm = sanitizeCssFontFamily(newSystemFontName);
                            if (!nm) return;
                            const nextFont: CustomUserFont = {
                              id: `sys-${Date.now()}`,
                              name: nm,
                              source: 'system',
                              familyName: nm,
                            };
                            onUpdateSettings((prev) => ({
                              ...prev,
                              customFonts: [...(prev.customFonts || []), nextFont],
                            }));
                            setNewSystemFontName('');
                            showToast(enh.customFonts.addedSystem);
                          }
                        }}
                        placeholder={enh.customFonts.systemPlaceholder}
                        className="flex-1 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-3 py-1.5 text-xs text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)]"
                      />
                      <button
                        type="button"
                        disabled={!newSystemFontName.trim()}
                        onClick={() => {
                          const nm = sanitizeCssFontFamily(newSystemFontName);
                          if (!nm) return;
                          const nextFont: CustomUserFont = {
                            id: `sys-${Date.now()}`,
                            name: nm,
                            source: 'system',
                            familyName: nm,
                          };
                          onUpdateSettings((prev) => ({
                            ...prev,
                            customFonts: [...(prev.customFonts || []), nextFont],
                          }));
                          setNewSystemFontName('');
                          showToast(enh.customFonts.addedSystem);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border)] disabled:opacity-35 text-xs font-medium text-[var(--ui-text-strong)] cursor-pointer disabled:cursor-not-allowed shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5 inline mr-0.5" />
                        {enh.customFonts.addSystemBtn}
                      </button>
                    </div>
                  </div>

                  {customFonts.length === 0 ? (
                    <p className="text-[11px] text-[var(--ui-text-subtle)]">
                      {enh.customFonts.empty}
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {customFonts.map((uf) => (
                        <div
                          key={uf.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className="text-xs font-medium text-[var(--ui-text-strong)] truncate"
                                style={{
                                  fontFamily: resolveFontFamily(
                                    `userfont:${uf.id}`,
                                    settings.globalFont,
                                    settings.customFontMixes,
                                    customFonts
                                  ),
                                }}
                              >
                                {uf.name}
                              </span>
                              <span className="text-[10px] text-[var(--ui-text-subtle)] shrink-0">
                                {uf.source === 'file'
                                  ? `${enh.customFonts.badgeFile}${uf.fileFormat ? ` · ${uf.fileFormat}` : ''}`
                                  : enh.customFonts.badgeSystem}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (uf.source === 'file') {
                                void deleteCustomFontFile(uf.id);
                                onRemoveFontBlob?.(uf.id);
                              }
                              onUpdateSettings((prev) => ({
                                ...prev,
                                globalFont:
                                  prev.globalFont === `userfont:${uf.id}`
                                    ? 'default'
                                    : prev.globalFont,
                                customFonts: (prev.customFonts || []).filter((f) => f.id !== uf.id),
                              }));
                            }}
                            aria-label={t.delete}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <FontMixManager
                  language={settings.language}
                  mixes={settings.customFontMixes}
                  customFonts={customFonts}
                  onChange={(nextMixes) =>
                    onUpdateSettings((prev) => ({ ...prev, customFontMixes: nextMixes }))
                  }
                />
              </>
            )}

            {/* Custom CSS Override Card */}
            {renderCard(
              <>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)] inline-flex items-center gap-2">
                    <Code className="w-4 h-4 text-[var(--ui-secondary)] shrink-0" />
                    <span>{enh.customCss.title}</span>
                  </h3>
                  <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                    {enh.customCss.hint}
                  </p>
                </div>

                {renderToggle(enh.customCss.enableToggle, settings.customCssEnabled ?? true, (v) =>
                  onUpdateSettings((prev) => ({ ...prev, customCssEnabled: v }))
                )}

                <textarea
                  rows={6}
                  spellCheck={false}
                  value={settings.customCss || ''}
                  onChange={(e) =>
                    onUpdateSettings((prev) => ({ ...prev, customCss: e.target.value }))
                  }
                  placeholder={enh.customCss.placeholder}
                  className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-4 py-3 text-xs font-mono text-[var(--ui-secondary)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)] resize-y leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-[var(--ui-text-subtle)] leading-snug flex-1 min-w-[200px]">
                    {enh.customCss.selectorsHint}
                  </p>
                  {(settings.customCss || '').trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings((prev) => ({ ...prev, customCss: '' }))}
                      className="px-3 py-1.5 rounded-full bg-[var(--ui-danger-bg)] text-xs font-medium text-[var(--ui-danger-text)] cursor-pointer shrink-0"
                    >
                      {enh.customCss.clearBtn}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderBackgroundTab = () => {
    const bg = settings.background;
    const isExt = isExtensionEnvironment();
    const sources: { id: BackgroundSource; label: string }[] = [
      { id: 'builtin', label: t.background.builtin },
      { id: 'unsplash', label: t.background.unsplash },
      { id: 'picsum', label: ex.picsumLabel },
      { id: 'customUrl', label: t.background.customUrl },
      { id: 'local', label: t.background.localFile },
    ];
    const subTabs: { id: BackgroundSubTab; label: string }[] = [
      { id: 'source', label: fc.bgSections.source },
      { id: 'rotation', label: fc.bgSections.rotation },
      { id: 'transitions', label: fc.bgSections.transitions },
      { id: 'appearance', label: fc.bgSections.appearance },
    ];
    const u = bg.unsplash;
    const p = bg.picsum;

    const handleSelectSource = (srcId: BackgroundSource) => {
      onUpdateSettings((prev) => ({
        ...prev,
        background: { ...prev.background, source: srcId },
      }));
      if (srcId === 'picsum' || srcId === 'unsplash') {
        const hasCurrent =
          srcId === 'picsum'
            ? Boolean(bg.picsumCurrentUrl)
            : Boolean(bg.unsplashCurrentUrl);
        if (isExt) {
          void ensureHostPermission(srcId).then((granted) => {
            if (granted && !hasCurrent) {
              onPhotoParamsChanged?.(srcId, true);
            }
          });
        } else if (!hasCurrent) {
          if (srcId === 'picsum' || bg.unsplash.accessKey.trim()) {
            onPhotoParamsChanged?.(srcId, true);
          }
        }
      }
    };

    const handleFetchWithPermission = () => {
      if (isExt && (bg.source === 'picsum' || bg.source === 'unsplash')) {
        void ensureHostPermission(bg.source).then((ok) => {
          if (ok) onNextWallpaper(true);
        });
        return;
      }
      onNextWallpaper(true);
    };

    const handleRefillWithPermission = () => {
      if (isExt && (bg.source === 'picsum' || bg.source === 'unsplash')) {
        void ensureHostPermission(bg.source).then((ok) => {
          if (ok) onRefillPreload?.();
        });
        return;
      }
      onRefillPreload?.();
    };

    const missingPicsumPerm = isExt && bg.source === 'picsum' && !permState.picsum;
    const missingUnsplashPerm = isExt && bg.source === 'unsplash' && !permState.unsplash;

    return (
      <div className="space-y-4">
        {renderSubTabBar(subTabs, bgSubTab, setBgSubTab)}

        {bgSubTab === 'source' &&
          renderCard(
            <>
              <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                {t.background.source}
              </h3>
              <div className="flex flex-wrap gap-2">
                {sources.map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => handleSelectSource(src.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-medium leading-tight text-center transition-colors cursor-pointer border ${
                      bg.source === src.id
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>

              {(missingPicsumPerm || missingUnsplashPerm) && (
                <div className="rounded-xl bg-[var(--ui-warn-bg)] border border-[var(--ui-warn-text)]/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <AlertTriangle className="w-4 h-4 text-[var(--ui-warn-text)] shrink-0 mt-0.5" />
                    <div className="text-xs text-[var(--ui-warn-text)] leading-relaxed">
                      <div className="font-semibold">{fc.permissions.missingBannerTitle}</div>
                      <div className="opacity-85 mt-0.5">
                        {missingPicsumPerm
                          ? fc.permissions.items.picsum.desc
                          : fc.permissions.items.unsplash.desc}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void ensureHostPermission(missingPicsumPerm ? 'picsum' : 'unsplash')
                    }
                    className="px-3.5 py-1.5 rounded-full bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0 hover:opacity-90"
                  >
                    {fc.permissions.grantNowBtn}
                  </button>
                </div>
              )}

              {bg.source === 'builtin' && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ui-text-muted)]">
                      {t.background.builtinGallery}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNextWallpaper(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs text-[var(--ui-secondary)] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {t.background.nextPhoto}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {BUILTIN_WALLPAPERS.map((wp, idx) => {
                      const localizedTitle =
                        ux.wallpaperTitles[wp.id as keyof typeof ux.wallpaperTitles] || wp.title;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings((prev) => ({
                              ...prev,
                              background: { ...prev.background, source: 'builtin', builtinIndex: idx },
                            }))
                          }
                          className={`relative aspect-video rounded-2xl overflow-hidden transition-all cursor-pointer ${
                            bg.builtinIndex === idx
                              ? 'ring-2 ring-[var(--ui-primary)]'
                              : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={wp.url}
                            alt={localizedTitle}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-3">
                            <span className="text-xs font-medium text-white truncate">
                              {localizedTitle}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {bg.source === 'unsplash' && (
                <div className="space-y-3.5 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                      {t.background.unsplashKeyLabel}
                    </label>
                    <input
                      type="password"
                      value={u.accessKey}
                      onChange={(e) => updateUnsplash({ accessKey: e.target.value })}
                      placeholder={t.background.unsplashKeyPlaceholder}
                      className={INPUT_CLS}
                    />
                    <p className="mt-1.5 text-xs text-[var(--ui-text-subtle)]">
                      {t.background.unsplashKeyHint}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)]">
                      {ex.unsplashFilterMode}
                    </label>
                    <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => updateUnsplash({ filterMode: 'query' }, true)}
                        className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer ${
                          u.filterMode === 'query'
                            ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                            : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                        }`}
                      >
                        {ex.unsplashByQuery}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateUnsplash({ filterMode: 'collections' }, true)}
                        className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer ${
                          u.filterMode === 'collections'
                            ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                            : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                        }`}
                      >
                        {ex.unsplashByCollections}
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--ui-text-subtle)]">
                      {ex.unsplashExclusiveHint}
                    </p>
                  </div>

                  {u.filterMode === 'query' ? (
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {t.background.unsplashQueryLabel}
                      </label>
                      <input
                        type="text"
                        value={u.query}
                        onChange={(e) => updateUnsplash({ query: e.target.value })}
                        placeholder={t.background.unsplashQueryPlaceholder}
                        className={INPUT_CLS}
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.unsplashCollections}
                      </label>
                      <input
                        type="text"
                        value={u.collections}
                        onChange={(e) => updateUnsplash({ collections: e.target.value })}
                        placeholder={ex.unsplashCollectionsPlaceholder}
                        className={INPUT_CLS}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.unsplashTopics}
                      </label>
                      <input
                        type="text"
                        value={u.topics}
                        onChange={(e) => updateUnsplash({ topics: e.target.value })}
                        placeholder={ex.unsplashTopicsPlaceholder}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.unsplashUsername}
                      </label>
                      <input
                        type="text"
                        value={u.username}
                        onChange={(e) => updateUnsplash({ username: e.target.value })}
                        placeholder={ux.usernamePlaceholder}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.unsplashOrientation}
                      </label>
                      <select
                        value={u.orientation}
                        onChange={(e) =>
                          updateUnsplash(
                            {
                              orientation: e.target.value as UnsplashOptions['orientation'],
                            },
                            true
                          )
                        }
                        className={INPUT_CLS}
                      >
                        <option value="landscape" className="bg-[var(--ui-shell)]">
                          {ux.orientations.landscape}
                        </option>
                        <option value="portrait" className="bg-[var(--ui-shell)]">
                          {ux.orientations.portrait}
                        </option>
                        <option value="squarish" className="bg-[var(--ui-shell)]">
                          {ux.orientations.squarish}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.unsplashContentFilter}
                      </label>
                      <select
                        value={u.contentFilter}
                        onChange={(e) =>
                          updateUnsplash(
                            {
                              contentFilter: e.target.value as UnsplashOptions['contentFilter'],
                            },
                            true
                          )
                        }
                        className={INPUT_CLS}
                      >
                        <option value="low" className="bg-[var(--ui-shell)]">
                          {ux.contentFilters.low}
                        </option>
                        <option value="high" className="bg-[var(--ui-shell)]">
                          {ux.contentFilters.high}
                        </option>
                      </select>
                    </div>
                  </div>

                  {renderToggle(ex.unsplashFeatured, u.featured, (v) =>
                    updateUnsplash({ featured: v }, true)
                  )}

                  <button
                    type="button"
                    onClick={() => void handleFetchWithPermission()}
                    disabled={bgLoading}
                    className="w-full py-2.5 rounded-full bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 ${bgLoading ? 'animate-spin' : ''}`} />
                    {bgLoading ? t.background.fetching : t.background.nextPhoto}
                  </button>
                  {bgError && (
                    <p className="text-xs text-[var(--ui-warn-text)] bg-[var(--ui-warn-bg)] rounded-2xl p-3">
                      {bgError}
                    </p>
                  )}
                </div>
              )}

              {bg.source === 'picsum' && (
                <div className="space-y-3.5 pt-1">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)]">
                      {ex.picsumMode}
                    </label>
                    <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
                      {(['random', 'seed', 'id', 'list'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updatePicsum({ mode: m }, true)}
                          className={`flex-1 min-w-[82px] py-2 px-2.5 rounded-xl text-xs font-medium leading-tight text-center cursor-pointer ${
                            p.mode === m
                              ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                              : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                          }`}
                        >
                          {ex.picsumModes[m]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {p.mode === 'seed' && (
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.picsumSeed}
                      </label>
                      <input
                        type="text"
                        value={p.seed}
                        onChange={(e) => updatePicsum({ seed: e.target.value })}
                        placeholder="eifokladka-calm"
                        className={INPUT_CLS}
                      />
                    </div>
                  )}

                  {p.mode === 'id' && (
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.picsumId}
                      </label>
                      <input
                        type="text"
                        value={p.imageId}
                        onChange={(e) => updatePicsum({ imageId: e.target.value })}
                        placeholder="237"
                        className={INPUT_CLS}
                      />
                    </div>
                  )}

                  {p.mode === 'list' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                          {ex.picsumListPage}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={p.listPage}
                          onChange={(e) =>
                            updatePicsum({ listPage: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className={`${INPUT_CLS} tabular-nums`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                          {ex.picsumListLimit}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={p.listLimit}
                          onChange={(e) =>
                            updatePicsum({
                              listLimit: Math.max(1, Math.min(100, Number(e.target.value) || 30)),
                            })
                          }
                          className={`${INPUT_CLS} tabular-nums`}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.picsumWidth}
                      </label>
                      <input
                        type="number"
                        min={200}
                        max={3840}
                        step={10}
                        value={p.width}
                        onChange={(e) =>
                          updatePicsum({
                            width: Math.max(200, Math.min(3840, Number(e.target.value) || 1920)),
                          })
                        }
                        className={`${INPUT_CLS} tabular-nums`}
                      />
                      <span className="text-[10px] text-[var(--ui-text-subtle)] tabular-nums mt-1 block">
                        {formatNum(p.width, 0)} px
                      </span>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                        {ex.picsumHeight}
                      </label>
                      <input
                        type="number"
                        min={200}
                        max={2160}
                        step={10}
                        value={p.height}
                        onChange={(e) =>
                          updatePicsum({
                            height: Math.max(200, Math.min(2160, Number(e.target.value) || 1080)),
                          })
                        }
                        className={`${INPUT_CLS} tabular-nums`}
                      />
                      <span className="text-[10px] text-[var(--ui-text-subtle)] tabular-nums mt-1 block">
                        {formatNum(p.height, 0)} px
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                      {ex.picsumFormat}
                    </label>
                    <div className="flex gap-1.5 bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
                      {(['webp', 'jpg'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => updatePicsum({ format: fmt }, true)}
                          className={`flex-1 py-2 rounded-xl text-xs font-medium uppercase cursor-pointer ${
                            p.format === fmt
                              ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                              : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                          }`}
                        >
                          .{fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {renderToggle(ex.picsumGrayscale, p.grayscale, (v) =>
                    updatePicsum({ grayscale: v }, true)
                  )}
                  {renderSlider(ex.picsumBlur, p.blur, 0, 10, 1, '', (v) =>
                    updatePicsum({ blur: v }, false)
                  )}

                  <button
                    type="button"
                    onClick={() => void handleFetchWithPermission()}
                    disabled={bgLoading}
                    className="w-full py-2.5 rounded-full bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 ${bgLoading ? 'animate-spin' : ''}`} />
                    {bgLoading ? t.background.fetching : ex.applyFetchPhoto}
                  </button>
                  {bgError && (
                    <p className="text-xs text-[var(--ui-warn-text)] bg-[var(--ui-warn-bg)] rounded-2xl p-3">
                      {bgError}
                    </p>
                  )}
                </div>
              )}

              {bg.source === 'customUrl' && (
                <div className="pt-1 space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                      {t.background.customUrlLabel}
                    </label>
                    <input
                      type="url"
                      value={bg.customUrl}
                      onChange={(e) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          background: { ...prev.background, customUrl: e.target.value },
                        }))
                      }
                      placeholder="https://images.unsplash.com/…"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">
                      {ux.autoplay.customUrlListLabel}
                    </label>
                    <textarea
                      rows={4}
                      value={(bg.customUrlList || []).join('\n')}
                      onChange={(e) => {
                        const lines = e.target.value
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean);
                        onUpdateSettings((prev) => ({
                          ...prev,
                          background: {
                            ...prev.background,
                            customUrlList: lines,
                            customUrl:
                              lines.length > 0 && !prev.background.customUrl
                                ? lines[0]
                                : prev.background.customUrl,
                          },
                        }));
                      }}
                      placeholder={ux.autoplay.customUrlListPlaceholder}
                      className={`${INPUT_CLS} text-xs resize-y leading-relaxed`}
                    />
                  </div>
                  {(bg.customUrlList?.length || 0) > 1 && (
                    <button
                      type="button"
                      onClick={() => onNextWallpaper(true)}
                      className="w-full py-2.5 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-[var(--ui-on-secondary-container)] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      {t.background.nextPhoto}
                    </button>
                  )}
                </div>
              )}

              {bg.source === 'local' &&
                (() => {
                  const gallery = (bg.localGallery || []).filter((g) => Boolean(g.dataUrl));
                  return (
                    <div className="pt-1 space-y-3.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLocalSingleFilePick}
                        className="hidden"
                      />
                      <input
                        ref={folderInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleLocalFolderPick}
                        className="hidden"
                        {...({
                          webkitdirectory: '',
                          directory: '',
                        } as React.InputHTMLAttributes<HTMLInputElement>)}
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 min-w-[140px] py-3 rounded-2xl border border-dashed border-[var(--ui-border)] bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] text-xs font-medium text-[var(--ui-secondary)] inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          {enh.localPath.pickFileBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => folderInputRef.current?.click()}
                          className="flex-1 min-w-[140px] py-3 rounded-2xl border border-dashed border-[var(--ui-border)] bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] text-xs font-medium text-[var(--ui-secondary)] inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FolderOpen className="w-4 h-4" />
                          {enh.localPath.pickFolderBtn}
                        </button>
                      </div>

                      {gallery.length > 0 && (
                        <div className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-3 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[var(--ui-secondary)] tabular-nums">
                              {formatNumCompact(gallery.length, 0, settings.language)}{' '}
                              {enh.localPath.folderCount}
                            </span>
                            <div className="flex items-center gap-2">
                              {gallery.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onNextWallpaper(true)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-[11px] font-medium text-[var(--ui-on-secondary-container)] cursor-pointer"
                                >
                                  <RefreshCw className="w-3 h-3" />
                                  {enh.localPath.randomPickBtn}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  void clearLocalWallpapers();
                                  onUpdateSettings((prev) => ({
                                    ...prev,
                                    background: {
                                      ...prev.background,
                                      localGallery: [],
                                      localActiveId: '',
                                      localDataUrl: '',
                                    },
                                  }));
                                }}
                                className="px-3 py-1 rounded-full bg-[var(--ui-danger-bg)] text-[11px] font-medium text-[var(--ui-danger-text)] cursor-pointer"
                              >
                                {enh.localPath.clearBtn}
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {gallery.map((item) => {
                              const active = item.id === bg.localActiveId;
                              return (
                                <div
                                  key={item.id}
                                  className={`relative group rounded-lg overflow-hidden aspect-video border ${
                                    active ? 'border-[var(--ui-primary)]' : 'border-[var(--ui-border)]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateSettings((prev) => ({
                                        ...prev,
                                        background: {
                                          ...prev.background,
                                          source: 'local',
                                          localActiveId: item.id,
                                          localDataUrl: item.dataUrl,
                                          lastUpdated: Date.now(),
                                        },
                                      }))
                                    }
                                    title={item.name}
                                    className="w-full h-full block cursor-pointer"
                                  >
                                    <img
                                      src={item.dataUrl}
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={t.delete}
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      void deleteLocalWallpaper(item.id);
                                      onUpdateSettings((prev) => {
                                        const remaining = (prev.background.localGallery || []).filter(
                                          (g) => g.id !== item.id
                                        );
                                        const nextActive =
                                          prev.background.localActiveId === item.id
                                            ? remaining[0]
                                            : remaining.find(
                                                (g) => g.id === prev.background.localActiveId
                                              );
                                        return {
                                          ...prev,
                                          background: {
                                            ...prev.background,
                                            localGallery: remaining,
                                            localActiveId: nextActive?.id || '',
                                            localDataUrl: nextActive?.dataUrl || '',
                                          },
                                        };
                                      });
                                    }}
                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white/90 hover:text-rose-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] text-[var(--ui-text-subtle)] leading-relaxed">
                        {enh.localPath.privacyNote}
                      </p>
                    </div>
                  );
                })()}
            </>
          )}

        {bgSubTab === 'rotation' &&
          renderCard(
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                  {ux.autoplay.title}
                </h3>
                {bg.locked && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--ui-warn-bg)] text-[var(--ui-warn-text)] text-[11px] font-medium">
                    <Lock className="w-3 h-3" />
                    {enh.wallpaperControls.lockedBadge}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {onPrevWallpaper && (
                  <button
                    type="button"
                    onClick={onPrevWallpaper}
                    disabled={!canGoPrevWallpaper}
                    className="flex-1 min-w-[110px] py-2 px-3 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-secondary)] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {enh.wallpaperControls.previousPhoto}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleFetchWithPermission()}
                  className="flex-1 min-w-[110px] py-2 px-3 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-secondary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {enh.wallpaperControls.nextPhoto}
                  <ChevronRight className="w-4 h-4" />
                </button>
                {onToggleLockWallpaper && (
                  <button
                    type="button"
                    onClick={onToggleLockWallpaper}
                    className={`flex-1 min-w-[120px] py-2 px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors border ${
                      bg.locked
                        ? 'bg-[var(--ui-warn-bg)] border-[var(--ui-warn-text)]/40 text-[var(--ui-warn-text)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    {bg.locked ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        {enh.wallpaperControls.unlockPhoto}
                      </>
                    ) : (
                      <>
                        <Pin className="w-3.5 h-3.5" />
                        {enh.wallpaperControls.lockPhoto}
                      </>
                    )}
                  </button>
                )}
              </div>

              {renderToggle(ux.autoplay.newTabToggle, Boolean(bg.autoLoadOnNewTab), (v) =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  background: { ...prev.background, autoLoadOnNewTab: v },
                }))
              )}

              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--ui-text)] leading-snug">
                    {ux.autoplay.intervalLabel}
                  </span>
                  <span className="text-[var(--ui-primary)] font-semibold tabular-nums shrink-0 text-xs">
                    {(() => {
                      const m = bg.rotationMinutes || 0;
                      const presetMatch = ROTATION_PRESETS.find((rp) => rp.minutes === m);
                      if (presetMatch) return enh.rotation.presets[presetMatch.key];
                      return m >= 1
                        ? `${formatNumCompact(m, 0)}${ux.autoplay.minutesUnit}`
                        : enh.rotation.presets.off;
                    })()}
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {ROTATION_PRESETS.map((rp) => {
                    const selected = (bg.rotationMinutes || 0) === rp.minutes;
                    return (
                      <button
                        key={rp.key}
                        type="button"
                        onClick={() => {
                          setCustomMinutesDraft('');
                          onUpdateSettings((prev) => ({
                            ...prev,
                            background: { ...prev.background, rotationMinutes: rp.minutes },
                          }));
                        }}
                        className={`px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                          selected
                            ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                            : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                        }`}
                      >
                        {enh.rotation.presets[rp.key]}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <label className="text-xs text-[var(--ui-text-muted)] shrink-0">
                    {enh.rotation.customLabel}
                  </label>
                  <div className="flex items-center gap-2 flex-1 min-w-[140px]">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={customMinutesDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setCustomMinutesDraft(raw);
                        const parsed = Math.floor(Number(raw));
                        if (Number.isFinite(parsed) && parsed >= 1) {
                          onUpdateSettings((prev) => ({
                            ...prev,
                            background: { ...prev.background, rotationMinutes: parsed },
                          }));
                        }
                      }}
                      placeholder={enh.rotation.customPlaceholder}
                      className="w-28 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-3 py-1.5 text-xs text-[var(--ui-text-strong)] tabular-nums outline-none focus:border-[var(--ui-primary)]"
                    />
                    <span className="text-[11px] text-[var(--ui-text-subtle)]">
                      {enh.rotation.customHint}
                    </span>
                  </div>
                </div>
              </div>

              {renderSlider(
                ux.autoplay.preloadLabel,
                Math.max(1, Math.min(5, bg.preloadCount || 2)),
                1,
                5,
                1,
                '',
                (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: {
                      ...prev.background,
                      preloadCount: Math.max(1, Math.min(5, v)),
                      preloadQueues: {
                        unsplash: (prev.background.preloadQueues?.unsplash || []).slice(0, v),
                        picsum: (prev.background.preloadQueues?.picsum || []).slice(0, v),
                      },
                    },
                  }))
              )}

              <p className="text-xs text-[var(--ui-text-muted)] leading-relaxed">
                {ux.autoplay.preloadHint}
              </p>

              {bg.source === 'unsplash' || bg.source === 'picsum' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-medium text-[var(--ui-secondary)] tabular-nums">
                    {enh.preloadStatus}{' '}
                    {formatNumCompact(bg.preloadQueues?.[bg.source]?.length || 0, 0)} /{' '}
                    {formatNumCompact(Math.max(1, Math.min(5, bg.preloadCount || 2)), 0)}
                  </span>
                  {onRefillPreload && (
                    <button
                      type="button"
                      onClick={() => void handleRefillWithPermission()}
                      disabled={preloadLoading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-xs font-medium text-[var(--ui-on-secondary-container)] cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${preloadLoading ? 'animate-spin' : ''}`} />
                      {ux.autoplay.refillBtn}
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-xs font-medium text-[var(--ui-secondary)] tabular-nums pt-0.5">
                  {enh.preloadStatus} 0 /{' '}
                  {formatNumCompact(Math.max(1, Math.min(5, bg.preloadCount || 2)), 0)}
                </div>
              )}
            </>
          )}

        {bgSubTab === 'transitions' &&
          renderCard(
            <>
              <div>
                <h3 className="text-base font-semibold text-[var(--ui-text-strong)] inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--ui-primary)] shrink-0" />
                  <span>{enh.transitions.title}</span>
                </h3>
                <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                  {enh.transitions.hint}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WALLPAPER_TRANSITION_LIST.map((animType: WallpaperTransitionType) => {
                  const currentType = bg.transitionType || 'fade';
                  const selected = currentType === animType;
                  const durations = bg.transitionDurations || DEFAULT_TRANSITION_DURATIONS;
                  const ms = durations[animType] ?? DEFAULT_TRANSITION_DURATIONS[animType];
                  const allowedDirs = TRANSITION_DIRECTIONS_MAP[animType] || [];
                  const activeDir: WallpaperTransitionDirection =
                    bg.transitionDirections?.[animType] ?? DEFAULT_TRANSITION_DIRECTIONS[animType];

                  return (
                    <div
                      key={animType}
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          background: {
                            ...prev.background,
                            transitionType: animType,
                          },
                        }))
                      }
                      className={`rounded-2xl p-3 space-y-2.5 cursor-pointer transition-all border ${
                        selected
                          ? 'bg-[var(--ui-primary-container)]/60 border-[var(--ui-primary)]'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] hover:border-[var(--ui-border)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ui-text-strong)]">
                          {enh.transitions.types[animType]}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--ui-primary)] tabular-nums">
                          {animType === 'none' ? '0 ms' : `${ms} ms`}
                        </span>
                      </div>

                      <TransitionPreview
                        transitionType={animType}
                        transitionDirection={activeDir}
                        durationMs={ms}
                        label={enh.transitions.types[animType]}
                        playLabel={enh.transitions.previewBtn}
                        compact
                        active={selected}
                      />

                      {allowedDirs.length > 0 && (
                        <div className="space-y-1 pt-0.5" onClick={(e) => e.stopPropagation()}>
                          <div className="text-[10px] text-[var(--ui-text-subtle)]">
                            {enh.transitions.directionLabel}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {allowedDirs.map((dir) => (
                              <button
                                key={dir}
                                type="button"
                                onClick={() =>
                                  onUpdateSettings((prev) => ({
                                    ...prev,
                                    background: {
                                      ...prev.background,
                                      transitionType: animType,
                                      transitionDirections: {
                                        ...DEFAULT_TRANSITION_DIRECTIONS,
                                        ...(prev.background.transitionDirections || {}),
                                        [animType]: dir,
                                      },
                                    },
                                  }))
                                }
                                className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                                  activeDir === dir
                                    ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                                    : 'bg-[var(--ui-input)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                                }`}
                              >
                                {enh.transitions.directions[dir]}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {animType !== 'none' && (
                        <div className="space-y-1 pt-0.5" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-between text-[11px] text-[var(--ui-text-subtle)]">
                            <span>{enh.transitions.durationLabel}</span>
                            <span className="tabular-nums text-[var(--ui-primary)]">{ms} ms</span>
                          </div>
                          <input
                            type="range"
                            min={150}
                            max={3000}
                            step={50}
                            value={ms}
                            onChange={(e) => {
                              const nextMs = Number(e.target.value);
                              onUpdateSettings((prev) => ({
                                ...prev,
                                background: {
                                  ...prev.background,
                                  transitionDurations: {
                                    ...DEFAULT_TRANSITION_DURATIONS,
                                    ...(prev.background.transitionDurations || {}),
                                    [animType]: nextMs,
                                  },
                                },
                              }));
                            }}
                            className="w-full m3-slider"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

        {bgSubTab === 'appearance' && (
          <div className="space-y-4">
            {renderCard(
              <>
                {renderSlider(t.background.scrimOpacity, bg.scrimOpacity, 0, 85, 1, '%', (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, scrimOpacity: v },
                  }))
                )}
                {renderSlider(t.background.blur, bg.blur, 0, 20, 1, ' px', (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, blur: v },
                  }))
                )}
                {renderSlider(t.background.brightness, bg.brightness, 40, 130, 1, '%', (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, brightness: v },
                  }))
                )}
                {renderSlider(t.background.saturation, bg.saturation, 0, 160, 2, '%', (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, saturation: v },
                  }))
                )}
              </>
            )}

            {renderCard(
              <>
                <div>
                  <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                    {enh.credits.title}
                  </h3>
                  <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                    {enh.credits.hint}
                  </p>
                </div>

                {renderToggle(enh.credits.visibleLabel, bg.creditsVisible ?? true, (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, creditsVisible: v },
                  }))
                )}
                {renderToggle(enh.credits.showControlsLabel, bg.creditsShowControls ?? true, (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, creditsShowControls: v },
                  }))
                )}
                {renderToggle(enh.credits.hoverOnlyLabel, Boolean(bg.creditsHoverOnly), (v) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    background: { ...prev.background, creditsHoverOnly: v },
                  }))
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[var(--ui-text-muted)]">
                    {enh.credits.positionLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        'bottom-left',
                        'bottom-center',
                        'bottom-right',
                        'top-left',
                        'top-right',
                      ] as CreditsPosition[]
                    ).map((pos) => {
                      const active = (bg.creditsPosition || 'bottom-left') === pos;
                      return (
                        <button
                          key={pos}
                          type="button"
                          onClick={() =>
                            onUpdateSettings((prev) => ({
                              ...prev,
                              background: { ...prev.background, creditsPosition: pos },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                              : 'bg-[var(--ui-card-inner)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                          }`}
                        >
                          {enh.credits.positions[pos]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[var(--ui-text-muted)]">
                    {enh.credits.sizeLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['xs', 'sm', 'md'] as CreditsSize[]).map((sz) => {
                      const active = (bg.creditsSize || 'xs') === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            onUpdateSettings((prev) => ({
                              ...prev,
                              background: { ...prev.background, creditsSize: sz },
                            }))
                          }
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                              : 'bg-[var(--ui-card-inner)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                          }`}
                        >
                          {enh.credits.sizes[sz]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {renderSlider(
                  enh.credits.opacityLabel,
                  bg.creditsOpacity ?? 55,
                  10,
                  100,
                  5,
                  '%',
                  (v) =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      background: { ...prev.background, creditsOpacity: v },
                    }))
                )}

                <p className="text-[11px] text-[var(--ui-text-subtle)] font-mono leading-snug">
                  {enh.credits.cssClassHint}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderWidgetsTab = () => {
    const sorted = [...settings.widgets].sort((a, b) => b.zIndex - a.zIndex);

    return (
      <div className="space-y-4">
        {onApplyThemePreset &&
          renderCard(
            <>
              <div>
                <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                  {enh.widgetThemesTitle}
                </h3>
                <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                  {enh.widgetThemesHint}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WIDGET_THEME_PRESETS.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      onApplyThemePreset(theme.id);
                      showToast(enh.themeApplied);
                    }}
                    className="group p-3 rounded-2xl bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] transition-all cursor-pointer text-left space-y-2.5 min-w-0"
                  >
                    <div
                      className="relative h-14 rounded-xl overflow-hidden flex items-center justify-center p-2"
                      style={{
                        backgroundImage:
                          'linear-gradient(135deg, #2d3e56 0%, #18212f 50%, #3d332e 100%)',
                      }}
                    >
                      <div
                        className="w-full h-full flex items-center justify-between px-3 border"
                        style={{
                          backgroundColor: theme.previewBg,
                          borderColor: theme.patch.borderEnabled
                            ? theme.previewBorder
                            : 'transparent',
                          borderRadius: `${Math.min(12, theme.previewRadius)}px`,
                          backdropFilter:
                            theme.previewBlur > 0
                              ? `blur(${Math.min(12, theme.previewBlur)}px)`
                              : undefined,
                          textShadow: theme.previewShadow ? '0 2px 10px rgba(0,0,0,0.55)' : 'none',
                        }}
                      >
                        <span
                          className="text-sm font-semibold tracking-tight tabular-nums"
                          style={{ color: theme.previewText }}
                        >
                          12:45
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: theme.previewAccent }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: theme.previewSecondary }}
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--ui-text-strong)] leading-tight">
                        {enh.widgetThemes[theme.id]}
                      </div>
                      <div className="text-[11px] text-[var(--ui-text-muted)] mt-0.5 leading-snug">
                        {enh.widgetThemeDescs[theme.id]}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

        {renderCard(
          <>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                {t.widgets.activeTitle}
              </h3>
              <span className="text-xs font-semibold text-[var(--ui-on-secondary-container)] bg-[var(--ui-secondary-container)] px-2.5 py-0.5 rounded-full tabular-nums">
                {formatNumCompact(settings.widgets.length, 0)}
              </span>
            </div>
            <div className="space-y-2">
              {sorted.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onInspectWidget(w.id)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="text-sm font-medium text-[var(--ui-text-strong)] truncate">
                      {t.widgets.types[w.type]}
                    </div>
                    <div className="text-xs text-[var(--ui-text-subtle)] flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="uppercase">{w.language}</span>
                      <span>·</span>
                      <span>{ux.surfaceModes[w.surface.mode]}</span>
                      <span>·</span>
                      <span className="tabular-nums">{formatScale(w.surface.fontScale)}</span>
                    </div>
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateWidget(w.id, { enabled: !w.enabled })}
                      title={w.enabled ? t.widgets.visible : t.widgets.hidden}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                        w.enabled
                          ? 'text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                          : 'text-[var(--ui-text-subtle)] opacity-50 hover:bg-[var(--ui-hover)]'
                      }`}
                    >
                      {w.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectWidget(w.id)}
                      title={t.configure}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-primary)] hover:bg-[var(--ui-primary-container)] cursor-pointer"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveLayer(w.id, 'up')}
                      title={t.bringFront}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveLayer(w.id, 'down')}
                      title={t.sendBack}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateWidget(w.id)}
                      title={t.duplicate}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWidget(w.id)}
                      title={t.delete}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {renderCard(
          <>
            <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
              {t.widgets.catalogTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CATALOG_TYPES.map((type) => (
                <div
                  key={type}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)]"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--ui-text-strong)] truncate">
                      {t.widgets.types[type]}
                    </div>
                    <div className="text-xs text-[var(--ui-text-muted)] truncate mt-0.5">
                      {t.widgets.descriptions[type]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddWidget(type)}
                    className="w-9 h-9 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-[var(--ui-on-secondary-container)] flex items-center justify-center cursor-pointer shrink-0"
                    title={t.widgets.addWidget}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const renderSearchSitesTab = () => {
    const isExt = isExtensionEnvironment();
    return (
      <div className="space-y-4">
        {renderCard(
          <>
            <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
              {t.searchSites.defaultEngine}
            </h3>
            <select
              value={settings.defaultSearchEngine}
              onChange={(e) => {
                const nextVal = e.target.value;
                onUpdateSettings((prev) => ({
                  ...prev,
                  defaultSearchEngine: nextVal,
                  widgets: prev.widgets.map((w) =>
                    w.type === 'search' ? { ...w, config: { ...w.config, engineId: nextVal } } : w
                  ),
                }));
                if (nextVal === 'firefox' && isExt) {
                  void ensureOptionalPermission('search');
                }
              }}
              className={INPUT_CLS}
            >
              {SEARCH_ENGINES.map((eng) => (
                <option
                  key={eng.id}
                  value={eng.id}
                  className="bg-[var(--ui-shell)] text-[var(--ui-text-strong)]"
                >
                  {eng.id === 'custom' ? ux.customEngine : eng.name}
                </option>
              ))}
            </select>
            {settings.defaultSearchEngine === 'custom' && (
              <input
                type="url"
                value={settings.customSearchUrl}
                onChange={(e) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    customSearchUrl: e.target.value,
                    widgets: prev.widgets.map((w) =>
                      w.type === 'search'
                        ? { ...w, config: { ...w.config, customUrl: e.target.value } }
                        : w
                    ),
                  }))
                }
                placeholder={t.searchSites.customUrlPlaceholder}
                className={INPUT_CLS}
              />
            )}
            {settings.defaultSearchEngine === 'firefox' && isExt && !permState.search && (
              <div className="rounded-xl bg-[var(--ui-warn-bg)] border border-[var(--ui-warn-text)]/30 p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0 flex-1 text-xs text-[var(--ui-warn-text)] leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{fc.permissions.items.search.desc}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void ensureOptionalPermission('search')}
                  className="px-3 py-1.5 rounded-full bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0 hover:opacity-90"
                >
                  {fc.permissions.grantNowBtn}
                </button>
              </div>
            )}
          </>
        )}

        {renderCard(
          <>
            <div>
              <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                {t.searchSites.manualSitesTitle}
              </h3>
              <p className="text-xs text-[var(--ui-text-muted)] mt-1">
                {t.searchSites.manualSitesDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ui-on-secondary-container)] bg-[var(--ui-secondary-container)] rounded-2xl p-3.5 leading-relaxed">
              <span className="flex-1 min-w-[200px]">{t.searchSites.autoNotice}</span>
              {isExt && !permState.topSites && (
                <button
                  type="button"
                  onClick={() => void ensureOptionalPermission('topSites')}
                  className="px-3 py-1.5 rounded-full bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0"
                >
                  {fc.permissions.grantNowBtn}
                </button>
              )}
            </div>
            <div className="space-y-2">
              {settings.manualSites.map((site) => (
                <div
                  key={site.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)]"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--ui-text-strong)] truncate">
                      {site.title}
                    </div>
                    <div className="text-xs text-[var(--ui-text-muted)] truncate">{site.url}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        manualSites: prev.manualSites.filter((s) => s.id !== site.id),
                      }))
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddSite} className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newSiteTitle}
                  onChange={(e) => setNewSiteTitle(e.target.value)}
                  placeholder={t.searchSites.siteTitle}
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={newSiteUrl}
                  onChange={(e) => setNewSiteUrl(e.target.value)}
                  placeholder={t.searchSites.siteUrl}
                  className={INPUT_CLS}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-sm font-medium text-[var(--ui-on-secondary-container)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.searchSites.addSite}
              </button>
            </form>
          </>
        )}
      </div>
    );
  };

  const renderDataExtensionTab = () => {
    const isExt = isExtensionEnvironment();
    const pm = fc.permissions;

    const togglePerm = async (kind: 'topSites' | 'search') => {
      if (!isExt) return;
      const perm: OptionalExtensionPermission = kind;
      if (permState[kind]) {
        const ok = await removePermission(perm);
        if (ok) {
          setPermState((p) => ({ ...p, [kind]: false }));
          if (kind === 'topSites') onRefreshTopSites?.();
        }
      } else {
        await ensureOptionalPermission(kind);
      }
    };

    const toggleHostPerm = async (kind: 'unsplash' | 'picsum', origin: string) => {
      if (!isExt) return;
      if (permState[kind]) {
        const ok = await removeHostPermission(origin);
        if (ok) setPermState((p) => ({ ...p, [kind]: false }));
      } else {
        await ensureHostPermission(kind);
      }
    };

    const permRows = [
      {
        key: 'picsum' as const,
        info: pm.items.picsum,
        granted: permState.picsum,
        onClick: () => void toggleHostPerm('picsum', 'https://picsum.photos/*'),
      },
      {
        key: 'unsplash' as const,
        info: pm.items.unsplash,
        granted: permState.unsplash,
        onClick: () => void toggleHostPerm('unsplash', 'https://api.unsplash.com/*'),
      },
      {
        key: 'topSites' as const,
        info: pm.items.topSites,
        granted: permState.topSites,
        onClick: () => void togglePerm('topSites'),
      },
      {
        key: 'search' as const,
        info: pm.items.search,
        granted: permState.search,
        onClick: () => void togglePerm('search'),
      },
    ];

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[var(--ui-secondary-container)] px-5 py-3.5 text-sm text-[var(--ui-on-secondary-container)] flex items-center justify-between gap-3">
          <span>{isExt ? t.dataExtension.firefoxDetected : t.dataExtension.webPreviewDetected}</span>
          <span className="text-xs font-medium opacity-80 whitespace-nowrap shrink-0">
            {ex.versionLabel}
          </span>
        </div>

        {/* Always-visible Optional Firefox Permissions Guide & Interactive Manager */}
        {renderCard(
          <>
            <div>
              <h3 className="text-base font-semibold text-[var(--ui-text-strong)] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--ui-secondary)] shrink-0" />
                <span>{pm.guideTitle}</span>
              </h3>
              <p className="text-xs text-[var(--ui-text-muted)] mt-1 leading-relaxed">
                {pm.guideSubtitle}
              </p>
              {!isExt && (
                <p className="text-[11px] text-[var(--ui-text-subtle)] mt-1.5 leading-relaxed">
                  {pm.webPreviewNote}
                </p>
              )}
            </div>
            <div className="space-y-2.5">
              {permRows.map((row) => (
                <div
                  key={row.key}
                  className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-3 rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-3.5"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--ui-text-strong)]">
                        {row.info.name}
                      </span>
                      <code className="text-[10px] font-mono text-[var(--ui-secondary)]">
                        {row.info.scope}
                      </code>
                    </div>
                    <p className="text-[11px] text-[var(--ui-text-muted)] leading-relaxed">
                      {row.info.desc}
                    </p>
                  </div>
                  {isExt && (
                    <button
                      type="button"
                      onClick={row.onClick}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors shrink-0 ${
                        row.granted
                          ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                          : 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)] hover:opacity-90'
                      }`}
                    >
                      {row.granted && <Check className="w-3 h-3" />}
                      <span>{row.granted ? ex.revoke : ex.grant}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {renderCard(
          <>
            <div>
              <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
                {t.dataExtension.exportTitle}
              </h3>
              <p className="text-xs text-[var(--ui-text-muted)] mt-1">
                {t.dataExtension.exportDesc}
              </p>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[var(--ui-text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeApiKeyInExport}
                onChange={(e) => setIncludeApiKeyInExport(e.target.checked)}
                className="mt-0.5 accent-[var(--ui-primary)]"
              />
              <span>
                <span className="block">{ex.includeKeyLabel}</span>
                {includeApiKeyInExport && (
                  <span className="block text-[var(--ui-warn-text)] mt-0.5">
                    {ex.includeKeyWarn}
                  </span>
                )}
              </span>
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex-1 min-w-[140px] py-2.5 px-4 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-sm font-medium text-[var(--ui-secondary)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.dataExtension.exportBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="flex-1 min-w-[140px] py-2.5 px-4 rounded-full bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-sm font-medium text-[var(--ui-secondary)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>{t.dataExtension.importBtn}</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>
            {importNotice && (
              <p
                className={`text-xs rounded-2xl p-3.5 ${
                  importNotice.ok
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-[var(--ui-danger-bg)] text-[var(--ui-danger-text)]'
                }`}
              >
                {importNotice.msg}
              </p>
            )}
          </>
        )}

        {renderCard(
          <>
            <h3 className="text-base font-semibold text-[var(--ui-text-strong)]">
              {t.dataExtension.extensionGuideTitle}
            </h3>
            <ol className="space-y-2.5 text-sm text-[var(--ui-text)]">
              {t.dataExtension.extensionSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] text-[var(--ui-primary)] text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {formatNumCompact(idx + 1, 0, settings.language)}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        {renderCard(
          <>
            {!confirmResetAll ? (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="w-full py-2.5 rounded-full bg-[var(--ui-danger-bg)] hover:opacity-90 text-sm font-medium text-[var(--ui-danger-text)] cursor-pointer"
              >
                {t.dataExtension.resetAllBtn}
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[var(--ui-danger-text)] leading-relaxed">
                  {t.dataExtension.resetAllConfirm}
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="px-4 py-2 rounded-full bg-[var(--ui-card-inner)] text-sm text-[var(--ui-text-strong)] cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmResetAll(false);
                    }}
                    className="px-5 py-2 rounded-full bg-rose-400 text-[#2b0509] text-sm font-semibold cursor-pointer"
                  >
                    {t.confirm}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const navItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: t.tabs.general, icon: <SlidersHorizontal className="w-4 h-4 shrink-0" /> },
    { id: 'background', label: t.tabs.background, icon: <Image className="w-4 h-4 shrink-0" /> },
    { id: 'widgets', label: t.tabs.widgets, icon: <LayoutGrid className="w-4 h-4 shrink-0" /> },
    { id: 'searchSites', label: t.tabs.searchSites, icon: <Search className="w-4 h-4 shrink-0" /> },
    { id: 'dataExtension', label: t.tabs.dataExtension, icon: <Globe className="w-4 h-4 shrink-0" /> },
  ];

  const toggleSettingsTheme = () => {
    onUpdateSettings((prev) => ({
      ...prev,
      settingsTheme: (prev.settingsTheme || 'dark') === 'dark' ? 'light' : 'dark',
    }));
  };

  return (
    <div
      className={`${themeClass} fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 bg-[var(--ui-backdrop)] backdrop-blur-sm ${
        hidden ? 'hidden' : ''
      }`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[960px] h-[min(88vh,800px)] rounded-[28px] bg-[var(--ui-shell)] border border-[var(--ui-border)] shadow-[var(--ui-shadow)] overflow-hidden flex flex-col md:flex-row text-[var(--ui-text)]"
      >
        {/* Navigation Rail (Desktop) — NO duplicate Undo or Close buttons */}
        <nav className="hidden md:flex flex-col w-64 bg-[var(--ui-rail)] border-r border-[var(--ui-border-subtle)] p-4 shrink-0 justify-between">
          <div className="space-y-6">
            <div className="px-3 pt-2 flex items-center gap-3">
              <img
                src="./icons/EifokladkaLogo.svg"
                alt={t.appName}
                className="w-8 h-7 object-contain shrink-0 select-none"
              />
              <div className="min-w-0">
                <h1 className="text-lg font-semibold text-[var(--ui-text-strong)] leading-tight truncate">
                  {t.settings}
                </h1>
                <p className="text-xs text-[var(--ui-text-muted)] mt-0.5 truncate">{t.appName}</p>
              </div>
            </div>
            <div className="space-y-1">
              {navItems.map((item) => {
                const active = !inspectedWidget && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onInspectWidget(null);
                      onChangeTab(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all cursor-pointer text-left leading-tight ${
                      active
                        ? `bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)] ${
                            showTour && !inspectedWidget ? 'ring-2 ring-[var(--ui-secondary)]' : ''
                          }`
                        : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Left rail footer: ONLY Preview + quick Dark/Light toggle (no duplicated Undo/Close) */}
          <div className="space-y-2 pt-3 border-t border-[var(--ui-border-subtle)]">
            <button
              type="button"
              onClick={onPreview}
              className="w-full py-2.5 px-4 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-sm font-medium text-[var(--ui-on-secondary-container)] flex items-center justify-center gap-2 transition-opacity cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span className="truncate">{ex.previewBtn}</span>
            </button>
            <button
              type="button"
              onClick={toggleSettingsTheme}
              className="w-full py-2 px-4 rounded-full bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-text)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {settingsTheme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{fc.theme.light}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{fc.theme.dark}</span>
                </>
              )}
            </button>
          </div>
        </nav>

        {/* Main Content Pane */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {inspectedWidget ? (
            <WidgetInspector
              instance={inspectedWidget}
              appLanguage={settings.language}
              globalFont={settings.globalFont}
              customFontMixes={settings.customFontMixes}
              customFonts={customFonts}
              manualSites={settings.manualSites}
              onUpdateManualSites={(next) =>
                onUpdateSettings((prev) => ({ ...prev, manualSites: next }))
              }
              onRefreshTopSites={onRefreshTopSites}
              onBack={() => onInspectWidget(null)}
              onClose={onClose}
              onUpdate={(patch) => onUpdateWidget(inspectedWidget.id, patch)}
            />
          ) : (
            <>
              {/* Mobile header + tabs */}
              <div className="md:hidden flex items-center justify-between px-5 pt-4 pb-2 shrink-0 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="./icons/EifokladkaLogo.svg"
                    alt={t.appName}
                    className="w-7 h-6 object-contain shrink-0 select-none"
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[var(--ui-text-strong)] truncate">
                      {t.settings}
                    </h2>
                    <p className="text-xs text-[var(--ui-text-muted)] truncate">{t.appName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={toggleSettingsTheme}
                    aria-label={fc.theme.label}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:bg-[var(--ui-hover)] cursor-pointer"
                  >
                    {settingsTheme === 'dark' ? (
                      <Sun className="w-4 h-4" />
                    ) : (
                      <Moon className="w-4 h-4" />
                    )}
                  </button>
                  {onUndo && (
                    <button
                      type="button"
                      onClick={onUndo}
                      disabled={!canUndo}
                      aria-label={enh.undoBtn}
                      title={enh.undoTooltip}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-secondary)] hover:bg-[var(--ui-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Undo2 className="w-4 h-4" />
                    </button>
                  )}
                  {onRedo && (
                    <button
                      type="button"
                      onClick={onRedo}
                      disabled={!canRedo}
                      aria-label={nc.canvas.redo}
                      title={`${nc.canvas.redo} (Ctrl+Shift+Z)`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-secondary)] hover:bg-[var(--ui-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Redo2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onPreview}
                    aria-label={ex.previewBtn}
                    title={ex.previewBtn}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-secondary)] hover:bg-[var(--ui-hover)] cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t.close}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:bg-[var(--ui-hover)] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="md:hidden flex items-center gap-1.5 px-4 pb-3 overflow-x-auto eifokladka-scroll shrink-0">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTab(item.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-rail)] text-[var(--ui-text-muted)]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Desktop pane title + Quick Settings Search + single Undo & single Close */}
              <div className="hidden md:flex items-center justify-between gap-3 px-7 pt-5 pb-4 border-b border-[var(--ui-border-subtle)] shrink-0">
                <h2 className="text-xl font-semibold text-[var(--ui-text-strong)] shrink-0">
                  {navItems.find((n) => n.id === activeTab)?.label}
                </h2>
                <div className="flex items-center gap-2 flex-1 max-w-xs ml-auto">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[var(--ui-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={settingsQuery}
                      onChange={(e) => setSettingsQuery(e.target.value)}
                      placeholder={searchPlaceholderText}
                      className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-full pl-9 pr-8 py-1.5 text-xs text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)]"
                    />
                    {settingsQuery && (
                      <button
                        type="button"
                        onClick={() => setSettingsQuery('')}
                        aria-label={t.close}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ui-text-subtle)] hover:text-[var(--ui-text-strong)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {onUndo && (
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    title={enh.undoTooltip}
                    aria-label={enh.undoBtn}
                    className="h-9 px-3 rounded-full flex items-center gap-1.5 bg-[var(--ui-card)] border border-[var(--ui-border)] text-xs font-medium text-[var(--ui-secondary)] hover:bg-[var(--ui-hover)] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{enh.undoBtn}</span>
                  </button>
                )}
                {onRedo && (
                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    title={`${nc.canvas.redo} (Ctrl+Shift+Z)`}
                    aria-label={nc.canvas.redo}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--ui-card)] border border-[var(--ui-border)] text-[var(--ui-secondary)] hover:bg-[var(--ui-hover)] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.close}
                  title={t.close}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Quick Settings Search */}
              <div className="md:hidden px-4 pb-2 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--ui-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={settingsQuery}
                    onChange={(e) => setSettingsQuery(e.target.value)}
                    placeholder={searchPlaceholderText}
                    className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-full pl-8 pr-8 py-1.5 text-xs text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)]"
                  />
                  {settingsQuery && (
                    <button
                      type="button"
                      onClick={() => setSettingsQuery('')}
                      aria-label={t.close}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ui-text-subtle)] hover:text-[var(--ui-text-strong)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable pane content */}
              <div className="flex-1 overflow-y-auto eifokladka-scroll px-5 md:px-7 py-5 min-w-0 space-y-4">
                {storageWarning && (
                  <div className="rounded-2xl bg-[var(--ui-warn-bg)] border border-[var(--ui-warn-text)]/30 px-4 py-3 text-xs text-[var(--ui-warn-text)] leading-relaxed">
                    {enh.storageWarning}
                  </div>
                )}

                {quickToast && (
                  <div className="rounded-2xl bg-[var(--ui-secondary-container)] px-4 py-2.5 text-xs font-medium text-[var(--ui-on-secondary-container)] inline-flex items-center gap-2">
                    {quickToast}
                  </div>
                )}

                {settingsQuery.trim() ? (
                  (() => {
                    const normalize = (s: string) =>
                      s
                        .toLowerCase()
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '');
                    const q = normalize(settingsQuery.trim());
                    const tEs = TRANSLATIONS.es;
                    const enhEs = ENHANCE_LABELS.es;
                    const uxEs = UI_EXTRA.es;
                    const fcEs = getFeatureCopy('es');

                    const index: {
                      label: string;
                      sub: string;
                      esHint?: string;
                      keywords: string[];
                      tab?: SettingsTab;
                      generalSub?: GeneralSubTab;
                      bgSub?: BackgroundSubTab;
                      widgetId?: string;
                    }[] = [
                      {
                        label: t.general.language,
                        sub: t.tabs.general,
                        esHint: tEs.general.language,
                        keywords: ['idioma', 'lenguaje', 'espanol', 'ingles', 'ruso', 'polaco', 'aleman', 'portugues'],
                        tab: 'general',
                        generalSub: 'appearance',
                      },
                      {
                        label: fc.theme.label,
                        sub: t.tabs.general,
                        esHint: fcEs.theme.label,
                        keywords: ['tema', 'oscuro', 'claro', 'dark', 'light', 'apariencia'],
                        tab: 'general',
                        generalSub: 'appearance',
                      },
                      {
                        label: fc.numberFormat.title,
                        sub: t.tabs.general,
                        esHint: fcEs.numberFormat.title,
                        keywords: ['numero', 'formato', 'coma', 'punto', 'espacio', 'separador', 'decimal', 'miles', 'number'],
                        tab: 'general',
                        generalSub: 'appearance',
                      },
                      {
                        label: fc.tabTitle.title,
                        sub: t.tabs.general,
                        esHint: fcEs.tabTitle.title,
                        keywords: [
                          'pestana',
                          'titulo',
                          'nombre',
                          'tab',
                          'title',
                          'navegador',
                          'nueva',
                          'firefox',
                          'browser',
                          'vkladka',
                          'karta',
                          'aba',
                        ],
                        tab: 'general',
                        generalSub: 'appearance',
                      },
                      {
                        label: t.general.globalFont,
                        sub: t.tabs.general,
                        esHint: tEs.general.globalFont,
                        keywords: ['fuente', 'tipografia', 'letra', 'kalam', 'comfortaa', 'montserrat', 'mezcla'],
                        tab: 'general',
                        generalSub: 'appearance',
                      },
                      {
                        label: fc.layoutsManager.title,
                        sub: t.tabs.general,
                        esHint: fcEs.layoutsManager.title,
                        keywords: ['disposiciones', 'disenos', 'perfiles', 'horario', 'hora', 'guardar', 'layouts', 'profiles'],
                        tab: 'general',
                        generalSub: 'layouts',
                      },
                      {
                        label: t.general.movementMode,
                        sub: t.tabs.general,
                        esHint: tEs.general.movementMode,
                        keywords: ['rejilla', 'libre', 'movimiento', 'cuadricula', 'guias', 'bloquear', 'adaptable', 'responsive', 'monitor', 'pantalla', 'snap'],
                        tab: 'general',
                        generalSub: 'canvas',
                      },
                      {
                        label: nc.canvas.responsiveTitle,
                        sub: t.tabs.general,
                        esHint: 'Adaptación del lienzo',
                        keywords: ['adaptable', 'adaptive', 'fixed', 'fijo', 'pantalla', 'monitor', 'responsive', 'escala', 'ventana'],
                        tab: 'general',
                        generalSub: 'canvas',
                      },
                      {
                        label: fc.editShortcut.toggleLabel,
                        sub: t.tabs.general,
                        esHint: fcEs.editShortcut.toggleLabel,
                        keywords: ['atajo', 'editar', 'edicion', 'engranaje', 'cursor', 'hover', 'shortcut'],
                        tab: 'general',
                        generalSub: 'canvas',
                      },
                      {
                        label: enh.customFonts.title,
                        sub: t.tabs.general,
                        esHint: enhEs.customFonts.title,
                        keywords: ['fuente', 'unicode', 'mezclas', 'ttf', 'otf', 'woff', 'google fonts'],
                        tab: 'general',
                        generalSub: 'advanced',
                      },
                      {
                        label: enh.customCss.title,
                        sub: t.tabs.general,
                        esHint: enhEs.customCss.title,
                        keywords: ['css', 'estilos', 'codigo', 'personalizado'],
                        tab: 'general',
                        generalSub: 'advanced',
                      },
                      {
                        label: t.background.source,
                        sub: t.tabs.background,
                        esHint: tEs.background.source,
                        keywords: ['fondo', 'imagen', 'galeria', 'origen', 'unsplash', 'picsum', 'local'],
                        tab: 'background',
                        bgSub: 'source',
                      },
                      {
                        label: ux.autoplay.title,
                        sub: t.tabs.background,
                        esHint: uxEs.autoplay.title,
                        keywords: ['rotacion', 'tiempo', 'intervalo', 'precarga', 'cache', 'automatico'],
                        tab: 'background',
                        bgSub: 'rotation',
                      },
                      {
                        label: enh.transitions.title,
                        sub: t.tabs.background,
                        esHint: enhEs.transitions.title,
                        keywords: ['animacion', 'transicion', 'aleatoria', 'random', 'fundido', 'zoom', 'deslizar', 'cortinilla', 'iris', 'split', 'apertura'],
                        tab: 'background',
                        bgSub: 'transitions',
                      },
                      {
                        label: enh.credits.title,
                        sub: t.tabs.background,
                        esHint: enhEs.credits.title,
                        keywords: ['creditos', 'brillo', 'saturacion', 'desenfoque', 'oscurecimiento'],
                        tab: 'background',
                        bgSub: 'appearance',
                      },
                      {
                        label: enh.widgetThemesTitle,
                        sub: t.tabs.widgets,
                        esHint: enhEs.widgetThemesTitle,
                        keywords: ['temas', 'colores', 'apariencia', 'widgets'],
                        tab: 'widgets',
                      },
                      {
                        label: t.widgets.catalogTitle,
                        sub: t.tabs.widgets,
                        esHint: tEs.widgets.catalogTitle,
                        keywords: ['anadir', 'pomodoro', 'temporizador', 'cronometro', 'quehaceres', 'tareas', 'todo', 'agua', 'water', 'sonidos', 'lluvia', 'ambiente', 'calculadora', 'calculator'],
                        tab: 'widgets',
                      },
                      {
                        label: t.searchSites.defaultEngine,
                        sub: t.tabs.searchSites,
                        esHint: tEs.searchSites.defaultEngine,
                        keywords: ['buscador', 'motor', 'google', 'duckduckgo', 'firefox', 'sitios'],
                        tab: 'searchSites',
                      },
                      {
                        label: fc.permissions.guideTitle,
                        sub: t.tabs.dataExtension,
                        esHint: fcEs.permissions.guideTitle,
                        keywords: ['permisos', 'permissions', 'picsum', 'unsplash', 'topsites', 'search', 'firefox'],
                        tab: 'dataExtension',
                      },
                      {
                        label: t.dataExtension.exportTitle,
                        sub: t.tabs.dataExtension,
                        esHint: tEs.dataExtension.exportTitle,
                        keywords: ['exportar', 'importar', 'json', 'respaldo', 'copia'],
                        tab: 'dataExtension',
                      },
                      ...settings.widgets.map((w) => ({
                        label: t.widgets.types[w.type],
                        sub: t.tabs.widgets,
                        esHint: tEs.widgets.types[w.type],
                        keywords: [w.type, tEs.widgets.descriptions[w.type]],
                        widgetId: w.id,
                      })),
                    ];

                    const hits = index.filter((it) => {
                      const haystack = [it.label, it.sub, it.esHint || '', ...it.keywords]
                        .map(normalize)
                        .join(' ');
                      return haystack.includes(q);
                    });

                    if (hits.length === 0) {
                      return (
                        <div className="rounded-2xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] p-6 text-sm text-[var(--ui-text-muted)] text-center space-y-1">
                          <p>{enh.noSearchResults}</p>
                          <p className="text-xs text-[var(--ui-text-subtle)]">{searchHintText}</p>
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {hits.map((hit, i) => (
                          <button
                            key={`${hit.label}-${i}`}
                            type="button"
                            onClick={() => {
                              if (hit.widgetId) {
                                onInspectWidget(hit.widgetId);
                              } else if (hit.tab) {
                                onInspectWidget(null);
                                onChangeTab(hit.tab);
                                if (hit.generalSub) setGeneralSubTab(hit.generalSub);
                                if (hit.bgSub) setBgSubTab(hit.bgSub);
                              }
                              setSettingsQuery('');
                            }}
                            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-left cursor-pointer transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[var(--ui-text-strong)] truncate">
                                {hit.label}
                              </div>
                              {settings.language !== 'es' && hit.esHint && hit.esHint !== hit.label && (
                                <div className="text-[11px] text-[var(--ui-text-subtle)] truncate">
                                  ES: {hit.esHint}
                                </div>
                              )}
                            </div>
                            <span className="text-xs text-[var(--ui-secondary)] shrink-0">
                              {hit.sub}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })()
                ) : (
                  <>
                    {activeTab === 'general' && renderGeneralTab()}
                    {activeTab === 'background' && renderBackgroundTab()}
                    {activeTab === 'widgets' && renderWidgetsTab()}
                    {activeTab === 'searchSites' && renderSearchSitesTab()}
                    {activeTab === 'dataExtension' && renderDataExtensionTab()}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* First-time Settings quick tour */}
      {showTour && !hidden && !inspectedWidget && onFinishTour && (
        <SettingsQuickTour
          active={open && showTour && !hidden && !inspectedWidget}
          language={settings.language}
          settingsTheme={settingsTheme}
          onChangeTab={onChangeTab}
          onFinish={onFinishTour}
        />
      )}
    </div>
  );
});
