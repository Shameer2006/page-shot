import React from 'react';
import {ASSETS_MANIFEST, PART_STYLE_CATALOG} from '../constants';
import {getSpecialInkDef} from '../profile';
import {DuelCutsceneState, PartVariant} from '../types';
import {StickFigureSvg} from './StickFigureSvg';

interface DuelCutsceneOverlayProps {
  duel: DuelCutsceneState | null;
  hasEraserAsset: boolean;
  eraserAspectRatio: number;
  showTouchControls: boolean;
  onSkip: () => void;
}

export interface DuelTimings {
  exchangeAt: number;
  finishAt: number;
  stampAt: number;
  wipeAt: number;
  doneAt: number;
  wipeDurationMs: number;
}

/**
 * Exact choreography timings per weapon in Full (~2.1–2.4s) and Fast (~1.0–1.1s) modes.
 */
export function getDuelTimings(
  weaponVariant: PartVariant,
  mode: 'full' | 'fast',
): DuelTimings {
  if (mode === 'fast') {
    const map: Record<PartVariant, DuelTimings> = {
      0: {exchangeAt: 200, finishAt: 460, stampAt: 620, wipeAt: 740, doneAt: 1000, wipeDurationMs: 260},
      1: {exchangeAt: 210, finishAt: 480, stampAt: 650, wipeAt: 760, doneAt: 1020, wipeDurationMs: 260},
      2: {exchangeAt: 210, finishAt: 490, stampAt: 660, wipeAt: 780, doneAt: 1040, wipeDurationMs: 260},
      3: {exchangeAt: 230, finishAt: 530, stampAt: 700, wipeAt: 820, doneAt: 1080, wipeDurationMs: 260},
    };
    return map[weaponVariant];
  }
  const map: Record<PartVariant, DuelTimings> = {
    0: {exchangeAt: 480, finishAt: 1020, stampAt: 1340, wipeAt: 1720, doneAt: 2100, wipeDurationMs: 380},
    1: {exchangeAt: 500, finishAt: 1050, stampAt: 1400, wipeAt: 1800, doneAt: 2200, wipeDurationMs: 400},
    2: {exchangeAt: 480, finishAt: 1100, stampAt: 1480, wipeAt: 1900, doneAt: 2300, wipeDurationMs: 400},
    3: {exchangeAt: 540, finishAt: 1220, stampAt: 1600, wipeAt: 2000, doneAt: 2400, wipeDurationMs: 400},
  };
  return map[weaponVariant];
}

function getWeaponLabel(
  stage: number,
  gunVariant: PartVariant | null,
): string {
  if (stage === 0) return 'Empty';
  if (stage < 5 || gunVariant === null) return 'Unarmed';
  return PART_STYLE_CATALOG.gun.variants[gunVariant].name;
}

/**
 * Hand-sketched orbiting dizzy ink stars rendered around knocked-out defenders.
 */
const DizzyStarsSvg: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 90 36"
    className={`pointer-events-none overflow-visible ${className}`}
    aria-hidden="true">
    <ellipse
      cx="45"
      cy="18"
      rx="32"
      ry="10"
      fill="none"
      stroke="#231F20"
      strokeWidth="1.6"
      strokeDasharray="5 4"
      opacity="0.55"
    />
    {[
      {x: 16, y: 16, fill: '#FBE98A', scale: 1},
      {x: 45, y: 7, fill: '#D85A30', scale: 0.9},
      {x: 74, y: 19, fill: '#FBE98A', scale: 1.05},
    ].map((st, idx) => (
      <g key={idx} transform={`translate(${st.x}, ${st.y}) scale(${st.scale})`}>
        <path
          d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z"
          fill={st.fill}
          stroke="#231F20"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    ))}
  </svg>
);

/**
 * Hand-sketched starburst clash spark for mid-air blade clashes & counter-shot ricochets.
 */
const SparkBurstSvg: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  primary?: string;
  secondary?: string;
}> = ({cx, cy, scale = 1, primary = '#FBE98A', secondary = '#D85A30'}) => (
  <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
    <path
      d="M 0 -28 L 6 -9 L 26 -14 L 11 -1 L 28 11 L 8 9 L 4 28 L -4 10 L -24 18 L -11 2 L -27 -9 L -8 -7 Z"
      fill={primary}
      stroke="#231F20"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M 0 -15 L 4 -5 L 15 -4 L 6 2 L 10 13 L 0 6 L -10 13 L -6 2 L -15 -4 L -4 -5 Z"
      fill={secondary}
      stroke="#231F20"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="0" cy="0" r="4.5" fill="#FFFFFF" />
  </g>
);

/**
 * Goofy tiny dashed-outline ghost box rendered when defenderStage === 0.
 */
const GhostTargetBox: React.FC<{
  digit: number;
  inkHex: string;
  beat: DuelCutsceneState['beat'];
}> = ({digit, inkHex, beat}) => {
  const puffed = beat === 'finish' || beat === 'stamp' || beat === 'wipe';
  return (
    <div
      className={`relative w-[92px] sm:w-[116px] h-[96px] sm:h-[120px] flex flex-col items-center justify-center rounded-xl border-[3px] border-dashed border-[#64748B] bg-[#FDF8EC]/80 shadow-inner ${
        puffed ? 'pageshot-duel-ghost-puff' : 'pageshot-duel-ghost-wobble'
      }`}>
      <span
        className="absolute -top-2.5 left-2 px-1.5 py-0 rounded bg-[#FDF8EC] border-2 border-dashed border-[#64748B] text-[11px] font-bold"
        style={{color: inkHex}}>
        #{digit}
      </span>
      <div className="w-[74px] h-[64px] sm:w-[92px] sm:h-[78px] opacity-85">
        <StickFigureSvg
          stage={0}
          inkHex={inkHex}
          lastSketchedStage={0}
          nonce={0}
          crossOutActive={false}
          erasing={false}
          isArmed={false}
          isCpu={true}
          hideGroundLine
        />
      </div>
      {/* Cute goofy ghost eyes + panic mark */}
      <svg
        viewBox="0 0 60 28"
        className="absolute top-[22%] left-1/2 -translate-x-1/2 w-12 h-6 pointer-events-none"
        aria-hidden="true">
        <circle cx="20" cy="14" r="3" fill="#231F20" />
        <circle cx="34" cy="14" r="3" fill="#231F20" />
        <ellipse cx="27" cy="22" rx="4" ry="2.8" fill="#FDF8EC" stroke="#231F20" strokeWidth="1.6" />
      </svg>
      {(beat === 'exchange' || beat === 'intro') && (
        <span className="absolute -top-4 -right-2 font-stamp text-xl sm:text-2xl font-bold text-[#D85A30] rotate-12">
          !?
        </span>
      )}
      {puffed && (
        <svg
          viewBox="0 0 120 120"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true">
          <circle cx="35" cy="40" r="18" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="78" cy="36" r="20" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="60" cy="72" r="24" fill="#FDF8EC" stroke="#64748B" strokeWidth="2.5" />
        </svg>
      )}
    </div>
  );
};

/**
 * Comic Callout Stamp tailored for the ruled-paper duel panel.
 */
const DuelStamp: React.FC<{
  text: string;
  className?: string;
  bg?: string;
  color?: string;
  rotateDeg?: number;
  sizeClass?: string;
}> = ({
  text,
  className = '',
  bg = '#FBE98A',
  color = '#D85A30',
  rotateDeg = -10,
  sizeClass = 'text-2xl sm:text-4xl',
}) => (
  <div
    className={`pointer-events-none select-none z-[22] ${className}`}
    style={{transform: `translate(-50%, -50%) rotate(${rotateDeg}deg)`}}>
    <div
      className={`font-stamp font-bold leading-none tracking-wide whitespace-nowrap px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] ${sizeClass}`}
      style={{
        backgroundColor: bg,
        color,
        textShadow:
          '-1.5px -1.5px 0 #231F20, 1.5px -1.5px 0 #231F20, -1.5px 1.5px 0 #231F20, 1.5px 1.5px 0 #231F20',
      }}>
      {text}
    </div>
  </div>
);

/**
 * Full hand-sketched Ruled-Paper Comic Panel Duel Cutscene overlay.
 * Renders BOTH customized fighters using StickFigureSvg with exact partStyles, stage, and ink color.
 */
export const DuelCutsceneOverlay: React.FC<DuelCutsceneOverlayProps> = ({
  duel,
  hasEraserAsset,
  eraserAspectRatio,
  showTouchControls,
  onSkip,
}) => {
  if (!duel) return null;

  const {
    id,
    weaponVariant,
    defenderWeaponVariant,
    beat,
    attackerName,
    attackerInk,
    attackerSpecialInk,
    attackerPenStyle,
    attackerDigit,
    attackerStage,
    attackerPartStyles,
    defenderName,
    defenderInk,
    defenderSpecialInk,
    defenderPenStyle,
    defenderDigit,
    defenderStage,
    defenderPartStyles,
    defenderArmed,
    defenderGhost,
    wipeDurationMs,
    skipGraceActive,
    burstIndex,
  } = duel;

  const attackerWeaponName = getWeaponLabel(attackerStage, weaponVariant);
  const defenderWeaponName = getWeaponLabel(defenderStage, defenderWeaponVariant);
  const isBladeVsBlade = weaponVariant === 1 && defenderWeaponVariant === 1;
  const isKatanaCutSplit =
    weaponVariant === 1 &&
    !defenderGhost &&
    (beat === 'finish' || beat === 'stamp' || beat === 'wipe');
  const isWiping = beat === 'wipe';
  const showSpeedLinesRadial = beat === 'exchange' || beat === 'finish' || beat === 'stamp';
  const shakePanel =
    (weaponVariant === 2 && beat === 'exchange') ||
    (weaponVariant === 3 && (beat === 'exchange' || beat === 'finish')) ||
    (weaponVariant === 0 && beat === 'finish');

  // Attacker positioning/motion per weapon & beat (always on left, facing right)
  let attackerClass = 'pageshot-duel-atk-idle';
  if (weaponVariant === 0) {
    if (beat === 'finish' || beat === 'stamp') attackerClass = 'pageshot-duel-pistol-recoil';
    else if (beat === 'exchange') attackerClass = 'pageshot-duel-stance-tight';
  } else if (weaponVariant === 1) {
    if (beat === 'intro') attackerClass = 'pageshot-duel-katana-focus';
    else if (beat === 'exchange') attackerClass = 'pageshot-duel-katana-dash';
    else if (beat === 'finish' || beat === 'stamp' || beat === 'wipe') {
      attackerClass = 'pageshot-duel-katana-land';
    }
  } else if (weaponVariant === 2) {
    if (beat === 'intro') attackerClass = 'pageshot-duel-ak-step';
    else if (beat === 'exchange') attackerClass = 'pageshot-duel-ak-burst';
    else if (beat === 'finish') attackerClass = 'pageshot-duel-pistol-recoil';
  } else if (weaponVariant === 3) {
    if (beat === 'intro') attackerClass = 'pageshot-duel-gatling-spin';
    else if (beat === 'exchange' || beat === 'finish') {
      attackerClass = 'pageshot-duel-gatling-fire';
    }
  }

  // Defender positioning/motion per weapon & beat (always on right, facing left)
  let defenderClass = 'pageshot-duel-def-idle';
  if (!defenderGhost) {
    if (beat === 'intro') {
      defenderClass = defenderArmed ? 'pageshot-duel-def-ready' : 'pageshot-duel-def-panic';
    } else if (beat === 'exchange') {
      defenderClass = defenderArmed ? 'pageshot-duel-def-counter' : 'pageshot-duel-def-duck';
    } else if (beat === 'finish' || beat === 'stamp' || beat === 'wipe') {
      if (weaponVariant === 0) defenderClass = 'pageshot-duel-def-tumble';
      else if (weaponVariant === 2) defenderClass = 'pageshot-duel-def-slide-ko';
      else if (weaponVariant === 3) defenderClass = 'pageshot-duel-def-blast-ko';
    }
  }

  const handlePanelTap = () => {
    if (skipGraceActive || isWiping) return;
    onSkip();
  };

  // Show orange bullet/glint charge on Attacker until the finishing shot fires
  const effectiveAttackerStage =
    beat === 'intro' || beat === 'exchange' ? 6 : 5;

  return (
    <div
      className="fixed inset-0 z-[38] flex items-center justify-center p-2 sm:p-4 bg-[#231F20]/45 backdrop-blur-[1.5px] touch-none select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Duel: ${attackerName} versus ${defenderName}`}
      onClick={handlePanelTap}>
      {/* Outer wrapper holds offset shadow + panel wipe clipping cleanly */}
      <div
        key={`duel-shell-${id}`}
        className={`relative w-full max-w-[660px] aspect-[16/9] min-h-[228px] max-h-[calc(100dvh-20px)] pageshot-duel-popin ${
          shakePanel ? 'pageshot-duel-micro-shake' : ''
        }`}>
        {/* Playful hand-drawn comic corner offset shadow */}
        <div
          className={`absolute inset-0 rounded-xl bg-[#231F20] translate-x-1.5 translate-y-1.5 sm:translate-x-2 sm:translate-y-2 transition-opacity duration-200 ${
            isWiping ? 'opacity-0' : 'opacity-100'
          }`}
          aria-hidden="true"
        />

        {/* Ruled-Paper Comic Panel Body (swept away via clip-path during eraser wipe) */}
        <div
          className="relative w-full h-full rounded-xl border-[4px] border-[#231F20] overflow-hidden flex flex-col justify-between"
          style={{
            backgroundColor: '#FDF8EC',
            backgroundImage:
              'linear-gradient(90deg, transparent 0, transparent 28px, rgba(242,160,160,0.75) 28px, rgba(242,160,160,0.75) 30px, transparent 30px), repeating-linear-gradient(to bottom, transparent 0px, transparent 20px, rgba(207, 224, 242, 0.9) 20px, rgba(207, 224, 242, 0.9) 21px)',
            animation: isWiping
              ? `pageshotDuelPanelWipe ${wipeDurationMs}ms cubic-bezier(0.35, 0, 0.25, 1) forwards`
              : undefined,
          }}>
          {/* Background Manga-Style Ink Speed Lines SVG */}
          <svg
            viewBox="0 0 640 360"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            aria-hidden="true">
            {showSpeedLinesRadial ? (
              <g
                stroke="#231F20"
                strokeLinecap="round"
                opacity={beat === 'finish' ? '0.26' : '0.18'}>
                {[
                  [0, 12, 220, 150],
                  [0, 62, 200, 165],
                  [0, 128, 175, 178],
                  [0, 198, 175, 186],
                  [0, 272, 205, 198],
                  [0, 344, 225, 212],
                  [640, 16, 420, 148],
                  [640, 74, 438, 162],
                  [640, 138, 462, 176],
                  [640, 208, 458, 188],
                  [640, 276, 436, 202],
                  [640, 346, 415, 214],
                  [120, 0, 260, 120],
                  [320, 0, 320, 96],
                  [510, 0, 380, 118],
                  [145, 360, 265, 240],
                  [320, 360, 320, 258],
                  [495, 360, 378, 242],
                ].map(([x1, y1, x2, y2], idx) => (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    strokeWidth={idx % 3 === 0 ? 3.2 : 1.6}
                  />
                ))}
              </g>
            ) : (
              <g
                stroke="#231F20"
                strokeLinecap="round"
                opacity="0.16"
                className="pageshot-duel-speed-drift">
                {[48, 86, 128, 168, 212, 252, 294].map((y, idx) => (
                  <line
                    key={y}
                    x1={idx % 2 === 0 ? 20 : 120}
                    y1={y}
                    x2={idx % 2 === 0 ? 240 : 540}
                    y2={y}
                    strokeWidth={idx % 3 === 0 ? 2.4 : 1.2}
                    strokeDasharray={idx % 2 === 0 ? '48 22' : '32 18'}
                  />
                ))}
              </g>
            )}

            {/* Dramatic narrow eye-flash zoom band during Katana intro */}
            {weaponVariant === 1 && beat === 'intro' && (
              <g className="pageshot-duel-eye-flash">
                <rect x="0" y="128" width="640" height="58" fill="#231F20" opacity="0.88" />
                <line x1="0" y1="128" x2="640" y2="128" stroke="#FBE98A" strokeWidth="3" />
                <line x1="0" y1="186" x2="640" y2="186" stroke="#FBE98A" strokeWidth="3" />
                <path
                  d="M 105 157 L 235 157 M 255 157 L 295 157"
                  stroke="#FBE98A"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <circle cx="195" cy="157" r="7" fill="#D85A30" />
                <circle cx="195" cy="157" r="3" fill="#FDF8EC" />
                <path
                  d="M 380 157 L 540 157"
                  stroke="#FDF8EC"
                  strokeWidth="2.5"
                  strokeDasharray="18 12"
                  opacity="0.7"
                />
              </g>
            )}
          </svg>

          {/* TOP HEADER STRIP: Crisp VS Clash Banner */}
          <div className="relative z-[10] w-full flex items-center justify-between gap-1 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 bg-[#FDF8EC]/95 border-b-[3px] border-[#231F20] shrink-0">
            {/* Attacker Pill */}
            <div className="flex items-center gap-1 min-w-0 flex-1">
              <span
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-[#231F20] shrink-0"
                style={{
                  background:
                    getSpecialInkDef(attackerSpecialInk)?.cssGradient ??
                    attackerInk,
                }}
              />
              <span className="font-bold text-[11px] sm:text-sm text-[#231F20] truncate">
                {attackerName} #{attackerDigit}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#D85A30] text-[#FDF8EC] border border-[#231F20] text-[9px] sm:text-[11px] font-bold whitespace-nowrap shrink-0">
                {attackerWeaponName}
              </span>
            </div>

            {/* Center VS Clash Badge */}
            <div className="shrink-0 px-2 sm:px-2.5 py-0.5 rounded-md bg-[#FBE98A] border-[2.5px] border-[#231F20] shadow-[2px_2px_0px_#231F20] -rotate-3">
              <span className="font-stamp font-bold text-base sm:text-xl leading-none text-[#D85A30]">
                VS
              </span>
            </div>

            {/* Defender Pill */}
            <div className="flex items-center justify-end gap-1 min-w-0 flex-1">
              <span
                className={`px-1.5 py-0.5 rounded border border-[#231F20] text-[9px] sm:text-[11px] font-bold whitespace-nowrap shrink-0 ${
                  defenderArmed
                    ? 'bg-[#231F20] text-[#FBE98A]'
                    : 'bg-[#E2E8F0] text-[#334155]'
                }`}>
                {defenderWeaponName}
              </span>
              <span className="font-bold text-[11px] sm:text-sm text-[#231F20] truncate">
                {defenderName} #{defenderDigit}
              </span>
              <span
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-[#231F20] shrink-0"
                style={{
                  background:
                    getSpecialInkDef(defenderSpecialInk)?.cssGradient ??
                    defenderInk,
                }}
              />
            </div>
          </div>

          {/* CENTER DUEL ARENA */}
          <div className="relative z-[5] flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden">
            {/* Hand-sketched Ground Horizon Line */}
            <svg
              viewBox="0 0 640 24"
              preserveAspectRatio="none"
              className="absolute bottom-[10%] left-0 right-0 w-full h-5 pointer-events-none"
              aria-hidden="true">
              <path
                d="M 18 14 Q 180 18 320 12 Q 465 8 622 14"
                fill="none"
                stroke="#64748B"
                strokeWidth="2.5"
                strokeDasharray="10 6"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>

            {/* Drifting Pistol Standoff Dust Puffs */}
            {weaponVariant === 0 && beat === 'intro' && (
              <svg
                viewBox="0 0 640 240"
                className="absolute inset-0 w-full h-full pointer-events-none z-[4]"
                aria-hidden="true">
                <g className="pageshot-duel-dust-drift" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5">
                  <circle cx="290" cy="186" r="7" />
                  <circle cx="301" cy="188" r="5" />
                  <circle cx="352" cy="176" r="6" />
                  <circle cx="220" cy="182" r="4.5" />
                </g>
              </svg>
            )}

            {/* === ATTACKER (Left, facing right, real StickFigureSvg) === */}
            <div
              className={`absolute left-[8%] sm:left-[12%] bottom-[11%] w-[34%] max-w-[196px] aspect-[110/92] z-[8] ${attackerClass}`}>
              <StickFigureSvg
                stage={effectiveAttackerStage}
                partStyles={attackerPartStyles}
                inkHex={attackerInk}
                specialInkId={attackerSpecialInk}
                penStyleId={attackerPenStyle}
                lastSketchedStage={0}
                nonce={0}
                crossOutActive={false}
                erasing={false}
                isArmed={effectiveAttackerStage >= 6}
                isCpu={false}
                hideGroundLine
              />
            </div>

            {/* === DEFENDER (Right, horizontally mirrored facing left, real StickFigureSvg) === */}
            <div
              className={`absolute right-[8%] sm:right-[12%] bottom-[11%] w-[34%] max-w-[196px] aspect-[110/92] z-[7] flex items-center justify-center ${
                isKatanaCutSplit ? '' : defenderClass
              }`}>
              {defenderGhost ? (
                <GhostTargetBox
                  digit={defenderDigit}
                  inkHex={defenderInk}
                  beat={beat}
                />
              ) : isKatanaCutSplit ? (
                /* Katana crisp diagonal paper-cut split into two real clipped StickFigureSvg halves */
                <div className="relative w-full h-full">
                  {/* Lower paper half stays planted */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{
                      clipPath: 'polygon(0% 70%, 100% 26%, 100% 100%, 0% 100%)',
                    }}>
                    <StickFigureSvg
                      stage={defenderStage}
                      partStyles={defenderPartStyles}
                      inkHex={defenderInk}
                      specialInkId={defenderSpecialInk}
                      penStyleId={defenderPenStyle}
                      lastSketchedStage={0}
                      nonce={0}
                      crossOutActive={false}
                      erasing={false}
                      isArmed={false}
                      isCpu={true}
                      hideGroundLine
                    />
                  </div>
                  {/* Upper paper half pauses, tilts, and drifts sideways like snipped notebook paper */}
                  <div
                    className="absolute inset-0 overflow-hidden pageshot-duel-paper-drift"
                    style={{
                      clipPath: 'polygon(0% 0%, 100% 0%, 100% 26%, 0% 70%)',
                      transformOrigin: '52% 48%',
                    }}>
                    <StickFigureSvg
                      stage={defenderStage}
                      partStyles={defenderPartStyles}
                      inkHex={defenderInk}
                      specialInkId={defenderSpecialInk}
                      penStyleId={defenderPenStyle}
                      lastSketchedStage={0}
                      nonce={0}
                      crossOutActive={false}
                      erasing={false}
                      isArmed={false}
                      isCpu={true}
                      hideGroundLine
                    />
                  </div>
                  <DizzyStarsSvg className="absolute -top-[16%] left-1/2 -translate-x-1/2 w-[58%] h-auto pageshot-duel-stars-spin" />
                </div>
              ) : (
                <div className="relative w-full h-full">
                  <StickFigureSvg
                    stage={defenderStage}
                    partStyles={defenderPartStyles}
                    inkHex={defenderInk}
                    specialInkId={defenderSpecialInk}
                    penStyleId={defenderPenStyle}
                    lastSketchedStage={0}
                    nonce={0}
                    crossOutActive={false}
                    erasing={false}
                    isArmed={defenderArmed && (beat === 'intro' || beat === 'exchange')}
                    isCpu={true}
                    hideGroundLine
                  />

                  {/* Unarmed defender comical cartoon panic cues: sweat drops, !, & trembling shield line */}
                  {!defenderArmed && (beat === 'intro' || beat === 'exchange') && (
                    <svg
                      viewBox="0 0 100 100"
                      className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                      aria-hidden="true">
                      {/* Panic ! */}
                      <text
                        x="54"
                        y="12"
                        fill="#D85A30"
                        stroke="#231F20"
                        strokeWidth="1.2"
                        fontSize="24"
                        fontWeight="900"
                        fontFamily="Caveat, cursive">
                        !
                      </text>
                      {/* Flying cartoon sweat drops */}
                      <path
                        d="M 76 16 Q 82 23 76 26 Q 70 23 76 16 Z"
                        fill="#60A5FA"
                        stroke="#231F20"
                        strokeWidth="1.6"
                        className="pageshot-duel-sweat"
                      />
                      <path
                        d="M 85 28 Q 90 34 85 37 Q 80 34 85 28 Z"
                        fill="#93C5FD"
                        stroke="#231F20"
                        strokeWidth="1.4"
                        className="pageshot-duel-sweat-delay"
                      />
                      {/* Trembling hasty sketched shield line */}
                      {beat === 'exchange' && (
                        <path
                          d="M 10 18 Q 2 48 12 78"
                          fill="none"
                          stroke="#1D4ED8"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeDasharray="7 3"
                          className="pageshot-duel-shield-tremble"
                        />
                      )}
                    </svg>
                  )}

                  {/* Armed AK-47 hasty shield line before final burst shatters it */}
                  {defenderArmed && weaponVariant === 2 && beat === 'exchange' && (
                    <svg
                      viewBox="0 0 100 100"
                      className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                      aria-hidden="true">
                      <path
                        d="M 6 16 Q -4 48 8 82"
                        fill="none"
                        stroke="#D85A30"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        strokeDasharray="9 4"
                        className="pageshot-duel-shield-tremble"
                      />
                    </svg>
                  )}

                  {/* Orbiting dizzy ink stars on knockout */}
                  {(beat === 'stamp' || beat === 'wipe') && weaponVariant !== 3 && (
                    <DizzyStarsSvg className="absolute -top-[18%] left-1/2 -translate-x-1/2 w-[58%] h-auto pageshot-duel-stars-spin" />
                  )}
                </div>
              )}
            </div>

            {/* === MID-PANEL WEAPON VFX & BACK-AND-FORTH CLASH LAYER (SVG) === */}
            <svg
              viewBox="0 0 640 260"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[12] overflow-visible"
              aria-hidden="true">
              {/* --- DEFENDER COUNTER-SHOT / SPARK CLASH (when armed) --- */}
              {defenderArmed && beat === 'exchange' && (
                <g key={`clash-${id}-${weaponVariant}`}>
                  {isBladeVsBlade || defenderWeaponVariant === 1 || weaponVariant === 1 ? (
                    /* Bright golden-orange mid-air blade clash starburst */
                    <SparkBurstSvg
                      cx={320}
                      cy={126}
                      scale={1.35}
                      primary="#FBE98A"
                      secondary="#D85A30"
                    />
                  ) : (
                    /* Frantic counter-shot streak glancing off into ricochet sparks */
                    <>
                      <line
                        x1="435"
                        y1="130"
                        x2="310"
                        y2="132"
                        stroke={defenderInk}
                        strokeWidth="3.2"
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                      />
                      <circle cx="318" cy="131" r="6" fill="#FBE98A" stroke="#231F20" strokeWidth="2" />
                      <path
                        d="M 318 131 L 342 82 M 318 131 L 302 184"
                        stroke="#D85A30"
                        strokeWidth="2.8"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                      <SparkBurstSvg
                        cx={318}
                        cy={131}
                        scale={0.9}
                        primary="#FBE98A"
                        secondary="#D85A30"
                      />
                    </>
                  )}
                </g>
              )}

              {/* --- PISTOL (0): Quick-Draw Muzzle Flash & Ink Bullet Streak --- */}
              {weaponVariant === 0 && (beat === 'finish' || beat === 'stamp') && (
                <g key={`p-fx-${id}`}>
                  <g transform="translate(212, 128)" className="pageshot-muzzle-pop">
                    <path
                      d="M 0 -24 L 6 -7 L 26 0 L 6 7 L 0 24 L -6 7 L -16 0 L -6 -7 Z"
                      fill="#D85A30"
                      stroke="#231F20"
                      strokeWidth="2.2"
                    />
                    <circle cx="0" cy="0" r="7" fill="#FBE98A" />
                  </g>
                  <line
                    x1="226"
                    y1="128"
                    x2="472"
                    y2="128"
                    stroke="#231F20"
                    strokeWidth="4.5"
                    strokeDasharray="16 10"
                    strokeLinecap="round"
                    className="pageshot-duel-bullet-streak"
                  />
                  <line
                    x1="242"
                    y1="122"
                    x2="462"
                    y2="122"
                    stroke="#D85A30"
                    strokeWidth="2.2"
                    strokeDasharray="10 12"
                    strokeLinecap="round"
                  />
                  <circle cx="468" cy="128" r="9" fill="#D85A30" stroke="#231F20" strokeWidth="2.4" />
                </g>
              )}

              {/* --- KATANA (1): Sweeping Crescent Ink Slash Arc & Paper-Cut Line --- */}
              {weaponVariant === 1 && beat === 'intro' && (
                <line
                  x1="158"
                  y1="142"
                  x2="248"
                  y2="84"
                  stroke="#FBE98A"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="pageshot-blade-glint"
                />
              )}
              {weaponVariant === 1 && (beat === 'finish' || beat === 'stamp') && (
                <g key={`k-fx-${id}`}>
                  <path
                    d="M 140 198 Q 320 42 548 82"
                    fill="none"
                    stroke="#FBE98A"
                    strokeWidth="20"
                    strokeLinecap="round"
                    opacity="0.78"
                    pathLength={100}
                    className="pageshot-slash-trail"
                  />
                  <path
                    d="M 140 198 Q 320 42 548 82"
                    fill="none"
                    stroke="#D85A30"
                    strokeWidth="10"
                    strokeLinecap="round"
                    pathLength={100}
                    className="pageshot-slash-trail"
                  />
                  <path
                    d="M 140 198 Q 320 42 548 82"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="3"
                    strokeDasharray="12 7"
                    strokeLinecap="round"
                    pathLength={100}
                    className="pageshot-slash-trail"
                  />
                  {/* Diagonal scissor-cut line crossing defender */}
                  <line
                    x1="382"
                    y1="184"
                    x2="588"
                    y2="92"
                    stroke="#FDF8EC"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="382"
                    y1="184"
                    x2="588"
                    y2="92"
                    stroke="#D85A30"
                    strokeWidth="2.8"
                    strokeDasharray="8 5"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* --- AK-47 (2): Staggered 3-Round Burst + Shield Shatter --- */}
              {weaponVariant === 2 && beat === 'exchange' && (
                <g key={`ak-b-${id}-${burstIndex}`}>
                  <g transform="translate(226, 130)" className="pageshot-muzzle-pop">
                    <path
                      d="M 0 -18 L 5 -5 L 22 0 L 5 5 L 0 18 L -4 5 L -10 0 L -4 -5 Z"
                      fill="#D85A30"
                      stroke="#231F20"
                      strokeWidth="2"
                    />
                  </g>
                  {[0, 1, 2].map((r) => (
                    <g key={r} opacity={r <= burstIndex ? 1 : 0.25}>
                      <line
                        x1="238"
                        y1={120 + r * 10}
                        x2="428"
                        y2={114 + r * 13}
                        stroke={r === 1 ? '#D85A30' : '#231F20'}
                        strokeWidth="3.5"
                        strokeDasharray="18 10"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={315 + r * 44}
                        cy={118 + r * 10}
                        r="5.5"
                        fill="#D85A30"
                        stroke="#231F20"
                        strokeWidth="1.8"
                      />
                    </g>
                  ))}
                  {/* Muzzle smoke puff */}
                  <circle cx="242" cy="112" r="9" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.6" />
                </g>
              )}
              {weaponVariant === 2 && beat === 'finish' && (
                <g key={`ak-shatter-${id}`}>
                  <SparkBurstSvg cx={426} cy={130} scale={1.15} primary="#FBE98A" secondary="#DC2626" />
                  {/* Shattered sketched shield line shards */}
                  {[
                    [418, 102, 392, 82],
                    [430, 126, 396, 120],
                    [420, 154, 388, 174],
                    [442, 106, 466, 86],
                    [446, 152, 474, 172],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#231F20"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              )}

              {/* --- GATLING GUN (3): Swirling Rotary Motion + Continuous 8-Round Wave + Puff Cloud --- */}
              {weaponVariant === 3 && (beat === 'intro' || beat === 'exchange') && (
                <g key={`g-spin-${id}-${beat}`}>
                  <ellipse
                    cx="214"
                    cy="134"
                    rx="18"
                    ry="26"
                    fill="none"
                    stroke="#D85A30"
                    strokeWidth="3"
                    strokeDasharray="10 6"
                    className="pageshot-rotary-spin-fast"
                  />
                  <ellipse
                    cx="214"
                    cy="134"
                    rx="11"
                    ry="32"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="2.2"
                    strokeDasharray="7 6"
                    className="pageshot-rotary-spin-fast"
                  />
                </g>
              )}
              {weaponVariant === 3 && (beat === 'exchange' || beat === 'finish') && (
                <g key={`g-wave-${id}-${burstIndex}`}>
                  <g transform="translate(232, 134)" className="pageshot-muzzle-pop">
                    <path
                      d="M 0 -24 L 6 -6 L 28 0 L 6 6 L 0 24 L -5 6 L -12 0 L -5 -6 Z"
                      fill={burstIndex % 2 === 0 ? '#D85A30' : '#FBE98A'}
                      stroke="#231F20"
                      strokeWidth="2"
                    />
                  </g>
                  {/* Continuous roaring wave of 8 ink rounds & shockwave streaks */}
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                    const y = 96 + i * 11;
                    const xStart = 248 + ((i + burstIndex) % 3) * 24;
                    return (
                      <g key={i}>
                        <line
                          x1={xStart}
                          y1={y}
                          x2={Math.min(520, xStart + 165)}
                          y2={y + (i % 2 === 0 ? -3 : 3)}
                          stroke={i % 2 === 0 ? '#231F20' : '#D85A30'}
                          strokeWidth={i % 3 === 0 ? 3.5 : 2.3}
                          strokeDasharray="16 10"
                          strokeLinecap="round"
                        />
                        <circle
                          cx={Math.min(510, xStart + 148)}
                          cy={y}
                          r="4.8"
                          fill="#D85A30"
                          stroke="#231F20"
                          strokeWidth="1.6"
                        />
                      </g>
                    );
                  })}
                </g>
              )}
              {weaponVariant === 3 && (beat === 'finish' || beat === 'stamp') && (
                <g key={`g-puff-${id}`} className="pageshot-smoke-billow">
                  {/* Giant slapstick puff-cloud explosion */}
                  <circle cx="468" cy="128" r="54" fill="#E2E8F0" stroke="#231F20" strokeWidth="3.2" />
                  <circle cx="424" cy="112" r="34" fill="#F1F5F9" stroke="#231F20" strokeWidth="2.8" />
                  <circle cx="510" cy="108" r="38" fill="#CBD5E1" stroke="#231F20" strokeWidth="2.8" />
                  <circle cx="496" cy="158" r="36" fill="#F8FAFC" stroke="#231F20" strokeWidth="2.8" />
                  <circle cx="436" cy="156" r="32" fill="#CBD5E1" stroke="#231F20" strokeWidth="2.8" />
                  {/* Tangled comic ink scribble ball inside cloud */}
                  <path
                    d="M 426 112 C 512 88, 412 178, 514 156 C 482 78, 434 186, 502 118 C 420 138, 516 144, 448 128"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 508 106 C 422 126, 518 164, 434 150"
                    fill="none"
                    stroke="#D85A30"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </svg>

            {/* === COMIC SOUND EFFECT CALLOUTS & KO STAMPS === */}
            {defenderArmed && beat === 'exchange' && (
              <DuelStamp
                text={isBladeVsBlade || weaponVariant === 1 || defenderWeaponVariant === 1 ? 'CLANG!' : 'PING!'}
                className="absolute left-1/2 top-[30%] pageshot-comic-pop"
                bg="#FDF8EC"
                color="#D85A30"
                rotateDeg={8}
                sizeClass="text-lg sm:text-2xl"
              />
            )}

            {weaponVariant === 0 && beat === 'finish' && (
              <DuelStamp
                text="POW!"
                className="absolute left-[54%] top-[28%] pageshot-comic-pop"
                bg="#FBE98A"
                color="#D85A30"
                rotateDeg={-12}
              />
            )}

            {weaponVariant === 1 && beat === 'intro' && (
              <DuelStamp
                text="SHING!"
                className="absolute left-[48%] top-[28%] pageshot-comic-pop"
                bg="#FDF8EC"
                color="#D85A30"
                rotateDeg={-7}
              />
            )}

            {weaponVariant === 1 && beat === 'finish' && (
              <DuelStamp
                text="SLICE!"
                className="absolute left-[58%] top-[28%] pageshot-comic-pop"
                bg="#FBE98A"
                color="#D85A30"
                rotateDeg={-9}
              />
            )}

            {weaponVariant === 2 && beat === 'exchange' && (
              <DuelStamp
                text="RAT-TAT-TAT!"
                className="absolute left-[49%] top-[27%] pageshot-comic-pop-tight"
                bg="#FBE98A"
                color="#DC2626"
                rotateDeg={-6}
                sizeClass="text-lg sm:text-2xl"
              />
            )}

            {weaponVariant === 3 && (beat === 'intro' || beat === 'exchange') && (
              <DuelStamp
                text="BRRRR—!"
                className="absolute left-[38%] top-[27%] pageshot-brrr-jitter"
                bg="#FDF8EC"
                color="#D85A30"
                rotateDeg={-7}
                sizeClass="text-xl sm:text-3xl"
              />
            )}

            {(beat === 'stamp' || beat === 'wipe') && !defenderGhost && (
              <DuelStamp
                text="KO!"
                className={`absolute left-1/2 top-[52%] pageshot-duel-ko-slam`}
                bg="#D85A30"
                color="#FBE98A"
                rotateDeg={-11}
                sizeClass="text-4xl sm:text-6xl"
              />
            )}

            {(beat === 'stamp' || beat === 'wipe') && defenderGhost && (
              <DuelStamp
                text="POOF!"
                className="absolute left-1/2 top-[50%] pageshot-duel-ko-slam"
                bg="#FBE98A"
                color="#334155"
                rotateDeg={-8}
                sizeClass="text-3xl sm:text-5xl"
              />
            )}
          </div>

          {/* Discreet Skip Button (bottom-right, >= 44px tap target) */}
          {!isWiping && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSkip();
              }}
              aria-label="Skip duel cutscene"
              className="absolute bottom-2 right-2 z-[26] min-h-[44px] min-w-[74px] px-3 py-1 rounded-lg bg-[#FDF8EC]/95 hover:bg-[#FBE98A] active:translate-y-0.5 text-[#231F20] border-[2.5px] border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1 transition-colors cursor-pointer">
              <span>Skip</span>
              {!showTouchControls && (
                <span className="hidden sm:inline text-[10px] opacity-75">
                  (Esc)
                </span>
              )}
            </button>
          )}
        </div>

        {/* === BIG PINK-AND-BLUE RUBBER ERASER SWEEP ON RETURN === */}
        {isWiping && (
          <div
            className="absolute inset-0 pointer-events-none z-[30] overflow-visible"
            aria-hidden="true">
            <div
              className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center"
              style={{
                width: `${Math.round(138 * Math.min(2.4, Math.max(1.8, eraserAspectRatio)) * 0.65)}px`,
                animation: `pageshotDuelEraserSweep ${wipeDurationMs}ms cubic-bezier(0.35, 0, 0.25, 1) forwards`,
              }}>
              {hasEraserAsset ? (
                <img
                  src={ASSETS_MANIFEST.eraser_prop}
                  alt=""
                  style={{
                    width: '100%',
                    aspectRatio: `${eraserAspectRatio}`,
                  }}
                  className="drop-shadow-[4px_6px_0px_rgba(35,31,32,0.35)] -rotate-12"
                />
              ) : (
                <div className="w-28 h-12 rounded-md border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] -rotate-12 flex overflow-hidden">
                  <div className="w-[65%] h-full bg-[#F28B82]" />
                  <div className="w-[35%] h-full bg-[#6B93C5]" />
                </div>
              )}
            </div>

            {/* Soft flying rubber eraser crumbs */}
            {[
              {x: '22%', y: '34%', c: '#F28B82', d: '0ms'},
              {x: '36%', y: '62%', c: '#FDF8EC', d: '40ms'},
              {x: '48%', y: '28%', c: '#7AA6D6', d: '70ms'},
              {x: '58%', y: '56%', c: '#F28B82', d: '100ms'},
              {x: '70%', y: '40%', c: '#FDF8EC', d: '130ms'},
              {x: '78%', y: '68%', c: '#7AA6D6', d: '150ms'},
              {x: '42%', y: '44%', c: '#F28B82', d: '85ms'},
              {x: '64%', y: '24%', c: '#FDF8EC', d: '115ms'},
            ].map((cr, idx) => (
              <span
                key={idx}
                className="absolute w-2.5 h-2 rounded-sm border border-[#231F20]/40 pageshot-duel-crumb-pop"
                style={{
                  left: cr.x,
                  top: cr.y,
                  backgroundColor: cr.c,
                  animationDelay: cr.d,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
