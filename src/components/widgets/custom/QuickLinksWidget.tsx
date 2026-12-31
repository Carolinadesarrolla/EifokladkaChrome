import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { AppLanguage, QuickLinkItem, QuickLinksConfig, WidgetInstance } from '../../../types/app';
import { getNextCycleCopy } from '../../../i18n/nextCycleCopy';
import { getDomainLabel, safeUrl } from '../../../utils/storage';
import { hexToRgba } from '../shared/WidgetEngine';

interface QuickLinksWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  onUpdateConfig: (patch: Partial<QuickLinksConfig>) => void;
}

export const QuickLinksWidget: React.FC<QuickLinksWidgetProps> = React.memo(({
  instance,
  appLanguage,
  onUpdateConfig,
}) => {
  const cfg = instance.config as QuickLinksConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const qlc = getNextCycleCopy(effectiveLang).quickLinks;

  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newGroup, setNewGroup] = useState('');
  const [urlError, setUrlError] = useState(false);

  const cols = Math.max(1, Math.min(4, cfg.columns || 2));
  const showArrow = cfg.showArrow ?? true;
  const showIcons = cfg.showIcons ?? false;
  const textColor = cfg.textColor || '#FFFFFF';
  const titleColor = cfg.titleColor || '#FFFFFF';
  const itemBgColor = cfg.itemBgColor || '#ffffff';
  const itemBgOpacity = cfg.itemBgOpacity ?? 8;
  const itemRadius = cfg.itemRadius ?? 10;
  const gap = cfg.gap ?? 6;
  const items = Array.isArray(cfg.items) ? cfg.items : [];

  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;

  const groupedSections = useMemo(() => {
    const hasAnyGroup = items.some((it) => Boolean(it.group && it.group.trim()));
    if (!hasAnyGroup) {
      return [{ name: '', items }];
    }
    const order: string[] = [];
    const buckets = new Map<string, QuickLinkItem[]>();
    for (const item of items) {
      const g = item.group?.trim() || qlc.ungrouped;
      if (!buckets.has(g)) {
        buckets.set(g, []);
        order.push(g);
      }
      buckets.get(g)!.push(item);
    }
    return order.map((name) => ({ name, items: buckets.get(name)! }));
  }, [items, qlc.ungrouped]);

  const handleAddInline = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = safeUrl(newUrl);
    if (!valid) {
      setUrlError(true);
      return;
    }
    const cleanTitle = newTitle.trim() || getDomainLabel(valid);
    const cleanGroup = newGroup.trim().slice(0, 40);
    const nextItem: QuickLinkItem = {
      id: `ql-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle.slice(0, 120),
      url: valid,
      ...(cleanGroup ? { group: cleanGroup } : {}),
    };
    onUpdateConfig({ items: [...items, nextItem] });
    setNewTitle('');
    setNewUrl('');
    setNewGroup('');
    setUrlError(false);
    setAdding(false);
  };

  return (
    <div className="group/ql w-full h-full flex flex-col gap-2 overflow-hidden">
      {/* Header row with discrete inline add button */}
      <div className="flex items-center justify-between gap-2 shrink-0 min-w-0">
        {cfg.title ? (
          <div
            className="text-[0.78em] opacity-80 tracking-wide truncate min-w-0"
            style={{ fontWeight: ew.title ?? fw ?? 600, color: titleColor }}
          >
            {cfg.title}
          </div>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => {
            setAdding((v) => !v);
            setUrlError(false);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          title={qlc.addInline}
          aria-label={qlc.addInline}
          className={`p-1 rounded-md hover:bg-white/12 transition-opacity cursor-pointer shrink-0 ${
            adding
              ? 'opacity-100'
              : 'opacity-0 group-hover/ql:opacity-75 focus-visible:opacity-100 hover:!opacity-100'
          }`}
          style={{ color: titleColor }}
        >
          {adding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Inline quick-add form */}
      {adding && (
        <form
          onSubmit={handleAddInline}
          onPointerDown={(e) => e.stopPropagation()}
          className="shrink-0 space-y-1.5 p-2 rounded-xl bg-black/25 border border-white/12"
          style={{ color: textColor }}
        >
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={qlc.titlePlaceholder}
              className="w-full min-w-0 rounded-lg bg-white/10 border border-white/12 px-2 py-1 text-[0.72em] outline-none placeholder:opacity-50 focus:border-white/35"
            />
            <input
              type="text"
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              placeholder={qlc.groupPlaceholder}
              className="w-full min-w-0 rounded-lg bg-white/10 border border-white/12 px-2 py-1 text-[0.72em] outline-none placeholder:opacity-50 focus:border-white/35"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newUrl}
              onChange={(e) => {
                setNewUrl(e.target.value);
                if (urlError) setUrlError(false);
              }}
              placeholder={qlc.urlPlaceholder}
              className={`flex-1 min-w-0 rounded-lg bg-white/10 border px-2 py-1 text-[0.72em] outline-none placeholder:opacity-50 ${
                urlError ? 'border-rose-400/80' : 'border-white/12 focus:border-white/35'
              }`}
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-white/18 hover:bg-white/25 text-[0.7em] font-medium cursor-pointer shrink-0 whitespace-nowrap"
            >
              {qlc.save}
            </button>
          </div>
          {urlError && (
            <div className="text-[0.65em] text-rose-300">{qlc.invalidUrl}</div>
          )}
        </form>
      )}

      {/* Grouped or flat link grids */}
      <div className="flex-1 min-h-0 overflow-y-auto eifokladka-scroll pr-0.5 space-y-2.5">
        {groupedSections.map((section) => (
          <div key={section.name || 'default'} className="space-y-1">
            {section.name && (
              <div
                className="text-[0.66em] opacity-55 font-medium truncate"
                style={{ color: titleColor }}
              >
                {section.name}
              </div>
            )}
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gap: `${gap}px`,
              }}
            >
              {section.items.map((item) => {
                const href = safeUrl(item.url) || '#';
                const initial = (item.title?.trim() || '?').charAt(0).toUpperCase();
                return (
                  <a
                    key={item.id}
                    href={href}
                    target={cfg.openInNewTab ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex items-center justify-between gap-1.5 px-2.5 py-2 border border-white/10 text-[0.78em] transition-opacity hover:opacity-100 opacity-90 min-w-0"
                    style={{
                      fontWeight: ew.items ?? fw ?? 500,
                      color: textColor,
                      backgroundColor: hexToRgba(itemBgColor, itemBgOpacity),
                      borderRadius: `${itemRadius}px`,
                    }}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {showIcons && (
                        <span
                          className="w-4 h-4 shrink-0 rounded-md bg-white/12 flex items-center justify-center text-[0.65em] font-semibold"
                          aria-hidden="true"
                        >
                          {initial}
                        </span>
                      )}
                      <span className="truncate">{item.title}</span>
                    </span>
                    {showArrow && <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />}
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
