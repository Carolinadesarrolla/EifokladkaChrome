import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  Maximize2,
  Moon,
  Pencil,
  Redo2,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import { AppSettings, SettingsTheme } from '../../types/app';
import { TRANSLATIONS } from '../../i18n/translations';
import { getNextCycleCopy } from '../../i18n/nextCycleCopy';
import type { SettingsTab } from '../settings/SettingsDrawer';

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  keywords: string[];
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  settings: AppSettings;
  isEditing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  canGoPrevWallpaper: boolean;
  onClose: () => void;
  onToggleEditing: () => void;
  onOpenSettingsTab: (tab: SettingsTab) => void;
  onInspectWidget: (id: string) => void;
  onSwitchLayout: (id: string) => void;
  onToggleTheme: () => void;
  onToggleResponsive: () => void;
  onNextWallpaper: () => void;
  onPrevWallpaper: () => void;
  onToggleLockWallpaper: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  settings,
  isEditing,
  canUndo,
  canRedo,
  canGoPrevWallpaper,
  onClose,
  onToggleEditing,
  onOpenSettingsTab,
  onInspectWidget,
  onSwitchLayout,
  onToggleTheme,
  onToggleResponsive,
  onNextWallpaper,
  onPrevWallpaper,
  onToggleLockWallpaper,
  onUndo,
  onRedo,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const lang = settings.language;
  const t = TRANSLATIONS[lang];
  const cp = getNextCycleCopy(lang).commandPalette;
  const theme: SettingsTheme = settings.settingsTheme === 'light' ? 'light' : 'dark';

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      const id = window.requestAnimationFrame(() => inputRef.current?.focus());
      return () => window.cancelAnimationFrame(id);
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: 'toggle-edit',
        label: isEditing ? cp.actions.exitEdit : cp.actions.toggleEdit,
        group: cp.groups.quick,
        keywords: ['edit', 'editar', 'lienzo', 'canvas', 'layout', 'mover', 'widgets'],
        icon: <Pencil className="w-4 h-4" />,
        run: onToggleEditing,
      },
      {
        id: 'open-settings',
        label: cp.actions.openSettings,
        group: cp.groups.quick,
        keywords: ['settings', 'ajustes', 'config', 'preferencias'],
        shortcut: 'Ctrl+,',
        icon: <Settings className="w-4 h-4" />,
        run: () => onOpenSettingsTab('general'),
      },
      {
        id: 'toggle-responsive',
        label: cp.actions.toggleResponsive,
        group: cp.groups.quick,
        keywords: ['adaptable', 'adaptive', 'fixed', 'fijo', 'pantalla', 'responsive', 'monitor'],
        icon: <Maximize2 className="w-4 h-4" />,
        run: onToggleResponsive,
      },
      {
        id: 'toggle-theme',
        label: cp.actions.toggleTheme,
        group: cp.groups.quick,
        keywords: ['tema', 'theme', 'dark', 'light', 'oscuro', 'claro'],
        icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        run: onToggleTheme,
      },
    ];

    if (canUndo) {
      items.push({
        id: 'undo',
        label: cp.actions.undo,
        group: cp.groups.quick,
        keywords: ['undo', 'deshacer', 'revert'],
        shortcut: 'Ctrl+Z',
        icon: <Undo2 className="w-4 h-4" />,
        run: onUndo,
      });
    }
    if (canRedo) {
      items.push({
        id: 'redo',
        label: cp.actions.redo,
        group: cp.groups.quick,
        keywords: ['redo', 'rehacer'],
        shortcut: 'Ctrl+Shift+Z',
        icon: <Redo2 className="w-4 h-4" />,
        run: onRedo,
      });
    }

    // Background actions
    items.push({
      id: 'bg-next',
      label: cp.actions.nextWallpaper,
      group: cp.groups.background,
      keywords: ['wallpaper', 'fondo', 'siguiente', 'next', 'foto', 'imagen'],
      icon: <ChevronRight className="w-4 h-4" />,
      run: onNextWallpaper,
    });
    if (canGoPrevWallpaper) {
      items.push({
        id: 'bg-prev',
        label: cp.actions.prevWallpaper,
        group: cp.groups.background,
        keywords: ['wallpaper', 'fondo', 'anterior', 'prev', 'foto'],
        icon: <ChevronLeft className="w-4 h-4" />,
        run: onPrevWallpaper,
      });
    }
    items.push({
      id: 'bg-lock',
      label: cp.actions.toggleLockWallpaper,
      group: cp.groups.background,
      keywords: ['lock', 'bloquear', 'fijar', 'fondo', 'wallpaper'],
      icon: <Lock className="w-4 h-4" />,
      run: onToggleLockWallpaper,
    });

    // Saved layout profiles
    for (const profile of settings.savedLayouts || []) {
      items.push({
        id: `layout-${profile.id}`,
        label: cp.actions.switchLayout(profile.name),
        group: cp.groups.layouts,
        keywords: ['layout', 'perfil', 'profile', 'diseno', profile.name],
        icon: <Layers className="w-4 h-4" />,
        run: () => onSwitchLayout(profile.id),
      });
    }

    // Settings tabs
    const tabs: Array<{ id: SettingsTab; label: string }> = [
      { id: 'general', label: t.tabs.general },
      { id: 'background', label: t.tabs.background },
      { id: 'widgets', label: t.tabs.widgets },
      { id: 'searchSites', label: t.tabs.searchSites },
      { id: 'dataExtension', label: t.tabs.dataExtension },
    ];
    for (const tab of tabs) {
      items.push({
        id: `tab-${tab.id}`,
        label: cp.actions.openTab(tab.label),
        group: cp.groups.settings,
        keywords: ['settings', 'ajustes', tab.id, tab.label],
        icon: <Settings className="w-4 h-4" />,
        run: () => onOpenSettingsTab(tab.id),
      });
    }

    // Active widgets
    for (const w of settings.widgets.filter((item) => item.enabled)) {
      const widgetName = t.widgets.types[w.type] || w.type;
      items.push({
        id: `widget-${w.id}`,
        label: cp.actions.inspectWidget(widgetName),
        group: cp.groups.widgets,
        keywords: ['widget', w.type, widgetName, t.widgets.descriptions[w.type] || ''],
        icon: <SlidersHorizontal className="w-4 h-4" />,
        run: () => onInspectWidget(w.id),
      });
    }

    return items;
  }, [
    canGoPrevWallpaper,
    canRedo,
    canUndo,
    cp,
    isEditing,
    onInspectWidget,
    onNextWallpaper,
    onOpenSettingsTab,
    onPrevWallpaper,
    onRedo,
    onSwitchLayout,
    onToggleEditing,
    onToggleLockWallpaper,
    onToggleResponsive,
    onToggleTheme,
    onUndo,
    settings.savedLayouts,
    settings.widgets,
    t.tabs,
    t.widgets,
    theme,
  ]);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    if (!q) return commands;
    return commands.filter((cmd) => {
      const haystack = normalizeQuery([cmd.label, cmd.group, ...cmd.keywords].join(' '));
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter') {
        const chosen = filtered[activeIndex];
        if (chosen) {
          e.preventDefault();
          onClose();
          chosen.run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeIndex, filtered, onClose, open]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-cmd-idx="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-[1200] flex items-start justify-center pt-[12vh] px-4 ${
        theme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark'
      }`}
      style={{ backgroundColor: 'var(--ui-backdrop)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={cp.openTitle}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] rounded-2xl overflow-hidden border border-[var(--ui-border)] bg-[var(--ui-shell)] text-[var(--ui-text)] shadow-2xl ob-tooltip-enter"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--ui-border-subtle)]">
          <Search className="w-4 h-4 text-[var(--ui-text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={cp.placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm text-[var(--ui-text-strong)] placeholder:text-[var(--ui-text-subtle)] outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={cp.closeHint}
              className="p-1 rounded-lg text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Results list */}
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto eifokladka-scroll py-2">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center space-y-1">
              <div className="text-sm font-medium text-[var(--ui-text-strong)]">
                {cp.emptyTitle}
              </div>
              <div className="text-xs text-[var(--ui-text-subtle)]">{cp.emptyHint}</div>
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  data-cmd-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onClose();
                    cmd.run();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--ui-primary-container)] text-[var(--ui-on-primary-container)]'
                      : 'text-[var(--ui-text)] hover:bg-[var(--ui-hover)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`shrink-0 ${
                        isActive
                          ? 'text-[var(--ui-on-primary-container)]'
                          : 'text-[var(--ui-text-muted)]'
                      }`}
                    >
                      {cmd.icon}
                    </span>
                    <span className="text-sm font-medium truncate">{cmd.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0 text-xs opacity-70 tabular-nums whitespace-nowrap">
                    <span>{cmd.group}</span>
                    {cmd.shortcut && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{cmd.shortcut}</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Clean unboxed keyboard legend footer */}
        <div className="px-4 py-2.5 border-t border-[var(--ui-border-subtle)] flex items-center justify-between text-[11px] text-[var(--ui-text-subtle)]">
          <span>↑↓ {cp.navigateHint} · Enter {cp.executeHint}</span>
          <span>Esc {cp.closeHint}</span>
        </div>
      </div>
    </div>
  );
};
