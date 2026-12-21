import React from 'react';
import {Zap} from 'lucide-react';
import {PART_STYLE_CATALOG, STAGE_NAMES} from '../constants';
import {BoxKillFx, Competitor, DoodleBox, HouseRules} from '../types';
import {getRequiredReloadHits} from '../gameLogic';
import {getSpecialInkDef} from '../profile';
import {StickFigureSvg} from './StickFigureSvg';

interface DoodleBoxCardProps {
  competitor: Competitor;
  box: DoodleBox;
  rules: HouseRules;
  isSelectedShooter: boolean;
  isValidTarget: boolean;
  canSelectAsShooter: boolean;
  isRolledMatch: boolean;
  showKeyHint: boolean;
  keyLabel?: string;
  killFx?: BoxKillFx;
  recoilVec?: {x: number; y: number};
  onClick: () => void;
  registerBoxEl: (key: string, el: HTMLButtonElement | null) => void;
}

export const DoodleBoxCard: React.FC<DoodleBoxCardProps> = ({
  competitor,
  box,
  rules,
  isSelectedShooter,
  isValidTarget,
  canSelectAsShooter,
  isRolledMatch,
  showKeyHint,
  keyLabel,
  killFx = null,
  recoilVec,
  onClick,
  registerBoxEl,
}) => {
  const isArmed = box.stage >= 6;
  const specialInk = getSpecialInkDef(competitor.specialInkId);
  const displayInkColor = specialInk?.accentHex ?? competitor.inkHex;
  const reqReload = getRequiredReloadHits(competitor, box, rules);
  const showReloadMeter = box.stage === 5 && reqReload > 1;
  const interactive = isValidTarget || canSelectAsShooter;
  const boxKey = `${competitor.id}:${box.index}`;
  const stageLabel =
    box.stage === 5 && box.partStyles.gun !== null
      ? PART_STYLE_CATALOG.gun.variants[box.partStyles.gun].name
      : STAGE_NAMES[box.stage];

  let borderStyle = 'border-2 border-[#3A4A5E]/55 bg-[#FDF8EC]/85';
  if (isSelectedShooter) {
    borderStyle =
      'border-[3px] border-[#D85A30] bg-[#FFF4EE] shadow-[0_0_0_3px_rgba(216,90,48,0.28)] -translate-y-0.5';
  } else if (isValidTarget) {
    borderStyle =
      'border-[3px] border-[#D85A30] bg-[#FFF7ED] shadow-[0_0_0_3px_rgba(216,90,48,0.24)] cursor-crosshair hover:scale-[1.03] active:scale-95';
  } else if (isArmed) {
    borderStyle =
      'border-[3px] border-[#D85A30] bg-[#FFF8F2] pageshot-armed-pulse';
  } else if (isRolledMatch) {
    borderStyle =
      'border-2 border-[#D97706] bg-[#FEF9C3]/85 shadow-[0_0_0_2px_rgba(245,158,11,0.3)]';
  }

  let killFxClass = '';
  if (killFx === 'recoil-pistol') killFxClass = 'pageshot-fx-recoil-kick';
  else if (killFx === 'lean-katana') killFxClass = 'pageshot-fx-katana-lean';
  else if (killFx === 'shake-ak') killFxClass = 'pageshot-fx-ak-brace';
  else if (killFx === 'spin-gatling') killFxClass = 'pageshot-fx-gatling-jitter';
  else if (killFx === 'hit-rattle') killFxClass = 'pageshot-fx-hit-rattle';

  const hideFigure = killFx === 'katana-hide' || killFx === 'wipe-hide';

  const cardStyle = recoilVec
    ? ({
        '--ps-rx': `${recoilVec.x.toFixed(1)}px`,
        '--ps-ry': `${recoilVec.y.toFixed(1)}px`,
      } as React.CSSProperties)
    : undefined;

  return (
    <button
      ref={(el) => registerBoxEl(boxKey, el)}
      type="button"
      onClick={onClick}
      disabled={!interactive}
      style={cardStyle}
      aria-label={`${competitor.name} box digit ${box.digit}, stage ${box.stage} of 6 (${stageLabel})${isArmed ? ', armed' : ''}`}
      className={`relative flex flex-col justify-between rounded-lg p-1.5 sm:p-2 [@media(max-height:450px)]:px-1 [@media(max-height:450px)]:py-0.5 min-h-[48px] w-full transition-all duration-150 select-none text-left ${borderStyle} ${killFxClass} ${
        interactive ? 'cursor-pointer' : 'cursor-default'
      }`}>
      {/* Top Row: Digit badge + Stage counter / Reload meter */}
      <div className="flex items-center justify-between gap-1 w-full">
        <div className="flex items-center gap-1 min-w-0">
          <span
            className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 [@media(max-height:450px)]:w-5 [@media(max-height:450px)]:h-5 rounded-md font-bold text-sm sm:text-base [@media(max-height:450px)]:text-xs leading-none border-2 shrink-0"
            style={{
              color: displayInkColor,
              borderColor: isArmed ? '#D85A30' : displayInkColor,
              backgroundColor: specialInk?.softBg ?? competitor.inkSoftBg,
              backgroundImage: specialInk?.cssGradient
                ? `linear-gradient(${specialInk.softBg ?? '#FFFFFF'}, ${specialInk.softBg ?? '#FFFFFF'})`
                : undefined,
              boxShadow:
                specialInk && !isArmed
                  ? `inset 0 -3px 0 ${displayInkColor}`
                  : undefined,
            }}>
            {box.digit}
          </span>
          {showKeyHint && keyLabel && (
            <span className="hidden sm:inline-block text-[10px] font-bold px-1 py-0.5 rounded bg-[#2B2B2B]/10 text-[#2B2B2B]/70 leading-none">
              {keyLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {showReloadMeter ? (
            <span
              className="text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded-full bg-amber-100 border border-amber-500 text-amber-900 leading-none"
              title="Escalating reload hits needed for next bullet">
              {box.rebuildHits}/{reqReload}
            </span>
          ) : isArmed ? (
            <span className="inline-flex items-center gap-0.5 text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded-full bg-[#D85A30] text-white leading-none">
              <Zap size={10} />
              <span className="max-[420px]:hidden">ARMED</span>
            </span>
          ) : (
            <span className="text-[10px] sm:text-xs font-bold text-[#475569] leading-none">
              {box.stage}/6
            </span>
          )}
        </div>
      </div>

      {/* Middle: Hand-sketched SVG stick figure */}
      <div
        data-figure-slot="true"
        className={`relative flex-1 w-full min-h-[46px] sm:min-h-[64px] [@media(max-height:450px)]:min-h-[34px] max-h-[96px] [@media(max-height:450px)]:max-h-[46px] flex items-center justify-center my-0.5 transition-opacity duration-150 ${
          hideFigure ? 'opacity-0' : 'opacity-100'
        }`}>
        <StickFigureSvg
          stage={box.stage}
          partStyles={box.partStyles}
          inkHex={competitor.inkHex}
          specialInkId={competitor.specialInkId}
          penStyleId={competitor.penStyleId}
          lastSketchedStage={box.lastSketchedStage}
          nonce={box.lastUpdateNonce}
          crossOutActive={box.crossOutActive}
          erasing={box.erasing}
          isArmed={isArmed}
          isCpu={competitor.isCpu}
        />

        {/* Target Crosshair Overlay when player is aiming */}
        {isValidTarget && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-dashed border-[#D85A30] bg-[#D85A30]/15 flex items-center justify-center animate-pulse">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-[#D85A30]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round">
                <circle cx="12" cy="12" r="7" />
                <line x1="12" y1="2" x2="12" y2="6" />
                <line x1="12" y1="18" x2="12" y2="22" />
                <line x1="2" y1="12" x2="6" y2="12" />
                <line x1="18" y1="12" x2="22" y2="12" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: 6 Progress Dots (Head, Body, Legs, Arms, Gun, Bullet) */}
      <div className="flex items-center justify-between gap-0.5 w-full pt-0.5">
        <div className="flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((dotStage) => {
            const filled = box.stage >= dotStage;
            const isBulletDot = dotStage === 6;
            return (
              <span
                key={dotStage}
                className={`rounded-full transition-all duration-200 ${
                  isBulletDot
                    ? 'w-2 h-2 sm:w-2.5 sm:h-2.5'
                    : 'w-1.5 h-1.5 sm:w-2 sm:h-2'
                }`}
                style={{
                  background: filled
                    ? isBulletDot
                      ? '#D85A30'
                      : specialInk?.cssGradient ?? competitor.inkHex
                    : 'rgba(100, 116, 139, 0.28)',
                  transform:
                    box.lastSketchedStage === dotStage && isRolledMatch
                      ? 'scale(1.3)'
                      : undefined,
                }}
              />
            );
          })}
        </div>
        <span className="text-[9px] sm:text-[10px] font-bold text-[#475569] truncate max-w-[58px] max-[390px]:hidden leading-none">
          {stageLabel}
        </span>
      </div>
    </button>
  );
};
