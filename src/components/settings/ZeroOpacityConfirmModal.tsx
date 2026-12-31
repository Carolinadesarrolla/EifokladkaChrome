import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { AppLanguage, SettingsTheme } from '../../types/app';
import { TRANSLATIONS } from '../../i18n/translations';

interface ZeroOpacityConfirmModalProps {
  open: boolean;
  language: AppLanguage;
  settingsTheme?: SettingsTheme;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ZeroOpacityConfirmModal: React.FC<ZeroOpacityConfirmModalProps> = ({
  open,
  language,
  settingsTheme = 'dark',
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;
  const t = TRANSLATIONS[language].zeroOpacityModal;
  const themeClass = settingsTheme === 'light' ? 'eifokladka-ui-light' : 'eifokladka-ui-dark';

  return (
    <div
      className={`${themeClass} fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-[var(--ui-backdrop)] backdrop-blur-sm`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="zero-opacity-title"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[28px] bg-[var(--ui-shell)] border border-[var(--ui-border)] shadow-[var(--ui-shadow)] p-7 text-[var(--ui-text)]"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-[var(--ui-warn-bg)] flex items-center justify-center text-[var(--ui-warn-text)] mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3
            id="zero-opacity-title"
            className="text-xl font-semibold leading-snug text-[var(--ui-text-strong)]"
          >
            {t.title}
          </h3>
          <p className="mt-3 text-sm text-[var(--ui-text-muted)] leading-relaxed">{t.body}</p>
        </div>

        <ul className="mt-5 space-y-2.5 text-xs text-[var(--ui-text)] bg-[var(--ui-card)] border border-[var(--ui-border-subtle)] rounded-2xl p-4">
          {t.bullets.map((line, i) => (
            <li key={i} className="flex items-start gap-2.5 leading-relaxed">
              <span className="text-[var(--ui-warn-text)] shrink-0 font-bold">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full text-sm font-medium text-[var(--ui-primary)] hover:bg-[var(--ui-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#2d1c00] bg-amber-300 hover:bg-amber-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};
