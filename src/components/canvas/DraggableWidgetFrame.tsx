import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, SlidersHorizontal, Trash2 } from 'lucide-react';
import { LayoutSettings, WidgetInstance } from '../../types/app';
import { Bounds, computeSmartSnap, SnapGuides } from '../../utils/canvasMath';

interface DraggableWidgetFrameProps {
  instance: WidgetInstance;
  displayBounds: Bounds;
  allWidgets: WidgetInstance[];
  allDisplayBounds: Record<string, Bounds>;
  layout: LayoutSettings;
  isEditing: boolean;
  isSelected: boolean;
  selectedIds: string[];
  elevated?: boolean;
  isTourTarget?: boolean;
  label: string;
  configureLabel: string;
  duplicateLabel: string;
  deleteLabel: string;
  onSelect: (id: string, additive: boolean) => void;
  onUpdateBounds: (id: string, next: Bounds) => void;
  onBatchUpdateBounds: (updates: Record<string, Bounds>) => void;
  onConfigure: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onGuidesChange: (guides: SnapGuides) => void;
  children: React.ReactNode;
}

type HandleDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const MIN_WIDTH = 120;
const MIN_HEIGHT = 56;

const RESIZE_HANDLES: { dir: HandleDir; className: string; cursor: string }[] = [
  { dir: 'nw', className: '-top-1.5 -left-1.5 w-3.5 h-3.5 rounded-full', cursor: 'nwse-resize' },
  { dir: 'ne', className: '-top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full', cursor: 'nesw-resize' },
  { dir: 'sw', className: '-bottom-1.5 -left-1.5 w-3.5 h-3.5 rounded-full', cursor: 'nesw-resize' },
  { dir: 'se', className: '-bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full', cursor: 'nwse-resize' },
  { dir: 'n', className: '-top-1 left-4 right-4 h-2', cursor: 'ns-resize' },
  { dir: 's', className: '-bottom-1 left-4 right-4 h-2', cursor: 'ns-resize' },
  { dir: 'w', className: '-left-1 top-4 bottom-4 w-2', cursor: 'ew-resize' },
  { dir: 'e', className: '-right-1 top-4 bottom-4 w-2', cursor: 'ew-resize' },
];

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function overlapArea(a: Rect, b: Rect): number {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return ix * iy;
}

function guidesEqual(a: SnapGuides, b: SnapGuides): boolean {
  if (a.vertical.length !== b.vertical.length || a.horizontal.length !== b.horizontal.length) {
    return false;
  }
  for (let i = 0; i < a.vertical.length; i++) {
    if (a.vertical[i] !== b.vertical[i]) return false;
  }
  for (let i = 0; i < a.horizontal.length; i++) {
    if (a.horizontal[i] !== b.horizontal[i]) return false;
  }
  return true;
}

export const DraggableWidgetFrame: React.FC<DraggableWidgetFrameProps> = React.memo(
  ({
    instance,
    displayBounds,
    allWidgets,
    allDisplayBounds,
    layout,
    isEditing,
    isSelected,
    selectedIds,
    elevated = false,
    label,
    configureLabel,
    duplicateLabel,
    deleteLabel,
    onSelect,
    onUpdateBounds,
    onBatchUpdateBounds,
    onConfigure,
    onDuplicate,
    onDelete,
    onGuidesChange,
    isTourTarget = false,
    children,
  }) => {
    const [dragging, setDragging] = useState(false);
    const [hovered, setHovered] = useState(false);
    const frameRef = useRef<HTMLDivElement>(null);
    const resizeRafRef = useRef<number | null>(null);
    const pendingResizeRef = useRef<Bounds | null>(null);
    const lastGuidesRef = useRef<SnapGuides>({ vertical: [], horizontal: [] });

    const startRef = useRef<{
      mode: 'move' | HandleDir;
      pointerX: number;
      pointerY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      latestX: number;
      latestY: number;
      latestW: number;
      latestH: number;
      groupMembers: Array<{ id: string; orig: Bounds; el: HTMLElement | null }>;
      minGroupDx: number;
      maxGroupDx: number;
      minGroupDy: number;
      maxGroupDy: number;
    } | null>(null);

    useEffect(() => {
      return () => {
        if (resizeRafRef.current !== null) {
          window.cancelAnimationFrame(resizeRafRef.current);
          resizeRafRef.current = null;
        }
      };
    }, []);

    const snap = (val: number) => {
      if (layout.movementMode === 'grid' && layout.gridSize > 1) {
        return Math.round(val / layout.gridSize) * layout.gridSize;
      }
      return Math.round(val);
    };

    const emitGuides = (next: SnapGuides) => {
      if (guidesEqual(lastGuidesRef.current, next)) return;
      lastGuidesRef.current = next;
      onGuidesChange(next);
    };

    const canInteract = isEditing && !layout.locked;

    // Smart collision- & viewport-edge-aware placement for the mini action bar
    const barStyle = useMemo<React.CSSProperties>(() => {
      if (!isEditing) return {};
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
      const estW = Math.min(230, Math.max(150, label.length * 7 + 108));
      const estH = 30;
      const pad = 6;
      const margin = 6;

      const others: Rect[] = allWidgets
        .filter((w) => w.enabled && w.id !== instance.id)
        .map((w) => {
          const b = allDisplayBounds[w.id] || w;
          return { x: b.x, y: b.y, w: b.width, h: b.height };
        });

      const { x, y, width, height } = displayBounds;
      const candidates: { style: React.CSSProperties; rect: Rect; pref: number }[] = [
        { style: { top: -(estH + pad), left: 0 }, rect: { x, y: y - estH - pad, w: estW, h: estH }, pref: 0 },
        { style: { top: -(estH + pad), right: 0 }, rect: { x: x + width - estW, y: y - estH - pad, w: estW, h: estH }, pref: 1 },
        { style: { top: height + pad, left: 0 }, rect: { x, y: y + height + pad, w: estW, h: estH }, pref: 2 },
        { style: { top: height + pad, right: 0 }, rect: { x: x + width - estW, y: y + height + pad, w: estW, h: estH }, pref: 3 },
        { style: { top: 0, left: width + pad }, rect: { x: x + width + pad, y, w: estW, h: estH }, pref: 4 },
        { style: { top: 0, right: width + pad }, rect: { x: x - estW - pad, y, w: estW, h: estH }, pref: 5 },
        { style: { top: pad, left: pad }, rect: { x: x + pad, y: y + pad, w: estW, h: estH }, pref: 6 },
        { style: { top: pad, right: pad }, rect: { x: x + width - estW - pad, y: y + pad, w: estW, h: estH }, pref: 7 },
        { style: { bottom: pad, left: pad }, rect: { x: x + pad, y: y + height - estH - pad, w: estW, h: estH }, pref: 8 },
      ];

      let best = candidates[0];
      let bestScore = Infinity;

      for (const c of candidates) {
        const r = c.rect;
        const clipLeft = Math.max(0, margin - r.x);
        const clipTop = Math.max(0, margin - r.y);
        const clipRight = Math.max(0, r.x + r.w - (vw - margin));
        const clipBottom = Math.max(0, r.y + r.h - (vh - margin));
        const outsidePenalty = (clipLeft + clipTop + clipRight + clipBottom) * 500;

        let widgetOverlap = 0;
        for (const o of others) {
          widgetOverlap += overlapArea(r, o);
        }

        const score = outsidePenalty + widgetOverlap + c.pref * 10;
        if (score < bestScore) {
          bestScore = score;
          best = c;
        }
      }

      return best.style;
    }, [allDisplayBounds, allWidgets, displayBounds, instance.id, isEditing, label.length]);

    const beginDrag = (e: React.PointerEvent, mode: 'move' | HandleDir) => {
      if (!canInteract) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();

      const additive = e.shiftKey || e.metaKey || e.ctrlKey;
      if (mode === 'move' && additive) {
        onSelect(instance.id, true);
        return;
      }

      if (!isSelected) {
        onSelect(instance.id, false);
      }

      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDragging(true);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const activeGroupIds =
        mode === 'move' && isSelected && selectedIds.length > 1
          ? selectedIds
          : [instance.id];

      const groupMembers = activeGroupIds.map((gid) => {
        const orig = allDisplayBounds[gid] || displayBounds;
        const el = document.querySelector<HTMLElement>(`[data-widget-id="${gid}"]`);
        return { id: gid, orig, el };
      });

      let minGroupDx = -Infinity;
      let maxGroupDx = Infinity;
      let minGroupDy = -Infinity;
      let maxGroupDy = Infinity;
      for (const m of groupMembers) {
        minGroupDx = Math.max(minGroupDx, -m.orig.x);
        maxGroupDx = Math.min(maxGroupDx, vw - (m.orig.x + m.orig.width));
        minGroupDy = Math.max(minGroupDy, -m.orig.y);
        maxGroupDy = Math.min(maxGroupDy, vh - (m.orig.y + m.orig.height));
      }

      startRef.current = {
        mode,
        pointerX: e.clientX,
        pointerY: e.clientY,
        origX: displayBounds.x,
        origY: displayBounds.y,
        origW: displayBounds.width,
        origH: displayBounds.height,
        latestX: displayBounds.x,
        latestY: displayBounds.y,
        latestW: displayBounds.width,
        latestH: displayBounds.height,
        groupMembers,
        minGroupDx,
        maxGroupDx,
        minGroupDy,
        maxGroupDy,
      };
    };

    const handleMove = (e: React.PointerEvent) => {
      const s = startRef.current;
      if (!s) return;
      e.stopPropagation();

      const dx = e.clientX - s.pointerX;
      const dy = e.clientY - s.pointerY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let x = s.origX;
      let y = s.origY;
      let w = s.origW;
      let h = s.origH;

      if (s.mode === 'move') {
        const isGroup = s.groupMembers.length > 1;
        const groupIdSet = new Set(s.groupMembers.map((m) => m.id));
        const otherRects: Bounds[] = allWidgets
          .filter((item) => item.enabled && !groupIdSet.has(item.id))
          .map((item) => allDisplayBounds[item.id] || item);

        let targetX = snap(s.origX + dx);
        let targetY = snap(s.origY + dy);

        // Compute smart snap relative to the dragged widget or the group's bounding box
        if (!isGroup) {
          const snapped = computeSmartSnap(
            { x: targetX, y: targetY, width: w, height: h },
            otherRects,
            { width: vw, height: vh },
            {
              showCenterGuides: layout.showCenterGuides,
              snapToWidgets: layout.snapToWidgets ?? true,
            }
          );
          targetX = snapped.x;
          targetY = snapped.y;
          emitGuides(snapped.guides);
        } else {
          const clampedDx = Math.max(s.minGroupDx, Math.min(s.maxGroupDx, targetX - s.origX));
          const clampedDy = Math.max(s.minGroupDy, Math.min(s.maxGroupDy, targetY - s.origY));
          targetX = s.origX + clampedDx;
          targetY = s.origY + clampedDy;

          // Snap collective group bounding box to center / neighbors
          const gMinX = Math.min(...s.groupMembers.map((m) => m.orig.x)) + clampedDx;
          const gMaxX = Math.max(...s.groupMembers.map((m) => m.orig.x + m.orig.width)) + clampedDx;
          const gMinY = Math.min(...s.groupMembers.map((m) => m.orig.y)) + clampedDy;
          const gMaxY = Math.max(...s.groupMembers.map((m) => m.orig.y + m.orig.height)) + clampedDy;
          const snapped = computeSmartSnap(
            { x: gMinX, y: gMinY, width: gMaxX - gMinX, height: gMaxY - gMinY },
            otherRects,
            { width: vw, height: vh },
            {
              showCenterGuides: layout.showCenterGuides,
              snapToWidgets: layout.snapToWidgets ?? true,
            }
          );
          const extraDx = snapped.x - gMinX;
          const extraDy = snapped.y - gMinY;
          targetX = s.origX + Math.max(s.minGroupDx, Math.min(s.maxGroupDx, clampedDx + extraDx));
          targetY = s.origY + Math.max(s.minGroupDy, Math.min(s.maxGroupDy, clampedDy + extraDy));
          emitGuides(snapped.guides);
        }

        s.latestX = targetX;
        s.latestY = targetY;

        const appliedDx = targetX - s.origX;
        const appliedDy = targetY - s.origY;

        // GPU-composited drag preview: zero React re-renders during drag for single or group
        for (const m of s.groupMembers) {
          if (m.el) {
            m.el.style.transform = `translate3d(${appliedDx}px, ${appliedDy}px, 0)`;
          }
        }
        return;
      }

      if (s.mode.includes('e')) {
        w = Math.max(MIN_WIDTH, snap(s.origW + dx));
      }
      if (s.mode.includes('s')) {
        h = Math.max(MIN_HEIGHT, snap(s.origH + dy));
      }
      if (s.mode.includes('w')) {
        const nextW = Math.max(MIN_WIDTH, snap(s.origW - dx));
        const shift = s.origW - nextW;
        x = Math.max(0, s.origX + shift);
        w = nextW;
      }
      if (s.mode.includes('n')) {
        const nextH = Math.max(MIN_HEIGHT, snap(s.origH - dy));
        const shift = s.origH - nextH;
        y = Math.max(0, s.origY + shift);
        h = nextH;
      }
      w = Math.min(vw - x, w);
      h = Math.min(vh - y, h);

      s.latestX = x;
      s.latestY = y;
      s.latestW = w;
      s.latestH = h;

      emitGuides({ vertical: [], horizontal: [] });

      pendingResizeRef.current = { x, y, width: w, height: h };
      if (resizeRafRef.current === null) {
        resizeRafRef.current = window.requestAnimationFrame(() => {
          resizeRafRef.current = null;
          const pending = pendingResizeRef.current;
          if (pending) {
            pendingResizeRef.current = null;
            onUpdateBounds(instance.id, pending);
          }
        });
      }
    };

    const endDrag = (e: React.PointerEvent) => {
      const s = startRef.current;
      if (!s) return;
      e.stopPropagation();
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      if (resizeRafRef.current !== null) {
        window.cancelAnimationFrame(resizeRafRef.current);
        resizeRafRef.current = null;
      }
      pendingResizeRef.current = null;

      for (const m of s.groupMembers) {
        if (m.el) m.el.style.transform = '';
      }

      const changed =
        s.latestX !== s.origX ||
        s.latestY !== s.origY ||
        s.latestW !== s.origW ||
        s.latestH !== s.origH;

      const deltaX = s.latestX - s.origX;
      const deltaY = s.latestY - s.origY;
      const groupMembers = s.groupMembers;
      const wasMove = s.mode === 'move';

      startRef.current = null;
      setDragging(false);
      emitGuides({ vertical: [], horizontal: [] });

      if (changed) {
        if (wasMove && groupMembers.length > 1) {
          const batch: Record<string, Bounds> = {};
          for (const m of groupMembers) {
            batch[m.id] = {
              ...m.orig,
              x: Math.round(m.orig.x + deltaX),
              y: Math.round(m.orig.y + deltaY),
            };
          }
          onBatchUpdateBounds(batch);
        } else {
          onUpdateBounds(instance.id, {
            x: s.latestX,
            y: s.latestY,
            width: s.latestW,
            height: s.latestH,
          });
        }
      }
    };

    const effectiveZ = dragging
      ? 955
      : elevated
      ? 945
      : isEditing && (isSelected || hovered)
      ? 940
      : instance.zIndex;

    const showMiniBar = isEditing && (selectedIds.length <= 1 || hovered || isSelected);

    return (
      <div
        ref={frameRef}
        data-widget-id={instance.id}
        data-widget-type={instance.type}
        style={{
          position: 'absolute',
          left: `${displayBounds.x}px`,
          top: `${displayBounds.y}px`,
          width: `${displayBounds.width}px`,
          height: `${displayBounds.height}px`,
          zIndex: effectiveZ,
          willChange: dragging ? 'transform' : undefined,
        }}
        onMouseEnter={() => {
          if (isEditing) setHovered(true);
        }}
        onMouseLeave={() => {
          if (hovered) setHovered(false);
        }}
        onPointerDown={(e) => {
          if (canInteract) beginDrag(e, 'move');
        }}
        onPointerMove={handleMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        data-tour-first-widget={isTourTarget ? 'true' : undefined}
        className={`eifokladka-widget group/frame select-none ${
          canInteract ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        {/* Visual edit outline */}
        {isEditing && (
          <div
            className={`pointer-events-none absolute inset-0 rounded-[inherit] border transition-colors ${
              isSelected || dragging
                ? 'border-[#D58A78]/90 bg-[#D58A78]/[0.07] ring-1 ring-[#D58A78]/30'
                : 'border-white/25 border-dashed group-hover/frame:border-white/55'
            }`}
            style={{ borderRadius: `${instance.surface.radius}px` }}
          />
        )}

        {/* Widget Content */}
        <div className={`w-full h-full ${canInteract ? 'pointer-events-none' : ''}`}>
          {children}
        </div>

        {/* Smart Edge/Collision-Aware Edit-Mode Mini Action Bar */}
        {showMiniBar && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            data-tour-widget-bar={isTourTarget ? 'true' : undefined}
            style={barStyle}
            className="absolute z-30 flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d1119]/95 border border-white/18 backdrop-blur-xl shadow-xl text-white/90 whitespace-nowrap"
          >
            <span className="text-[11px] font-medium px-1 truncate max-w-[130px] text-white/95">
              {label}
            </span>
            <button
              type="button"
              onClick={() => onConfigure(instance.id)}
              aria-label={configureLabel}
              title={configureLabel}
              className="p-1 rounded hover:bg-white/15 text-white/85 hover:text-white cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(instance.id)}
              aria-label={duplicateLabel}
              title={duplicateLabel}
              className="p-1 rounded hover:bg-white/15 text-white/85 hover:text-white cursor-pointer"
            >
              <Copy className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(instance.id)}
              aria-label={deleteLabel}
              title={deleteLabel}
              className="p-1 rounded hover:bg-rose-500/25 text-white/80 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* 8-direction Resize Handles (hidden when multi-selected to avoid ambiguity) */}
        {canInteract &&
          selectedIds.length <= 1 &&
          RESIZE_HANDLES.map((h) => {
            const isCorner = h.dir.length === 2;
            return (
              <div
                key={h.dir}
                onPointerDown={(e) => beginDrag(e, h.dir)}
                onPointerMove={handleMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                style={{ cursor: h.cursor }}
                className={`absolute z-20 ${h.className} ${
                  isCorner
                    ? 'bg-white border-2 border-[#0c1018] shadow-md opacity-90 hover:scale-110 transition-transform'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
      </div>
    );
  }
);
DraggableWidgetFrame.displayName = 'DraggableWidgetFrame';
