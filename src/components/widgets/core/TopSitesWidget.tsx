import React, { useState } from 'react';
import { ShortcutSite, TopSitesConfig, WidgetInstance } from '../../../types/app';
import { getDomainLabel, safeDataImageUrl, safeUrl } from '../../../utils/storage';
import { hexToRgba } from '../shared/WidgetEngine';

interface TopSitesWidgetProps {
  instance: WidgetInstance;
  firefoxSites: ShortcutSite[];
  manualSites: ShortcutSite[];
}

const FaviconTile: React.FC<{
  site: ShortcutSite;
  cfg: TopSitesConfig;
}> = React.memo(({ site, cfg }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const href = safeUrl(site.url) || '#';
  const label = site.title?.trim() || getDomainLabel(site.url);
  const initial = label.charAt(0).toUpperCase() || '·';

  const iconStyle = cfg.iconStyle || 'rounded';
  const iconSize = Math.max(28, Math.min(84, cfg.iconSize ?? 44));
  const innerImgSize = Math.max(14, Math.round(iconSize * 0.48));
  const itemWidth = Math.max(48, Math.min(140, cfg.itemWidth ?? 72));
  const tileBgColor = cfg.tileBgColor || '#ffffff';
  const tileBgOpacity = cfg.tileBgOpacity ?? 10;
  const tileBlur = cfg.tileBlur ?? 12;
  const tileBorderEnabled = cfg.tileBorderEnabled ?? true;
  const labelColor = cfg.labelColor || '#ffffff';
  const labelSize = Math.max(9, Math.min(20, cfg.labelSize ?? 11));
  const showLabel = cfg.showLabels ?? true;
  const useMonogramOnly = cfg.useMonogramOnly ?? true;
  const faviconUrl = !useMonogramOnly ? safeDataImageUrl(site.favicon) : null;

  const radiusStyle =
    iconStyle === 'circle'
      ? '9999px'
      : iconStyle === 'square'
      ? '6px'
      : iconStyle === 'squircle'
      ? '30%'
      : iconStyle === 'none'
      ? '0px'
      : '16px';

  return (
    <a
      href={href}
      target={cfg.openInNewTab ? '_blank' : undefined}
      rel={cfg.openInNewTab ? 'noopener noreferrer' : 'noreferrer'}
      onPointerDown={(e) => e.stopPropagation()}
      className="group flex flex-col items-center gap-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-xl p-1 transition-transform duration-150 hover:-translate-y-0.5"
      style={{ width: `${itemWidth}px` }}
    >
      <div
        className="flex items-center justify-center overflow-hidden transition-colors"
        style={{
          width: `${iconSize}px`,
          height: `${iconSize}px`,
          borderRadius: radiusStyle,
          backgroundColor:
            iconStyle === 'none' ? 'transparent' : hexToRgba(tileBgColor, tileBgOpacity),
          backdropFilter:
            iconStyle === 'none' || tileBlur <= 0 ? undefined : `blur(${tileBlur}px)`,
          WebkitBackdropFilter:
            iconStyle === 'none' || tileBlur <= 0 ? undefined : `blur(${tileBlur}px)`,
          border:
            iconStyle !== 'none' && tileBorderEnabled
              ? '1px solid rgba(255, 255, 255, 0.14)'
              : '1px solid transparent',
        }}
      >
        {!useMonogramOnly && faviconUrl && !imgFailed ? (
          <img
            src={faviconUrl}
            alt={label}
            decoding="async"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{ width: `${innerImgSize}px`, height: `${innerImgSize}px` }}
            className="object-contain"
          />
        ) : (
          <span
            className="font-semibold"
            style={{ color: labelColor, fontSize: `${Math.max(12, Math.round(iconSize * 0.36))}px` }}
          >
            {initial}
          </span>
        )}
      </div>
      {showLabel && (
        <span
          className="font-medium truncate w-full text-center leading-tight opacity-85 group-hover:opacity-100"
          style={{ color: labelColor, fontSize: `${labelSize}px` }}
        >
          {label}
        </span>
      )}
    </a>
  );
});

export const TopSitesWidget: React.FC<TopSitesWidgetProps> = React.memo(({
  instance,
  firefoxSites,
  manualSites,
}) => {
  const cfg = instance.config as TopSitesConfig;
  const maxItems = Math.max(1, Math.min(20, cfg.maxItems || 6));
  const gap = Math.max(2, Math.min(48, cfg.gap ?? 8));
  const columns = Math.max(0, Math.min(10, cfg.columns ?? 0));

  const list =
    cfg.source === 'manual' || firefoxSites.length === 0
      ? manualSites.slice(0, maxItems)
      : firefoxSites.slice(0, maxItems);

  if (columns > 0) {
    return (
      <div
        className="w-full h-full grid place-items-center overflow-auto eifokladka-scroll"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
      >
        {list.map((site) => (
          <FaviconTile key={site.id} site={site} cfg={cfg} />
        ))}
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex flex-wrap items-center justify-center overflow-auto eifokladka-scroll"
      style={{ gap: `${gap}px` }}
    >
      {list.map((site) => (
        <FaviconTile key={site.id} site={site} cfg={cfg} />
      ))}
    </div>
  );
});
