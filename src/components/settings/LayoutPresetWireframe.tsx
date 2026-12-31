import React from 'react';
import { LayoutPresetId } from '../../utils/layoutPresets';

interface LayoutPresetWireframeProps {
  preset: LayoutPresetId;
}

/**
 * Crisp miniature SVG schematic showing the exact non-overlapping zones
 * produced by each redesigned layout preset.
 */
export const LayoutPresetWireframe: React.FC<LayoutPresetWireframeProps> = ({ preset }) => {
  return (
    <svg
      viewBox="0 0 120 72"
      className="w-full h-14 rounded-xl bg-[#10141c] border border-white/10"
      aria-hidden="true"
    >
      {preset === 'balanced' && (
        <>
          <rect x="40" y="6" width="40" height="11" rx="2.5" fill="rgba(213,138,120,0.48)" />
          <rect x="34" y="20" width="52" height="5" rx="2" fill="rgba(255,255,255,0.28)" />
          <rect x="28" y="28" width="64" height="7" rx="3.5" fill="rgba(67,143,145,0.4)" />
          <rect x="26" y="38" width="68" height="8" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect x="10" y="50" width="31" height="12" rx="2.5" fill="rgba(213,138,120,0.36)" />
          <rect x="44.5" y="49" width="31" height="14" rx="2.5" fill="rgba(67,143,145,0.45)" />
          <rect x="79" y="50" width="31" height="12" rx="2.5" fill="rgba(213,138,120,0.36)" />
          <rect x="38" y="65" width="44" height="3.5" rx="1.5" fill="rgba(255,255,255,0.22)" />
        </>
      )}

      {preset === 'minimal' && (
        <>
          <rect x="34" y="18" width="52" height="15" rx="3" fill="rgba(213,138,120,0.52)" />
          <rect x="28" y="37" width="64" height="6" rx="2.5" fill="rgba(255,255,255,0.30)" />
          <rect x="22" y="47" width="76" height="9" rx="4.5" fill="rgba(67,143,145,0.42)" />
        </>
      )}

      {preset === 'focus' && (
        <>
          <rect x="8" y="10" width="46" height="13" rx="2.5" fill="rgba(213,138,120,0.5)" />
          <rect x="8" y="27" width="66" height="8" rx="4" fill="rgba(67,143,145,0.42)" />
          <rect x="8" y="39" width="66" height="13" rx="2.5" fill="rgba(255,255,255,0.18)" />
          <rect x="8" y="56" width="42" height="6" rx="2" fill="rgba(255,255,255,0.2)" />
          <rect x="80" y="10" width="32" height="14" rx="2.5" fill="rgba(213,138,120,0.36)" />
          <rect x="80" y="28" width="32" height="17" rx="2.5" fill="rgba(67,143,145,0.38)" />
          <rect x="80" y="49" width="32" height="15" rx="2.5" fill="rgba(255,255,255,0.22)" />
        </>
      )}

      {preset === 'full' && (
        <>
          <rect x="8" y="6" width="32" height="12" rx="2.5" fill="rgba(213,138,120,0.48)" />
          <rect x="44" y="8" width="32" height="8" rx="2" fill="rgba(255,255,255,0.26)" />
          <rect x="80" y="6" width="32" height="12" rx="2.5" fill="rgba(67,143,145,0.42)" />
          <rect x="8" y="22" width="22" height="20" rx="2.5" fill="rgba(255,255,255,0.18)" />
          <rect x="34" y="22" width="52" height="7" rx="3.5" fill="rgba(67,143,145,0.38)" />
          <rect x="34" y="32" width="52" height="10" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect x="90" y="22" width="22" height="20" rx="2.5" fill="rgba(255,255,255,0.18)" />
          <rect x="8" y="47" width="32" height="14" rx="2.5" fill="rgba(213,138,120,0.38)" />
          <rect x="44" y="46" width="32" height="16" rx="2.5" fill="rgba(67,143,145,0.45)" />
          <rect x="80" y="47" width="32" height="14" rx="2.5" fill="rgba(213,138,120,0.38)" />
          <rect x="38" y="64.5" width="44" height="3.5" rx="1.5" fill="rgba(255,255,255,0.22)" />
        </>
      )}
    </svg>
  );
};
