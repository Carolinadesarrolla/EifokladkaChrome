import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { AppLanguage, SettingsTheme } from '../../types/app';
import { ONBOARDING_COPY } from '../../i18n/onboarding';

interface EditorTooltipsProps {
  active: boolean;
  language: AppLanguage;
  settingsTheme?: SettingsTheme;
  onFinish: () => void;
}

type TooltipStepKey = 'drag' | 'actions' | 'doneBtn' | 'settingsBtn';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const STEPS: { key: TooltipStepKey; selector: string; preferred: 'bottom' | 'top' | 'left' }[] = [
  { key: 'drag', selector: '[data-tour-first-widget="true"]', preferred: 'bottom' },
  { key: 'actions', selector: '[data-tour-widget-bar="true"]', preferred: 'bottom' },
  { key: 'doneBtn', selector: '#tour-done-editing', preferred: 'bottom' },
  { key: 'settingsBtn', selector: '#tour-settings-btn', preferred: 'top' },
];

export const EditorTooltips: React.FC<EditorTooltipsProps> = ({
  active,
  language,
  settingsTheme = 'dark',
  onFinish,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const copy = ONBOARDING_COPY[language].editorTour;
  const themeClass = settingsTheme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark';

  useEffect(() => {
    if (!active) return;
    setStepIdx(0);
  }, [active]);

  useEffect(() => {
    if (!active) return;

    const measure = () => {
      const def = STEPS[stepIdx];
      const el = document.querySelector(def.selector) as HTMLElement | null;
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setTargetRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    };

    const raf = requestAnimationFrame(measure);
    const t = window.setTimeout(measure, 180);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [active, stepIdx]);

  if (!active) return null;

  const currentDef = STEPS[stepIdx];
  const stepCopy = copy.steps[currentDef.key];
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  const cardW = Math.min(320, vw - 32);
  const cardH = 168;
  const gap = 16;

  let cardStyle: React.CSSProperties = {
    position: 'fixed',
    width: `${cardW}px`,
    left: `${Math.max(16, Math.round((vw - cardW) / 2))}px`,
    bottom: '32px',
  };

  if (targetRect) {
    let top = targetRect.top + targetRect.height + gap;
    let left = targetRect.left + targetRect.width / 2 - cardW / 2;

    if (currentDef.preferred === 'top' || top + cardH > vh - 16) {
      const aboveTop = targetRect.top - cardH - gap;
      if (aboveTop >= 16) {
        top = aboveTop;
      } else {
        top = Math.max(16, Math.min(vh - cardH - 16, targetRect.top + 12));
      }
    }

    if (currentDef.key === 'doneBtn' || currentDef.key === 'settingsBtn') {
      left = targetRect.left + targetRect.width - cardW;
    }

    left = Math.max(16, Math.min(vw - cardW - 16, Math.round(left)));
    top = Math.max(16, Math.min(vh - cardH - 16, Math.round(top)));

    cardStyle = {
      position: 'fixed',
      width: `${cardW}px`,
      left: `${left}px`,
      top: `${top}px`,
    };
  }

  return (
    <div className={`${themeClass} fixed inset-0 z-[1250] pointer-events-none`}>
      {targetRect && (
        <div
          className="fixed pointer-events-none rounded-xl border-2 border-[var(--ui-primary)] shadow-[0_0_0_4px_rgba(213,138,120,0.18)] transition-all duration-200"
          style={{
            top: `${Math.max(4, targetRect.top - 6)}px`,
            left: `${Math.max(4, targetRect.left - 6)}px`,
            width: `${Math.max(24, targetRect.width + 12)}px`,
            height: `${Math.max(24, targetRect.height + 12)}px`,
          }}
        />
      )}

      <div
        key={currentDef.key}
        style={cardStyle}
        className="ob-tooltip-enter pointer-events-auto rounded-2xl bg-[var(--ui-shell)] border border-[var(--ui-border)] shadow-[var(--ui-shadow)] backdrop-blur-xl p-4 text-[var(--ui-text)]"
        role="dialog"
        aria-label={stepCopy.title}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[var(--ui-secondary)] tabular-nums">
              {copy.stepOf(stepIdx + 1, STEPS.length)}
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-[var(--ui-text-strong)]">
              {stepCopy.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFinish}
            aria-label={copy.skip}
            title={copy.skip}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[var(--ui-text-muted)]">{stepCopy.body}</p>

        <div className="mt-4 pt-3 border-t border-[var(--ui-border-subtle)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onFinish}
            className="text-xs text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copy.skip}
          </button>
          <div className="flex items-center gap-1.5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                aria-label={copy.back}
                className="w-7 h-7 rounded-lg flex items-center justify-center bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] text-[var(--ui-text)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (stepIdx < STEPS.length - 1) {
                  setStepIdx((i) => i + 1);
                } else {
                  onFinish();
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-xs font-semibold transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span>{stepIdx < STEPS.length - 1 ? copy.next : copy.done}</span>
              {stepIdx < STEPS.length - 1 && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
