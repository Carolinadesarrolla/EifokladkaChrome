import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AppLanguage, NoteConfig, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import { getNextCycleCopy } from '../../../i18n/nextCycleCopy';
import { safeUrl } from '../../../utils/storage';

interface NoteWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  onUpdateConfig: (patch: Partial<NoteConfig>) => void;
}

const NOTE_COMMIT_DEBOUNCE_MS = 250;

/**
 * Pure-React inline Markdown renderer (bold, italic, inline code, safe http/https links).
 * Never uses raw HTML injection so CSP & XSS safety are guaranteed.
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic opacity-95">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="font-mono text-[0.9em] px-1 py-0.5 rounded bg-white/12"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const valid = safeUrl(linkMatch[2]);
        if (valid) {
          nodes.push(
            <a
              key={key++}
              href={valid}
              target="_blank"
              rel="noopener noreferrer"
              onPointerDown={(e) => e.stopPropagation()}
              className="underline underline-offset-2 opacity-95 hover:opacity-100"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          nodes.push(linkMatch[1]);
        }
      } else {
        nodes.push(token);
      }
    }
    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

export const NoteWidget: React.FC<NoteWidgetProps> = React.memo(({
  instance,
  appLanguage,
  onUpdateConfig,
}) => {
  const cfg = instance.config as NoteConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const t = TRANSLATIONS[appLanguage];
  const nc = getNextCycleCopy(effectiveLang).note;
  const persistedContent = cfg.content || '';
  const viewMode = cfg.viewMode === 'preview' ? 'preview' : 'edit';

  const [draft, setDraft] = useState(persistedContent);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pendingRef = useRef<string | null>(null);
  const onUpdateRef = useRef(onUpdateConfig);
  onUpdateRef.current = onUpdateConfig;

  // Sync external updates (e.g., cross-tab sync, undo, JSON import, inspector edit)
  useEffect(() => {
    if (pendingRef.current === null) {
      setDraft(persistedContent);
    } else if (pendingRef.current === persistedContent) {
      pendingRef.current = null;
    }
  }, [persistedContent]);

  const flush = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingRef.current !== null) {
      const val = pendingRef.current;
      pendingRef.current = null;
      onUpdateRef.current({ content: val });
    }
  };

  useEffect(() => {
    return () => {
      flush();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleChange = (nextValue: string) => {
    setDraft(nextValue);
    pendingRef.current = nextValue;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (pendingRef.current !== null) {
        const val = pendingRef.current;
        pendingRef.current = null;
        onUpdateRef.current({ content: val });
      }
    }, NOTE_COMMIT_DEBOUNCE_MS);
  };

  const toggleMarkdownCheckbox = (lineIdx: number) => {
    if (cfg.readOnly) return;
    const lines = draft.split('\n');
    const line = lines[lineIdx];
    if (typeof line !== 'string') return;
    if (/^\s*[-*]\s+\[\s\]\s+/.test(line)) {
      lines[lineIdx] = line.replace(/^(\s*[-*]\s+)\[\s\](\s+)/, '$1[x]$2');
    } else if (/^\s*[-*]\s+\[[xX]\]\s+/.test(line)) {
      lines[lineIdx] = line.replace(/^(\s*[-*]\s+)\[[xX]\](\s+)/, '$1[ ]$2');
    } else {
      return;
    }
    const nextContent = lines.join('\n');
    setDraft(nextContent);
    pendingRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onUpdateConfig({ content: nextContent });
  };

  const handleCopy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const stats = useMemo(() => {
    const trimmed = draft.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return { words, chars: draft.length };
  }, [draft]);

  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;
  const showTitle = cfg.showTitle ?? true;
  const textAlign = cfg.textAlign || 'left';
  const lineHeight = cfg.lineHeight ?? 1.55;
  const textColor = cfg.textColor || '#FFFFFF';

  const lines = useMemo(() => draft.split('\n'), [draft]);

  return (
    <div
      className="group/note w-full h-full flex flex-col gap-1.5 overflow-hidden"
      style={{ textAlign, color: textColor }}
    >
      {/* Header row with title + subtle mode/copy actions */}
      <div className="flex items-center justify-between gap-2 shrink-0 min-w-0">
        {showTitle && cfg.title ? (
          <div
            className="text-[0.82em] tracking-wide opacity-90 truncate min-w-0"
            style={{ color: textColor, fontWeight: ew.title ?? fw ?? 600 }}
          >
            {cfg.title}
          </div>
        ) : (
          <span />
        )}

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center gap-1 opacity-0 group-hover/note:opacity-100 focus-within:opacity-100 transition-opacity shrink-0"
        >
          {draft.length > 0 && (
            <button
              type="button"
              onClick={handleCopy}
              title={copied ? nc.copied : nc.copyBtn}
              aria-label={copied ? nc.copied : nc.copyBtn}
              className="p-1 rounded-md hover:bg-white/12 opacity-75 hover:opacity-100 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            </button>
          )}
          <div className="flex items-center p-0.5 rounded-md bg-white/8 border border-white/10">
            <button
              type="button"
              onClick={() => onUpdateConfig({ viewMode: 'edit' })}
              className={`px-1.5 py-0.5 rounded text-[0.62em] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'edit' ? 'bg-white/18 opacity-100' : 'opacity-60 hover:opacity-90'
              }`}
            >
              {nc.editMode}
            </button>
            <button
              type="button"
              onClick={() => {
                flush();
                onUpdateConfig({ viewMode: 'preview' });
              }}
              className={`px-1.5 py-0.5 rounded text-[0.62em] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'preview' ? 'bg-white/18 opacity-100' : 'opacity-60 hover:opacity-90'
              }`}
            >
              {nc.previewMode}
            </button>
          </div>
        </div>
      </div>

      {/* Editor or Safe Markdown Preview */}
      {viewMode === 'edit' ? (
        <textarea
          value={draft}
          readOnly={cfg.readOnly ?? false}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={flush}
          placeholder={cfg.placeholder?.trim() || `${t.inspector.noteContent}…`}
          onPointerDown={(e) => e.stopPropagation()}
          className="flex-1 w-full bg-transparent resize-none outline-none text-[0.88em] placeholder:opacity-40 eifokladka-scroll"
          style={{
            color: textColor,
            fontWeight: ew.body ?? fw ?? 400,
            textAlign,
            lineHeight,
          }}
        />
      ) : (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex-1 w-full overflow-y-auto eifokladka-scroll text-[0.86em] space-y-1 pr-0.5"
          style={{
            color: textColor,
            fontWeight: ew.body ?? fw ?? 400,
            textAlign,
            lineHeight,
          }}
        >
          {draft.trim().length === 0 ? (
            <div className="opacity-50 text-[0.9em]">{nc.emptyPreview}</div>
          ) : (
            lines.map((rawLine, idx) => {
              const trimmed = rawLine.trim();
              if (!trimmed) {
                return <div key={idx} className="h-2" />;
              }

              // Interactive checklist line
              const checkMatch = /^\s*[-*]\s+\[([ xX])\]\s+(.*)$/.exec(rawLine);
              if (checkMatch) {
                const checked = checkMatch[1].toLowerCase() === 'x';
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleMarkdownCheckbox(idx)}
                    className="w-full flex items-start gap-2 text-left cursor-pointer hover:opacity-100 opacity-95"
                  >
                    <span
                      className={`mt-[0.2em] w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                        checked ? 'bg-white/85 border-white/85 text-[#0d141d]' : 'border-white/40'
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className={checked ? 'line-through opacity-50' : ''}>
                      {renderInlineMarkdown(checkMatch[2])}
                    </span>
                  </button>
                );
              }

              // Heading lines
              if (trimmed.startsWith('### ')) {
                return (
                  <div key={idx} className="text-[0.95em] font-semibold opacity-95 pt-0.5">
                    {renderInlineMarkdown(trimmed.slice(4))}
                  </div>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <div key={idx} className="text-[1.05em] font-semibold opacity-95 pt-0.5">
                    {renderInlineMarkdown(trimmed.slice(3))}
                  </div>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <div key={idx} className="text-[1.15em] font-bold opacity-100 pt-0.5">
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </div>
                );
              }

              // Unordered bullet
              const bulletMatch = /^\s*[-*]\s+(.*)$/.exec(rawLine);
              if (bulletMatch) {
                return (
                  <div key={idx} className="flex items-start gap-2">
                    <span aria-hidden="true" className="opacity-60">•</span>
                    <span className="flex-1 min-w-0">{renderInlineMarkdown(bulletMatch[1])}</span>
                  </div>
                );
              }

              return (
                <p key={idx} className="break-words">
                  {renderInlineMarkdown(rawLine)}
                </p>
              );
            })
          )}
        </div>
      )}

      {/* Optional clean unboxed word/char counter */}
      {cfg.showWordCount && (
        <div className="shrink-0 text-[0.64em] opacity-50 tabular-nums text-right">
          {nc.wordsCount(stats.words, stats.chars)}
        </div>
      )}
    </div>
  );
});
