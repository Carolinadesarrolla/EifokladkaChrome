import React from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  Check,
  Maximize2,
  MoveHorizontal,
  MoveVertical,
  Redo2,
  Undo2,
} from 'lucide-react';
import { AppLanguage, CanvasResponsiveMode } from '../../types/app';
import { AlignMode, DistributeMode, MatchSizeMode } from '../../utils/canvasMath';
import { getNextCycleCopy } from '../../i18n/nextCycleCopy';

interface CanvasEditToolbarProps {
  language: AppLanguage;
  selectedCount: number;
  totalWidgets: number;
  canUndo: boolean;
  canRedo: boolean;
  responsiveMode: CanvasResponsiveMode;
  doneLabel: string;
  onAlign: (mode: AlignMode) => void;
  onDistribute: (mode: DistributeMode) => void;
  onMatchSize: (mode: MatchSizeMode) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleResponsive: () => void;
  onDone: () => void;
}

export const CanvasEditToolbar: React.FC<CanvasEditToolbarProps> = ({
  language,
  selectedCount,
  totalWidgets,
  canUndo,
  canRedo,
  responsiveMode,
  doneLabel,
  onAlign,
  onDistribute,
  onMatchSize,
  onSelectAll,
  onClearSelection,
  onUndo,
  onRedo,
  onToggleResponsive,
  onDone,
}) => {
  const c = getNextCycleCopy(language).canvas;
  const canAlign = selectedCount >= 2;
  const canDistribute = selectedCount >= 3;

  const iconBtn =
    'w-8 h-8 rounded-lg flex items-center justify-center text-white/85 hover:text-white hover:bg-white/12 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[965] max-w-[calc(100vw-2rem)] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d111a]/92 backdrop-blur-xl border border-white/14 shadow-2xl text-white overflow-x-auto eifokladka-scroll"
      role="toolbar"
      aria-label={c.responsiveTitle}
    >
      {/* Selection count (clean unboxed metadata) */}
      <div className="flex items-center gap-2 pr-2 border-r border-white/12 text-xs text-white/75 whitespace-nowrap shrink-0 tabular-nums">
        <span className="font-medium text-white/95">{c.selectedCount(selectedCount)}</span>
        {totalWidgets > 0 && (
          <>
            <span aria-hidden="true" className="opacity-40">·</span>
            <button
              type="button"
              onClick={selectedCount === totalWidgets ? onClearSelection : onSelectAll}
              className="text-white/70 hover:text-white underline-offset-2 hover:underline cursor-pointer"
            >
              {selectedCount === totalWidgets ? c.clearSelection : c.selectAll}
            </button>
          </>
        )}
      </div>

      {/* Undo / Redo */}
      <div className="flex items-center gap-0.5 pr-1.5 border-r border-white/12 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title={`${c.undo} (Ctrl+Z)`}
          aria-label={c.undo}
          className={iconBtn}
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title={`${c.redo} (Ctrl+Shift+Z)`}
          aria-label={c.redo}
          className={iconBtn}
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Align & Distribute tools */}
      <div className="flex items-center gap-0.5 pr-1.5 border-r border-white/12 shrink-0">
        <button
          type="button"
          onClick={() => onAlign('left')}
          disabled={!canAlign}
          title={c.alignLeft}
          aria-label={c.alignLeft}
          className={iconBtn}
        >
          <AlignStartVertical className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onAlign('centerH')}
          disabled={!canAlign}
          title={c.alignCenterH}
          aria-label={c.alignCenterH}
          className={iconBtn}
        >
          <AlignCenterVertical className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onAlign('right')}
          disabled={!canAlign}
          title={c.alignRight}
          aria-label={c.alignRight}
          className={iconBtn}
        >
          <AlignEndVertical className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onAlign('top')}
          disabled={!canAlign}
          title={c.alignTop}
          aria-label={c.alignTop}
          className={iconBtn}
        >
          <AlignStartHorizontal className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onAlign('centerV')}
          disabled={!canAlign}
          title={c.alignCenterV}
          aria-label={c.alignCenterV}
          className={iconBtn}
        >
          <AlignCenterHorizontal className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onAlign('bottom')}
          disabled={!canAlign}
          title={c.alignBottom}
          aria-label={c.alignBottom}
          className={iconBtn}
        >
          <AlignEndHorizontal className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDistribute('horizontal')}
          disabled={!canDistribute}
          title={c.distributeH}
          aria-label={c.distributeH}
          className={iconBtn}
        >
          <AlignHorizontalDistributeCenter className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDistribute('vertical')}
          disabled={!canDistribute}
          title={c.distributeV}
          aria-label={c.distributeV}
          className={iconBtn}
        >
          <AlignVerticalDistributeCenter className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onMatchSize('width')}
          disabled={!canAlign}
          title={c.matchWidth}
          aria-label={c.matchWidth}
          className={iconBtn}
        >
          <MoveHorizontal className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onMatchSize('height')}
          disabled={!canAlign}
          title={c.matchHeight}
          aria-label={c.matchHeight}
          className={iconBtn}
        >
          <MoveVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Responsive mode toggle */}
      <button
        type="button"
        onClick={onToggleResponsive}
        title={c.responsiveDesc}
        className="h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-white hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Maximize2 className="w-3.5 h-3.5 text-[#438F91]" />
        <span>{responsiveMode === 'adaptive' ? c.adaptiveMode : c.fixedMode}</span>
      </button>

      {/* Primary exit action */}
      <button
        id="tour-done-editing"
        type="button"
        onClick={onDone}
        className="h-8 px-3.5 rounded-lg bg-[#D58A78] text-[#24100C] hover:opacity-92 text-xs font-semibold flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>{doneLabel}</span>
      </button>
    </div>
  );
};
