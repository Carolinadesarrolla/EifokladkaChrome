import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { AppLanguage, SettingsTheme } from '../../types/app';
import { ONBOARDING_COPY } from '../../i18n/onboarding';
import type { SettingsTab } from '../settings/SettingsDrawer';

interface SettingsQuickTourProps {
  active: boolean;
  language: AppLanguage;
  settingsTheme?: SettingsTheme;
  onChangeTab: (tab: SettingsTab) => void;
  onFinish: () => void;
}

const TOUR_TABS: SettingsTab[] = [
  'general',
  'background',
  'widgets',
  'searchSites',
  'dataExtension',
];

export const SettingsQuickTour: React.FC<SettingsQuickTourProps> = ({
  active,
  language,
  settingsTheme = 'dark',
  onChangeTab,
  onFinish,
}) => {
  const [idx, setIdx] = useState(0);
  const copy = ONBOARDING_COPY[language].settingsTour;
  const themeClass = settingsTheme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark';

  useEffect(() => {
    if (!active) return;
    setIdx(0);
    onChangeTab(TOUR_TABS[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active) return null;

  const activeTabKey = TOUR_TABS[idx];
  const stepCopy = copy.steps[activeTabKey];

  const goTo = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(TOUR_TABS.length - 1, nextIdx));
    setIdx(bounded);
    onChangeTab(TOUR_TABS[bounded]);
  };

  return (
    <div
      key={activeTabKey}
      onClick={(e) => e.stopPropagation()}
      className={`${themeClass} ob-tooltip-enter fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[1150] w-[min(360px,calc(100vw-40px))] rounded-2xl bg-[var(--ui-shell)] border border-[var(--ui-secondary)]/55 shadow-[var(--ui-shadow)] backdrop-blur-xl p-5 text-[var(--ui-text)]`}
      role="dialog"
      aria-label={copy.title}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--ui-secondary)]">
            <span className="truncate">{copy.title}</span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span className="tabular-nums shrink-0">{copy.stepOf(idx + 1, TOUR_TABS.length)}</span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-[var(--ui-text-strong)]">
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
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ui-text-muted)]">
        {stepCopy.body}
      </p>

      <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
        {TOUR_TABS.map((tKey, stepI) => (
          <div
            key={tKey}
            className={`h-1 rounded-full transition-all duration-200 ${
              stepI === idx
                ? 'flex-1 bg-[var(--ui-primary)]'
                : stepI < idx
                ? 'w-4 bg-[var(--ui-secondary)]'
                : 'w-4 bg-[var(--ui-track)]'
            }`}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onFinish}
          className="text-xs font-medium text-[var(--ui-text-muted)] hover:text-[var(--ui-text-strong)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {copy.skip}
        </button>
        <div className="flex items-center gap-2">
          {idx > 0 && (
            <button
              type="button"
              onClick={() => goTo(idx - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ui-card)] hover:bg-[var(--ui-hover)] text-xs font-medium text-[var(--ui-text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{copy.back}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (idx < TOUR_TABS.length - 1) {
                goTo(idx + 1);
              } else {
                onFinish();
              }
            }}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--ui-primary)] hover:opacity-90 text-[var(--ui-on-primary)] text-xs font-semibold transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span>{idx < TOUR_TABS.length - 1 ? copy.next : copy.done}</span>
            {idx < TOUR_TABS.length - 1 && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
