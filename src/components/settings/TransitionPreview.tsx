import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { WallpaperTransitionDirection, WallpaperTransitionType } from '../../types/app';
import { BUILTIN_WALLPAPERS } from '../../data/defaults';
import {
  getTransitionClasses,
  resolveWallpaperTransition,
} from '../canvas/WallpaperCrossfade';
import { subscribePausableInterval } from '../../utils/scheduler';

interface TransitionPreviewProps {
  transitionType: WallpaperTransitionType;
  transitionDirection?: WallpaperTransitionDirection;
  durationMs: number;
  label: string;
  playLabel: string;
  compact?: boolean;
  active?: boolean;
}

/**
 * Self-contained live transition preview cycling through the bundled
 * BUILTIN_WALLPAPERS assets (zero external API calls, paused automatically when tab is hidden).
 */
export const TransitionPreview: React.FC<TransitionPreviewProps> = React.memo(
  ({
    transitionType,
    transitionDirection,
    durationMs,
    label,
    playLabel,
    compact = false,
    active = false,
  }) => {
    const [idx, setIdx] = useState(0);
    const [prevIdx, setPrevIdx] = useState<number | null>(null);
    const [runKey, setRunKey] = useState(0);
    const [resolvedAnim, setResolvedAnim] = useState<{
      type: WallpaperTransitionType;
      direction?: WallpaperTransitionDirection;
    }>(() => resolveWallpaperTransition(transitionType, transitionDirection));

    const effectiveMs =
      transitionType === 'none' ? 0 : Math.max(150, Math.min(3500, durationMs));

    const triggerSwap = () => {
      setResolvedAnim(resolveWallpaperTransition(transitionType, transitionDirection));
      setPrevIdx(idx);
      setIdx((cur) => (cur + 1) % BUILTIN_WALLPAPERS.length);
      setRunKey((k) => k + 1);
    };

    useEffect(() => {
      if (!active) return;
      triggerSwap();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active, transitionType, transitionDirection]);

    // Visibility-aware cycle: automatically pauses when tab is hidden
    useEffect(() => {
      if (!active) return;
      const cycleMs = Math.max(2400, effectiveMs + 1600);
      return subscribePausableInterval(
        cycleMs,
        () => {
          setResolvedAnim(resolveWallpaperTransition(transitionType, transitionDirection));
          setIdx((cur) => {
            setPrevIdx(cur);
            return (cur + 1) % BUILTIN_WALLPAPERS.length;
          });
          setRunKey((k) => k + 1);
        },
        false
      );
    }, [active, effectiveMs, transitionType, transitionDirection]);

    useEffect(() => {
      if (prevIdx === null) return;
      const t = window.setTimeout(() => setPrevIdx(null), effectiveMs + 80);
      return () => window.clearTimeout(t);
    }, [prevIdx, runKey, effectiveMs]);

    const currentWp = BUILTIN_WALLPAPERS[idx];
    const prevWp = prevIdx !== null ? BUILTIN_WALLPAPERS[prevIdx] : null;
    const isTransitioning = Boolean(prevWp && resolvedAnim.type !== 'none');
    const classes = isTransitioning
      ? getTransitionClasses(resolvedAnim.type, resolvedAnim.direction)
      : { incoming: '', outgoing: '', prevOnTop: false };
    const isBlurFade = isTransitioning && resolvedAnim.type === 'blurFade';
    const isSplit = isTransitioning && resolvedAnim.type === 'split';
    const splitAxis = resolvedAnim.direction === 'vertical' ? 'v' : 'h';
    const veilDir = resolvedAnim.direction === 'out' ? 'out' : 'in';

    const prevLayer =
      prevWp && !isSplit ? (
        <img
          key={`prev-${runKey}`}
          src={prevWp.url}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover scale-[1.04] ${classes.outgoing}`}
          style={{
            zIndex: classes.prevOnTop ? 2 : 1,
            animationDuration: effectiveMs > 0 ? `${effectiveMs}ms` : undefined,
          }}
        />
      ) : null;

    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-[#0e1118] select-none ${
          compact ? 'aspect-[16/9] w-full' : 'aspect-[16/9] w-full max-h-[150px]'
        }`}
      >
        {!classes.prevOnTop && prevLayer}
        {isBlurFade && prevWp && (
          <img
            key={`prev-veil-${runKey}`}
            src={prevWp.url}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover scale-[1.04] wp-anim wp-anim-blurFade-prev-veil"
            style={{
              filter: 'blur(12px) brightness(96%) saturate(100%)',
              zIndex: 1,
              animationDuration: `${effectiveMs}ms`,
            }}
          />
        )}
        <img
          key={`${idx}-${runKey}`}
          src={currentWp.url}
          alt={label}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover scale-[1.04] ${classes.incoming}`}
          style={{
            zIndex: classes.prevOnTop ? 1 : 2,
            animationDuration: effectiveMs > 0 ? `${effectiveMs}ms` : undefined,
          }}
        />
        {classes.prevOnTop && prevLayer}
        {isSplit && prevWp && (
          <>
            <img
              key={`split-a-${runKey}`}
              src={prevWp.url}
              alt=""
              aria-hidden="true"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover wp-anim wp-anim-split-${splitAxis}-a`}
              style={{
                zIndex: 3,
                animationDuration: `${effectiveMs}ms`,
              }}
            />
            <img
              key={`split-b-${runKey}`}
              src={prevWp.url}
              alt=""
              aria-hidden="true"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover wp-anim wp-anim-split-${splitAxis}-b`}
              style={{
                zIndex: 3,
                animationDuration: `${effectiveMs}ms`,
              }}
            />
          </>
        )}
        {isBlurFade && (
          <img
            key={`veil-${idx}-${runKey}`}
            src={currentWp.url}
            alt=""
            aria-hidden="true"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover scale-[1.04] wp-anim wp-anim-blurFade-veil-${veilDir}`}
            style={{
              filter: 'blur(12px) brightness(96%) saturate(100%)',
              zIndex: 3,
              animationDuration: `${effectiveMs}ms`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 z-20">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerSwap();
            }}
            title={playLabel}
            aria-label={playLabel}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 hover:bg-black/75 text-[10px] font-medium text-white backdrop-blur-sm cursor-pointer transition-colors"
          >
            <Play className="w-2.5 h-2.5 fill-current" />
            {!compact && <span>{playLabel}</span>}
          </button>
        </div>
        {!compact && (
          <div className="absolute bottom-1.5 left-2 text-[10px] font-medium text-white/90 drop-shadow z-20">
            {label} · {transitionType === 'none' ? '0 ms' : `${effectiveMs} ms`}
          </div>
        )}
      </div>
    );
  }
);
TransitionPreview.displayName = 'TransitionPreview';
