import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, HelpCircle, Plus, Trash2 } from 'lucide-react';
import {
  AppLanguage,
  BuiltinFontId,
  CustomFontMix,
  CustomUserFont,
  FontMixLayer,
} from '../../types/app';
import {
  BUILTIN_FONT_OPTIONS,
  resolveFontFamily,
  UNICODE_RANGE_PRESETS,
} from '../../utils/fonts';
import { UI_EXTRA } from '../../i18n/uiLabels';
import { FEATURE_COPY } from '../../i18n/features';

interface FontMixManagerProps {
  language: AppLanguage;
  mixes: CustomFontMix[];
  customFonts?: CustomUserFont[];
  onChange: (next: CustomFontMix[]) => void;
}

const LABELS: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    newMix: string;
    mixName: string;
    addLayer: string;
    unicodePlaceholder: string;
    sample: string;
    empty: string;
    unicodeGuideTitle: string;
    symblLinkLabel: string;
    userFontsGroup: string;
  }
> = {
  es: {
    title: 'Mezclas de fuentes personalizadas',
    subtitle: 'Combina varias tipografías asignando qué caracteres dibuja cada una.',
    newMix: 'Nueva mezcla',
    mixName: 'Nombre de la mezcla',
    addLayer: 'Añadir capa',
    unicodePlaceholder: 'Vacío = todos los caracteres',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'Aún no has creado mezclas personalizadas.',
    unicodeGuideTitle: 'Rangos Unicode frecuentes',
    symblLinkLabel: 'Abrir tabla Unicode en symbl.cc',
    userFontsGroup: 'Tus fuentes',
  },
  en: {
    title: 'Custom font mixes',
    subtitle: 'Combine multiple typefaces by assigning which characters each layer renders.',
    newMix: 'New mix',
    mixName: 'Mix name',
    addLayer: 'Add layer',
    unicodePlaceholder: 'Empty = all characters',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'You have not created any custom mixes yet.',
    unicodeGuideTitle: 'Common Unicode ranges',
    symblLinkLabel: 'Open Unicode table on symbl.cc',
    userFontsGroup: 'Your fonts',
  },
  ru: {
    title: 'Пользовательские миксы шрифтов',
    subtitle: 'Комбинируйте несколько шрифтов, задавая, какие символы рисует каждый слой.',
    newMix: 'Новый микс',
    mixName: 'Название микса',
    addLayer: 'Добавить слой',
    unicodePlaceholder: 'Пусто = все символы',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'Вы ещё не создали пользовательских миксов.',
    unicodeGuideTitle: 'Частые диапазоны Unicode',
    symblLinkLabel: 'Открыть таблицу Unicode на symbl.cc',
    userFontsGroup: 'Ваши шрифты',
  },
  pl: {
    title: 'Własne mieszanki czcionek',
    subtitle: 'Łącz kroje pisma, przypisując każdej warstwie wybrane grupy znaków.',
    newMix: 'Nowa mieszanka',
    mixName: 'Nazwa mieszanki',
    addLayer: 'Dodaj warstwę',
    unicodePlaceholder: 'Puste = wszystkie znaki',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'Nie utworzono jeszcze żadnych mieszanek.',
    unicodeGuideTitle: 'Najczęstsze zakresy Unicode',
    symblLinkLabel: 'Otwórz tabelę Unicode na symbl.cc',
    userFontsGroup: 'Twoje czcionki',
  },
  de: {
    title: 'Eigene Schriftmischungen',
    subtitle: 'Kombiniere mehrere Schriften, indem du jeder Ebene bestimmte Zeichen zuweist.',
    newMix: 'Neue Mischung',
    mixName: 'Name der Mischung',
    addLayer: 'Ebene hinzufügen',
    unicodePlaceholder: 'Leer = alle Zeichen',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'Noch keine eigenen Mischungen erstellt.',
    unicodeGuideTitle: 'Häufige Unicode-Bereiche',
    symblLinkLabel: 'Unicode-Tabelle auf symbl.cc öffnen',
    userFontsGroup: 'Eigene Schriften',
  },
  pt: {
    title: 'Misturas de fontes personalizadas',
    subtitle: 'Combine várias tipografias definindo quais caracteres cada camada desenha.',
    newMix: 'Nova mistura',
    mixName: 'Nome da mistura',
    addLayer: 'Adicionar camada',
    unicodePlaceholder: 'Vazio = todos os caracteres',
    sample: 'AaBbZz · Привет · 0123456789 · 1.234,56%',
    empty: 'Você ainda não criou misturas personalizadas.',
    unicodeGuideTitle: 'Intervalos Unicode frequentes',
    symblLinkLabel: 'Abrir tabela Unicode no symbl.cc',
    userFontsGroup: 'Suas fontes',
  },
};

export const FontMixManager: React.FC<FontMixManagerProps> = ({
  language,
  mixes,
  customFonts = [],
  onChange,
}) => {
  const L = LABELS[language];
  const guide = FEATURE_COPY[language].fontMixGuide;
  const symblUrl = `https://symbl.cc/${language}/unicode-table/`;
  const [guideOpen, setGuideOpen] = useState(true);
  const [rangesOpen, setRangesOpen] = useState(false);

  const addMix = () => {
    const id = `m${Date.now()}`;
    const newMix: CustomFontMix = {
      id,
      name: `Mix ${mixes.length + 1}`,
      layers: [
        {
          id: `l1_${Date.now()}`,
          font: 'kalam',
          unicodeRange: 'U+0030-0039, U+002C, U+002E, U+0025, U+003A',
        },
        {
          id: `l2_${Date.now()}`,
          font: 'comfortaa',
          unicodeRange: 'U+0400-04FF',
        },
        {
          id: `l3_${Date.now()}`,
          font: 'montserrat',
          unicodeRange: '',
        },
      ],
    };
    onChange([...mixes, newMix]);
  };

  const updateMix = (id: string, patch: Partial<CustomFontMix>) => {
    onChange(mixes.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeMix = (id: string) => {
    onChange(mixes.filter((m) => m.id !== id));
  };

  const updateLayer = (mixId: string, layerId: string, patch: Partial<FontMixLayer>) => {
    const mix = mixes.find((m) => m.id === mixId);
    if (!mix) return;
    updateMix(mixId, {
      layers: mix.layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)),
    });
  };

  const addLayer = (mixId: string) => {
    const mix = mixes.find((m) => m.id === mixId);
    if (!mix) return;
    updateMix(mixId, {
      layers: [
        ...mix.layers,
        { id: `l_${Date.now()}`, font: 'montserrat', unicodeRange: '' },
      ],
    });
  };

  const removeLayer = (mixId: string, layerId: string) => {
    const mix = mixes.find((m) => m.id === mixId);
    if (!mix || mix.layers.length <= 1) return;
    updateMix(mixId, { layers: mix.layers.filter((l) => l.id !== layerId) });
  };

  return (
    <div className="space-y-4 pt-3 border-t border-[var(--ui-border-subtle)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-[var(--ui-text-strong)]">{L.title}</h4>
          <p className="text-xs text-[var(--ui-text-muted)] mt-0.5">{L.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={addMix}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-xs font-medium text-[var(--ui-on-secondary-container)] cursor-pointer shrink-0 transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{L.newMix}</span>
        </button>
      </div>

      {/* Clear, plain-language explanation of Font Mixes & Unicode ranges */}
      <div className="rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] overflow-hidden">
        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer hover:bg-[var(--ui-hover)] transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ui-text-strong)]">
            <HelpCircle className="w-3.5 h-3.5 text-[var(--ui-secondary)] shrink-0" />
            <span>{guide.howTitle}</span>
          </span>
          {guideOpen ? (
            <ChevronDown className="w-4 h-4 text-[var(--ui-text-subtle)] shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[var(--ui-text-subtle)] shrink-0" />
          )}
        </button>
        {guideOpen && (
          <div className="px-4 pb-4 pt-1 space-y-3 text-xs leading-relaxed border-t border-[var(--ui-border-subtle)]">
            <p className="text-[var(--ui-text-muted)]">{guide.howBody}</p>
            <div className="space-y-1">
              <div className="font-semibold text-[var(--ui-text-strong)]">{guide.unicodeTitle}</div>
              <p className="text-[var(--ui-text-muted)]">{guide.unicodeBody}</p>
            </div>
            <div className="rounded-xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] p-3 space-y-1">
              <div className="text-[11px] font-semibold text-[var(--ui-secondary)]">
                {guide.exampleLabel}
              </div>
              <p className="text-[11px] text-[var(--ui-text)]">{guide.exampleText}</p>
              <p className="text-[11px] text-[var(--ui-text-subtle)] pt-1">
                {guide.layerOrderHint}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Symbl.cc Unicode reference table */}
      <div className="rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setRangesOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ui-text)] hover:text-[var(--ui-text-strong)] cursor-pointer"
          >
            {rangesOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-[var(--ui-text-subtle)]" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-[var(--ui-text-subtle)]" />
            )}
            <span>{L.unicodeGuideTitle}</span>
          </button>
          <a
            href={symblUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ui-secondary-container)] hover:opacity-90 text-[11px] font-medium text-[var(--ui-on-secondary-container)] transition-opacity"
          >
            <ExternalLink className="w-3 h-3 shrink-0" />
            <span>{L.symblLinkLabel}</span>
          </a>
        </div>
        {rangesOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 px-4 pb-3.5 pt-1 border-t border-[var(--ui-border-subtle)]">
            {UNICODE_RANGE_PRESETS.filter((p) => p.range).map((preset) => (
              <div
                key={preset.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] px-2.5 py-1.5 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="text-[var(--ui-text-strong)] font-medium truncate">
                    {preset.label[language]}{' '}
                    <span className="text-[var(--ui-text-subtle)] font-normal">
                      ({preset.sample})
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-[var(--ui-secondary)] truncate">
                    {preset.range}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {mixes.length === 0 ? (
        <p className="text-xs text-[var(--ui-text-muted)] bg-[var(--ui-card-inner)] rounded-2xl p-3.5 border border-[var(--ui-border-subtle)]">
          {L.empty}
        </p>
      ) : (
        <div className="space-y-3">
          {mixes.map((mix) => (
            <div
              key={mix.id}
              className="rounded-2xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={mix.name}
                  placeholder={L.mixName}
                  onChange={(e) => updateMix(mix.id, { name: e.target.value })}
                  className="flex-1 min-w-0 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-xl px-3 py-1.5 text-sm font-medium text-[var(--ui-text-strong)] outline-none focus:border-[var(--ui-primary)]"
                />
                <button
                  type="button"
                  onClick={() => removeMix(mix.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {mix.layers.map((layer) => (
                  <div
                    key={layer.id}
                    className="rounded-xl bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] p-3 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <select
                        value={layer.font}
                        onChange={(e) =>
                          updateLayer(mix.id, layer.id, {
                            font: e.target.value as BuiltinFontId | `userfont:${string}`,
                          })
                        }
                        className="flex-1 min-w-0 bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--ui-text-strong)] outline-none focus:border-[var(--ui-primary)]"
                      >
                        {BUILTIN_FONT_OPTIONS.map((opt) => (
                          <option
                            key={opt.id}
                            value={opt.id}
                            className="bg-[var(--ui-shell)] text-[var(--ui-text-strong)]"
                          >
                            {opt.id === 'mono'
                              ? UI_EXTRA[language].fontNames.mono
                              : opt.id === 'system'
                              ? UI_EXTRA[language].fontNames.system
                              : opt.label}
                          </option>
                        ))}
                        {customFonts.length > 0 && (
                          <optgroup label={L.userFontsGroup}>
                            {customFonts.map((uf) => (
                              <option
                                key={uf.id}
                                value={`userfont:${uf.id}`}
                                className="bg-[var(--ui-shell)] text-[var(--ui-text-strong)]"
                              >
                                {uf.name}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeLayer(mix.id, layer.id)}
                        disabled={mix.layers.length <= 1}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-danger-text)] hover:bg-[var(--ui-danger-bg)] cursor-pointer disabled:opacity-30 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={layer.unicodeRange}
                      onChange={(e) =>
                        updateLayer(mix.id, layer.id, { unicodeRange: e.target.value })
                      }
                      placeholder={L.unicodePlaceholder}
                      className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-[var(--ui-text-strong)] outline-none focus:border-[var(--ui-primary)]"
                    />
                    <div className="flex flex-wrap gap-1">
                      {UNICODE_RANGE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            updateLayer(mix.id, layer.id, { unicodeRange: preset.range })
                          }
                          className={`px-2 py-0.5 rounded-full text-[10px] transition-colors cursor-pointer ${
                            layer.unicodeRange.trim() === preset.range
                              ? 'bg-[var(--ui-primary)] text-[var(--ui-on-primary)] font-semibold'
                              : 'bg-[var(--ui-input)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)]'
                          }`}
                        >
                          {preset.label[language]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => addLayer(mix.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs text-[var(--ui-secondary)] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{L.addLayer}</span>
                </button>
                <div
                  className="text-xs text-[var(--ui-text-strong)] px-3 py-1.5 rounded-xl bg-[var(--ui-input)] border border-[var(--ui-border-subtle)] truncate max-w-full"
                  style={{
                    fontFamily: resolveFontFamily(`custom:${mix.id}`, 'default', mixes, customFonts),
                  }}
                >
                  {L.sample}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
