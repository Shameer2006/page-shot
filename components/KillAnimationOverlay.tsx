import React from 'react';
import {BoxRectSnapshot, KillAnimState} from '../types';
import {StickFigureSvg} from './StickFigureSvg';

interface KillAnimationOverlayProps {
  anim: KillAnimState | null;
}

/**
 * Returns the weapon muzzle / blade anchor inside playfield coordinates,
 * respecting CPU horizontal mirroring so both player and CPU shots originate
 * accurately from the drawn weapon tip across desktop and narrow mobile viewports.
 */
export function getWeaponAnchor(
  rect: BoxRectSnapshot,
  isCpu: boolean,
  weaponVariant: 0 | 1 | 2 | 3,
): {x: number; y: number} {
  // Coordinates in StickFigureSvg viewBox="0 0 110 92"
  let vx = 90;
  let vy = 35.8;
  if (weaponVariant === 1) {
    vx = 96;
    vy = 18;
  } else if (weaponVariant === 2) {
    vx = 97.5;
    vy = 36.8;
  } else if (weaponVariant === 3) {
    vx = 97.5;
    vy = 38.2;
  }
  const mx = isCpu ? 110 - vx : vx;
  return {
    x: rect.figLeft + (mx / 110) * rect.figW,
    y: rect.figTop + (vy / 92) * rect.figH,
  };
}

/** Helper to keep comic callouts safely visible within playfield bounds. */
function clampCoord(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(Math.max(min, max), v));
}

/** Hand-drawn comic callout burst badge styled in Page Shot's notebook ink aesthetic. */
const ComicCallout: React.FC<{
  text: string;
  x: number;
  y: number;
  rotateDeg?: number;
  bg?: string;
  textColor?: string;
  sizeClass?: string;
  animClass?: string;
  playfieldW: number;
  playfieldH: number;
  keyToken: string | number;
}> = ({
  text,
  x,
  y,
  rotateDeg = -10,
  bg = '#FBE98A',
  textColor = '#D85A30',
  sizeClass = 'text-xl sm:text-3xl',
  animClass = 'pageshot-comic-pop',
  playfieldW,
  playfieldH,
  keyToken,
}) => {
  const safeX = clampCoord(x, 62, Math.max(62, playfieldW - 62));
  const safeY = clampCoord(y, 28, Math.max(28, playfieldH - 28));
  return (
    <div
      key={keyToken}
      className={`absolute pointer-events-none select-none z-[4] ${animClass}`}
      style={{
        left: `${safeX}px`,
        top: `${safeY}px`,
        transform: `translate(-50%, -50%) rotate(${rotateDeg}deg)`,
      }}>
      <div
        className={`relative font-stamp font-bold leading-none tracking-wide whitespace-nowrap px-2.5 sm:px-3 py-1 rounded-md border-[2.5px] border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] ${sizeClass}`}
        style={{
          backgroundColor: bg,
          color: textColor,
          textShadow:
            '-1px -1px 0 #2B2B2B, 1px -1px 0 #2B2B2B, -1px 1px 0 #2B2B2B, 1px 1px 0 #2B2B2B',
        }}>
        {text}
      </div>
    </div>
  );
};

/**
 * Purely visual, pointer-events-none kill-animation FX layer rendered above
 * the ruled notebook cards for all 4 weapons (Pistol, Katana, AK-47, Gatling Gun).
 */
export const KillAnimationOverlay: React.FC<KillAnimationOverlayProps> = ({
  anim,
}) => {
  if (!anim) return null;

  const {
    id,
    weaponVariant,
    phase,
    shooterIsCpu,
    shooterInk,
    shooterRect,
    victimIsCpu,
    victimInk,
    victimStage,
    victimPartStyles,
    victimRect,
    playfieldW,
    playfieldH,
    phaseStartNonce,
    burstShotCount,
    muzzleFlashOn,
    akRingCount,
  } = anim;

  const muzzle = getWeaponAnchor(shooterRect, shooterIsCpu, weaponVariant);
  const targetCx = victimRect.figLeft + victimRect.figW * 0.5;
  const targetCy = victimRect.figTop + victimRect.figH * 0.5;
  const dirX = targetCx - muzzle.x;
  const dirY = targetCy - muzzle.y;
  const shotAngleDeg = (Math.atan2(dirY, dirX) * 180) / Math.PI;

  // Offset comic callout neatly beside the target box, nudged toward center of page
  const calloutSide = targetCx > playfieldW * 0.55 ? -1 : 1;
  const calloutNearTargetX =
    targetCx + calloutSide * Math.min(72, Math.max(44, victimRect.w * 0.52));
  const calloutNearTargetY =
    targetCy + (victimRect.y < playfieldH * 0.5 ? 24 : -26);

  // Rotary drum & barrel center for Gatling Gun spin-up
  const drumVx = shooterIsCpu ? 110 - 73.5 : 73.5;
  const drumX = shooterRect.figLeft + (drumVx / 110) * shooterRect.figW;
  const drumY = shooterRect.figTop + (46.5 / 92) * shooterRect.figH;
  const barrelVx = shooterIsCpu ? 110 - 89 : 89;
  const barrelX = shooterRect.figLeft + (barrelVx / 110) * shooterRect.figW;
  const barrelY = shooterRect.figTop + (38.2 / 92) * shooterRect.figH;

  // Curved quadratic control point for Katana crescent slash arc
  const midX = (muzzle.x + targetCx) * 0.5;
  const midY = (muzzle.y + targetCy) * 0.5;
  const arcOffsetX = -dirY * 0.24;
  const arcOffsetY = dirX * 0.24;
  const ctrlX = clampCoord(midX + arcOffsetX, 16, Math.max(16, playfieldW - 16));
  const ctrlY = clampCoord(midY + arcOffsetY, 16, Math.max(16, playfieldH - 16));

  // Blade endpoints for Katana anticipation glint
  const bladeStartVx = shooterIsCpu ? 110 - 73 : 73;
  const bladeEndVx = shooterIsCpu ? 110 - 101 : 101;
  const bladeStart = {
    x: shooterRect.figLeft + (bladeStartVx / 110) * shooterRect.figW,
    y: shooterRect.figTop + (36.5 / 92) * shooterRect.figH,
  };
  const bladeEnd = {
    x: shooterRect.figLeft + (bladeEndVx / 110) * shooterRect.figW,
    y: shooterRect.figTop + (13.5 / 92) * shooterRect.figH,
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[18]"
      aria-hidden="true">
      <svg
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        viewBox={`0 0 ${Math.max(1, playfieldW)} ${Math.max(1, playfieldH)}`}>
        {/* ==================== 1. PISTOL (0): PRECISION INK SHOT ==================== */}
        {weaponVariant === 0 && (
          <>
            {/* Sharp orange #D85A30 star muzzle flash at barrel tip */}
            {phase === 'anticipation' && (
              <g
                key={`p-muzzle-${id}`}
                transform={`translate(${muzzle.x}, ${muzzle.y}) rotate(${shotAngleDeg})`}
                className="pageshot-muzzle-pop">
                <path
                  d="M 0 -16 L 4 -5 L 18 0 L 4 5 L 0 16 L -4 5 L -12 0 L -4 -5 Z"
                  fill="#D85A30"
                  stroke="#2B2B2B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="0" cy="0" r="4.5" fill="#FBE98A" />
              </g>
            )}

            {/* Bold hand-drawn X scribbled across the figure via stroke-dashoffset */}
            {phase === 'impact' && (
              <g
                key={`p-x-${id}`}
                transform={`translate(${victimRect.figLeft}, ${victimRect.figTop})`}>
                <path
                  d={`M ${victimRect.figW * 0.14} ${victimRect.figH * 0.12} L ${victimRect.figW * 0.86} ${victimRect.figH * 0.88}`}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="6"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-x-stroke-1"
                />
                <path
                  d={`M ${victimRect.figW * 0.86} ${victimRect.figH * 0.14} L ${victimRect.figW * 0.14} ${victimRect.figH * 0.86}`}
                  fill="none"
                  stroke="#2B2B2B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-x-stroke-2"
                />
              </g>
            )}
          </>
        )}

        {/* ==================== 2. KATANA (1): SWIFT PAPER SLICE ==================== */}
        {weaponVariant === 1 && (
          <>
            {/* Bright orange #D85A30 glint streaking cleanly along the curved blade edge */}
            {phase === 'anticipation' && (
              <g key={`k-glint-${id}`}>
                <line
                  x1={bladeStart.x}
                  y1={bladeStart.y}
                  x2={bladeEnd.x}
                  y2={bladeEnd.y}
                  stroke="#D85A30"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-blade-glint"
                />
                <g
                  transform={`translate(${bladeEnd.x}, ${bladeEnd.y})`}
                  className="pageshot-muzzle-pop">
                  <path
                    d="M 0 -13 L 2.8 -3 L 13 0 L 2.8 3 L 0 13 L -2.8 3 L -13 0 L -2.8 -3 Z"
                    fill="#FBE98A"
                    stroke="#D85A30"
                    strokeWidth="2"
                  />
                </g>
              </g>
            )}

            {/* Sweeping crescent ink slash arc dashing across the notebook */}
            {(phase === 'travel' || phase === 'impact') && (
              <g key={`k-arc-${id}-${phase === 'impact' ? 'i' : 't'}`}>
                <path
                  d={`M ${muzzle.x} ${muzzle.y} Q ${ctrlX} ${ctrlY} ${targetCx} ${targetCy}`}
                  fill="none"
                  stroke="#FBE98A"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity={phase === 'impact' ? 0.35 : 0.72}
                  pathLength={100}
                  className={
                    phase === 'travel'
                      ? 'pageshot-slash-trail'
                      : 'pageshot-fade-out'
                  }
                />
                <path
                  d={`M ${muzzle.x} ${muzzle.y} Q ${ctrlX} ${ctrlY} ${targetCx} ${targetCy}`}
                  fill="none"
                  stroke="#D85A30"
                  strokeWidth="6"
                  strokeLinecap="round"
                  pathLength={100}
                  className={
                    phase === 'travel'
                      ? 'pageshot-slash-trail'
                      : 'pageshot-fade-out'
                  }
                />
                <path
                  d={`M ${muzzle.x} ${muzzle.y} Q ${ctrlX} ${ctrlY} ${targetCx} ${targetCy}`}
                  fill="none"
                  stroke="#2B2B2B"
                  strokeWidth="2.4"
                  strokeDasharray="10 6"
                  strokeLinecap="round"
                  pathLength={100}
                  className={
                    phase === 'travel'
                      ? 'pageshot-slash-trail'
                      : 'pageshot-fade-out'
                  }
                />
              </g>
            )}

            {/* Sharp diagonal scissor-cut line slicing cleanly across the target box */}
            {phase === 'impact' && (
              <g key={`k-cut-${id}`}>
                <line
                  x1={victimRect.left - 8}
                  y1={victimRect.figTop + victimRect.figH * 0.72}
                  x2={victimRect.left + victimRect.w + 8}
                  y2={victimRect.figTop + victimRect.figH * 0.28}
                  stroke="#FDF8EC"
                  strokeWidth="7"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-slash-cut"
                />
                <line
                  x1={victimRect.left - 8}
                  y1={victimRect.figTop + victimRect.figH * 0.72}
                  x2={victimRect.left + victimRect.w + 8}
                  y2={victimRect.figTop + victimRect.figH * 0.28}
                  stroke="#D85A30"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-slash-cut"
                />
                <line
                  x1={victimRect.left - 8}
                  y1={victimRect.figTop + victimRect.figH * 0.72}
                  x2={victimRect.left + victimRect.w + 8}
                  y2={victimRect.figTop + victimRect.figH * 0.28}
                  stroke="#2B2B2B"
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
              </g>
            )}
          </>
        )}

        {/* ==================== 3. AK-47 (2): TRIPLE-BURST SCRIBBLE ==================== */}
        {weaponVariant === 2 && (
          <>
            {/* Anticipation pencil-puff smoke wisps + crisp muzzle pops during burst */}
            {(phase === 'anticipation' || (phase === 'travel' && muzzleFlashOn)) && (
              <g
                key={`ak-muz-${id}-${burstShotCount}-${phaseStartNonce}`}
                transform={`translate(${muzzle.x}, ${muzzle.y}) rotate(${shotAngleDeg})`}>
                {phase === 'travel' && (
                  <path
                    d="M 0 -13 L 4 -4 L 16 0 L 4 4 L 0 13 L -3 4 L -8 0 L -3 -4 Z"
                    fill="#D85A30"
                    stroke="#2B2B2B"
                    strokeWidth="1.8"
                  />
                )}
                <circle
                  cx={phase === 'anticipation' ? 6 : 12}
                  cy={-5}
                  r={phase === 'anticipation' ? 5 : 6.5}
                  fill="#E2E8F0"
                  stroke="#64748B"
                  strokeWidth="1.4"
                  opacity="0.82"
                  className="pageshot-smoke-wisp"
                />
                <circle
                  cx={phase === 'anticipation' ? 11 : 18}
                  cy={4}
                  r="4"
                  fill="#FDF8EC"
                  stroke="#64748B"
                  strokeWidth="1.2"
                  opacity="0.72"
                  className="pageshot-smoke-wisp"
                />
              </g>
            )}

            {/* Staggered jagged ink impact rings + fast zigzag cross-out scribble */}
            {phase === 'impact' && (
              <g key={`ak-impact-${id}`}>
                {akRingCount >= 1 && (
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.36}
                    cy={victimRect.figTop + victimRect.figH * 0.38}
                    r={Math.max(6, Math.min(18, victimRect.figW * 0.16))}
                    fill="none"
                    stroke={shooterInk}
                    strokeWidth="2.8"
                    strokeDasharray="6 3"
                    className="pageshot-impact-ring"
                  />
                )}
                {akRingCount >= 2 && (
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.65}
                    cy={victimRect.figTop + victimRect.figH * 0.48}
                    r={Math.max(6, Math.min(20, victimRect.figW * 0.18))}
                    fill="none"
                    stroke="#D85A30"
                    strokeWidth="3"
                    strokeDasharray="5 3"
                    className="pageshot-impact-ring"
                  />
                )}
                {akRingCount >= 3 && (
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.5}
                    cy={victimRect.figTop + victimRect.figH * 0.68}
                    r={Math.max(7, Math.min(22, victimRect.figW * 0.2))}
                    fill="none"
                    stroke="#2B2B2B"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                    className="pageshot-impact-ring"
                  />
                )}
                <path
                  d={`M ${victimRect.figLeft + victimRect.figW * 0.1} ${victimRect.figTop + victimRect.figH * 0.2} L ${victimRect.figLeft + victimRect.figW * 0.88} ${victimRect.figTop + victimRect.figH * 0.26} L ${victimRect.figLeft + victimRect.figW * 0.14} ${victimRect.figTop + victimRect.figH * 0.48} L ${victimRect.figLeft + victimRect.figW * 0.88} ${victimRect.figTop + victimRect.figH * 0.56} L ${victimRect.figLeft + victimRect.figW * 0.16} ${victimRect.figTop + victimRect.figH * 0.8} L ${victimRect.figLeft + victimRect.figW * 0.86} ${victimRect.figTop + victimRect.figH * 0.86}`}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  className="pageshot-zigzag-scribble"
                />
              </g>
            )}
          </>
        )}

        {/* ==================== 4. GATLING GUN (3): SPIN-UP BARRAGE ==================== */}
        {weaponVariant === 3 && (
          <>
            {/* Animated curved spin/motion lines over rotary barrels + drum jitter rings */}
            {(phase === 'anticipation' || phase === 'travel') && (
              <g key={`g-spin-${id}-${phase}`}>
                <ellipse
                  cx={barrelX}
                  cy={barrelY}
                  rx={Math.max(6, shooterRect.figW * 0.13)}
                  ry={Math.max(8, shooterRect.figH * 0.14)}
                  fill="none"
                  stroke="#D85A30"
                  strokeWidth="2.4"
                  strokeDasharray="8 5"
                  className="pageshot-rotary-spin"
                />
                <ellipse
                  cx={barrelX}
                  cy={barrelY}
                  rx={Math.max(4, shooterRect.figW * 0.08)}
                  ry={Math.max(6, shooterRect.figH * 0.18)}
                  fill="none"
                  stroke="#2B2B2B"
                  strokeWidth="1.9"
                  strokeDasharray="6 6"
                  className="pageshot-rotary-spin-fast"
                />
                <circle
                  cx={drumX}
                  cy={drumY}
                  r={Math.max(5, shooterRect.figW * 0.085)}
                  fill="none"
                  stroke="#D85A30"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                  opacity="0.75"
                  className="pageshot-rotary-spin-fast"
                />
              </g>
            )}

            {/* Alternating crisp muzzle pops during rotary barrage */}
            {phase === 'travel' && muzzleFlashOn && (
              <g
                key={`g-muz-${id}-${burstShotCount}`}
                transform={`translate(${muzzle.x}, ${muzzle.y + (burstShotCount % 2 === 0 ? -4 : 4)}) rotate(${shotAngleDeg})`}
                className="pageshot-muzzle-pop">
                <path
                  d="M 0 -14 L 4 -4 L 19 0 L 4 4 L 0 14 L -3 4 L -10 0 L -3 -4 Z"
                  fill={burstShotCount % 2 === 0 ? '#D85A30' : '#FBE98A'}
                  stroke="#2B2B2B"
                  strokeWidth="1.8"
                />
              </g>
            )}

            {/* Puffy cartoon ink-smoke clouds + frantic tangled ink scribble burst */}
            {(phase === 'impact' || phase === 'wipe') && (
              <g
                key={`g-cloud-${id}`}
                className={phase === 'wipe' ? 'pageshot-wipe-clear' : ''}>
                {/* Cartoon puffy smoke cloud clusters */}
                <g className="pageshot-smoke-billow">
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.3}
                    cy={victimRect.figTop + victimRect.figH * 0.38}
                    r={Math.max(10, victimRect.figW * 0.24)}
                    fill="#E2E8F0"
                    stroke="#475569"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.68}
                    cy={victimRect.figTop + victimRect.figH * 0.36}
                    r={Math.max(11, victimRect.figW * 0.26)}
                    fill="#CBD5E1"
                    stroke="#475569"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={victimRect.figLeft + victimRect.figW * 0.5}
                    cy={victimRect.figTop + victimRect.figH * 0.62}
                    r={Math.max(12, victimRect.figW * 0.28)}
                    fill="#F1F5F9"
                    stroke="#475569"
                    strokeWidth="2.2"
                  />
                </g>

                {/* Frantic tangled ink scribble burst */}
                <path
                  d={`M ${victimRect.figLeft + victimRect.figW * 0.18} ${victimRect.figTop + victimRect.figH * 0.24} C ${victimRect.figLeft + victimRect.figW * 0.92} ${victimRect.figTop + victimRect.figH * 0.12}, ${victimRect.figLeft + victimRect.figW * 0.12} ${victimRect.figTop + victimRect.figH * 0.78}, ${victimRect.figLeft + victimRect.figW * 0.85} ${victimRect.figTop + victimRect.figH * 0.68} C ${victimRect.figLeft + victimRect.figW * 0.68} ${victimRect.figTop + victimRect.figH * 0.08}, ${victimRect.figLeft + victimRect.figW * 0.25} ${victimRect.figTop + victimRect.figH * 0.88}, ${victimRect.figLeft + victimRect.figW * 0.78} ${victimRect.figTop + victimRect.figH * 0.24} C ${victimRect.figLeft + victimRect.figW * 0.18} ${victimRect.figTop + victimRect.figH * 0.42}, ${victimRect.figLeft + victimRect.figW * 0.9} ${victimRect.figTop + victimRect.figH * 0.82}, ${victimRect.figLeft + victimRect.figW * 0.36} ${victimRect.figTop + victimRect.figH * 0.48}`}
                  fill="none"
                  stroke="#2B2B2B"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-tangled-scribble"
                />
                <path
                  d={`M ${victimRect.figLeft + victimRect.figW * 0.8} ${victimRect.figTop + victimRect.figH * 0.18} C ${victimRect.figLeft + victimRect.figW * 0.1} ${victimRect.figTop + victimRect.figH * 0.36}, ${victimRect.figLeft + victimRect.figW * 0.92} ${victimRect.figTop + victimRect.figH * 0.72}, ${victimRect.figLeft + victimRect.figW * 0.2} ${victimRect.figTop + victimRect.figH * 0.84}`}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  pathLength={100}
                  className="pageshot-tangled-scribble"
                />
              </g>
            )}
          </>
        )}
      </svg>

      {/* ==================== KATANA PAPER-SPLIT SNIPPED HALVES (clip-path polygons) ==================== */}
      {weaponVariant === 1 && (phase === 'impact' || phase === 'wipe') && (
        <div
          key={`k-split-${id}`}
          className={`absolute pointer-events-none ${
            phase === 'wipe' ? 'pageshot-wipe-clear' : ''
          }`}
          style={{
            left: `${victimRect.figLeft}px`,
            top: `${victimRect.figTop}px`,
            width: `${victimRect.figW}px`,
            height: `${victimRect.figH}px`,
          }}>
          {/* Lower snipped paper half — stays planted */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              clipPath: 'polygon(0% 72%, 100% 28%, 100% 100%, 0% 100%)',
            }}>
            <StickFigureSvg
              stage={victimStage}
              partStyles={victimPartStyles}
              inkHex={victimInk}
              lastSketchedStage={0}
              nonce={0}
              crossOutActive={false}
              erasing={false}
              isArmed={false}
              isCpu={victimIsCpu}
            />
          </div>

          {/* Upper snipped paper half — holds for a dramatic beat, then tilts & slides off like snipped paper */}
          <div
            className="absolute inset-0 overflow-hidden pageshot-paper-slide-off"
            style={{
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 28%, 0% 72%)',
              transformOrigin: '50% 48%',
            }}>
            <StickFigureSvg
              stage={victimStage}
              partStyles={victimPartStyles}
              inkHex={victimInk}
              lastSketchedStage={0}
              nonce={0}
              crossOutActive={false}
              erasing={false}
              isArmed={false}
              isCpu={victimIsCpu}
            />
          </div>
        </div>
      )}

      {/* ==================== COMIC HAND-LETTERED CALLOUTS ==================== */}
      {weaponVariant === 0 && phase === 'impact' && (
        <ComicCallout
          keyToken={`pow-${id}`}
          text="POW!"
          x={calloutNearTargetX}
          y={calloutNearTargetY}
          rotateDeg={-12}
          bg="#FBE98A"
          textColor="#D85A30"
          playfieldW={playfieldW}
          playfieldH={playfieldH}
        />
      )}

      {weaponVariant === 1 && phase === 'travel' && (
        <ComicCallout
          keyToken={`shing-${id}`}
          text="SHING!"
          x={midX}
          y={midY - 22}
          rotateDeg={-8}
          bg="#FDF8EC"
          textColor="#D85A30"
          playfieldW={playfieldW}
          playfieldH={playfieldH}
        />
      )}

      {weaponVariant === 2 && phase === 'travel' && (
        <ComicCallout
          keyToken={`rat-${id}`}
          text="RAT-TAT-TAT!"
          x={midX}
          y={midY - 18}
          rotateDeg={-6}
          bg="#FBE98A"
          textColor="#DC2626"
          sizeClass="text-lg sm:text-2xl"
          animClass="pageshot-comic-pop-tight"
          playfieldW={playfieldW}
          playfieldH={playfieldH}
        />
      )}

      {weaponVariant === 3 && (phase === 'anticipation' || phase === 'travel') && (
        <ComicCallout
          keyToken={`brrr-${id}-${phase}`}
          text="BRRRR—"
          x={shooterRect.x + (shooterIsCpu ? -46 : 46)}
          y={shooterRect.y + (shooterIsCpu ? 32 : -34)}
          rotateDeg={-7}
          bg="#FDF8EC"
          textColor="#D85A30"
          sizeClass="text-lg sm:text-2xl"
          animClass="pageshot-brrr-jitter"
          playfieldW={playfieldW}
          playfieldH={playfieldH}
        />
      )}

      {weaponVariant === 3 && phase === 'impact' && (
        <ComicCallout
          keyToken={`ko-${id}`}
          text="KO!"
          x={calloutNearTargetX}
          y={calloutNearTargetY}
          rotateDeg={-11}
          bg="#D85A30"
          textColor="#FBE98A"
          sizeClass="text-2xl sm:text-4xl"
          playfieldW={playfieldW}
          playfieldH={playfieldH}
        />
      )}
    </div>
  );
};
