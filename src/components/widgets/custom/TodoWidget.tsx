import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Flag, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  AppLanguage,
  TodoConfig,
  TodoFilter,
  TodoItem,
  TodoPriority,
  WidgetInstance,
} from '../../../types/app';
import { FEATURE_COPY } from '../../../i18n/features';
import { getNextCycleCopy } from '../../../i18n/nextCycleCopy';
import { hexToRgba } from '../shared/WidgetEngine';

interface TodoWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  onUpdateConfig: (patch: Partial<TodoConfig>) => void;
}

const PRIORITY_CYCLE: TodoPriority[] = ['normal', 'medium', 'high'];

export const TodoWidget: React.FC<TodoWidgetProps> = React.memo(({
  instance,
  appLanguage,
  onUpdateConfig,
}) => {
  const cfg = instance.config as TodoConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const copy = FEATURE_COPY[effectiveLang]?.todo || FEATURE_COPY[appLanguage].todo;
  const extCopy = getNextCycleCopy(effectiveLang).todo;

  const [draft, setDraft] = useState('');
  const [draftPriority, setDraftPriority] = useState<TodoPriority>('normal');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [clearedBackup, setClearedBackup] = useState<TodoItem[] | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  const items: TodoItem[] = Array.isArray(cfg.items) ? cfg.items : [];
  const doneCount = items.filter((it) => it.done).length;
  const activeFilter: TodoFilter =
    cfg.filter === 'active' || cfg.filter === 'done'
      ? cfg.filter
      : cfg.hideCompleted
        ? 'active'
        : 'all';

  const visibleItems = items.filter((it) => {
    if (activeFilter === 'active') return !it.done;
    if (activeFilter === 'done') return it.done;
    return true;
  });

  const accent = cfg.accentColor || '#438F91';
  const textColor = cfg.textColor || '#FFFFFF';
  const showTitle = cfg.showTitle ?? true;
  const showProgress = cfg.showProgress ?? true;
  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;

  const priorityLabel = (p?: TodoPriority) => {
    if (p === 'high') return extCopy.priorityHigh;
    if (p === 'medium') return extCopy.priorityMedium;
    return extCopy.priorityNormal;
  };

  const priorityColor = (p?: TodoPriority) => {
    if (p === 'high') return '#F87171';
    if (p === 'medium') return '#FBBF24';
    return hexToRgba(textColor, 40);
  };

  const nextPriority = (p?: TodoPriority): TodoPriority => {
    const idx = PRIORITY_CYCLE.indexOf(p || 'normal');
    return PRIORITY_CYCLE[(idx + 1) % PRIORITY_CYCLE.length];
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    const next: TodoItem = {
      id: `td-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: clean.slice(0, 200),
      done: false,
      priority: draftPriority,
    };
    onUpdateConfig({ items: [...items, next] });
    setDraft('');
    setDraftPriority('normal');
  };

  const toggleItem = (id: string) => {
    onUpdateConfig({
      items: items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)),
    });
  };

  const cycleItemPriority = (id: string) => {
    onUpdateConfig({
      items: items.map((it) =>
        it.id === id ? { ...it, priority: nextPriority(it.priority) } : it
      ),
    });
  };

  const startEditing = (item: TodoItem) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const commitEditing = () => {
    if (!editingId) return;
    const clean = editingText.trim().slice(0, 200);
    if (clean) {
      onUpdateConfig({
        items: items.map((it) => (it.id === editingId ? { ...it, text: clean } : it)),
      });
    }
    setEditingId(null);
    setEditingText('');
  };

  const moveItem = (id: string, delta: -1 | 1) => {
    const idx = items.findIndex((it) => it.id === id);
    if (idx === -1) return;
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onUpdateConfig({ items: next });
  };

  const removeItem = (id: string) => {
    onUpdateConfig({
      items: items.filter((it) => it.id !== id),
    });
  };

  const clearCompleted = () => {
    const completed = items.filter((it) => it.done);
    if (completed.length === 0) return;
    setClearedBackup(completed);
    if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    clearTimerRef.current = window.setTimeout(() => {
      setClearedBackup(null);
      clearTimerRef.current = null;
    }, 6000);
    onUpdateConfig({
      items: items.filter((it) => !it.done),
    });
  };

  const undoClearCompleted = () => {
    if (!clearedBackup || clearedBackup.length === 0) return;
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    const existingIds = new Set(items.map((it) => it.id));
    const toRestore = clearedBackup.filter((it) => !existingIds.has(it.id));
    setClearedBackup(null);
    if (toRestore.length > 0) {
      onUpdateConfig({ items: [...items, ...toRestore] });
    }
  };

  const setFilter = (nextFilter: TodoFilter) => {
    onUpdateConfig({
      filter: nextFilter,
      hideCompleted: nextFilter === 'active',
    });
  };

  return (
    <div
      className="w-full h-full flex flex-col gap-2 overflow-hidden"
      style={{ color: textColor }}
    >
      {/* Header */}
      {(showTitle || (showProgress && items.length > 0)) && (
        <div className="flex items-center justify-between gap-2 shrink-0 min-w-0">
          {showTitle && cfg.title ? (
            <div
              className="text-[0.82em] tracking-wide opacity-90 truncate"
              style={{ fontWeight: ew.title ?? fw ?? 600 }}
            >
              {cfg.title}
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2 shrink-0">
            {showProgress && items.length > 0 && (
              <span className="text-[0.68em] opacity-65 tabular-nums whitespace-nowrap">
                {copy.completedCount(doneCount, items.length)}
              </span>
            )}
            {doneCount > 0 && (
              <button
                type="button"
                onClick={clearCompleted}
                onPointerDown={(e) => e.stopPropagation()}
                className="text-[0.66em] opacity-60 hover:opacity-100 underline cursor-pointer whitespace-nowrap"
              >
                {copy.clearCompleted}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick inline add bar with priority cycler */}
      <form
        onSubmit={handleAdd}
        onPointerDown={(e) => e.stopPropagation()}
        className="flex items-center gap-1.5 shrink-0"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={copy.placeholder}
          className="flex-1 min-w-0 rounded-xl bg-white/10 border border-white/12 px-2.5 py-1.5 text-[0.78em] outline-none placeholder:opacity-50 focus:border-white/35"
          style={{ color: textColor }}
        />
        <button
          type="button"
          onClick={() => setDraftPriority((p) => nextPriority(p))}
          title={`${extCopy.cyclePriority}: ${priorityLabel(draftPriority)}`}
          aria-label={`${extCopy.cyclePriority}: ${priorityLabel(draftPriority)}`}
          className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 bg-white/8 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
          style={{ color: priorityColor(draftPriority) }}
        >
          <Flag className="w-3 h-3" />
        </button>
        <button
          type="submit"
          aria-label={copy.addBtn}
          title={copy.addBtn}
          disabled={!draft.trim()}
          className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{ backgroundColor: accent, color: '#0d141d' }}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Segmented filter bar (functional buttons) */}
      {items.length > 0 && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center gap-1 shrink-0 p-0.5 rounded-lg bg-white/6 border border-white/8"
        >
          {(['all', 'active', 'done'] as const).map((f) => {
            const label =
              f === 'all'
                ? extCopy.filterAll
                : f === 'active'
                  ? extCopy.filterActive
                  : extCopy.filterDone;
            const active = activeFilter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`flex-1 py-0.5 px-1.5 rounded-md text-[0.66em] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-white/16 opacity-100' : 'opacity-55 hover:opacity-85'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Undo toast after clearing completed */}
      {clearedBackup && clearedBackup.length > 0 && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/14 text-[0.7em] shrink-0"
        >
          <span className="truncate opacity-85">
            {extCopy.clearedUndo(clearedBackup.length)}
          </span>
          <button
            type="button"
            onClick={undoClearCompleted}
            className="flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-100 opacity-90 cursor-pointer shrink-0"
            style={{ color: accent }}
          >
            <RotateCcw className="w-3 h-3" />
            <span>{extCopy.undoBtn}</span>
          </button>
        </div>
      )}

      {/* Checklist items or empty invitation */}
      <div
        className="flex-1 min-h-0 overflow-y-auto eifokladka-scroll space-y-1 pr-0.5"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-2 py-3 opacity-65">
            <div className="text-[0.78em] font-medium">{copy.emptyPromptTitle}</div>
            <div className="text-[0.68em] opacity-80 mt-0.5 leading-snug">
              {copy.emptyPromptHint}
            </div>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center px-2 py-3 text-[0.74em] opacity-60">
            {activeFilter === 'active' ? extCopy.noActiveItems : extCopy.noDoneItems}
          </div>
        ) : (
          visibleItems.map((item) => {
            const fullIdx = items.findIndex((x) => x.id === item.id);
            const isEditing = editingId === item.id;
            const hasPriority = item.priority === 'high' || item.priority === 'medium';

            return (
              <div
                key={item.id}
                className="group flex items-center gap-1.5 rounded-xl px-2 py-1.5 hover:bg-white/8 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-label={item.text}
                  className="w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-colors border cursor-pointer"
                  style={{
                    backgroundColor: item.done ? accent : 'transparent',
                    borderColor: item.done ? accent : hexToRgba(textColor, 42),
                    color: '#0d141d',
                  }}
                >
                  {item.done && <Check className="w-3 h-3 stroke-[3]" />}
                </button>

                {isEditing ? (
                  <input
                    type="text"
                    value={editingText}
                    autoFocus
                    onChange={(e) => setEditingText(e.target.value)}
                    onBlur={commitEditing}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitEditing();
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setEditingId(null);
                      }
                    }}
                    className="flex-1 min-w-0 bg-white/12 border border-white/25 rounded-md px-1.5 py-0.5 text-[0.78em] outline-none"
                    style={{ color: textColor }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      startEditing(item);
                    }}
                    title={extCopy.editHint}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <span
                      className={`block text-[0.8em] leading-snug break-words min-w-0 transition-opacity ${
                        item.done ? 'line-through opacity-45' : 'opacity-95'
                      }`}
                      style={{ fontWeight: ew.body ?? fw ?? 400 }}
                    >
                      {item.text}
                    </span>
                  </button>
                )}

                {/* Priority flag (visible when set or on hover) */}
                <button
                  type="button"
                  onClick={() => cycleItemPriority(item.id)}
                  title={`${extCopy.cyclePriority}: ${priorityLabel(item.priority)}`}
                  aria-label={`${extCopy.cyclePriority}: ${priorityLabel(item.priority)}`}
                  className={`p-1 rounded-lg hover:bg-white/10 transition-opacity cursor-pointer shrink-0 ${
                    hasPriority ? 'opacity-90' : 'opacity-0 group-hover:opacity-65 hover:!opacity-100'
                  }`}
                  style={{ color: priorityColor(item.priority) }}
                >
                  <Flag className="w-2.5 h-2.5" />
                </button>

                {/* Reorder + remove controls on hover */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-80 focus-within:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(item.id, -1)}
                    disabled={fullIdx <= 0}
                    aria-label={extCopy.moveUp}
                    title={extCopy.moveUp}
                    className="p-0.5 rounded hover:bg-white/12 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(item.id, 1)}
                    disabled={fullIdx >= items.length - 1}
                    aria-label={extCopy.moveDown}
                    title={extCopy.moveDown}
                    className="p-0.5 rounded hover:bg-white/12 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={copy.removeItem}
                    title={copy.removeItem}
                    className="p-0.5 rounded hover:bg-white/12 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});
