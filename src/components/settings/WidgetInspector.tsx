import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AmbientSoundId,
  AmbientSoundsConfig,
  AppLanguage,
  CalculatorConfig,
  ClockConfig,
  CountdownConfig,
  CustomFontMix,
  CustomUserFont,
  EdadConfig,
  EuforiaConfig,
  EuforiaElementKey,
  FontWeightOption,
  IframeConfig,
  LatidosConfig,
  NoteConfig,
  PomodoroConfig,
  QuickLinksConfig,
  SaludoConfig,
  SaludoCustomEntry,
  SaludoLanguage,
  SaludoTimeSlot,
  SearchConfig,
  ShortcutSite,
  SUPPORTED_LANGUAGES,
  SurfaceMode,
  TimerConfig,
  TodoConfig,
  TopSitesConfig,
  ViajeConfig,
  WaterConfig,
  WidgetFontFamily,
  WidgetInstance,
  WidgetSpecificConfig,
  WidgetSurfaceConfig,
  WidgetType,
  ZonePosition,
} from '../../types/app';
import {
  COMMON_TIMEZONES,
  DEFAULT_EUFORIA_ELEMENTS,
  getLocalDateKey,
  SEARCH_ENGINES,
} from '../../data/defaults';
import {
  ALL_TIME_SLOTS,
  getAvailableGreetings,
  MAX_GREETING_LENGTH,
} from '../../data/greetings';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../../i18n/translations';
import { UI_EXTRA } from '../../i18n/uiLabels';
import { getFeatureCopy } from '../../i18n/features';
import { getNextCycleCopy } from '../../i18n/nextCycleCopy';
import { BookmarksImporter } from './BookmarksImporter';
import {
  BUILTIN_FONT_OPTIONS,
  EUFORIA_LOCALIZED_TITLE,
  FONT_WEIGHT_OPTIONS,
  resolveFontFamily,
} from '../../utils/fonts';
import { EUFORIA_USE_PRESETS } from '../../utils/layoutPresets';
import {
  formatNumCompact,
  formatScale,
  parseLocalizedNumber,
} from '../../utils/numberFormat';
import { playChime } from '../../utils/sound';
import {
  isExtensionEnvironment,
  requestPermission,
} from '../../utils/storage';

interface WidgetInspectorProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  globalFont: WidgetFontFamily;
  customFontMixes: CustomFontMix[];
  customFonts?: CustomUserFont[];
  manualSites: ShortcutSite[];
  onUpdateManualSites: (next: ShortcutSite[]) => void;
  onRefreshTopSites?: () => void;
  onBack: () => void;
  onClose: () => void;
  onUpdate: (patch: Partial<WidgetInstance>) => void;
}

const LANGUAGES: AppLanguage[] = SUPPORTED_LANGUAGES;
const SCALE_PRESETS = [0.75, 1, 1.5, 2, 4, 8, 12, 20];

const ZONE_GRID: ZonePosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const EUFORIA_KEYS: EuforiaElementKey[] = [
  'title',
  'odometer',
  'milestone',
  'breakdown',
  'percentage',
  'startStamp',
];

const INSPECTOR_EXTRA: Record<
  AppLanguage,
  {
    extensionDefaultFont: string;
    fontWeight: string;
    elementWeights: string;
    weightAuto: string;
    shuffleNow: string;
    mixLanguagesTitle: string;
    mixLanguagesHint: string;
    customPhrasesTitle: string;
    customPhrasesPlaceholder: string;
    customModeExpand: string;
    customModeExclusive: string;
    columns: string;
    elements: Record<string, string>;
  }
> = {
  es: {
    extensionDefaultFont: 'Fuente de la extensión',
    fontWeight: 'Peso de la fuente',
    elementWeights: 'Peso por elemento',
    weightAuto: 'Auto',
    shuffleNow: 'Cambiar frase ahora',
    mixLanguagesTitle: 'Idiomas de la mezcla',
    mixLanguagesHint: 'Elige cualquier combinación de idiomas para alternar saludos.',
    customPhrasesTitle: 'Saludos personalizados',
    customPhrasesPlaceholder: 'Un saludo por línea…',
    customModeExpand: 'Ampliar lista',
    customModeExclusive: 'Solo propios',
    columns: 'Columnas',
    elements: {
      title: 'Título',
      odometer: 'Contador',
      milestone: 'Hito',
      breakdown: 'Desglose',
      percentage: 'Porcentaje',
      startStamp: 'Fecha de inicio',
      age: 'Edad',
      counter: 'Número',
      label: 'Etiqueta',
      prefix: 'Prefijo',
      unit: 'Unidad',
      time: 'Hora',
      date: 'Fecha',
      greeting: 'Saludo',
      body: 'Texto',
      items: 'Elementos',
    },
  },
  en: {
    extensionDefaultFont: 'Extension font',
    fontWeight: 'Font weight',
    elementWeights: 'Weight per element',
    weightAuto: 'Auto',
    shuffleNow: 'Change greeting now',
    mixLanguagesTitle: 'Languages in mix',
    mixLanguagesHint: 'Choose any combination of languages to alternate greetings.',
    customPhrasesTitle: 'Custom greetings',
    customPhrasesPlaceholder: 'One greeting per line…',
    customModeExpand: 'Extend list',
    customModeExclusive: 'Custom only',
    columns: 'Columns',
    elements: {
      title: 'Title',
      odometer: 'Counter',
      milestone: 'Milestone',
      breakdown: 'Breakdown',
      percentage: 'Percentage',
      startStamp: 'Start date',
      age: 'Age',
      counter: 'Number',
      label: 'Label',
      prefix: 'Prefix',
      unit: 'Unit',
      time: 'Time',
      date: 'Date',
      greeting: 'Greeting',
      body: 'Text',
      items: 'Items',
    },
  },
  ru: {
    extensionDefaultFont: 'Шрифт расширения',
    fontWeight: 'Насыщенность шрифта',
    elementWeights: 'Насыщенность по элементам',
    weightAuto: 'Авто',
    shuffleNow: 'Сменить фразу сейчас',
    mixLanguagesTitle: 'Языки в миксе',
    mixLanguagesHint: 'Выберите любую комбинацию языков для приветствий.',
    customPhrasesTitle: 'Свои приветствия',
    customPhrasesPlaceholder: 'По одному приветствию в строке…',
    customModeExpand: 'Дополнить список',
    customModeExclusive: 'Только свои',
    columns: 'Столбцы',
    elements: {
      title: 'Заголовок',
      odometer: 'Счётчик',
      milestone: 'Веха',
      breakdown: 'Разбивка',
      percentage: 'Процент',
      startStamp: 'Дата начала',
      age: 'Возраст',
      counter: 'Число',
      label: 'Подпись',
      prefix: 'Префикс',
      unit: 'Единица',
      time: 'Время',
      date: 'Дата',
      greeting: 'Приветствие',
      body: 'Текст',
      items: 'Пункты',
    },
  },
  pl: {
    extensionDefaultFont: 'Czcionka rozszerzenia',
    fontWeight: 'Grubość czcionki',
    elementWeights: 'Grubość dla elementów',
    weightAuto: 'Auto',
    shuffleNow: 'Zmień frazę teraz',
    mixLanguagesTitle: 'Języki w mieszance',
    mixLanguagesHint: 'Wybierz dowolną kombinację języków do losowania powitań.',
    customPhrasesTitle: 'Własne powitania',
    customPhrasesPlaceholder: 'Jedno powitanie w linii…',
    customModeExpand: 'Rozszerz listę',
    customModeExclusive: 'Tylko własne',
    columns: 'Kolumny',
    elements: {
      title: 'Tytuł',
      odometer: 'Licznik',
      milestone: 'Kamień milowy',
      breakdown: 'Podział',
      percentage: 'Procent',
      startStamp: 'Data początkowa',
      age: 'Wiek',
      counter: 'Liczba',
      label: 'Etykieta',
      prefix: 'Prefiks',
      unit: 'Jednostka',
      time: 'Czas',
      date: 'Data',
      greeting: 'Powitanie',
      body: 'Treść',
      items: 'Elementy',
    },
  },
  de: {
    extensionDefaultFont: 'Erweiterungsschrift',
    fontWeight: 'Schriftstärke',
    elementWeights: 'Stärke pro Element',
    weightAuto: 'Auto',
    shuffleNow: 'Spruch jetzt wechseln',
    mixLanguagesTitle: 'Sprachen in der Mischung',
    mixLanguagesHint: 'Wähle eine beliebige Kombination von Sprachen für Begrüßungen.',
    customPhrasesTitle: 'Eigene Begrüßungen',
    customPhrasesPlaceholder: 'Eine Begrüßung pro Zeile…',
    customModeExpand: 'Liste erweitern',
    customModeExclusive: 'Nur eigene',
    columns: 'Spalten',
    elements: {
      title: 'Titel',
      odometer: 'Zähler',
      milestone: 'Meilenstein',
      breakdown: 'Aufschlüsselung',
      percentage: 'Prozent',
      startStamp: 'Startdatum',
      age: 'Alter',
      counter: 'Zahl',
      label: 'Beschriftung',
      prefix: 'Präfix',
      unit: 'Einheit',
      time: 'Uhrzeit',
      date: 'Datum',
      greeting: 'Begrüßung',
      body: 'Text',
      items: 'Einträge',
    },
  },
  pt: {
    extensionDefaultFont: 'Fonte da extensão',
    fontWeight: 'Peso da fonte',
    elementWeights: 'Peso por elemento',
    weightAuto: 'Auto',
    shuffleNow: 'Trocar frase agora',
    mixLanguagesTitle: 'Idiomas da mistura',
    mixLanguagesHint: 'Escolha qualquer combinação de idiomas para as saudações.',
    customPhrasesTitle: 'Saudações personalizadas',
    customPhrasesPlaceholder: 'Uma saudação por linha…',
    customModeExpand: 'Expandir lista',
    customModeExclusive: 'Somente próprias',
    columns: 'Colunas',
    elements: {
      title: 'Título',
      odometer: 'Contador',
      milestone: 'Marco',
      breakdown: 'Detalhamento',
      percentage: 'Porcentagem',
      startStamp: 'Data inicial',
      age: 'Idade',
      counter: 'Número',
      label: 'Rótulo',
      prefix: 'Prefixo',
      unit: 'Unidade',
      time: 'Hora',
      date: 'Data',
      greeting: 'Saudação',
      body: 'Texto',
      items: 'Itens',
    },
  },
};

const WIDGET_ELEMENT_WEIGHT_KEYS: Partial<Record<WidgetType, string[]>> = {
  edad: ['age', 'percentage'],
  euforia: ['title', 'odometer', 'milestone', 'breakdown', 'percentage', 'startStamp'],
  latidos: ['counter', 'label'],
  viaje: ['prefix', 'counter', 'unit'],
  clock: ['time', 'date'],
  saludo: ['greeting'],
  countdown: ['title', 'counter', 'label'],
  note: ['title', 'body'],
  quickLinks: ['title', 'items'],
  pomodoro: ['title', 'time'],
  timer: ['title', 'time'],
  todo: ['title', 'items'],
  water: ['title', 'counter'],
  ambientSounds: ['title'],
  calculator: ['title', 'counter'],
};

const ALL_AMBIENT_SOUNDS: AmbientSoundId[] = [
  'rain',
  'thunder',
  'birds',
  'kitchen',
  'city',
  'fireplace',
  'ocean',
  'wind',
];

const INPUT_CLS =
  'w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-3.5 py-2 text-sm text-[var(--ui-text-strong)] placeholder-[var(--ui-text-subtle)] outline-none focus:border-[var(--ui-primary)] transition-colors';

interface InspectorSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const InspectorSection: React.FC<InspectorSectionProps> = ({
  title,
  defaultOpen = true,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-2xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] overflow-hidden min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--ui-hover)] transition-colors cursor-pointer"
      >
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ui-text-muted)]">
          {title}
        </span>
        {open ? (
          <ChevronDown className="w-4 h-4 text-[var(--ui-text-subtle)] shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[var(--ui-text-subtle)] shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 space-y-3.5 border-t border-[var(--ui-border-subtle)]">
          {children}
        </div>
      )}
    </section>
  );
};

export const WidgetInspector: React.FC<WidgetInspectorProps> = ({
  instance,
  appLanguage,
  globalFont,
  customFontMixes,
  customFonts = [],
  manualSites,
  onUpdateManualSites,
  onRefreshTopSites,
  onBack,
  onClose,
  onUpdate,
}) => {
  const t = TRANSLATIONS[appLanguage];
  const ti = t.inspector;
  const ex = INSPECTOR_EXTRA[appLanguage];
  const ux = UI_EXTRA[appLanguage];
  const wx = ux.widgetExtra;
  const fc = getFeatureCopy(appLanguage);
  const sec = fc.inspectorSections;
  const isEuforia = instance.type === 'euforia';
  const [tab, setTab] = useState<'content' | 'language' | 'appearance' | 'layout'>('content');
  const [scaleDraft, setScaleDraft] = useState(() =>
    formatNumCompact(instance.surface.fontScale, 2)
  );
  const [scaleFocused, setScaleFocused] = useState(false);

  const [newSiteTitle, setNewSiteTitle] = useState('');
  const [newSiteUrl, setNewSiteUrl] = useState('');
  const [newTodoDraft, setNewTodoDraft] = useState('');
  const [saludoFilterSlot, setSaludoFilterSlot] = useState<SaludoTimeSlot | 'all'>('all');
  const [saludoNewText, setSaludoNewText] = useState('');
  const [saludoNewSlot, setSaludoNewSlot] = useState<SaludoTimeSlot | 'all'>('all');
  const [euforiaAppliedPresetId, setEuforiaAppliedPresetId] = useState<string | null>(null);

  useEffect(() => {
    if (!scaleFocused) {
      setScaleDraft(formatNumCompact(instance.surface.fontScale, 2));
    }
  }, [instance.surface.fontScale, scaleFocused]);

  const updateConfig = (patch: Partial<WidgetSpecificConfig>) => {
    onUpdate({ config: { ...instance.config, ...patch } as WidgetSpecificConfig });
  };

  const updateSurface = (patch: Partial<WidgetSurfaceConfig>) => {
    onUpdate({ surface: { ...instance.surface, ...patch } });
  };

  const updateElementWeight = (key: string, weight: FontWeightOption | undefined) => {
    const next = { ...(instance.surface.elementWeights || {}) };
    if (weight === undefined) {
      delete next[key];
    } else {
      next[key] = weight;
    }
    updateSurface({ elementWeights: next });
  };

  const fontDisplayName = (id: string, fallback: string) =>
    id === 'mono' ? ux.fontNames.mono : id === 'system' ? ux.fontNames.system : fallback;

  const renderFieldLabel = (label: string) => (
    <label className="block text-xs font-medium text-[var(--ui-text-muted)] mb-1.5">{label}</label>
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

  const renderAlignChips = (
    value: 'left' | 'center' | 'right',
    onChange: (v: 'left' | 'center' | 'right') => void
  ) => (
    <div>
      {renderFieldLabel(wx.textAlign)}
      <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
        {(['left', 'center', 'right'] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => onChange(a)}
            className={`flex-1 min-w-[78px] py-2 px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              value === a
                ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
            }`}
          >
            {ux.align[a]}
          </button>
        ))}
      </div>
    </div>
  );

  const renderTimezoneSelect = (value: string, onChange: (tz: string) => void) => (
    <div>
      {renderFieldLabel(ti.timeZone)}
      <select
        value={COMMON_TIMEZONES.includes(value) ? value : '__custom'}
        onChange={(e) => {
          if (e.target.value !== '__custom') onChange(e.target.value);
        }}
        className={INPUT_CLS}
      >
        {COMMON_TIMEZONES.map((tz) => (
          <option
            key={tz || 'local'}
            value={tz}
            className="bg-[var(--ui-shell)] text-[var(--ui-text-strong)]"
          >
            {tz === '' ? ti.localTimeZone : tz}
          </option>
        ))}
        {!COMMON_TIMEZONES.includes(value) && value !== '' && (
          <option value="__custom" className="bg-[var(--ui-shell)] text-[var(--ui-text-strong)]">
            {value}
          </option>
        )}
      </select>
    </div>
  );

  const renderColorInput = (label: string, value: string, onChange: (hex: string) => void) => (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm text-[var(--ui-text)]">{label}</span>
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="text-xs font-mono text-[var(--ui-text-subtle)] uppercase">{value}</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-full bg-transparent border border-[var(--ui-border)] cursor-pointer p-0.5"
        />
      </div>
    </div>
  );

  const renderWeightChips = (
    active: FontWeightOption | undefined,
    onSelect: (w: FontWeightOption | undefined) => void
  ) => (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
          active === undefined
            ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
            : 'bg-[var(--ui-card-inner)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
        }`}
      >
        {ex.weightAuto}
      </button>
      {FONT_WEIGHT_OPTIONS.map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onSelect(w as FontWeightOption)}
          style={{ fontWeight: w }}
          className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
            active === w
              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
              : 'bg-[var(--ui-card-inner)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
          }`}
        >
          {w}
        </button>
      ))}
    </div>
  );

  const renderSaludoMixPicker = () => {
    const cfg = instance.config as SaludoConfig;
    const mixLangs: AppLanguage[] =
      cfg.mixLanguages && cfg.mixLanguages.length > 0
        ? cfg.mixLanguages
        : ['es', 'de', 'ru'];

    const toggleMixLang = (lang: AppLanguage) => {
      const exists = mixLangs.includes(lang);
      let next: AppLanguage[];
      if (exists) {
        if (mixLangs.length <= 1) return;
        next = mixLangs.filter((l) => l !== lang);
      } else {
        next = [...mixLangs, lang];
      }
      onUpdate({
        language: 'mix',
        config: { ...cfg, mixLanguages: next } as SaludoConfig,
      });
    };

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--ui-text-strong)]">
              {fc.saludoMix.title}
            </h4>
            <p className="text-xs text-[var(--ui-text-muted)] mt-0.5 leading-relaxed">
              {fc.saludoMix.hint}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdate({
                language: 'mix',
                config: { ...cfg, mixLanguages: [...LANGUAGES] } as SaludoConfig,
              })
            }
            className="px-3 py-1 rounded-full bg-[var(--ui-secondary-container)] text-[var(--ui-on-secondary-container)] text-xs font-medium cursor-pointer shrink-0 hover:opacity-90"
          >
            {fc.saludoMix.selectAll}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {LANGUAGES.map((code) => {
            const active = mixLangs.includes(code);
            return (
              <button
                key={code}
                type="button"
                onClick={() => toggleMixLang(code)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 border ${
                  active
                    ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                    : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                }`}
              >
                <span className="truncate">{LANGUAGE_LABELS[code]}</span>
                <span className="uppercase opacity-65 shrink-0">{code}</span>
              </button>
            );
          })}
        </div>
        <div className="text-[11px] text-[var(--ui-text-subtle)] tabular-nums">
          {fc.saludoMix.selectedCount(mixLangs.length)}
        </div>
      </div>
    );
  };

  const renderContentTab = () => {
    switch (instance.type) {
      case 'edad': {
        const cfg = instance.config as EdadConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  {renderFieldLabel(ti.birthDate)}
                  <input
                    type="date"
                    value={cfg.birthDate}
                    onChange={(e) => updateConfig({ birthDate: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  {renderFieldLabel(ti.startTime)}
                  <input
                    type="time"
                    step="1"
                    value={cfg.birthTime || '00:00:00'}
                    onChange={(e) => updateConfig({ birthTime: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              {renderTimezoneSelect(cfg.timeZone || '', (tz) => updateConfig({ timeZone: tz }))}
              {cfg.birthDate && (
                <button
                  type="button"
                  onClick={() => updateConfig({ birthDate: '', birthTime: '00:00:00' })}
                  className="text-xs font-medium text-[var(--ui-danger-text)] hover:underline cursor-pointer"
                >
                  {ti.clearDate}
                </button>
              )}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderSlider(ti.decimals, cfg.decimals ?? 7, 0, 9, 1, '', (v) =>
                updateConfig({ decimals: v })
              )}
              <div>
                {renderFieldLabel(ti.customTitle)}
                <input
                  type="text"
                  value={cfg.customTitle || ''}
                  onChange={(e) => updateConfig({ customTitle: e.target.value })}
                  placeholder={t.widgets.types.edad}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                {renderFieldLabel(ti.customSuffix)}
                <input
                  type="text"
                  value={cfg.customSuffix || ''}
                  onChange={(e) => updateConfig({ customSuffix: e.target.value })}
                  placeholder={t.nativeLabels.edadSuffix}
                  className={INPUT_CLS}
                />
              </div>
              {renderToggle(ti.showPercentage, cfg.showPercentage, (v) =>
                updateConfig({ showPercentage: v })
              )}
              {renderToggle(ti.showProgressBar, cfg.showProgressBar, (v) =>
                updateConfig({ showProgressBar: v })
              )}
              {cfg.showProgressBar && (
                <>
                  {renderSlider(wx.barHeight, cfg.barHeight ?? 4, 2, 12, 1, ' px', (v) =>
                    updateConfig({ barHeight: v })
                  )}
                  {renderToggle(wx.showGlowDot, cfg.showGlowDot ?? true, (v) =>
                    updateConfig({ showGlowDot: v })
                  )}
                </>
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#F5A9B8', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
              {renderColorInput(wx.percentageColor, cfg.percentageColor || '#c1c1c1', (c) =>
                updateConfig({ percentageColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'euforia': {
        const cfg = instance.config as EuforiaConfig;
        const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
        const defaultTitle = EUFORIA_LOCALIZED_TITLE[widgetLang] || 'Tiempo';
        return (
          <div className="space-y-3">
            <InspectorSection title={fc.euforiaPresets.title} defaultOpen={true}>
              <p className="text-xs text-[var(--ui-text-muted)] leading-relaxed">
                {fc.euforiaPresets.hint}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {EUFORIA_USE_PRESETS.map((preset) => {
                  const lbl = preset.labels[appLanguage] || preset.labels.es;
                  const targetTitle = (preset.labels[widgetLang] || preset.labels.es).title;
                  const justApplied = euforiaAppliedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        updateConfig({
                          title: targetTitle,
                          customTitleEnabled: true,
                          primaryColor: preset.primaryColor,
                          secondaryColor: preset.secondaryColor,
                          titleColor: preset.titleColor,
                          textColor: preset.textColor,
                          decimals: preset.decimals,
                          showSparkles: preset.showSparkles,
                          sparkleSize: preset.sparkleSize,
                          titleFontSize: preset.titleFontSize,
                          elements: { ...preset.elements },
                        });
                        setEuforiaAppliedPresetId(preset.id);
                        window.setTimeout(() => {
                          setEuforiaAppliedPresetId((cur) => (cur === preset.id ? null : cur));
                        }, 1800);
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1.5 min-w-0 ${
                        justApplied
                          ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] hover:bg-[var(--ui-hover)] text-[var(--ui-text)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{lbl.name}</span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: preset.secondaryColor }}
                          />
                          {preset.showSparkles && (
                            <Sparkles className="w-3 h-3 opacity-80" />
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-75 leading-snug">{lbl.desc}</p>
                      {justApplied && (
                        <div className="text-[10px] font-semibold inline-flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>{fc.euforiaPresets.appliedNote}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </InspectorSection>

            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(
                `${ti.autoTitle} (${defaultTitle})`,
                !cfg.customTitleEnabled,
                (useAuto) =>
                  updateConfig({
                    customTitleEnabled: !useAuto,
                    title: useAuto ? defaultTitle : cfg.title || defaultTitle,
                  })
              )}
              {cfg.customTitleEnabled && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={defaultTitle}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  {renderFieldLabel(ti.startDate)}
                  <input
                    type="date"
                    value={cfg.startDate}
                    onChange={(e) => updateConfig({ startDate: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  {renderFieldLabel(ti.startTime)}
                  <input
                    type="time"
                    step="1"
                    value={cfg.startTime || '00:00:00'}
                    onChange={(e) => updateConfig({ startTime: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              {renderTimezoneSelect(cfg.timeZone || 'Europe/Madrid', (tz) =>
                updateConfig({ timeZone: tz })
              )}
              {cfg.startDate && (
                <button
                  type="button"
                  onClick={() => updateConfig({ startDate: '', startTime: '00:00:00' })}
                  className="text-xs font-medium text-[var(--ui-danger-text)] hover:underline cursor-pointer"
                >
                  {ti.clearDate}
                </button>
              )}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderSlider(
                `${ti.customTitle} (×)`,
                Number((cfg.titleFontSize ?? 1).toFixed(2)),
                0.6,
                2.5,
                0.05,
                '×',
                (v) => updateConfig({ titleFontSize: v })
              )}
              {renderSlider(ti.decimals, cfg.decimals ?? 7, 0, 9, 1, '', (v) =>
                updateConfig({ decimals: v })
              )}
              <div>
                {renderFieldLabel(ti.customSuffix)}
                <input
                  type="text"
                  value={cfg.customSuffix || ''}
                  onChange={(e) => updateConfig({ customSuffix: e.target.value })}
                  placeholder={t.nativeLabels.euforiaSuffix}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                {renderFieldLabel(wx.customStartPrefix)}
                <input
                  type="text"
                  value={cfg.customStartPrefix || ''}
                  onChange={(e) => updateConfig({ customStartPrefix: e.target.value })}
                  placeholder={t.nativeLabels.euforiaStartPrefix}
                  className={INPUT_CLS}
                />
              </div>
              {renderToggle(ti.showSparkles, cfg.showSparkles, (v) =>
                updateConfig({ showSparkles: v })
              )}
              {cfg.showSparkles &&
                renderSlider(wx.sparkleSize, cfg.sparkleSize ?? 9, 6, 22, 1, ' px', (v) =>
                  updateConfig({ sparkleSize: v })
                )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.primaryColor, cfg.primaryColor || '#5BCEFA', (c) =>
                updateConfig({ primaryColor: c })
              )}
              {renderColorInput(ti.secondaryColor, cfg.secondaryColor || '#F5A9B8', (c) =>
                updateConfig({ secondaryColor: c })
              )}
              {renderColorInput(wx.titleColor, cfg.titleColor || '#FFFFFF', (c) =>
                updateConfig({ titleColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'latidos': {
        const cfg = instance.config as LatidosConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  {renderFieldLabel(ti.birthDate)}
                  <input
                    type="date"
                    value={cfg.birthDate}
                    onChange={(e) => updateConfig({ birthDate: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  {renderFieldLabel(ti.startTime)}
                  <input
                    type="time"
                    step="1"
                    value={cfg.birthTime || '00:00:00'}
                    onChange={(e) => updateConfig({ birthTime: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              {renderTimezoneSelect(cfg.timeZone || '', (tz) => updateConfig({ timeZone: tz }))}
              {renderSlider(ti.bpm, cfg.bpm || 72, 40, 140, 1, ' BPM', (v) =>
                updateConfig({ bpm: v })
              )}
              {cfg.birthDate && (
                <button
                  type="button"
                  onClick={() => updateConfig({ birthDate: '', birthTime: '00:00:00' })}
                  className="text-xs font-medium text-[var(--ui-danger-text)] hover:underline cursor-pointer"
                >
                  {ti.clearDate}
                </button>
              )}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              <div>
                {renderFieldLabel(ti.customSuffix)}
                <input
                  type="text"
                  value={cfg.customLabel || ''}
                  onChange={(e) => updateConfig({ customLabel: e.target.value })}
                  placeholder={t.nativeLabels.latidosLabel}
                  className={INPUT_CLS}
                />
              </div>
              {renderToggle(wx.showHeartIcon, cfg.showHeartIcon ?? false, (v) =>
                updateConfig({ showHeartIcon: v })
              )}
              {renderToggle(wx.showBpmHint, cfg.showBpmHint ?? false, (v) =>
                updateConfig({ showBpmHint: v })
              )}
              {renderToggle(ti.pulseEnabled, cfg.pulseEnabled, (v) =>
                updateConfig({ pulseEnabled: v })
              )}
              {cfg.pulseEnabled &&
                renderSlider(wx.pulseIntensity, cfg.pulseIntensity ?? 112, 104, 130, 1, '%', (v) =>
                  updateConfig({ pulseIntensity: v })
                )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#ff6464', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'saludo': {
        const cfg = instance.config as SaludoConfig;
        const sb = fc.saludoBrowser;
        const customMode = cfg.customMode || 'expand';
        const customEntries: SaludoCustomEntry[] = cfg.customEntries || [];
        const legacyPhrases: string[] = cfg.customPhrases || [];
        const disabledDefaults: string[] = cfg.disabledDefaults || [];

        const greetingOpts = {
          mixLanguages: cfg.mixLanguages,
          customPhrases: legacyPhrases,
          customEntries,
          disabledDefaults,
          customMode,
        };
        const resolvedList = (() => {
          if (saludoFilterSlot !== 'all') {
            return getAvailableGreetings(
              saludoFilterSlot,
              instance.language as SaludoLanguage,
              cfg.allowEmoji ?? true,
              greetingOpts
            );
          }
          const seen = new Set<string>();
          const combined = [];
          for (const slot of ALL_TIME_SLOTS) {
            const items = getAvailableGreetings(
              slot,
              instance.language as SaludoLanguage,
              cfg.allowEmoji ?? true,
              greetingOpts
            );
            for (const it of items) {
              if (!seen.has(it.key)) {
                seen.add(it.key);
                combined.push(it);
              }
            }
          }
          return combined;
        })();
        const activeCount = resolvedList.filter((item) => !item.disabled).length;

        const handleAddCustomGreeting = (e: React.FormEvent) => {
          e.preventDefault();
          const clean = saludoNewText.trim().slice(0, MAX_GREETING_LENGTH);
          if (!clean) return;
          const nextEntry: SaludoCustomEntry = {
            id: `cg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: clean,
            slot: saludoNewSlot,
          };
          updateConfig({
            customEntries: [nextEntry, ...customEntries],
            shuffleNonce: (cfg.shuffleNonce || 0) + 1,
          });
          setSaludoNewText('');
        };

        const toggleDefaultGreeting = (key: string) => {
          const isHidden = disabledDefaults.includes(key);
          const nextDisabled = isHidden
            ? disabledDefaults.filter((d) => d !== key)
            : [...disabledDefaults, key];
          updateConfig({
            disabledDefaults: nextDisabled,
            shuffleNonce: (cfg.shuffleNonce || 0) + 1,
          });
        };

        const removeCustomGreeting = (customId?: string) => {
          if (!customId) return;
          if (customId.startsWith('legacy:')) {
            const idx = Number(customId.slice('legacy:'.length));
            if (Number.isInteger(idx) && idx >= 0 && idx < legacyPhrases.length) {
              updateConfig({
                customPhrases: legacyPhrases.filter((_, i) => i !== idx),
                shuffleNonce: (cfg.shuffleNonce || 0) + 1,
              });
            }
            return;
          }
          updateConfig({
            customEntries: customEntries.filter((entry) => entry.id !== customId),
            shuffleNonce: (cfg.shuffleNonce || 0) + 1,
          });
        };

        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <button
                type="button"
                onClick={() => updateConfig({ shuffleNonce: (cfg.shuffleNonce || 0) + 1 })}
                className="w-full py-2.5 px-4 rounded-full bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-opacity"
              >
                <Shuffle className="w-4 h-4 shrink-0" />
                <span>{ex.shuffleNow}</span>
              </button>
              {renderSaludoMixPicker()}
            </InspectorSection>

            <InspectorSection title={sb.title} defaultOpen={true}>
              <p className="text-xs text-[var(--ui-text-muted)] leading-relaxed">{sb.hint}</p>

              {/* Expand vs Exclusive mode */}
              <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                {(['expand', 'exclusive'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateConfig({ customMode: mode })}
                    className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-medium text-center leading-tight cursor-pointer transition-colors ${
                      customMode === mode
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                    }`}
                  >
                    {mode === 'expand' ? ex.customModeExpand : ex.customModeExclusive}
                  </button>
                ))}
              </div>

              {/* Visual add custom greeting form with 120-char limit */}
              <form
                onSubmit={handleAddCustomGreeting}
                className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-3 space-y-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ui-text-muted)]">
                      {ex.customPhrasesTitle}
                    </span>
                    <span className="text-[11px] tabular-nums text-[var(--ui-text-subtle)]">
                      {sb.charCount(saludoNewText.length, MAX_GREETING_LENGTH)}
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={MAX_GREETING_LENGTH}
                    value={saludoNewText}
                    onChange={(e) => setSaludoNewText(e.target.value)}
                    placeholder={sb.addPlaceholder}
                    className={INPUT_CLS}
                  />
                </div>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <select
                    value={saludoNewSlot}
                    onChange={(e) => setSaludoNewSlot(e.target.value as SaludoTimeSlot | 'all')}
                    aria-label={sb.assignLabel}
                    className={`${INPUT_CLS} text-xs py-2`}
                  >
                    <option value="all" className="bg-[var(--ui-shell)]">
                      {sb.assignAll}
                    </option>
                    {ALL_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} className="bg-[var(--ui-shell)]">
                        {sb.slotLabels[slot]} ({sb.slotHours[slot]})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={!saludoNewText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ui-primary)] hover:opacity-90 disabled:opacity-40 text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{sb.addBtn}</span>
                  </button>
                </div>
              </form>

              {/* Time-of-day filter chips */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSaludoFilterSlot('all')}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer transition-colors border ${
                    saludoFilterSlot === 'all'
                      ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                      : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                  }`}
                >
                  {sb.allSlots}
                </button>
                {ALL_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    title={sb.slotHours[slot]}
                    onClick={() => setSaludoFilterSlot(slot)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer transition-colors border ${
                      saludoFilterSlot === slot
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                    }`}
                  >
                    {sb.slotLabels[slot]}
                  </button>
                ))}
              </div>

              {/* Active summary + restore hidden button */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[var(--ui-text-subtle)] tabular-nums">
                  {sb.activeSummary(activeCount, resolvedList.length)}
                </span>
                {disabledDefaults.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig({
                        disabledDefaults: [],
                        shuffleNonce: (cfg.shuffleNonce || 0) + 1,
                      })
                    }
                    className="inline-flex items-center gap-1 text-[var(--ui-primary)] hover:underline font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{sb.restoreAllBtn(disabledDefaults.length)}</span>
                  </button>
                )}
              </div>

              {/* Scrollable greetings list */}
              {resolvedList.length === 0 ? (
                <p className="text-xs text-[var(--ui-text-muted)] bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] rounded-xl p-4 text-center">
                  {sb.emptyList}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto eifokladka-scroll pr-1">
                  {resolvedList.map((item) => (
                    <div
                      key={item.key}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-opacity ${
                        item.disabled
                          ? 'bg-[var(--ui-card-inner)]/50 border-[var(--ui-border-subtle)] opacity-55'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)]'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div
                          className={`text-xs leading-snug break-words ${
                            item.disabled
                              ? 'line-through text-[var(--ui-text-subtle)]'
                              : 'text-[var(--ui-text-strong)]'
                          }`}
                        >
                          {item.text}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--ui-text-subtle)]">
                          {item.source === 'custom' ? (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)] font-semibold">
                              {sb.customBadge}
                            </span>
                          ) : (
                            item.lang && (
                              <span className="uppercase font-semibold opacity-75">
                                {item.lang}
                              </span>
                            )
                          )}
                          <span>
                            {item.slot === 'all' ? sb.assignAll : sb.slotLabels[item.slot]}
                          </span>
                          {item.disabled && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--ui-danger-bg)] text-[var(--ui-danger-text)] font-medium">
                              {sb.hiddenBadge}
                            </span>
                          )}
                        </div>
                      </div>
                      {item.source === 'custom' ? (
                        <button
                          type="button"
                          onClick={() => removeCustomGreeting(item.customId)}
                          title={sb.deleteCustom}
                          className="p-1.5 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleDefaultGreeting(item.key)}
                          title={item.disabled ? sb.restoreDefault : sb.hideDefault}
                          className="p-1.5 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer shrink-0"
                        >
                          {item.disabled ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderAlignChips(cfg.textAlign || 'center', (v) => updateConfig({ textAlign: v }))}
              <div>
                {renderFieldLabel(wx.textTransform)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['none', 'uppercase', 'capitalize'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => updateConfig({ textTransform: tf })}
                      className={`flex-1 min-w-[82px] py-2 px-2.5 rounded-xl text-xs font-medium cursor-pointer ${
                        (cfg.textTransform || 'none') === tf
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {ux.textTransform[tf]}
                    </button>
                  ))}
                </div>
              </div>
              {renderSlider(wx.letterSpacing, cfg.letterSpacing ?? 0, -2, 16, 1, '', (v) =>
                updateConfig({ letterSpacing: v })
              )}
              {renderSlider(
                wx.autoShuffleMinutes,
                cfg.autoShuffleMinutes ?? 0,
                0,
                60,
                1,
                ux.autoplay.minutesUnit,
                (v) => updateConfig({ autoShuffleMinutes: v })
              )}
              {renderToggle(ti.allowEmoji, cfg.allowEmoji, (v) =>
                updateConfig({ allowEmoji: v })
              )}
              {renderColorInput(ti.accentColor, cfg.color || '#FFFFFF', (c) =>
                updateConfig({ color: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'viaje': {
        const cfg = instance.config as ViajeConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.unit)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['km', 'mi', 'au'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => updateConfig({ unit: u })}
                      className={`flex-1 min-w-[64px] py-2 px-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                        cfg.unit === u
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {u === 'au' ? 'AU' : u}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {renderFieldLabel(wx.layout)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['inline', 'stacked'] as const).map((lay) => (
                    <button
                      key={lay}
                      type="button"
                      onClick={() => updateConfig({ layout: lay })}
                      className={`flex-1 min-w-[90px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer ${
                        (cfg.layout || 'inline') === lay
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {ux.viajeLayouts[lay]}
                    </button>
                  ))}
                </div>
              </div>
              {renderSlider(
                ti.decimals,
                cfg.decimals ?? 1,
                0,
                cfg.unit === 'au' ? 7 : 3,
                1,
                '',
                (v) => updateConfig({ decimals: v })
              )}
              {renderSlider(ti.speedKmPerSec, cfg.speedKmPerSec ?? 250, 30, 600, 10, ' km/s', (v) =>
                updateConfig({ speedKmPerSec: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              <div>
                {renderFieldLabel(ti.customPrefix)}
                <input
                  type="text"
                  value={cfg.customPrefix || ''}
                  onChange={(e) => updateConfig({ customPrefix: e.target.value })}
                  placeholder={t.nativeLabels.viajePrefix}
                  className={INPUT_CLS}
                />
              </div>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#FFFFFF', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
              {renderToggle(wx.showSpeedHint, cfg.showSpeedHint ?? false, (v) =>
                updateConfig({ showSpeedHint: v })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'clock': {
        const cfg = instance.config as ClockConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(ti.use24Hour, cfg.use24Hour, (v) => updateConfig({ use24Hour: v }))}
              {renderToggle(ti.showSeconds, cfg.showSeconds, (v) =>
                updateConfig({ showSeconds: v })
              )}
              {renderToggle(ti.showDate, cfg.showDate, (v) => updateConfig({ showDate: v }))}
              {renderToggle(ti.showWeekday, cfg.showWeekday, (v) =>
                updateConfig({ showWeekday: v })
              )}
              {renderTimezoneSelect(cfg.timeZone || '', (tz) => updateConfig({ timeZone: tz }))}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderToggle(wx.showYear, cfg.showYear ?? false, (v) =>
                updateConfig({ showYear: v })
              )}
              {renderToggle(wx.dateOnTop, cfg.dateOnTop ?? false, (v) =>
                updateConfig({ dateOnTop: v })
              )}
              <div>
                {renderFieldLabel(wx.dateFormat)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['long', 'short', 'numeric'] as const).map((df) => (
                    <button
                      key={df}
                      type="button"
                      onClick={() => updateConfig({ dateFormat: df })}
                      className={`flex-1 min-w-[78px] py-2 px-2.5 rounded-xl text-xs font-medium cursor-pointer ${
                        (cfg.dateFormat || 'long') === df
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {ux.dateFormats[df]}
                    </button>
                  ))}
                </div>
              </div>
              {renderAlignChips(cfg.textAlign || 'center', (v) => updateConfig({ textAlign: v }))}
              {renderSlider(wx.letterSpacing, cfg.letterSpacing ?? 0, -4, 16, 1, '', (v) =>
                updateConfig({ letterSpacing: v })
              )}
              {renderSlider(wx.gap, cfg.gap ?? 10, 0, 40, 2, ' px', (v) =>
                updateConfig({ gap: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.color || '#FFFFFF', (c) =>
                updateConfig({ color: c })
              )}
              {renderColorInput(wx.dateColor, cfg.dateColor || cfg.color || '#FFFFFF', (c) =>
                updateConfig({ dateColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'search': {
        const cfg = instance.config as SearchConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.engine)}
                <select
                  value={cfg.engineId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    updateConfig({ engineId: nextId });
                    if (nextId === 'firefox' && isExtensionEnvironment()) {
                      void requestPermission('search');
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
              </div>
              {cfg.engineId === 'custom' && (
                <div>
                  {renderFieldLabel(ti.customSearchUrl)}
                  <input
                    type="url"
                    value={cfg.customUrl || ''}
                    onChange={(e) => updateConfig({ customUrl: e.target.value })}
                    placeholder="https://example.com/search?q=%s"
                    className={INPUT_CLS}
                  />
                </div>
              )}
              <div>
                {renderFieldLabel(wx.placeholder)}
                <input
                  type="text"
                  value={cfg.placeholder || ''}
                  onChange={(e) => updateConfig({ placeholder: e.target.value })}
                  placeholder={t.searchPlaceholder}
                  className={INPUT_CLS}
                />
              </div>
            </InspectorSection>

            <InspectorSection title={sec.behavior} defaultOpen={false}>
              {renderToggle(wx.showEngineSelector, cfg.showEngineSelector ?? true, (v) =>
                updateConfig({ showEngineSelector: v })
              )}
              {renderToggle(wx.showSearchIcon, cfg.showSearchIcon ?? true, (v) =>
                updateConfig({ showSearchIcon: v })
              )}
              {renderToggle(ti.openInNewTab, cfg.openInNewTab, (v) =>
                updateConfig({ openInNewTab: v })
              )}
              {renderToggle(wx.clearOnSubmit, cfg.clearOnSubmit ?? false, (v) =>
                updateConfig({ clearOnSubmit: v })
              )}
              {renderToggle(wx.autoFocus, cfg.autoFocus ?? false, (v) =>
                updateConfig({ autoFocus: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#5BCEFA', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'topSites': {
        const cfg = instance.config as TopSitesConfig;
        const addSite = (e: React.FormEvent) => {
          e.preventDefault();
          const url = newSiteUrl.trim();
          if (!url) return;
          const fullUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
          const title = newSiteTitle.trim() || url.replace(/^https?:\/\//, '').split('/')[0];
          onUpdateManualSites([
            ...manualSites,
            { id: `site-${Date.now()}`, title, url: fullUrl },
          ]);
          setNewSiteTitle('');
          setNewSiteUrl('');
        };

        const moveSite = (idx: number, dir: -1 | 1) => {
          const target = idx + dir;
          if (target < 0 || target >= manualSites.length) return;
          const next = [...manualSites];
          [next[idx], next[target]] = [next[target], next[idx]];
          onUpdateManualSites(next);
        };

        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.topSitesSource)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      updateConfig({ source: 'auto' });
                      if (isExtensionEnvironment()) {
                        void requestPermission('topSites').then((ok) => {
                          if (ok) onRefreshTopSites?.();
                        });
                      }
                    }}
                    className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium leading-tight text-center cursor-pointer ${
                      cfg.source === 'auto'
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'text-[var(--ui-text-muted)]'
                    }`}
                  >
                    {ti.topSitesAuto}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateConfig({ source: 'manual' })}
                    className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-medium leading-tight text-center cursor-pointer ${
                      cfg.source === 'manual'
                        ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                        : 'text-[var(--ui-text-muted)]'
                    }`}
                  >
                    {ti.topSitesManual}
                  </button>
                </div>
                <p className="text-[11px] text-[var(--ui-text-subtle)] mt-2 leading-relaxed">
                  {wx.firefoxFallbackNote}
                </p>
              </div>
              {renderSlider(ti.maxItems, cfg.maxItems || 6, 1, 20, 1, '', (v) =>
                updateConfig({ maxItems: v })
              )}
              {renderToggle(ti.openInNewTab, cfg.openInNewTab ?? false, (v) =>
                updateConfig({ openInNewTab: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              <div>
                {renderFieldLabel(ti.iconStyle)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['rounded', 'circle', 'square', 'squircle', 'none'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateConfig({ iconStyle: s })}
                      className={`flex-1 min-w-[74px] py-2 px-2.5 rounded-xl text-xs font-medium leading-tight text-center cursor-pointer ${
                        (cfg.iconStyle || 'rounded') === s
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {ux.iconStyles[s]}
                    </button>
                  ))}
                </div>
              </div>
              {renderSlider(wx.iconSize, cfg.iconSize ?? 44, 28, 84, 2, ' px', (v) =>
                updateConfig({ iconSize: v })
              )}
              {renderSlider(wx.itemWidth, cfg.itemWidth ?? 72, 48, 140, 2, ' px', (v) =>
                updateConfig({ itemWidth: v })
              )}
              {renderSlider(wx.gap, cfg.gap ?? 8, 2, 48, 2, ' px', (v) =>
                updateConfig({ gap: v })
              )}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--ui-text)]">{wx.columns}</span>
                  <span className="text-[var(--ui-primary)] font-semibold tabular-nums text-xs">
                    {(cfg.columns ?? 0) === 0 ? wx.columnsAuto : cfg.columns}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={cfg.columns ?? 0}
                  onChange={(e) => updateConfig({ columns: Number(e.target.value) })}
                  className="w-full m3-slider"
                />
              </div>
              {(cfg.iconStyle || 'rounded') !== 'none' && (
                <>
                  {renderColorInput(wx.tileBgColor, cfg.tileBgColor || '#ffffff', (c) =>
                    updateConfig({ tileBgColor: c })
                  )}
                  {renderSlider(wx.tileBgOpacity, cfg.tileBgOpacity ?? 10, 0, 100, 1, '%', (v) =>
                    updateConfig({ tileBgOpacity: v })
                  )}
                  {renderSlider(wx.tileBlur, cfg.tileBlur ?? 12, 0, 24, 1, ' px', (v) =>
                    updateConfig({ tileBlur: v })
                  )}
                  {renderToggle(wx.tileBorderEnabled, cfg.tileBorderEnabled ?? true, (v) =>
                    updateConfig({ tileBorderEnabled: v })
                  )}
                </>
              )}
              {renderToggle(wx.useMonogramOnly, cfg.useMonogramOnly ?? true, (v) =>
                updateConfig({ useMonogramOnly: v })
              )}
              {renderToggle(ti.showLabels, cfg.showLabels ?? true, (v) =>
                updateConfig({ showLabels: v })
              )}
              {(cfg.showLabels ?? true) && (
                <>
                  {renderColorInput(wx.labelColor, cfg.labelColor || '#ffffff', (c) =>
                    updateConfig({ labelColor: c })
                  )}
                  {renderSlider(wx.labelSize, cfg.labelSize ?? 11, 9, 20, 1, ' px', (v) =>
                    updateConfig({ labelSize: v })
                  )}
                </>
              )}
            </InspectorSection>

            <InspectorSection title={wx.manageSitesTitle} defaultOpen={false}>
              <div className="space-y-2">
                {manualSites.map((site, idx) => (
                  <div key={site.id} className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
                    <input
                      type="text"
                      value={site.title}
                      placeholder={ti.linkName}
                      onChange={(e) => {
                        const next = [...manualSites];
                        next[idx] = { ...site, title: e.target.value };
                        onUpdateManualSites(next);
                      }}
                      className="w-24 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-2.5 py-2 text-xs text-[var(--ui-text-strong)] outline-none"
                    />
                    <input
                      type="url"
                      value={site.url}
                      placeholder={ti.linkUrl}
                      onChange={(e) => {
                        const next = [...manualSites];
                        next[idx] = { ...site, url: e.target.value };
                        onUpdateManualSites(next);
                      }}
                      className="flex-1 min-w-0 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-2.5 py-2 text-xs text-[var(--ui-text-strong)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => moveSite(idx, -1)}
                      disabled={idx === 0}
                      title={wx.moveUp}
                      className="p-1.5 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSite(idx, 1)}
                      disabled={idx === manualSites.length - 1}
                      title={wx.moveDown}
                      className="p-1.5 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateManualSites(manualSites.filter((s) => s.id !== site.id))
                      }
                      title={t.delete}
                      className="p-1.5 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={addSite} className="space-y-2 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                  className="w-full py-2 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-xs font-medium text-[var(--ui-on-secondary-container)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.searchSites.addSite}</span>
                </button>
              </form>
            </InspectorSection>
          </div>
        );
      }

      case 'iframe': {
        const cfg = instance.config as IframeConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.customTitle)}
                <input
                  type="text"
                  value={cfg.title || ''}
                  onChange={(e) => updateConfig({ title: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                {renderFieldLabel(ti.iframeUrl)}
                <input
                  type="url"
                  value={cfg.url || ''}
                  onChange={(e) => updateConfig({ url: e.target.value })}
                  placeholder="https://…"
                  className={INPUT_CLS}
                />
                <p className="mt-1.5 text-xs text-[var(--ui-text-subtle)] leading-relaxed">
                  {ti.iframeHint}
                </p>
              </div>
            </InspectorSection>

            <InspectorSection title={sec.behavior} defaultOpen={false}>
              {renderToggle(wx.showHeader, cfg.showHeader ?? true, (v) =>
                updateConfig({ showHeader: v })
              )}
              {(cfg.showHeader ?? true) &&
                renderColorInput(wx.headerBgColor, cfg.headerBgColor || '#000000', (c) =>
                  updateConfig({ headerBgColor: c })
                )}
              {renderToggle(wx.allowFullscreen, cfg.allowFullscreen ?? true, (v) =>
                updateConfig({ allowFullscreen: v })
              )}
              {renderToggle(ti.iframeSandbox, cfg.sandboxStrict, (v) =>
                updateConfig({ sandboxStrict: v })
              )}
              {renderToggle(ti.iframeScroll, cfg.scrollEnabled, (v) =>
                updateConfig({ scrollEnabled: v })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'note': {
        const cfg = instance.config as NoteConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.noteTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              <div>
                {renderFieldLabel(ti.noteContent)}
                <textarea
                  rows={4}
                  value={cfg.content || ''}
                  onChange={(e) => updateConfig({ content: e.target.value })}
                  className={`${INPUT_CLS} resize-none`}
                />
                <p className="text-[11px] text-[var(--ui-text-subtle)] mt-1">
                  {getNextCycleCopy(appLanguage).note.markdownHint}
                </p>
              </div>
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              <div>
                {renderFieldLabel(wx.placeholder)}
                <input
                  type="text"
                  value={cfg.placeholder || ''}
                  onChange={(e) => updateConfig({ placeholder: e.target.value })}
                  placeholder={`${ti.noteContent}…`}
                  className={INPUT_CLS}
                />
              </div>
              {renderAlignChips(cfg.textAlign || 'left', (v) => updateConfig({ textAlign: v }))}
              {renderSlider(
                wx.lineHeight,
                cfg.lineHeight ?? 1.55,
                1.1,
                2.2,
                0.05,
                '',
                (v) => updateConfig({ lineHeight: v }),
                2
              )}
              {renderToggle(
                getNextCycleCopy(appLanguage).note.showWordCount,
                cfg.showWordCount ?? false,
                (v) => updateConfig({ showWordCount: v })
              )}
              {renderToggle(wx.readOnly, cfg.readOnly ?? false, (v) =>
                updateConfig({ readOnly: v })
              )}
              {renderColorInput(ti.accentColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'countdown': {
        const cfg = instance.config as CountdownConfig;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.customTitle)}
                <input
                  type="text"
                  value={cfg.title || ''}
                  onChange={(e) => updateConfig({ title: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  {renderFieldLabel(ti.targetDate)}
                  <input
                    type="date"
                    value={cfg.targetDate || ''}
                    onChange={(e) => updateConfig({ targetDate: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  {renderFieldLabel(ti.targetTime)}
                  <input
                    type="time"
                    step="1"
                    value={cfg.targetTime || '00:00:00'}
                    onChange={(e) => updateConfig({ targetTime: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              {renderTimezoneSelect(cfg.timeZone || '', (tz) => updateConfig({ timeZone: tz }))}
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              <div>
                {renderFieldLabel(wx.format)}
                <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['twoUnits', 'detailed'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => updateConfig({ format: fmt })}
                      className={`flex-1 min-w-[100px] py-2 px-3 rounded-xl text-xs font-medium cursor-pointer ${
                        (cfg.format || 'twoUnits') === fmt
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {ux.countdownFormats[fmt]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {renderFieldLabel(wx.doneText)}
                <input
                  type="text"
                  value={cfg.doneText || ''}
                  onChange={(e) => updateConfig({ doneText: e.target.value })}
                  placeholder={t.nativeLabels.countdownDone}
                  className={INPUT_CLS}
                />
              </div>
              {renderToggle(wx.showSublabel, cfg.showSublabel ?? true, (v) =>
                updateConfig({ showSublabel: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#5BCEFA', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.titleColor, cfg.titleColor || '#FFFFFF', (c) =>
                updateConfig({ titleColor: c })
              )}
              {renderColorInput(wx.labelColor, cfg.labelColor || '#FFFFFF', (c) =>
                updateConfig({ labelColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'quickLinks': {
        const cfg = instance.config as QuickLinksConfig;
        const items = cfg.items || [];
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              <div>
                {renderFieldLabel(ti.linksTitle)}
                <input
                  type="text"
                  value={cfg.title || ''}
                  onChange={(e) => updateConfig({ title: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="space-y-2">
                {items.map((item, idx) => {
                  const qlc = getNextCycleCopy(appLanguage).quickLinks;
                  return (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] space-y-1.5"
                    >
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
                        <input
                          type="text"
                          value={item.title}
                          placeholder={ti.linkName}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...item, title: e.target.value };
                            updateConfig({ items: next });
                          }}
                          className="w-28 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--ui-text-strong)] outline-none"
                        />
                        <input
                          type="url"
                          value={item.url}
                          placeholder={ti.linkUrl}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...item, url: e.target.value };
                            updateConfig({ items: next });
                          }}
                          className="flex-1 min-w-0 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--ui-text-strong)] outline-none"
                        />
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...items];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx - 1, 0, moved);
                              updateConfig({ items: next });
                            }}
                            title={qlc.moveUp}
                            className="p-1.5 rounded-lg text-[var(--ui-text-muted)] hover:bg-[var(--ui-hover)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => {
                              const next = [...items];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx + 1, 0, moved);
                              updateConfig({ items: next });
                            }}
                            title={qlc.moveDown}
                            className="p-1.5 rounded-lg text-[var(--ui-text-muted)] hover:bg-[var(--ui-hover)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateConfig({ items: items.filter((_, i) => i !== idx) })}
                            title={t.delete}
                            className="p-1.5 rounded-lg text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={item.group || ''}
                        placeholder={qlc.groupPlaceholder}
                        onChange={(e) => {
                          const next = [...items];
                          const val = e.target.value.slice(0, 40);
                          next[idx] = { ...item, group: val || undefined };
                          updateConfig({ items: next });
                        }}
                        className="w-full bg-[var(--ui-input)] border border-[var(--ui-border-subtle)] rounded-lg px-2.5 py-1 text-[11px] text-[var(--ui-text-muted)] placeholder:text-[var(--ui-text-subtle)] outline-none"
                      />
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    updateConfig({
                      items: [
                        ...items,
                        { id: `ql-${Date.now()}`, title: ux.defaultLinkName, url: 'https://' },
                      ],
                    })
                  }
                  className="w-full py-2.5 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-xs font-medium text-[var(--ui-on-secondary-container)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {ti.addLink}
                </button>

                <BookmarksImporter
                  appLanguage={appLanguage}
                  existingItems={items}
                  onImportItems={(additions) =>
                    updateConfig({ items: [...items, ...additions] })
                  }
                />
              </div>
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderSlider(ex.columns, cfg.columns || 2, 1, 4, 1, '', (v) =>
                updateConfig({ columns: v })
              )}
              {renderSlider(wx.gap, cfg.gap ?? 6, 2, 24, 1, ' px', (v) =>
                updateConfig({ gap: v })
              )}
              {renderSlider(wx.itemRadius, cfg.itemRadius ?? 10, 4, 28, 1, ' px', (v) =>
                updateConfig({ itemRadius: v })
              )}
              {renderToggle(ti.openInNewTab, cfg.openInNewTab ?? false, (v) =>
                updateConfig({ openInNewTab: v })
              )}
              {renderToggle(wx.showIcons, cfg.showIcons ?? false, (v) =>
                updateConfig({ showIcons: v })
              )}
              {renderToggle(wx.showArrow, cfg.showArrow ?? true, (v) =>
                updateConfig({ showArrow: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(wx.titleColor, cfg.titleColor || '#FFFFFF', (c) =>
                updateConfig({ titleColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
              {renderColorInput(wx.itemBgColor, cfg.itemBgColor || '#ffffff', (c) =>
                updateConfig({ itemBgColor: c })
              )}
              {renderSlider(wx.itemBgOpacity, cfg.itemBgOpacity ?? 8, 0, 100, 1, '%', (v) =>
                updateConfig({ itemBgOpacity: v })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'pomodoro': {
        const cfg = instance.config as PomodoroConfig;
        const pc = fc.pomodoro;
        const stats = cfg.stats || {
          sessions: 0,
          focusMinutes: 0,
          breaks: 0,
        };
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={t.widgets.types.pomodoro}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              {renderSlider(pc.workMinutes, cfg.workMinutes || 25, 5, 90, 1, ' min', (v) =>
                updateConfig({ workMinutes: v })
              )}
              {renderSlider(
                pc.shortBreakMinutes,
                cfg.shortBreakMinutes || 5,
                1,
                30,
                1,
                ' min',
                (v) => updateConfig({ shortBreakMinutes: v })
              )}
              {renderSlider(
                pc.longBreakMinutes,
                cfg.longBreakMinutes || 15,
                5,
                60,
                1,
                ' min',
                (v) => updateConfig({ longBreakMinutes: v })
              )}
              {renderSlider(
                pc.cyclesBeforeLong,
                cfg.cyclesBeforeLongBreak || 4,
                2,
                8,
                1,
                '',
                (v) => updateConfig({ cyclesBeforeLongBreak: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.behavior} defaultOpen={false}>
              {renderToggle(pc.autoStartBreak, Boolean(cfg.autoStartBreak), (v) =>
                updateConfig({ autoStartBreak: v })
              )}
              {renderToggle(pc.autoStartWork, Boolean(cfg.autoStartWork), (v) =>
                updateConfig({ autoStartWork: v })
              )}
              {renderToggle(pc.soundAlert, cfg.soundEnabled ?? true, (v) =>
                updateConfig({ soundEnabled: v })
              )}
              {renderToggle(pc.showStats, cfg.showStats ?? true, (v) =>
                updateConfig({ showStats: v })
              )}
              {/* Live statistics readout & reset */}
              <div className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-3 space-y-2.5">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-sm font-bold text-[var(--ui-text-strong)] tabular-nums">
                      {stats.sessions}
                    </div>
                    <div className="text-[10px] text-[var(--ui-text-subtle)]">{pc.sessions}</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[var(--ui-text-strong)] tabular-nums">
                      {stats.focusMinutes}
                    </div>
                    <div className="text-[10px] text-[var(--ui-text-subtle)]">{pc.focusMin}</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[var(--ui-text-strong)] tabular-nums">
                      {stats.breaks}
                    </div>
                    <div className="text-[10px] text-[var(--ui-text-subtle)]">{pc.breaks}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig({
                      stats: { sessions: 0, focusMinutes: 0, breaks: 0 },
                    })
                  }
                  className="w-full py-1.5 rounded-lg bg-[var(--ui-danger-bg)] text-[var(--ui-danger-text)] text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity"
                >
                  {pc.resetStats}
                </button>
              </div>
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#D58A78', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(pc.breakColor, cfg.breakColor || '#79C7C9', (c) =>
                updateConfig({ breakColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'timer': {
        const cfg = instance.config as TimerConfig;
        const tc = fc.timer;
        const totalSec = Math.max(1, cfg.durationSeconds || 300);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const setParts = (nh: number, nm: number, ns: number) => {
          const clamped = Math.max(
            1,
            Math.min(86400, Math.max(0, nh) * 3600 + Math.max(0, nm) * 60 + Math.max(0, ns))
          );
          updateConfig({ durationSeconds: clamped });
        };

        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={t.widgets.types.timer}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              <div>
                {renderFieldLabel(tc.modeLabel)}
                <div className="flex gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
                  {(['countdown', 'stopwatch'] as const).map((md) => (
                    <button
                      key={md}
                      type="button"
                      onClick={() => updateConfig({ mode: md })}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        (cfg.mode || 'countdown') === md
                          ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      {md === 'countdown' ? tc.countdown : tc.stopwatch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {renderFieldLabel(tc.defaultDuration)}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-[var(--ui-text-subtle)] block mb-1">
                      {tc.hours}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={h}
                      onChange={(e) => setParts(Number(e.target.value) || 0, m, s)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--ui-text-subtle)] block mb-1">
                      {tc.minutes}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={m}
                      onChange={(e) => setParts(h, Number(e.target.value) || 0, s)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--ui-text-subtle)] block mb-1">
                      {tc.seconds}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={s}
                      onChange={(e) => setParts(h, m, Number(e.target.value) || 0)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>
                </div>
              </div>
            </InspectorSection>

            <InspectorSection title={sec.behavior} defaultOpen={false}>
              {renderToggle(tc.alarmEnabled, cfg.alarmEnabled ?? true, (v) =>
                updateConfig({ alarmEnabled: v })
              )}
              {renderToggle(tc.alarmRepeat, cfg.alarmRepeat ?? true, (v) =>
                updateConfig({ alarmRepeat: v })
              )}
              {renderToggle(tc.showLaps, cfg.showLaps ?? true, (v) =>
                updateConfig({ showLaps: v })
              )}
              <button
                type="button"
                onClick={() => playChime('alarm')}
                className="w-full py-2 rounded-full bg-[var(--ui-secondary-container)] text-[var(--ui-on-secondary-container)] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{tc.testAlarm}</span>
              </button>
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#79C7C9', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'todo': {
        const cfg = instance.config as TodoConfig;
        const tdc = fc.todo;
        const items = cfg.items || [];
        const addTodoItem = (e: React.FormEvent) => {
          e.preventDefault();
          const clean = newTodoDraft.trim();
          if (!clean) return;
          updateConfig({
            items: [...items, { id: `td-${Date.now()}`, text: clean, done: false }],
          });
          setNewTodoDraft('');
        };

        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={t.widgets.types.todo}
                    className={INPUT_CLS}
                  />
                </div>
              )}

              <div className="space-y-2">
                {renderFieldLabel(tdc.itemsTitle)}
                <form onSubmit={addTodoItem} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTodoDraft}
                    onChange={(e) => setNewTodoDraft(e.target.value)}
                    placeholder={tdc.placeholder}
                    className={INPUT_CLS}
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[var(--ui-primary)] text-[var(--ui-on-primary)] text-xs font-semibold cursor-pointer shrink-0 hover:opacity-90"
                  >
                    {tdc.addBtn}
                  </button>
                </form>

                {items.length > 0 && (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto eifokladka-scroll">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig({
                              items: items.map((it) =>
                                it.id === item.id ? { ...it, done: !it.done } : it
                              ),
                            })
                          }
                          className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                              item.done
                                ? 'bg-[var(--ui-primary)] border-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                                : 'border-[var(--ui-border)]'
                            }`}
                          >
                            {item.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-xs truncate ${
                              item.done
                                ? 'line-through text-[var(--ui-text-subtle)]'
                                : 'text-[var(--ui-text-strong)]'
                            }`}
                          >
                            {item.text}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig({ items: items.filter((it) => it.id !== item.id) })
                          }
                          title={tdc.removeItem}
                          className="p-1 rounded-full text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </InspectorSection>

            <InspectorSection title={sec.display} defaultOpen={false}>
              {renderToggle(tdc.showProgress, cfg.showProgress ?? true, (v) =>
                updateConfig({ showProgress: v })
              )}
              {renderToggle(tdc.hideCompleted, Boolean(cfg.hideCompleted), (v) =>
                updateConfig({ hideCompleted: v })
              )}
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#79C7C9', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'water': {
        const cfg = instance.config as WaterConfig;
        const wc = fc.water;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={t.widgets.types.water}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              {renderSlider(wc.dailyGoal, cfg.goal || 8, 1, 30, 1, '', (v) =>
                updateConfig({ goal: v })
              )}
              {renderSlider(wc.glassSizeMl, cfg.glassMl || 250, 50, 1000, 25, ' ml', (v) =>
                updateConfig({ glassMl: v })
              )}
              {renderToggle(wc.showMl, cfg.showMl ?? true, (v) => updateConfig({ showMl: v }))}
              <button
                type="button"
                onClick={() => updateConfig({ count: 0, lastDate: getLocalDateKey() })}
                className="w-full py-2 rounded-full bg-[var(--ui-danger-bg)] text-[var(--ui-danger-text)] text-xs font-medium cursor-pointer hover:opacity-90"
              >
                {wc.resetToday}
              </button>
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#5BCEFA', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'ambientSounds': {
        const cfg = instance.config as AmbientSoundsConfig;
        const ac = fc.ambientSounds;
        const visible: AmbientSoundId[] =
          cfg.visibleSounds && cfg.visibleSounds.length > 0
            ? cfg.visibleSounds
            : ALL_AMBIENT_SOUNDS;

        const toggleVisibleSound = (soundId: AmbientSoundId) => {
          const exists = visible.includes(soundId);
          if (exists && visible.length <= 1) return;
          const next = exists
            ? visible.filter((id) => id !== soundId)
            : [...visible, soundId];
          updateConfig({ visibleSounds: next });
        };

        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={ac.defaultTitle}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              {renderSlider(
                ac.masterVolume,
                Math.round((cfg.masterVolume ?? 0.75) * 100),
                0,
                100,
                5,
                '%',
                (v) => updateConfig({ masterVolume: v / 100 })
              )}
              {renderToggle(ac.showPresets, cfg.showPresets ?? true, (v) =>
                updateConfig({ showPresets: v })
              )}
              {renderToggle(ac.compactMode, Boolean(cfg.compactMode), (v) =>
                updateConfig({ compactMode: v })
              )}
            </InspectorSection>

            <InspectorSection title={ac.visibleSounds} defaultOpen={false}>
              <div className="grid grid-cols-2 gap-2">
                {ALL_AMBIENT_SOUNDS.map((soundId) => {
                  const active = visible.includes(soundId);
                  return (
                    <button
                      key={soundId}
                      type="button"
                      onClick={() => toggleVisibleSound(soundId)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                          : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                      }`}
                    >
                      <span className="truncate">{ac.sounds[soundId]}</span>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#79C7C9', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }

      case 'calculator': {
        const cfg = instance.config as CalculatorConfig;
        const cc = fc.calculator;
        return (
          <div className="space-y-3">
            <InspectorSection title={sec.main} defaultOpen={true}>
              {renderToggle(wx.showTitle, cfg.showTitle ?? true, (v) =>
                updateConfig({ showTitle: v })
              )}
              {(cfg.showTitle ?? true) && (
                <div>
                  {renderFieldLabel(ti.customTitle)}
                  <input
                    type="text"
                    value={cfg.title || ''}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    placeholder={cc.defaultTitle}
                    className={INPUT_CLS}
                  />
                </div>
              )}
              {renderToggle(cc.showExpression, cfg.showExpression ?? true, (v) =>
                updateConfig({ showExpression: v })
              )}
              {renderToggle(cc.showCopyButton, cfg.showCopyButton ?? true, (v) =>
                updateConfig({ showCopyButton: v })
              )}
              {renderToggle(cc.compactMode, Boolean(cfg.compactMode), (v) =>
                updateConfig({ compactMode: v })
              )}
              {renderSlider(cc.maxDecimals, cfg.maxDecimals ?? 8, 2, 10, 1, '', (v) =>
                updateConfig({ maxDecimals: v })
              )}
              <p className="text-xs text-[var(--ui-text-subtle)] bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] rounded-xl p-3 leading-relaxed">
                {cc.formatHint}
              </p>
            </InspectorSection>

            <InspectorSection title={sec.colors} defaultOpen={false}>
              {renderColorInput(ti.accentColor, cfg.accentColor || '#79C7C9', (c) =>
                updateConfig({ accentColor: c })
              )}
              {renderColorInput(wx.textColor, cfg.textColor || '#FFFFFF', (c) =>
                updateConfig({ textColor: c })
              )}
            </InspectorSection>
          </div>
        );
      }
    }
  };

  const renderLanguageTab = () => {
    const isSaludo = instance.type === 'saludo';
    const options: (AppLanguage | SaludoLanguage)[] = isSaludo
      ? ['mix', ...LANGUAGES]
      : LANGUAGES;

    return (
      <div className="space-y-3">
        <InspectorSection title={ti.widgetLanguage} defaultOpen={true}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {options.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  const patch: Partial<WidgetInstance> = { language: code };
                  if (instance.type === 'euforia' && code !== 'mix') {
                    const cfg = instance.config as EuforiaConfig;
                    if (!cfg.customTitleEnabled) {
                      patch.config = {
                        ...cfg,
                        title: EUFORIA_LOCALIZED_TITLE[code as AppLanguage],
                      };
                    }
                  }
                  onUpdate(patch);
                }}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0 border ${
                  instance.language === code
                    ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                    : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                }`}
              >
                <span className="truncate">
                  {code === 'mix' ? ti.mixedOriginal : LANGUAGE_LABELS[code as AppLanguage]}
                </span>
                <span className="text-xs uppercase opacity-65 shrink-0">{code}</span>
              </button>
            ))}
          </div>
        </InspectorSection>

        {isSaludo && instance.language === 'mix' && (
          <InspectorSection title={fc.saludoMix.title} defaultOpen={true}>
            {renderSaludoMixPicker()}
          </InspectorSection>
        )}
      </div>
    );
  };

  const renderAppearanceTab = () => {
    const s = instance.surface;
    const modes: { id: SurfaceMode; label: string }[] = [
      { id: 'transparent', label: ux.surfaceModes.transparent },
      { id: 'solid', label: ux.surfaceModes.solid },
      { id: 'frosted', label: ux.surfaceModes.frosted },
    ];
    const elementWeightKeys = WIDGET_ELEMENT_WEIGHT_KEYS[instance.type] || [];

    const commitScaleDraft = (raw: string) => {
      const parsed = parseLocalizedNumber(raw, s.fontScale);
      const clamped = Math.max(0.5, Math.min(20, parsed));
      updateSurface({ fontScale: clamped });
      setScaleDraft(formatNumCompact(clamped, 2));
    };

    return (
      <div className="space-y-3">
        <InspectorSection title={sec.surface} defaultOpen={true}>
          <div>
            {renderFieldLabel(ti.surfaceMode)}
            <div className="flex flex-wrap gap-1.5 bg-[var(--ui-card-inner)] p-1.5 rounded-2xl border border-[var(--ui-border-subtle)]">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateSurface({ mode: m.id })}
                  className={`flex-1 min-w-[96px] py-2 px-3 rounded-xl text-xs font-medium leading-tight text-center transition-colors cursor-pointer ${
                    s.mode === m.id
                      ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                      : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {s.mode !== 'transparent' && (
            <>
              {renderColorInput(ti.surfaceColor, s.color, (c) => updateSurface({ color: c }))}
              {renderSlider(ti.surfaceOpacity, s.opacity, 0, 100, 1, '%', (v) =>
                updateSurface({ opacity: v })
              )}
            </>
          )}

          {s.mode === 'frosted' &&
            renderSlider(ti.surfaceBlur, s.blur, 0, 32, 1, ' px', (v) =>
              updateSurface({ blur: v })
            )}

          {renderToggle(ti.surfaceBorder, s.borderEnabled, (v) =>
            updateSurface({ borderEnabled: v })
          )}
          {s.borderEnabled &&
            renderSlider(ti.surfaceBorderOpacity, s.borderOpacity, 4, 60, 1, '%', (v) =>
              updateSurface({ borderOpacity: v })
            )}

          {renderSlider(ti.surfaceRadius, s.radius, 0, 36, 1, ' px', (v) =>
            updateSurface({ radius: v })
          )}
          {renderSlider(ti.surfacePadding, s.padding, 0, 36, 2, ' px', (v) =>
            updateSurface({ padding: v })
          )}
        </InspectorSection>

        <InspectorSection title={sec.typography} defaultOpen={false}>
          <div>
            {renderFieldLabel(ti.fontFamily)}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSurface({ fontFamily: 'default' })}
                className={`text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer min-w-0 border ${
                  (s.fontFamily || 'default') === 'default'
                    ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                    : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                }`}
              >
                <div className="text-xs font-medium leading-tight truncate">
                  {ex.extensionDefaultFont}
                </div>
                <div
                  className="text-[11px] opacity-70 mt-1 truncate"
                  style={{
                    fontFamily: resolveFontFamily('default', globalFont, customFontMixes, customFonts),
                  }}
                >
                  Abc · Привет · 1.234,5
                </div>
              </button>

              {BUILTIN_FONT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSurface({ fontFamily: opt.id })}
                  className={`text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer min-w-0 border ${
                    (s.fontFamily || 'default') === opt.id
                      ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                      : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                  }`}
                >
                  <div className="text-xs font-medium leading-tight truncate">
                    {fontDisplayName(opt.id, opt.label)}
                  </div>
                  <div
                    className="text-[11px] opacity-70 mt-1 truncate"
                    style={{
                      fontFamily: resolveFontFamily(opt.id, globalFont, customFontMixes, customFonts),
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
                    onClick={() => updateSurface({ fontFamily: id })}
                    className={`text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer min-w-0 border ${
                      s.fontFamily === id
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <div className="text-xs font-medium leading-tight truncate">{uf.name}</div>
                    <div
                      className="text-[11px] opacity-70 mt-1 truncate"
                      style={{
                        fontFamily: resolveFontFamily(id, globalFont, customFontMixes, customFonts),
                      }}
                    >
                      Abc · Привет · 1.234,5
                    </div>
                  </button>
                );
              })}

              {customFontMixes.map((mix) => {
                const id = `custom:${mix.id}` as WidgetFontFamily;
                return (
                  <button
                    key={mix.id}
                    type="button"
                    onClick={() => updateSurface({ fontFamily: id })}
                    className={`text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer min-w-0 border ${
                      s.fontFamily === id
                        ? 'bg-[var(--ui-primary-container)] border-[var(--ui-primary)] text-[var(--ui-on-primary-container)]'
                        : 'bg-[var(--ui-card-inner)] border-[var(--ui-border-subtle)] text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                    }`}
                  >
                    <div className="text-xs font-medium leading-tight truncate">{mix.name}</div>
                    <div
                      className="text-[11px] opacity-70 mt-1 truncate"
                      style={{
                        fontFamily: resolveFontFamily(id, globalFont, customFontMixes, customFonts),
                      }}
                    >
                      Abc · Привет · 1.234,5
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--ui-border-subtle)] space-y-2">
            <div className="text-xs font-medium text-[var(--ui-text-muted)]">{ex.fontWeight}</div>
            {renderWeightChips(s.fontWeight, (w) => updateSurface({ fontWeight: w }))}
          </div>

          {elementWeightKeys.length > 0 && (
            <div className="pt-2 border-t border-[var(--ui-border-subtle)] space-y-2.5">
              <div className="text-xs font-medium text-[var(--ui-text-muted)]">
                {ex.elementWeights}
              </div>
              <div className="space-y-2">
                {elementWeightKeys.map((key) => (
                  <div
                    key={key}
                    className="rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-[var(--ui-text-strong)]">
                      {ex.elements[key] || key}
                    </span>
                    {renderWeightChips(s.elementWeights?.[key], (w) => updateElementWeight(key, w))}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[var(--ui-border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[var(--ui-text)]">{ti.fontScale}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={scaleDraft}
                  onFocus={() => setScaleFocused(true)}
                  onChange={(e) => setScaleDraft(e.target.value)}
                  onBlur={() => {
                    setScaleFocused(false);
                    commitScaleDraft(scaleDraft);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      commitScaleDraft(scaleDraft);
                      (e.target as HTMLInputElement).blur();
                    }
                  }}
                  className="w-20 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-2.5 py-1.5 text-sm text-right font-semibold text-[var(--ui-primary)] outline-none focus:border-[var(--ui-primary)] tabular-nums"
                />
                <span className="text-sm text-[var(--ui-text-subtle)]">×</span>
              </div>
            </div>
            <input
              type="range"
              min={0.5}
              max={20}
              step={0.05}
              value={s.fontScale}
              onChange={(e) => {
                const v = Number(e.target.value);
                updateSurface({ fontScale: v });
                setScaleDraft(formatNumCompact(v, 2));
              }}
              className="w-full m3-slider"
            />
            <div className="flex flex-wrap gap-1.5">
              {SCALE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    updateSurface({ fontScale: preset });
                    setScaleDraft(formatNumCompact(preset, 2));
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                    Math.abs(s.fontScale - preset) < 0.02
                      ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                      : 'bg-[var(--ui-card-inner)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                  }`}
                >
                  {formatScale(preset)}
                </button>
              ))}
            </div>
          </div>

          {renderToggle(ti.textShadow, s.textShadow, (v) => updateSurface({ textShadow: v }))}
        </InspectorSection>
      </div>
    );
  };

  const renderEuforiaLayoutTab = () => {
    const cfg = instance.config as EuforiaConfig;
    const elements = {
      ...DEFAULT_EUFORIA_ELEMENTS,
      ...(cfg.elements || {}),
    };

    const updateElement = (
      key: EuforiaElementKey,
      patch: Partial<{ visible: boolean; position: ZonePosition }>
    ) => {
      updateConfig({
        elements: {
          ...elements,
          [key]: { ...elements[key], ...patch },
        },
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => updateConfig({ elements: { ...DEFAULT_EUFORIA_ELEMENTS } })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-secondary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {ti.resetElements}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {EUFORIA_KEYS.map((key) => {
            const el = elements[key];
            return (
              <div
                key={key}
                className="rounded-2xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--ui-text-strong)] truncate">
                    {ti.euforiaElements[key]}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={el.visible}
                    onClick={() => updateElement(key, { visible: !el.visible })}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer flex items-center px-0.5 ${
                      el.visible ? 'bg-[var(--ui-primary)]' : 'bg-[var(--ui-track)]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full transition-transform ${
                        el.visible
                          ? 'translate-x-5 bg-[var(--ui-on-primary)]'
                          : 'translate-x-0 bg-[var(--ui-text-subtle)]'
                      }`}
                    />
                  </button>
                </div>

                <div
                  className={`grid grid-cols-3 gap-1.5 bg-[var(--ui-card-inner)] p-2 rounded-xl transition-opacity ${
                    el.visible ? 'opacity-100' : 'opacity-40 pointer-events-none'
                  }`}
                >
                  {ZONE_GRID.map((zone) => {
                    const active = el.position === zone;
                    return (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => updateElement(key, { position: zone })}
                        title={zone}
                        aria-label={`${ti.euforiaElements[key]} — ${zone}`}
                        className={`h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)]'
                            : 'bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] text-[var(--ui-text-subtle)]'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            active ? 'bg-[var(--ui-on-primary)]' : 'bg-[var(--ui-text-subtle)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const tabs: { id: 'content' | 'language' | 'appearance' | 'layout'; label: string }[] = [
    { id: 'content', label: ti.tabContent },
    { id: 'language', label: ti.tabLanguage },
    { id: 'appearance', label: ti.tabAppearance },
    ...(isEuforia ? [{ id: 'layout' as const, label: ti.tabLayout }] : []),
  ];

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Single clean header: ONE Back button on left, ONE Close button on right */}
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--ui-border-subtle)] shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer shrink-0"
            aria-label={ux.back}
            title={ux.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--ui-text-strong)] truncate">
              {t.widgets.types[instance.type]}
            </h2>
            <p className="text-xs text-[var(--ui-text-muted)] truncate">{ti.title}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer shrink-0"
          aria-label={t.close}
          title={t.close}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 sm:px-6 py-3 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5 bg-[var(--ui-rail)] border border-[var(--ui-border-subtle)] p-1.5 rounded-2xl">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 min-w-[90px] py-2 px-3 rounded-xl text-sm font-medium leading-tight text-center transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                  : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto eifokladka-scroll px-5 sm:px-6 pb-8 min-w-0">
        {tab === 'content' && renderContentTab()}
        {tab === 'language' && renderLanguageTab()}
        {tab === 'appearance' && renderAppearanceTab()}
        {tab === 'layout' && isEuforia && renderEuforiaLayoutTab()}
      </div>
    </div>
  );
};
