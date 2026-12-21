import {Sparkles} from 'lucide-react';
import React from 'react';
import {BONUS_HEAD_META, PART_STYLE_CATALOG} from '../constants';
import {getSpecialInkDef} from '../profile';
import {HeadVariant, PendingStylePick} from '../types';
import {PartPreviewSvg} from './StickFigureSvg';

interface StylePickerModalProps {
  pendingPick: PendingStylePick;
  inkHex: string;
  inkSoftBg: string;
  specialInkId?: string;
  penStyleId?: string;
  paperStyleClass?: string;
  unlockedHeadVariants?: HeadVariant[];
  showKeyHints: boolean;
  onSelectVariant: (variant: HeadVariant) => void;
  onSelectRandom: () => void;
}

/**
 * Compact, tactile cream-paper hand-sketched Style Picker modal that pops up live
 * whenever a human box advances to Stage 1 (Head), 2 (Body), 3 (Legs), 4 (Arms/Hands), or 5 (Weapon).
 * Displays the 4 starter styles plus any owned bonus Head doodles (Cat, Robot, Ninja, Ghost)
 * in a clean responsive grid that fits 360px phones and 800x360 short-landscape viewports.
 */
export const StylePickerModal: React.FC<StylePickerModalProps> = ({
  pendingPick,
  inkHex,
  inkSoftBg,
  specialInkId,
  penStyleId = 'pen_ballpoint',
  paperStyleClass = 'notebook-paper',
  unlockedHeadVariants = [0, 1, 2, 3],
  showKeyHints,
  onSelectVariant,
  onSelectRandom,
}) => {
  const catalog = PART_STYLE_CATALOG[pendingPick.partKey];
  const specialInk = getSpecialInkDef(specialInkId);
  const accentColor = specialInk?.accentHex ?? inkHex;

  const bonusHeadOptions =
    pendingPick.partKey === 'head'
      ? BONUS_HEAD_META.filter((m) => unlockedHeadVariants.includes(m.variant)).map(
          (m) => ({
            variant: m.variant as HeadVariant,
            name: m.name,
            tagline: m.tagline,
            isBonus: true,
          }),
        )
      : [];

  const allOptions: Array<{
    variant: HeadVariant;
    name: string;
    tagline: string;
    isBonus?: boolean;
  }> = [
    ...catalog.variants.map((v) => ({
      variant: v.variant as HeadVariant,
      name: v.name,
      tagline: v.tagline,
      isBonus: false,
    })),
    ...bonusHeadOptions,
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Box #${pendingPick.digit} — ${catalog.promptTitle}`}
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[38] bg-[#1E140A]/45 backdrop-blur-[1px] overflow-y-auto touch-auto">
      <div className="min-h-full flex flex-col items-center p-2.5 sm:p-4">
        <div
          className={`m-auto w-full max-w-[540px] max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto ${paperStyleClass} border-[3px] border-[#2B2B2B] rounded-xl shadow-[6px_6px_0px_#2B2B2B] p-3 sm:p-4 [@media(max-height:450px)]:p-2.5 flex flex-col gap-2.5 [@media(max-height:450px)]:gap-1.5 pageshot-tray-pop`}>
          {/* Header Row: Box Badge + Rolled Page Pill + Prompt + Random Quick-Pick */}
          <div className="flex flex-wrap items-center justify-between gap-2 pl-6 sm:pl-7">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 [@media(max-height:450px)]:w-7 [@media(max-height:450px)]:h-7 rounded-lg font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm border-2 shrink-0 shadow-[2px_2px_0px_rgba(43,43,43,0.22)]"
                style={{
                  color: accentColor,
                  borderColor: accentColor,
                  backgroundColor: specialInk?.softBg ?? inkSoftBg,
                  boxShadow: specialInk
                    ? `inset 0 -3px 0 ${accentColor}, 2px 2px 0px rgba(43,43,43,0.22)`
                    : undefined,
                }}>
                #{pendingPick.digit}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FBE98A] border border-[#B48A1E] text-[#1E293B] text-[10px] sm:text-xs font-bold leading-none whitespace-nowrap">
                    Page {pendingPick.page}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-[#64748B] whitespace-nowrap">
                    Stage {pendingPick.targetStage}/6
                  </span>
                  {bonusHeadOptions.length > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-400 leading-none whitespace-nowrap">
                      +{bonusHeadOptions.length} Bonus
                    </span>
                  )}
                </div>
                <h2 className="font-stamp text-xl sm:text-2xl [@media(max-height:450px)]:text-lg font-bold text-[#1E293B] leading-tight truncate">
                  Box #{pendingPick.digit} — {catalog.promptTitle}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onSelectRandom}
              className="shrink-0 min-h-[38px] [@media(max-height:450px)]:min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg bg-[#FBE98A] hover:bg-[#FDE047] active:translate-y-0.5 text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all">
              <Sparkles size={14} className="text-[#D85A30] shrink-0" />
              <span>Random</span>
              {showKeyHints && (
                <span className="hidden sm:inline text-[10px] px-1 rounded bg-[#2B2B2B]/10 text-[#1E293B]">
                  R
                </span>
              )}
            </button>
          </div>

          {/* Starter + Owned Bonus Hand-Sketched Style Cards (2-col mobile portrait, 4-col wide) */}
          <div className="grid grid-cols-2 min-[500px]:grid-cols-4 [@media(max-height:450px)]:grid-cols-4 gap-2 sm:gap-2.5 [@media(max-height:450px)]:gap-1.5 pl-6 sm:pl-7">
            {allOptions.map((item, idx) => (
              <button
                key={item.variant}
                type="button"
                autoFocus={idx === 0}
                onClick={() => onSelectVariant(item.variant)}
                aria-label={`Choose ${item.name} ${catalog.label} style`}
                className={`group relative flex flex-col items-center justify-between min-h-[92px] sm:min-h-[112px] [@media(max-height:450px)]:min-h-[76px] p-2 sm:p-2 [@media(max-height:450px)]:p-1.5 rounded-xl bg-[#FFFDF5] hover:bg-[#FEF9C3] border-2 shadow-[3px_3px_0px_#2B2B2B] hover:-translate-y-0.5 active:translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#D85A30] transition-all cursor-pointer ${
                  item.isBonus ? 'border-[#D97706]' : 'border-[#2B2B2B]'
                }`}>
                {/* Subtle Key Hint Badge */}
                {showKeyHints && (
                  <span className="absolute top-1.5 left-1.5 text-[10px] font-bold w-4 h-4 rounded bg-[#2B2B2B]/10 text-[#334155] flex items-center justify-center leading-none">
                    {idx + 1}
                  </span>
                )}
                {item.isBonus && (
                  <span className="absolute top-1 right-1 px-1 py-[1px] rounded bg-amber-400 text-[#1E293B] text-[8px] font-bold leading-none">
                    BONUS
                  </span>
                )}

                {/* Live Modular Ink Part Preview */}
                <div className="w-full h-[50px] sm:h-[62px] [@media(max-height:450px)]:h-[40px] flex items-center justify-center transition-transform duration-150 group-hover:scale-105">
                  <PartPreviewSvg
                    partKey={pendingPick.partKey}
                    variant={item.variant}
                    inkHex={inkHex}
                    specialInkId={specialInkId}
                    penStyleId={penStyleId}
                    existingStyles={pendingPick.existingStyles}
                  />
                </div>

                {/* Handwritten Style Name & Tagline */}
                <div className="w-full text-center leading-tight mt-0.5">
                  <div className="text-xs sm:text-sm [@media(max-height:450px)]:text-[11px] font-bold text-[#1E293B] truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-[#64748B] font-bold leading-none truncate [@media(max-height:450px)]:hidden">
                    {item.tagline}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
