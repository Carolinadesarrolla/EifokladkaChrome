import React, { useEffect, useRef, useState } from 'react';
import { WallpaperTransitionDirection, WallpaperTransitionType } from '../../types/app';
import { TRANSITION_DIRECTIONS_MAP } from '../../utils/layoutPresets';

interface WallpaperCrossfadeProps {
  src: string;
  alt: string;
  blur: number;
  brightness: number;
  saturation: number;
  transitionType?: WallpaperTransitionType;
  transitionDirection?: WallpaperTransitionDirection;
  transitionDurationMs?: number;
  onError: () => void;
}

const RANDOMIZABLE_TRANSITIONS: WallpaperTransitionType[] = [
  'fade',
  'zoom',
  'slide',
  'blurFade',
  'curtain',
  'flip',
  'iris',
  'split',
];

/**
 * Resolves `'random'` transition type or `'random'` direction into a concrete
 * animation type and direction (strictly within the chosen animation's valid variants).
 */
export function resolveWallpaperTransition(
  type: WallpaperTransitionType,
  direction?: WallpaperTransitionDirection
): {
  type: WallpaperTransitionType;
  direction?: WallpaperTransitionDirection;
} {
  if (type === 'none') return { type: 'none' };

  const concreteType: WallpaperTransitionType =
    type === 'random'
      ? RANDOMIZABLE_TRANSITIONS[Math.floor(Math.random() * RANDOMIZABLE_TRANSITIONS.length)]
      : type;

  const validDirs = (TRANSITION_DIRECTIONS_MAP[concreteType] || []).filter(
    (d) => d !== 'random'
  );

  if (validDirs.length === 0) {
    return { type: concreteType };
  }

  let concreteDir: WallpaperTransitionDirection;
  if (type === 'random' || !direction || direction === 'random' || !validDirs.includes(direction)) {
    concreteDir = validDirs[Math.floor(Math.random() * validDirs.length)];
  } else {
    concreteDir = direction;
  }

  return { type: concreteType, direction: concreteDir };
}

export function getTransitionClasses(
  type: WallpaperTransitionType,
  direction?: WallpaperTransitionDirection
): {
  incoming: string;
  outgoing: string;
  prevOnTop: boolean;
} {
  if (type === 'none') {
    return { incoming: '', outgoing: '', prevOnTop: false };
  }
  if (type === 'fade' || type === 'random') {
    return { incoming: 'wp-anim wp-anim-fade', outgoing: '', prevOnTop: false };
  }

  const dir =
    direction && direction !== 'random'
      ? direction
      : type === 'zoom' || type === 'blurFade' || type === 'iris'
      ? 'in'
      : type === 'split'
      ? 'horizontal'
      : 'left';

  if (type === 'iris') {
    if (dir === 'out') {
      return {
        incoming: 'wp-anim wp-anim-iris-out-bg',
        outgoing: 'wp-anim wp-anim-iris-out-prev',
        prevOnTop: true,
      };
    }
    return {
      incoming: 'wp-anim wp-anim-iris-in',
      outgoing: '',
      prevOnTop: false,
    };
  }

  if (type === 'split') {
    return {
      incoming: 'wp-anim wp-anim-split-bg',
      outgoing: '',
      prevOnTop: true,
    };
  }

  if (type === 'flip') {
    return {
      incoming: `wp-anim-linear wp-anim-flip-${dir}`,
      outgoing: `wp-anim-linear wp-anim-flip-${dir}-prev`,
      prevOnTop: false,
    };
  }

  if (type === 'slide' || type === 'zoom') {
    return {
      incoming: `wp-anim wp-anim-${type}-${dir}`,
      outgoing: `wp-anim wp-anim-${type}-${dir}-prev`,
      prevOnTop: false,
    };
  }

  return {
    incoming: `wp-anim wp-anim-${type}-${dir}`,
    outgoing: '',
    prevOnTop: false,
  };
}

/**
 * Dual-layer GPU-composited wallpaper surface supporting all transition modes
 * including randomized animations, per-animation randomized variants, outgoing motion,
 * iris-out reverse mask, and dual-panel cinema split doors.
 */
export const WallpaperCrossfade: React.FC<WallpaperCrossfadeProps> = React.memo(
  ({
    src,
    alt,
    blur,
    brightness,
    saturation,
    transitionType = 'fade',
    transitionDirection,
    transitionDurationMs = 700,
    onError,
  }) => {
    const [prevSrc, setPrevSrc] = useState<string | null>(null);
    const [activeSrc, setActiveSrc] = useState<string>(src);
    const [ready, setReady] = useState(true);
    const [animKey, setAnimKey] = useState(0);
    const [resolvedAnim, setResolvedAnim] = useState<{
      type: WallpaperTransitionType;
      direction?: WallpaperTransitionDirection;
    }>(() => resolveWallpaperTransition(transitionType, transitionDirection));

    const activeImgRef = useRef<HTMLImageElement | null>(null);

    useEffect(() => {
      if (src === activeSrc) return;
      setPrevSrc(activeSrc);
      setActiveSrc(src);
      setReady(false);
      setResolvedAnim(resolveWallpaperTransition(transitionType, transitionDirection));
      setAnimKey((k) => k + 1);
    }, [src, activeSrc, transitionType, transitionDirection]);

    // Data URLs and already-cached images may finish decoding before onLoad fires.
    useEffect(() => {
      if (ready) return;
      const el = activeImgRef.current;
      if (el && el.complete && el.naturalWidth > 0) {
        setReady(true);
      }
    }, [ready, animKey, activeSrc]);

    const effectiveMs =
      transitionType === 'none' ? 0 : Math.max(100, Math.min(4000, transitionDurationMs));

    useEffect(() => {
      if (!prevSrc || !ready) return;
      if (effectiveMs <= 0) {
        setPrevSrc(null);
        return;
      }
      const id = window.setTimeout(() => {
        setPrevSrc(null);
      }, effectiveMs + 80);
      return () => window.clearTimeout(id);
    }, [prevSrc, ready, effectiveMs]);

    const filterEnd = `blur(${blur}px) brightness(${brightness}%) saturate(${saturation}%)`;
    const filterVeil = `blur(${blur + 20}px) brightness(${brightness}%) saturate(${saturation}%)`;
    const isTransitioning = Boolean(ready && prevSrc && resolvedAnim.type !== 'none');
    const classes = isTransitioning
      ? getTransitionClasses(resolvedAnim.type, resolvedAnim.direction)
      : { incoming: '', outgoing: '', prevOnTop: false };
    const isBlurFade = isTransitioning && resolvedAnim.type === 'blurFade';
    const isSplit = isTransitioning && resolvedAnim.type === 'split';
    const splitAxis = resolvedAnim.direction === 'vertical' ? 'v' : 'h';
    const veilDir = resolvedAnim.direction === 'out' ? 'out' : 'in';

    const prevLayer =
      prevSrc && !isSplit ? (
        <img
          key={`prev-${animKey}`}
          src={prevSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover scale-[1.03] ${classes.outgoing}`}
          style={{
            filter: filterEnd,
            zIndex: classes.prevOnTop ? 2 : 1,
            animationDuration: effectiveMs > 0 ? `${effectiveMs}ms` : undefined,
          }}
        />
      ) : null;

    return (
      <div
        className="eifokladka-wallpaper absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#0a0c12]"
        style={{ contain: 'strict' }}
      >
        {!classes.prevOnTop && prevLayer}

        {isBlurFade && prevSrc && (
          <img
            key={`prev-veil-${animKey}`}
            src={prevSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-[1.03] wp-anim wp-anim-blurFade-prev-veil"
            style={{
              filter: filterVeil,
              zIndex: 1,
              animationDuration: `${effectiveMs}ms`,
            }}
          />
        )}

        <img
          ref={activeImgRef}
          key={`active-${animKey}`}
          src={activeSrc}
          alt={alt}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setReady(true)}
          onError={() => {
            setReady(true);
            onError();
          }}
          className={`absolute inset-0 w-full h-full object-cover scale-[1.03] ${classes.incoming}`}
          style={{
            filter: filterEnd,
            opacity: ready ? 1 : 0,
            zIndex: classes.prevOnTop ? 1 : 2,
            animationDuration: effectiveMs > 0 ? `${effectiveMs}ms` : undefined,
          }}
        />

        {classes.prevOnTop && prevLayer}

        {isSplit && prevSrc && (
          <>
            <img
              key={`split-a-${animKey}`}
              src={prevSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover wp-anim wp-anim-split-${splitAxis}-a`}
              style={{
                filter: filterEnd,
                zIndex: 3,
                animationDuration: `${effectiveMs}ms`,
              }}
            />
            <img
              key={`split-b-${animKey}`}
              src={prevSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover wp-anim wp-anim-split-${splitAxis}-b`}
              style={{
                filter: filterEnd,
                zIndex: 3,
                animationDuration: `${effectiveMs}ms`,
              }}
            />
          </>
        )}

        {isBlurFade && (
          <img
            key={`veil-${animKey}`}
            src={activeSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover scale-[1.03] wp-anim wp-anim-blurFade-veil-${veilDir}`}
            style={{
              filter: filterVeil,
              zIndex: 3,
              animationDuration: `${effectiveMs}ms`,
            }}
          />
        )}
      </div>
    );
  }
);
WallpaperCrossfade.displayName = 'WallpaperCrossfade';
