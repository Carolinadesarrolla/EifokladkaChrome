import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { AppLanguage, SearchConfig, WidgetInstance } from '../../../types/app';
import { getWikipediaSearchUrl, SEARCH_ENGINES } from '../../../data/defaults';
import { TRANSLATIONS } from '../../../i18n/translations';
import { UI_EXTRA } from '../../../i18n/uiLabels';
import {
  FirefoxSearchEngine,
  loadFirefoxSearchEngines,
  openUrlInTab,
  runFirefoxSearch,
  safeUrl,
} from '../../../utils/storage';
import { hexToRgba } from '../shared/WidgetEngine';

interface SearchWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  defaultEngineId: string;
  defaultCustomUrl: string;
  onChangeEngine: (engineId: string) => void;
  onDropdownOpenChange?: (open: boolean) => void;
}

export const SearchWidget: React.FC<SearchWidgetProps> = React.memo(({
  instance,
  appLanguage,
  defaultEngineId,
  defaultCustomUrl,
  onChangeEngine,
  onDropdownOpenChange,
}) => {
  const cfg = instance.config as SearchConfig;
  const t = TRANSLATIONS[appLanguage];
  const ex = UI_EXTRA[appLanguage];
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [ffEngines, setFfEngines] = useState<FirefoxSearchEngine[] | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    loadFirefoxSearchEngines().then((res) => {
      if (active) setFfEngines(res);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    let active = true;
    loadFirefoxSearchEngines().then((res) => {
      if (active) setFfEngines(res);
    });
    return () => {
      active = false;
    };
  }, [menuOpen]);

  const activeEngineId = cfg.engineId || defaultEngineId;
  const isFfEngine = activeEngineId.startsWith('ff:');
  const activeFfEngineName = isFfEngine ? activeEngineId.slice(3) : '';
  const engine = SEARCH_ENGINES.find((e) => e.id === activeEngineId) || SEARCH_ENGINES[0];
  const engineDisplayName = (id: string, fallback: string) =>
    id === 'custom' ? ex.customEngine : fallback;
  const activeLabel = isFfEngine
    ? activeFfEngineName
    : engineDisplayName(engine.id, engine.name);

  const setOpen = (next: boolean) => {
    setMenuOpen(next);
    onDropdownOpenChange?.(next);
  };

  useEffect(() => {
    if (cfg.autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [cfg.autoFocus]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const looksLikeUrl =
      /^https?:\/\//i.test(trimmed) ||
      (/^[^\s]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(trimmed) && !trimmed.includes(' '));

    if (cfg.clearOnSubmit) setQuery('');

    if (looksLikeUrl) {
      const target = safeUrl(trimmed);
      if (target) {
        await openUrlInTab(target, Boolean(cfg.openInNewTab));
      }
      return;
    }

    if (isFfEngine && activeFfEngineName) {
      const handled = await runFirefoxSearch(
        trimmed,
        activeFfEngineName,
        Boolean(cfg.openInNewTab)
      );
      if (handled) return;
    }

    let template = '';
    if (engine.id === 'custom') {
      template = (cfg.customUrl || defaultCustomUrl || 'https://duckduckgo.com/?q=%s').trim();
    } else if (engine.id === 'wikipedia') {
      template = getWikipediaSearchUrl(appLanguage);
    } else {
      template = engine.searchUrl;
    }

    const encoded = encodeURIComponent(trimmed);
    const rawTarget = template.includes('%s')
      ? template.replace('%s', encoded)
      : `${template}${encoded}`;
    const safeTarget = safeUrl(rawTarget);
    if (!safeTarget) {
      await openUrlInTab(`https://duckduckgo.com/?q=${encoded}`, Boolean(cfg.openInNewTab));
      return;
    }
    await openUrlInTab(safeTarget, Boolean(cfg.openInNewTab));
  };

  const showEngineSelector = cfg.showEngineSelector ?? true;
  const showSearchIcon = cfg.showSearchIcon ?? true;
  const textColor = cfg.textColor || '#FFFFFF';

  return (
    <div ref={rootRef} className="w-full h-full flex items-center relative px-3 gap-2">
      {/* Engine Selector */}
      {showEngineSelector && (
        <>
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(!menuOpen);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              style={{ color: textColor }}
            >
              <span>{activeLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-2.5 w-48 max-h-72 overflow-y-auto eifokladka-scroll rounded-2xl border border-white/14 bg-[#171b24]/96 backdrop-blur-2xl p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] z-[999]"
                style={{ fontSize: '13px' }}
              >
                {ffEngines && ffEngines.length > 0 && (
                  <>
                    {ffEngines.map((eng) => {
                      const id = `ff:${eng.name}`;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            onChangeEngine(id);
                            setOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            id === activeEngineId
                              ? 'text-[#cde8ff] bg-[#1d4a6b]/70 font-semibold'
                              : 'text-white/80 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate">{eng.name}</span>
                        </button>
                      );
                    })}
                    <div className="my-1 border-t border-white/10" />
                  </>
                )}
                {SEARCH_ENGINES.filter(
                  (eng) => eng.id !== 'custom' || cfg.customUrl || defaultCustomUrl
                ).map((eng) => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      onChangeEngine(eng.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      eng.id === activeEngineId
                        ? 'text-[#cde8ff] bg-[#1d4a6b]/70 font-semibold'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>{engineDisplayName(eng.id, eng.name)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="w-px h-5 bg-white/15 shrink-0" aria-hidden="true" />
        </>
      )}

      {/* Search Input */}
      <form onSubmit={handleSubmit} className="flex-1 flex items-center min-w-0 gap-2">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(false)}
          placeholder={cfg.placeholder || t.searchPlaceholder}
          className="w-full bg-transparent placeholder:opacity-55 text-[0.95em] font-medium outline-none min-w-0"
          style={{ color: textColor }}
        />
        {showSearchIcon && (
          <button
            type="submit"
            aria-label={ex.search}
            className="p-2 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            style={{
              color: textColor,
              backgroundColor: query.trim()
                ? hexToRgba(cfg.accentColor || '#5BCEFA', 25)
                : 'transparent',
            }}
          >
            <Search className="w-4 h-4" />
          </button>
        )}
      </form>
    </div>
  );
});
