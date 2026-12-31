import React, { useMemo } from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { AppLanguage, IframeConfig, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import { UI_EXTRA } from '../../../i18n/uiLabels';
import { safeUrl } from '../../../utils/storage';
import { UnconfiguredPrompt } from '../shared/WidgetEngine';

interface IframeWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  isEditing: boolean;
  onOpenSettings: () => void;
}

export const IframeWidget: React.FC<IframeWidgetProps> = React.memo(({
  instance,
  appLanguage,
  isEditing,
  onOpenSettings,
}) => {
  const cfg = instance.config as IframeConfig;
  const t = TRANSLATIONS[appLanguage];
  const ex = UI_EXTRA[appLanguage];

  const validUrl = useMemo(() => {
    const candidate = safeUrl(cfg.url || '');
    if (!candidate) return null;
    try {
      const parsed = new URL(candidate);
      // Prevent self-embedding recursion against the current app origin.
      if (typeof window !== 'undefined' && parsed.origin === window.location.origin) {
        return null;
      }
      return parsed.toString();
    } catch {
      return null;
    }
  }, [cfg.url]);

  if (!validUrl) {
    return (
      <UnconfiguredPrompt
        title={cfg.title || t.widgets.types.iframe}
        subtitle={t.inspector.iframeEmpty}
        buttonLabel={t.configure}
        accentColor="#5BCEFA"
        onConfigure={onOpenSettings}
      />
    );
  }

  // Strict mode truly isolates the embedded frame by omitting allow-same-origin.
  const sandboxAttrs = cfg.sandboxStrict
    ? 'allow-scripts allow-forms'
    : 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox';
  const showHeader = cfg.showHeader ?? true;

  return (
    <div className="w-full h-full relative flex flex-col overflow-hidden">
      {showHeader && (
        <div
          className="flex items-center justify-between px-3 py-1.5 text-[11px] text-white/80 border-b border-white/10 shrink-0"
          style={{ backgroundColor: cfg.headerBgColor || 'rgba(0,0,0,0.45)' }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Globe className="w-3 h-3 shrink-0 opacity-70" />
            <span className="truncate font-medium">{cfg.title || validUrl}</span>
          </div>
          <a
            href={validUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ex.openInNewTab}
            title={ex.openInNewTab}
            className="text-white/65 hover:text-white transition-colors shrink-0 ml-2"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
      <div className="flex-1 w-full relative overflow-hidden">
        <iframe
          src={validUrl}
          title={cfg.title || ex.customIframeTitle}
          sandbox={sandboxAttrs}
          allow={cfg.allowFullscreen ? 'fullscreen' : ''}
          allowFullScreen={cfg.allowFullscreen}
          loading="lazy"
          scrolling={cfg.scrollEnabled ? 'yes' : 'no'}
          referrerPolicy="no-referrer"
          className="w-full h-full border-0 bg-transparent"
          style={{ pointerEvents: isEditing ? 'none' : 'auto' }}
        />
        {isEditing && <div className="absolute inset-0 bg-transparent" />}
      </div>
    </div>
  );
});

