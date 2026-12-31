import React, { useState } from 'react';
import { Bookmark, Check, Download, Shield } from 'lucide-react';
import { AppLanguage, QuickLinkItem } from '../../types/app';
import { getNextCycleCopy } from '../../i18n/nextCycleCopy';
import {
  FirefoxBookmarkFolder,
  hasPermission,
  isExtensionEnvironment,
  loadFirefoxBookmarkFolders,
  requestPermission,
} from '../../utils/storage';

interface BookmarksImporterProps {
  appLanguage: AppLanguage;
  existingItems: QuickLinkItem[];
  onImportItems: (newItems: QuickLinkItem[]) => void;
}

export const BookmarksImporter: React.FC<BookmarksImporterProps> = ({
  appLanguage,
  existingItems,
  onImportItems,
}) => {
  const qlc = getNextCycleCopy(appLanguage).quickLinks;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [webFallback, setWebFallback] = useState(false);
  const [folders, setFolders] = useState<FirefoxBookmarkFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadFolders = async () => {
    setFeedback(null);
    if (!isExtensionEnvironment()) {
      setWebFallback(true);
      setOpen(true);
      return;
    }
    setWebFallback(false);
    setOpen(true);
    setLoading(true);
    try {
      const granted = await hasPermission('bookmarks');
      if (!granted) {
        setNeedsPermission(true);
        setFolders([]);
        return;
      }
      setNeedsPermission(false);
      const list = await loadFirefoxBookmarkFolders();
      setFolders(list || []);
      if (list && list.length > 0) {
        setSelectedFolderId((prev) =>
          list.some((f) => f.id === prev) ? prev : list[0].id
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGrantPermission = async () => {
    setLoading(true);
    try {
      const ok = await requestPermission('bookmarks');
      if (ok) {
        setNeedsPermission(false);
        const list = await loadFirefoxBookmarkFolders();
        setFolders(list || []);
        if (list && list.length > 0) {
          setSelectedFolderId(list[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const activeFolder = folders.find((f) => f.id === selectedFolderId) || folders[0];

  const handleImportActiveFolder = () => {
    if (!activeFolder) return;
    const existingUrls = new Set(existingItems.map((it) => it.url.trim().toLowerCase()));
    const groupLabel = activeFolder.title.split('/').pop()?.trim().slice(0, 40) || '';
    const additions: QuickLinkItem[] = [];
    for (const bm of activeFolder.items) {
      const key = bm.url.trim().toLowerCase();
      if (existingUrls.has(key)) continue;
      existingUrls.add(key);
      additions.push({
        id: `ql-bm-${Date.now()}-${additions.length}`,
        title: bm.title.slice(0, 120),
        url: bm.url,
        ...(groupLabel ? { group: groupLabel } : {}),
      });
    }
    if (additions.length === 0) {
      setFeedback(qlc.bookmarksAlreadyPresent);
      return;
    }
    onImportItems(additions);
    setFeedback(qlc.bookmarksImported(additions.length));
  };

  return (
    <div className="space-y-2 pt-2 border-t border-[var(--ui-border-subtle)]">
      <button
        type="button"
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            void loadFolders();
          }
        }}
        className="w-full py-2 px-3 rounded-xl bg-[var(--ui-card-inner)] hover:bg-[var(--ui-hover)] border border-[var(--ui-border-subtle)] text-xs font-medium text-[var(--ui-text-strong)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
      >
        <Bookmark className="w-3.5 h-3.5 text-[var(--ui-secondary)]" />
        <span>{qlc.importBookmarks}</span>
      </button>

      {open && (
        <div className="p-3 rounded-xl bg-[var(--ui-card-inner)] border border-[var(--ui-border-subtle)] space-y-2.5 text-xs">
          {webFallback ? (
            <p className="text-[var(--ui-text-muted)] leading-relaxed">
              {qlc.bookmarksWebNotice}
            </p>
          ) : loading ? (
            <p className="text-[var(--ui-text-muted)]">{qlc.bookmarksLoading}</p>
          ) : needsPermission ? (
            <div className="space-y-2">
              <p className="text-[var(--ui-text-muted)] leading-relaxed">
                {qlc.bookmarksPermissionNeeded}
              </p>
              <button
                type="button"
                onClick={() => void handleGrantPermission()}
                className="w-full py-2 px-3 rounded-lg bg-[var(--ui-secondary-container)] text-[var(--ui-on-secondary-container)] font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{qlc.bookmarksGrantBtn}</span>
              </button>
            </div>
          ) : folders.length === 0 ? (
            <p className="text-[var(--ui-text-muted)]">{qlc.bookmarksEmpty}</p>
          ) : (
            <div className="space-y-2">
              <select
                value={activeFolder?.id || ''}
                onChange={(e) => {
                  setSelectedFolderId(e.target.value);
                  setFeedback(null);
                }}
                className="w-full bg-[var(--ui-input)] border border-[var(--ui-border)] rounded-lg px-2.5 py-2 text-xs text-[var(--ui-text-strong)] outline-none"
              >
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.title} ({f.items.length})
                  </option>
                ))}
              </select>
              {activeFolder && (
                <button
                  type="button"
                  onClick={handleImportActiveFolder}
                  className="w-full py-2 px-3 rounded-lg bg-[var(--ui-primary)] text-[var(--ui-on-primary)] font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{qlc.importSelected(activeFolder.items.length)}</span>
                </button>
              )}
            </div>
          )}

          {feedback && (
            <div className="flex items-center gap-1.5 text-[var(--ui-secondary)] font-medium">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
