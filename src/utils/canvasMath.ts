import { CanvasResponsiveMode, WidgetInstance } from '../types/app';

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface SnapGuides {
  vertical: number[];
  horizontal: number[];
}

export type AlignMode = 'left' | 'centerH' | 'right' | 'top' | 'centerV' | 'bottom';
export type DistributeMode = 'horizontal' | 'vertical';
export type MatchSizeMode = 'width' | 'height';

const EDGE_MARGIN = 8;
const MIN_W = 120;
const MIN_H = 56;
const SMART_SNAP_THRESHOLD = 8;

/**
 * Projects stored widget coordinates (authored at refViewport) into the live viewport.
 * - In 'fixed' mode or when viewport matches reference within 4px, returns exact stored bounds.
 * - In 'adaptive' mode, preserves proportional center placement while keeping widgets
 *   readable and fully inside the visible screen across monitor / split-window changes.
 */
export function projectWidgetBounds(
  bounds: Bounds,
  refViewport: ViewportSize,
  liveViewport: ViewportSize,
  mode: CanvasResponsiveMode = 'adaptive'
): Bounds {
  const refW = Math.max(320, refViewport.width || liveViewport.width);
  const refH = Math.max(240, refViewport.height || liveViewport.height);
  const liveW = Math.max(320, liveViewport.width);
  const liveH = Math.max(240, liveViewport.height);

  if (mode === 'fixed' || (Math.abs(refW - liveW) <= 4 && Math.abs(refH - liveH) <= 4)) {
    return {
      x: Math.round(bounds.x),
      y: Math.round(bounds.y),
      width: Math.round(bounds.width),
      height: Math.round(bounds.height),
    };
  }

  const scaleX = liveW / refW;
  const scaleY = liveH / refH;

  // Gently shrink oversized widgets on narrower screens without blowing up widgets on 4K displays
  const widthFactor = scaleX < 1 ? Math.max(0.62, scaleX) : Math.min(1.12, 1 + (scaleX - 1) * 0.25);
  const heightFactor = scaleY < 1 ? Math.max(0.68, scaleY) : Math.min(1.12, 1 + (scaleY - 1) * 0.25);

  const maxW = Math.max(MIN_W, liveW - EDGE_MARGIN * 2);
  const maxH = Math.max(MIN_H, liveH - EDGE_MARGIN * 2);

  const width = Math.round(Math.max(MIN_W, Math.min(maxW, bounds.width * widthFactor)));
  const height = Math.round(Math.max(MIN_H, Math.min(maxH, bounds.height * heightFactor)));

  const centerRatioX = (bounds.x + bounds.width / 2) / refW;
  const centerRatioY = (bounds.y + bounds.height / 2) / refH;

  const rawX = centerRatioX * liveW - width / 2;
  const rawY = centerRatioY * liveH - height / 2;

  const x = Math.round(Math.max(EDGE_MARGIN, Math.min(liveW - width - EDGE_MARGIN, rawX)));
  const y = Math.round(Math.max(EDGE_MARGIN, Math.min(liveH - height - EDGE_MARGIN, rawY)));

  return { x, y, width, height };
}

/**
 * Inverse projection: converts edited bounds in liveViewport back to stored refViewport coordinates.
 */
export function unprojectWidgetBounds(
  liveBounds: Bounds,
  refViewport: ViewportSize,
  liveViewport: ViewportSize,
  mode: CanvasResponsiveMode = 'adaptive'
): Bounds {
  const refW = Math.max(320, refViewport.width || liveViewport.width);
  const refH = Math.max(240, refViewport.height || liveViewport.height);
  const liveW = Math.max(320, liveViewport.width);
  const liveH = Math.max(240, liveViewport.height);

  if (mode === 'fixed' || (Math.abs(refW - liveW) <= 4 && Math.abs(refH - liveH) <= 4)) {
    return {
      x: Math.round(liveBounds.x),
      y: Math.round(liveBounds.y),
      width: Math.round(liveBounds.width),
      height: Math.round(liveBounds.height),
    };
  }

  const scaleX = liveW / refW;
  const scaleY = liveH / refH;
  const widthFactor = scaleX < 1 ? Math.max(0.62, scaleX) : Math.min(1.12, 1 + (scaleX - 1) * 0.25);
  const heightFactor = scaleY < 1 ? Math.max(0.68, scaleY) : Math.min(1.12, 1 + (scaleY - 1) * 0.25);

  const width = Math.round(Math.max(MIN_W, liveBounds.width / widthFactor));
  const height = Math.round(Math.max(MIN_H, liveBounds.height / heightFactor));

  const centerRatioX = (liveBounds.x + liveBounds.width / 2) / liveW;
  const centerRatioY = (liveBounds.y + liveBounds.height / 2) / liveH;

  const x = Math.round(Math.max(0, Math.min(refW - width, centerRatioX * refW - width / 2)));
  const y = Math.round(Math.max(0, Math.min(refH - height, centerRatioY * refH - height / 2)));

  return { x, y, width, height };
}

/**
 * Computes smart snapping against viewport center and neighboring widgets' edges/centers.
 */
export function computeSmartSnap(
  movingRect: Bounds,
  otherRects: Bounds[],
  viewport: ViewportSize,
  options: {
    showCenterGuides: boolean;
    snapToWidgets: boolean;
    threshold?: number;
  }
): { x: number; y: number; guides: SnapGuides } {
  const thr = options.threshold ?? SMART_SNAP_THRESHOLD;
  const { width: w, height: h } = movingRect;
  let x = movingRect.x;
  let y = movingRect.y;

  const vGuides: number[] = [];
  const hGuides: number[] = [];

  let bestDx = Infinity;
  let snapXTarget: number | null = null;
  let snapVGuide: number | null = null;

  let bestDy = Infinity;
  let snapYTarget: number | null = null;
  let snapHGuide: number | null = null;

  const tryX = (candidateX: number, guidePos: number) => {
    const diff = Math.abs(candidateX - x);
    if (diff <= thr && diff < bestDx) {
      bestDx = diff;
      snapXTarget = candidateX;
      snapVGuide = guidePos;
    }
  };

  const tryY = (candidateY: number, guidePos: number) => {
    const diff = Math.abs(candidateY - y);
    if (diff <= thr && diff < bestDy) {
      bestDy = diff;
      snapYTarget = candidateY;
      snapHGuide = guidePos;
    }
  };

  if (options.showCenterGuides) {
    const cx = Math.round(viewport.width / 2);
    const cy = Math.round(viewport.height / 2);
    tryX(Math.round(cx - w / 2), cx);
    tryY(Math.round(cy - h / 2), cy);
  }

  if (options.snapToWidgets) {
    for (const o of otherRects) {
      const oLeft = o.x;
      const oRight = o.x + o.width;
      const oCx = o.x + o.width / 2;

      const oTop = o.y;
      const oBottom = o.y + o.height;
      const oCy = o.y + o.height / 2;

      // Left-to-left, left-to-right, right-to-right, right-to-left, center-to-center
      tryX(oLeft, oLeft);
      tryX(oRight, oRight);
      tryX(oRight - w, oRight);
      tryX(oLeft - w, oLeft);
      tryX(Math.round(oCx - w / 2), Math.round(oCx));

      // Top-to-top, top-to-bottom, bottom-to-bottom, bottom-to-top, center-to-center
      tryY(oTop, oTop);
      tryY(oBottom, oBottom);
      tryY(oBottom - h, oBottom);
      tryY(oTop - h, oTop);
      tryY(Math.round(oCy - h / 2), Math.round(oCy));
    }
  }

  if (snapXTarget !== null && snapVGuide !== null) {
    x = Math.round(snapXTarget);
    vGuides.push(Math.round(snapVGuide));
  }
  if (snapYTarget !== null && snapHGuide !== null) {
    y = Math.round(snapYTarget);
    hGuides.push(Math.round(snapHGuide));
  }

  x = Math.max(0, Math.min(viewport.width - w, x));
  y = Math.max(0, Math.min(viewport.height - h, y));

  return {
    x,
    y,
    guides: { vertical: vGuides, horizontal: hGuides },
  };
}

export function rectsIntersect(a: Bounds, b: Bounds): boolean {
  return !(
    a.x + a.width < b.x ||
    b.x + b.width < a.x ||
    a.y + a.height < b.y ||
    b.y + b.height < a.y
  );
}

/**
 * Aligns selected widgets relative to their collective bounding box.
 * Returns a map of widgetId -> updated live bounds.
 */
export function computeAlignedBounds(
  selectedItems: Array<{ id: string; bounds: Bounds }>,
  mode: AlignMode
): Record<string, Bounds> {
  if (selectedItems.length < 2) return {};
  const minX = Math.min(...selectedItems.map((i) => i.bounds.x));
  const maxX = Math.max(...selectedItems.map((i) => i.bounds.x + i.bounds.width));
  const minY = Math.min(...selectedItems.map((i) => i.bounds.y));
  const maxY = Math.max(...selectedItems.map((i) => i.bounds.y + i.bounds.height));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const updates: Record<string, Bounds> = {};
  for (const { id, bounds } of selectedItems) {
    let { x, y } = bounds;
    switch (mode) {
      case 'left':
        x = minX;
        break;
      case 'centerH':
        x = Math.round(midX - bounds.width / 2);
        break;
      case 'right':
        x = maxX - bounds.width;
        break;
      case 'top':
        y = minY;
        break;
      case 'centerV':
        y = Math.round(midY - bounds.height / 2);
        break;
      case 'bottom':
        y = maxY - bounds.height;
        break;
    }
    updates[id] = { ...bounds, x: Math.round(x), y: Math.round(y) };
  }
  return updates;
}

/**
 * Evenly distributes 3+ selected widgets along the horizontal or vertical axis.
 */
export function computeDistributedBounds(
  selectedItems: Array<{ id: string; bounds: Bounds }>,
  mode: DistributeMode
): Record<string, Bounds> {
  if (selectedItems.length < 3) return {};
  const updates: Record<string, Bounds> = {};

  if (mode === 'horizontal') {
    const sorted = [...selectedItems].sort((a, b) => a.bounds.x - b.bounds.x);
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalSpan = last.bounds.x + last.bounds.width - first.bounds.x;
    const totalWidths = sorted.reduce((acc, i) => acc + i.bounds.width, 0);
    const gap = (totalSpan - totalWidths) / (sorted.length - 1);

    let cursor = first.bounds.x;
    for (const item of sorted) {
      updates[item.id] = { ...item.bounds, x: Math.round(cursor) };
      cursor += item.bounds.width + gap;
    }
  } else {
    const sorted = [...selectedItems].sort((a, b) => a.bounds.y - b.bounds.y);
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalSpan = last.bounds.y + last.bounds.height - first.bounds.y;
    const totalHeights = sorted.reduce((acc, i) => acc + i.bounds.height, 0);
    const gap = (totalSpan - totalHeights) / (sorted.length - 1);

    let cursor = first.bounds.y;
    for (const item of sorted) {
      updates[item.id] = { ...item.bounds, y: Math.round(cursor) };
      cursor += item.bounds.height + gap;
    }
  }

  return updates;
}

/**
 * Matches width or height of selected widgets to the largest selected dimension, clamped in viewport.
 */
export function computeMatchedSizeBounds(
  selectedItems: Array<{ id: string; bounds: Bounds }>,
  mode: MatchSizeMode,
  viewport: ViewportSize
): Record<string, Bounds> {
  if (selectedItems.length < 2) return {};
  const updates: Record<string, Bounds> = {};
  if (mode === 'width') {
    const targetW = Math.min(
      viewport.width - EDGE_MARGIN * 2,
      Math.max(...selectedItems.map((i) => i.bounds.width))
    );
    for (const { id, bounds } of selectedItems) {
      const clampedX = Math.max(0, Math.min(viewport.width - targetW, bounds.x));
      updates[id] = { ...bounds, x: Math.round(clampedX), width: Math.round(targetW) };
    }
  } else {
    const targetH = Math.min(
      viewport.height - EDGE_MARGIN * 2,
      Math.max(...selectedItems.map((i) => i.bounds.height))
    );
    for (const { id, bounds } of selectedItems) {
      const clampedY = Math.max(0, Math.min(viewport.height - targetH, bounds.y));
      updates[id] = { ...bounds, y: Math.round(clampedY), height: Math.round(targetH) };
    }
  }
  return updates;
}

export function getWidgetBounds(w: WidgetInstance): Bounds {
  return { x: w.x, y: w.y, width: w.width, height: w.height };
}
