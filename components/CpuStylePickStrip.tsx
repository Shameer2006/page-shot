import {Sparkles} from 'lucide-react';
import React from 'react';
import {PART_STYLE_CATALOG} from '../constants';
import {CpuStyleShowcaseState} from '../types';
import {PartPreviewSvg} from './StickFigureSvg';

interface CpuStylePickStripProps {
  showcase: CpuStyleShowcaseState;
}

/**
 * Compact, non-blocking hand-sketched cream-paper CPU Style Picker Strip.
 * Appears cleanly near the upper-middle of the notebook whenever a CPU rival
 * earns Stage 1 (Head), 2 (Body), 3 (Legs), 4 (Arms/Hands), or 5 (Weapon), sweeping
 * across the 4 SVG style cards in that CPU's ink color before locking onto its pick.
 * Uses `pointer-events-none` so it never blocks Emote, Flip Book, or Menu taps.
 */
export const CpuStylePickStrip: React.FC<CpuStylePickStripProps> = ({
  showcase,
}) => {
  const {primaryPick, extraCount, highlightedVariant, isLocked} = showcase;
  const catalog = PART_STYLE_CATALOG[primaryPick.partKey];
  const chosenMeta = catalog.variants[primaryPick.chosenVariant];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={
        isLocked
          ? `${primaryPick.compName} picked ${chosenMeta.name} ${catalog.label} for box ${primaryPick.digit}`
          : `${primaryPick.compName} picking ${catalog.label} style for box ${primaryPick.digit}`
      }
      className="absolute inset-x-0 top-[26%] sm:top-[28%] [@media(max-height:450px)]:top-[18%] z-[34] flex justify-center px-3 sm:px-6 pointer-events-none select-none">
      <div
        className="relative w-full max-w-[356px] sm:max-w-[424px] rounded-xl bg-[#FFFDF5]/98 border-2 border-[#2B2B2B] shadow-[4px_4px_0px_#2B2B2B] px-2.5 sm:px-3 py-2 [@media(max-height:450px)]:py-1.5 flex flex-col gap-1.5 [@media(max-height:450px)]:gap-1 pageshot-tray-pop"
        style={{
          borderTopWidth: '4px',
          borderTopColor: primaryPick.inkHex,
        }}>
        {/* Small upward notebook pointer tab toward the CPU row */}
        <span
          aria-hidden="true"
          className="absolute -top-[8px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-l-2 border-t-2"
          style={{
            backgroundColor: '#FFFDF5',
            borderColor: primaryPick.inkHex,
          }}
        />

        {/* Compact Header Row */}
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <span
              className="inline-flex items-center justify-center px-1.5 h-5 sm:h-6 rounded font-bold text-[11px] sm:text-xs border shrink-0 leading-none"
              style={{
                color: primaryPick.inkHex,
                borderColor: primaryPick.inkHex,
                backgroundColor: primaryPick.inkSoftBg,
              }}>
              #{primaryPick.digit}
            </span>
            <span
              className="text-xs sm:text-sm [@media(max-height:450px)]:text-[11px] font-bold truncate leading-tight"
              style={{color: primaryPick.inkHex}}>
              {isLocked
                ? `${primaryPick.compName} — Picked: ${chosenMeta.name}!`
                : `${primaryPick.compName} — Box #${primaryPick.digit}: Picking ${catalog.label}...`}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {extraCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-[#FBE98A] border border-[#B48A1E] text-[#1E293B] text-[10px] font-bold leading-none whitespace-nowrap">
                +{extraCount} CPU
              </span>
            )}
            {isLocked ? (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-white text-[10px] sm:text-[11px] font-bold leading-none whitespace-nowrap shadow-sm"
                style={{backgroundColor: primaryPick.inkHex}}>
                <Sparkles size={10} className="shrink-0" />
                <span>{chosenMeta.name}</span>
              </span>
            ) : (
              <span className="text-[10px] font-bold text-[#64748B] leading-none whitespace-nowrap">
                {primaryPick.targetStage}/6
              </span>
            )}
          </div>
        </div>

        {/* 4 Mini SVG Style Cards in the CPU's Ink Color */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {catalog.variants.map((item) => {
            const isHighlighted =
              !isLocked && highlightedVariant === item.variant;
            const isChosen =
              isLocked && primaryPick.chosenVariant === item.variant;
            const isDimmed = isLocked && !isChosen;

            return (
              <div
                key={item.variant}
                className={`relative flex flex-col items-center justify-between rounded-lg px-1 py-1 [@media(max-height:450px)]:py-0.5 border-2 transition-all duration-150 ${
                  isChosen
                    ? 'bg-[#FEF08A] -translate-y-0.5 scale-[1.06]'
                    : isHighlighted
                      ? 'bg-[#FEF9C3] -translate-y-0.5 scale-[1.03]'
                      : isDimmed
                        ? 'bg-[#FDF8EC]/70 border-[#2B2B2B]/25 opacity-45 scale-[0.96]'
                        : 'bg-[#FDF8EC] border-[#2B2B2B]/35'
                }`}
                style={
                  isChosen
                    ? {
                        borderColor: primaryPick.inkHex,
                        boxShadow: `0 0 0 2.5px ${primaryPick.inkHex}45, 2px 2px 0px #2B2B2B`,
                      }
                    : isHighlighted
                      ? {
                          borderColor: primaryPick.inkHex,
                          boxShadow: `0 0 0 2px ${primaryPick.inkHex}30`,
                        }
                      : undefined
                }>
                {/* Bright Ink Check Badge on Locked Winner */}
                {isChosen && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-white flex items-center justify-center border border-[#2B2B2B] shadow-sm"
                    style={{backgroundColor: primaryPick.inkHex}}>
                    <svg
                      viewBox="0 0 12 12"
                      className="w-2.5 h-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M2.2 6.2 L4.8 8.8 L9.8 3.2" />
                    </svg>
                  </span>
                )}

                {/* Mini Hand-Sketched SVG Preview */}
                <div className="w-full h-[36px] sm:h-[44px] [@media(max-height:450px)]:h-[28px] flex items-center justify-center">
                  <PartPreviewSvg
                    partKey={primaryPick.partKey}
                    variant={item.variant}
                    inkHex={primaryPick.inkHex}
                    existingStyles={primaryPick.existingStyles}
                  />
                </div>

                {/* Style Name */}
                <span
                  className={`text-[9px] sm:text-[11px] [@media(max-height:450px)]:text-[9px] font-bold leading-tight truncate max-w-full mt-0.5 ${
                    isChosen ? 'text-[#1E293B]' : 'text-[#334155]'
                  }`}>
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
