import React, {useId} from 'react';
import {getSpecialInkDef} from '../profile';
import {BoxPartStyles, HeadVariant, ModularPartKey, PartVariant} from '../types';

interface StickFigureSvgProps {
  stage: number; // 0..6
  partStyles?: BoxPartStyles;
  inkHex: string;
  specialInkId?: string;
  penStyleId?: string;
  lastSketchedStage: number;
  nonce: number;
  crossOutActive: boolean;
  erasing: boolean;
  isArmed: boolean;
  isCpu: boolean;
  hideGroundLine?: boolean;
}

interface PartRenderProps {
  variant: HeadVariant;
  inkHex: string;
  animClass: string;
  isFocusedFace?: boolean;
}

const PEN_STYLE_VISUALS: Record<
  string,
  {
    strokeScale: number;
    opacity: number;
    doubleOffset?: {dx: number; dy: number; opacity: number; dash?: string};
    overlayHighlight?: boolean;
  }
> = {
  pen_ballpoint: {strokeScale: 1.0, opacity: 1},
  pen_fountain: {
    strokeScale: 1.18,
    opacity: 1,
    doubleOffset: {dx: 0.65, dy: 0.55, opacity: 0.34},
  },
  pen_crayon: {
    strokeScale: 1.28,
    opacity: 0.94,
    doubleOffset: {dx: 0.85, dy: 0.45, opacity: 0.42, dash: '3.5 1.8'},
  },
  pen_marker: {strokeScale: 1.42, opacity: 0.95},
  pen_pencil: {
    strokeScale: 0.9,
    opacity: 0.88,
    doubleOffset: {dx: 0.95, dy: -0.6, opacity: 0.32, dash: '5 1.5'},
  },
};

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Shared wrapper applying pen style weight, opacity, and subtle secondary sketch texture.
 */
const PenStyledGroup: React.FC<{
  penStyleId?: string;
  children: React.ReactNode;
}> = ({penStyleId = 'pen_ballpoint', children}) => {
  const visual = PEN_STYLE_VISUALS[penStyleId] ?? PEN_STYLE_VISUALS.pen_ballpoint;
  return (
    <g
      opacity={visual.opacity}
      style={{
        filter:
          penStyleId === 'pen_pencil'
            ? 'saturate(0.32) contrast(0.92)'
            : penStyleId === 'pen_fountain'
              ? 'contrast(1.08)'
              : undefined,
      }}>
      {visual.doubleOffset && (
        <g
          transform={`translate(${visual.doubleOffset.dx}, ${visual.doubleOffset.dy})`}
          opacity={visual.doubleOffset.opacity}
          strokeDasharray={visual.doubleOffset.dash}
          aria-hidden="true">
          {children}
        </g>
      )}
      <g
        className={
          penStyleId === 'pen_marker'
            ? '[&_path]:[stroke-width:4.4px] [&_rect]:[stroke-width:3.8px] [&_ellipse]:[stroke-width:3.8px] [&_circle]:[stroke-width:2.8px]'
            : penStyleId === 'pen_crayon'
              ? '[&_path]:[stroke-width:4.0px] [&_rect]:[stroke-width:3.5px] [&_ellipse]:[stroke-width:3.5px] [&_path]:[stroke-linecap:round]'
              : penStyleId === 'pen_fountain'
                ? '[&_path]:[stroke-width:3.7px] [&_rect]:[stroke-width:3.3px] [&_ellipse]:[stroke-width:3.3px]'
                : penStyleId === 'pen_pencil'
                  ? '[&_path]:[stroke-width:2.45px] [&_rect]:[stroke-width:2.2px] [&_ellipse]:[stroke-width:2.2px]'
                  : undefined
        }>
        {children}
      </g>
    </g>
  );
};

/**
 * Modular Stage 1: HEAD (4 starter variations + 4 unlockable bonus heads)
 * Shared Neck Anchor: (48, 31)
 */
const renderHeadPart = ({
  variant,
  inkHex,
  animClass,
  isFocusedFace = false,
}: PartRenderProps) => {
  switch (variant) {
    case 4:
      // CAT (Bonus Unlock): cute pointed triangular cat ears, tiny whiskers, dot eyes & 'w' smile
      return (
        <g>
          {/* Round kitty head with pointed ears */}
          <path
            d="M 38 18 L 36 7 L 44.5 13 Q 48 12.2 51.5 13 L 60 7 L 58 18 C 59 25, 54.5 31, 48 31 C 41.5 31, 37 25, 38 18 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Inner ear tufts */}
          <path
            d="M 39.2 15 L 38.4 10.5 L 42.5 13.5 M 56.8 15 L 57.6 10.5 L 53.5 13.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bright cat eyes */}
          <circle cx="44.2" cy="20.5" r="1.5" fill={inkHex} />
          <circle cx="52" cy="20.5" r="1.5" fill={inkHex} />
          {/* Tiny nose + playful w smile */}
          <path
            d={
              isFocusedFace
                ? 'M 47 23.2 L 49 23.2 L 48 24.4 Z M 45 26 Q 46.5 24.8 48 26 Q 49.5 24.8 51 26'
                : 'M 47 22.8 L 49 22.8 L 48 24 Z M 44.5 25 Q 46.2 27.2 48 25 Q 49.8 27.2 51.5 25'
            }
            fill="none"
            stroke={inkHex}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute whisker strokes on both cheeks */}
          <path
            d="M 33.5 21.5 L 39 22 M 34 25 L 39.2 24.2 M 62.5 21.5 L 57 22 M 62 25 L 56.8 24.2"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </g>
      );

    case 5:
      // ROBOT (Bonus Unlock): boxy retro monitor head with coiled antenna, visor eyes & bolted grin
      return (
        <g>
          {/* Coiled top antenna & bobble */}
          <path
            d="M 48 11.5 L 48 8.5 L 45.5 7.2 L 50.5 5.4 L 48 3.8"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          <circle cx="48" cy="3.2" r="2.1" fill="#FBE98A" stroke={inkHex} strokeWidth="1.6" />
          {/* Boxy retro monitor frame anchored at neck (48, 31) */}
          <rect
            x="36.5"
            y="11.5"
            width="23"
            height="19.5"
            rx="4"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Side ear bolts */}
          <rect x="33.5" y="18.5" width="3" height="5.5" rx="1" fill={inkHex} />
          <rect x="59.5" y="18.5" width="3" height="5.5" rx="1" fill={inkHex} />
          {/* Glowing visor band */}
          <rect
            x="40"
            y="15.5"
            width="16"
            height="7"
            rx="2"
            fill="#0F172A"
            stroke={inkHex}
            strokeWidth="1.4"
          />
          <circle cx="44.5" cy="19" r="1.5" fill="#FDE047" />
          <circle cx="51.5" cy="19" r="1.5" fill="#FDE047" />
          {/* Bolted speaker grin */}
          <path
            d="M 42 26.2 H 54 M 45 24.8 V 27.6 M 48 24.8 V 27.6 M 51 24.8 V 27.6"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );

    case 6:
      // NINJA (Bonus Unlock): sleek wrapped shinobi headband with fluttering ribbon tails & narrow eyes
      return (
        <g>
          {/* Fluttering ribbon tails trailing behind head */}
          <path
            d="M 38.5 16 Q 31 13.5 27 16.5 M 38 18.2 Q 30.5 20.5 26 24.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Head circle */}
          <path
            d="M 48 11 C 55 10.5, 58.5 16, 57.5 23 C 56.5 29, 51 31, 48 31 C 42 31, 37.5 26, 38.2 19 C 38.8 14, 43 11, 48 11 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Sleek wrapped headband */}
          <rect
            x="37.2"
            y="14"
            width="21.4"
            height="5.2"
            rx="1.5"
            fill="#334155"
            stroke={inkHex}
            strokeWidth="1.8"
          />
          {/* Shinobi forehead metal plate */}
          <rect
            x="43.5"
            y="14.6"
            width="9"
            height="4"
            rx="1"
            fill="#CBD5E1"
            stroke={inkHex}
            strokeWidth="1.1"
          />
          {/* Determined narrow eyes */}
          <path
            d="M 42.2 21.8 L 46.8 22.8 M 54.4 21.8 L 49.8 22.8"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          {/* Wrapped mask covering lower face */}
          <path
            d="M 38.6 25 Q 48 23.2 57 25 L 55 29.2 Q 48 31.8 40.8 29.2 Z"
            fill="#334155"
            stroke={inkHex}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      );

    case 7:
      // GHOST (Bonus Unlock): charming bouncy sheet-ghost doodle with big cute oval eyes & wavy hem
      return (
        <g>
          <path
            d="M 38 22 C 37 12.5, 42.5 8.5, 48 8.5 C 53.5 8.5, 59 12.5, 58 22 L 59 30.2 Q 55.8 27.6 53 30.6 Q 50.5 28 48 31 Q 45.5 28 43 30.6 Q 40.2 27.6 37 30.2 Z"
            fill="#FFFFFF"
            stroke={inkHex}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Big cute oval eyes */}
          <ellipse cx="44.2" cy="19.5" rx="2.0" ry="3.0" fill={inkHex} />
          <ellipse cx="52" cy="19.5" rx="2.0" ry="3.0" fill={inkHex} />
          {/* Tiny eye sparkles */}
          <circle cx="43.6" cy="18.3" r="0.7" fill="#FFFFFF" />
          <circle cx="51.4" cy="18.3" r="0.7" fill="#FFFFFF" />
          {/* Playful little 'o' mouth */}
          <ellipse
            cx="48.1"
            cy="24.5"
            rx="1.8"
            ry={isFocusedFace ? '1.3' : '2.1'}
            fill={inkHex}
          />
        </g>
      );

    case 1:
      // SPIKY: Round head topped with messy spiky schoolyard hair & cheeky smirk
      return (
        <g>
          {/* Lower head / cheeks */}
          <path
            d="M 38 19 C 37 26, 42 31, 48 31 C 54 31, 58 26, 58 19"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Messy spiky schoolyard hair tuft */}
          <path
            d="M 37 19 L 34 13 L 40 15 L 43 6 L 48 13 L 53 6 L 55 14 L 62 12 L 58 19"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Eyes & cheeky crooked smirk */}
          <circle cx="45" cy="21" r="1.45" fill={inkHex} />
          <circle cx="52" cy="21" r="1.45" fill={inkHex} />
          <path
            d={isFocusedFace ? 'M 44 26 Q 49 24.5 54 25' : 'M 44 25.5 Q 49 27.5 54 23.5'}
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      );

    case 2:
      // CAP: Cool sideways baseball cap / visor with determined brow & eyes
      return (
        <g>
          {/* Lower head outline */}
          <path
            d="M 39 18 C 38 26, 42 31, 48 31 C 54 31, 58 26, 57 18"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Baseball cap dome */}
          <path
            d="M 37 17 C 38 10, 44 8, 51 9.5 C 56 10.5, 58 14, 58 17 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Cap visor jutting forward */}
          <path
            d="M 36 17 L 66 16 C 64 19, 57 19.5, 37 18.5"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Top cap button */}
          <circle cx="47.5" cy="8.5" r="1.5" fill={inkHex} />
          {/* Determined brow + sharp eyes + grin */}
          <path
            d="M 42.5 20.5 L 47 21.5 M 50 21.5 L 54.5 20"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="45" cy="23.2" r="1.35" fill={inkHex} />
          <circle cx="52" cy="23.2" r="1.35" fill={inkHex} />
          <path
            d="M 45 27 Q 49.5 28 53.5 26"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      );

    case 3:
      // CROWN: Playful jagged paper crown perched on the head with a proud grin
      return (
        <g>
          {/* Round sketched head */}
          <path
            d="M 48 14 C 54 13.5, 58 18, 57 24 C 56 29.5, 50.5 31.5, 44.5 30.5 C 39 29, 37.5 23, 39.5 17.5 C 41 14.5, 44.5 13.5, 48 14"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Jagged 3-point paper crown */}
          <path
            d="M 40 15.5 L 38 6 L 44 11.5 L 48 4 L 52 11.5 L 58 6 L 56 15.5 Z"
            fill="#FBE98A"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Crown dot jewels */}
          <circle cx="48" cy="12" r="1.15" fill={inkHex} />
          {/* Proud grin & bright eyes */}
          <circle cx="45" cy="20.5" r="1.4" fill={inkHex} />
          <circle cx="52" cy="20.5" r="1.4" fill={inkHex} />
          <path
            d={isFocusedFace ? 'M 44 25.5 Q 49 28 54 25' : 'M 43.5 24.5 Q 48.5 29 53.5 24.5'}
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      );

    case 0:
    default:
      // CLASSIC: Clean sketched circle head with friendly dot eyes & smile
      return (
        <g>
          <path
            d="M 48 11 C 55 10, 59 16, 58 23 C 57 30, 50 32, 43 30 C 37 28, 36 20, 39 14 C 41 11, 45 10, 49 11"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          <circle cx="45" cy="19.5" r="1.45" fill={inkHex} />
          <circle cx="52" cy="19.5" r="1.45" fill={inkHex} />
          {isFocusedFace ? (
            <path
              d="M 44 25 Q 49 23 53 25"
              fill="none"
              stroke={inkHex}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 45 24 Q 49 27.5 53 24"
              fill="none"
              stroke={inkHex}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          )}
        </g>
      );
  }
};

/**
 * Modular Stage 2: BODY (4 hand-sketched variations)
 * Shared Anchors: Neck (48, 31) -> Shoulders (48, 39) -> Waist/Hips (47.5, 58)
 */
const renderBodyPart = ({variant, inkHex, animClass}: PartRenderProps) => {
  switch (variant) {
    case 1:
      // HOODIE: Cozy hand-sketched hoodie/jacket silhouette with collar drawstring & pocket line
      return (
        <g>
          {/* Hoodie torso silhouette */}
          <path
            d="M 41 33 C 45 31, 51 31, 55 33 L 57.5 57 C 52 59.5, 43 59.5, 38.5 57 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Hood collar curve */}
          <path
            d="M 42 33 Q 48 37.5 54 33"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.1"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Drawstrings */}
          <path
            d="M 46 36 L 45 43.5 M 50 36 L 51 42.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Kangaroo pocket */}
          <path
            d="M 42.5 49.5 L 53.5 49.5 L 54.5 55.5 L 41.5 55.5 Z"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 2:
      // ARMOR: Broad-shouldered sketched chest-plate torso with belt & shield crest line
      return (
        <g>
          {/* Chest-plate torso */}
          <path
            d="M 38 34 L 58 34 L 54.5 57.5 L 41.5 57.5 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Shoulder pauldrons */}
          <path
            d="M 36 36 Q 39.5 31 44 34 M 52 34 Q 56.5 31 60 36"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Belt & buckle */}
          <path
            d="M 41.5 52 L 54.5 52 M 46 50 L 50 50 L 50 54 L 46 54 Z"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Shield crest on chest */}
          <path
            d="M 45 38.5 L 51 38.5 L 51 43 L 48 46.5 L 45 43 Z"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 3:
      // CAPE: Slim torso with a fluttering notebook superhero cape sweeping behind it
      return (
        <g>
          {/* Fluttering hero cape sweeping behind */}
          <path
            d="M 46 33 C 37 35, 27 45, 21 59 Q 30 55.5, 36.5 59.5 Q 42 56, 46.5 56"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Cape fold crease */}
          <path
            d="M 42 38 C 36 44, 32 49, 28 55"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.7"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Slim stick torso */}
          <path
            d="M 48 31 C 47 41, 49 49, 47.5 58"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.3"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Cape collar tie */}
          <path
            d="M 44 33 Q 48 36.5 52 33"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.3"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 0:
    default:
      // STICK: Classic single-line stick torso
      return (
        <path
          d="M 48 31 C 47 41, 49 49, 47.5 58"
          fill="none"
          stroke={inkHex}
          strokeWidth="3.4"
          strokeLinecap="round"
          pathLength={100}
          className={animClass}
        />
      );
  }
};

/**
 * Modular Stage 3: LEGS (4 hand-sketched variations)
 * Shared Waist/Hips Anchor: (47.5, 58) down to ground y = 81
 */
const renderLegsPart = ({variant, inkHex, animClass}: PartRenderProps) => {
  switch (variant) {
    case 1:
      // BOOTS: Sturdy stance legs with chunky hand-sketched sneakers/boots at the bottom
      return (
        <g>
          {/* Left leg */}
          <path
            d="M 46.5 58 L 39 73"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Left chunky boot */}
          <path
            d="M 42.5 73 L 35 73 L 29.5 78 C 28.5 80.5, 31.5 81, 42 81 L 43 75.5 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Right leg */}
          <path
            d="M 48.5 58 L 56 73"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Right chunky boot */}
          <path
            d="M 52.5 73 L 60 73 L 65.5 78 C 66.5 80.5, 63.5 81, 53 81 L 52 75.5 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Sneaker sole & lace ticks */}
          <path
            d="M 34 76 L 37 76 M 58 76 L 61 76"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      );

    case 2:
      // ACTION: Wide dynamic martial-arts / sprint-ready crouch stance legs
      return (
        <g>
          {/* Back wide planted leg */}
          <path
            d="M 46.5 58 L 34 65.5 L 26 80 L 20 79.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Front bent knee-drive leg */}
          <path
            d="M 48.5 58 L 62.5 65 L 59 80 L 68 80"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Speed motion lines */}
          <path
            d="M 22 72 L 16.5 74 M 66.5 71.5 L 72 73.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 3:
      // SPRING: Playful coiled zigzag spring legs with bounce lines
      return (
        <g>
          {/* Left coiled zigzag spring */}
          <path
            d="M 46.5 58 L 38 62 L 45 66 L 36 70 L 43.5 74 L 35 78.5 L 41 80.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Right coiled zigzag spring */}
          <path
            d="M 49 58 L 57.5 62 L 50.5 66 L 59.5 70 L 52 74 L 60.5 78.5 L 54.5 80.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Bounce arcs beneath springs */}
          <path
            d="M 33 83.5 Q 38 86 43 83.5 M 52.5 83.5 Q 57.5 86 62.5 83.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.7"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 0:
    default:
      // CLASSIC: Clean angled A-frame stick legs
      return (
        <g>
          <path
            d="M 47 58 C 43 66, 39 73, 35 80 L 29 80"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          <path
            d="M 48 58 C 53 66, 57 73, 61 80 L 67 80"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );
  }
};

/**
 * Modular Stage 4: ARMS / HANDS (4 hand-sketched variations)
 * Shared Anchors: Shoulders (47..48, 39) -> Right-hand Gun Mount (67..69, 39)
 */
const renderArmsPart = ({variant, inkHex, animClass}: PartRenderProps) => {
  switch (variant) {
    case 1:
      // FLEXED: Muscular bent-elbow hero arms with strong hand cuffs reaching gun mount
      return (
        <g>
          {/* Back flexed bicep hero arm */}
          <path
            d="M 46.5 39 C 40 42, 34.5 43.5, 32 40 C 29.5 36.5, 32 31.5, 35.5 32.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Back fist cuff */}
          <circle
            cx="36"
            cy="32"
            r="2.6"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.3"
          />
          {/* Front powerful bent-elbow aiming arm */}
          <path
            d="M 49 39 C 53.5 44, 59 44, 62.5 41 L 67.5 39.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Strong hero wrist cuff & fist at gun mount */}
          <path
            d="M 62 38.5 L 63.5 43.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            cx="67.5"
            cy="39.5"
            r="2.6"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.2"
          />
        </g>
      );

    case 2:
      // GLOVED: Expressive outstretched arms ending in bold cartoon gloved hands
      return (
        <g>
          {/* Back outstretched arm */}
          <path
            d="M 46.5 39 C 39.5 42, 34 45.5, 30 49"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Back bold cartoon glove */}
          <path
            d="M 30 48.5 C 26 46.5, 22.5 49.5, 24 52.5 C 25.5 55.5, 30.5 55.5, 32 51.5 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Front aiming arm */}
          <path
            d="M 49 39 C 54.5 40, 59 40, 63.5 39.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Front bold cartoon glove gripping the gun mount */}
          <path
            d="M 63 37 C 66.5 35.5, 70.5 37.5, 69.5 41 C 68.5 43.5, 64 43.5, 63 41 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 3:
      // TACTICAL: Confident one-hand-on-hip / one-arm-steady aiming stance aligned to gun mount
      return (
        <g>
          {/* Confident hand-on-hip back arm */}
          <path
            d="M 46.5 39 L 34.5 46 L 44.5 54.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Steady two-segment tactical aiming arm */}
          <path
            d="M 49 39 L 58 43 L 68 39.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Tactical elbow brace & grip tick */}
          <path
            d="M 52.5 38.5 L 54.5 42.5 M 65.5 37.5 L 66 42"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
        </g>
      );

    case 0:
    default:
      // CLASSIC: Clean angled stick arms extending to the gun grip point
      return (
        <g>
          {/* Back brace arm */}
          <path
            d="M 47 39 C 40 43, 34 49, 31 54"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.0"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Aiming front arm */}
          <path
            d="M 48 39 C 55 40, 62 40, 69 39"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.1"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );
  }
};

/**
 * Modular Stage 5: WEAPON / GUN (4 hand-sketched variations)
 * Shared Right-Hand Grip Anchor: (67..69, 39..41)
 * All 4 designs connect seamlessly with Classic, Flexed, Gloved, and Tactical arms
 * and fit cleanly within viewBox="0 0 110 92" (mirrored safely for CPU rivals).
 */
const renderGunPart = ({variant, inkHex, animClass}: PartRenderProps) => {
  switch (variant) {
    case 1:
      // KATANA: Sleek curved samurai blade with wrapped hilt (tsuka), oval tsuba guard & spine line
      return (
        <g>
          {/* Wrapped hilt (tsuka) passing through right-hand grip */}
          <path
            d="M 60.5 45.5 L 70.5 37 L 72.5 39.5 L 62.5 48 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Hilt wrap diamond ticks */}
          <path
            d="M 63.5 43.2 L 65.5 45.5 M 66.5 40.6 L 68.5 42.9"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Curved samurai blade sweeping forward & upward */}
          <path
            d="M 72 35.5 Q 86 25.5, 100.5 13 Q 99.5 17.5, 97 20.5 Q 86.5 30.5, 74.5 39 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Crisp single-edge spine / ridge line */}
          <path
            d="M 74.5 36.2 Q 86.5 27.2, 97.2 17.2"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.4"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Oval handguard (tsuba) */}
          <path
            d="M 68.2 32.5 L 75.2 41.2"
            fill="none"
            stroke={inkHex}
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
        </g>
      );

    case 2:
      // AK-47: Angled buttstock, boxy receiver, iconic curved magazine, handguard, barrel & front sight post
      return (
        <g>
          {/* Angled buttstock bracing behind hand */}
          <path
            d="M 54.5 37.5 L 63.5 36 L 63.5 41.5 L 54.5 44.5 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Pistol grip held in hand */}
          <path
            d="M 65.5 41 L 64 48 L 68.5 48.2 L 70 41 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Iconic curved banana magazine */}
          <path
            d="M 73.5 41 Q 76.5 48, 81 52.5 L 77 54 Q 72.5 49, 70 41 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Receiver + handguard + gas tube silhouette */}
          <path
            d="M 63.5 35.2 L 79 35.2 L 80 33.4 L 88.5 33.6 L 89.5 36 L 89.5 40.2 L 79 40.5 L 78.5 41.2 L 63.5 41.2 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Barrel + distinctive front sight post */}
          <path
            d="M 89.5 36.8 L 97.5 36.8 M 94.5 36.8 L 95.8 31.4 L 96.8 36.8"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Receiver bolt & handguard vent ticks */}
          <path
            d="M 67 38.2 L 75 38.2 M 81.5 37.5 L 86.5 37.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );

    case 3:
      // GATLING GUN: Chunky rotary multi-barrel gun with top carry handle, round ammo drum, triple barrels & clamp rings
      return (
        <g>
          {/* Top carry handle arch */}
          <path
            d="M 65.5 33.2 L 67.5 27.5 L 78 27.5 L 79.5 33.2"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Rear trigger grip anchored at hand */}
          <path
            d="M 64.5 39 L 61.5 45.8 L 66 46.5 L 68.5 42.5"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Round under-slung ammo drum */}
          <circle
            cx="73.5"
            cy="46.5"
            r="5.2"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.4"
            pathLength={100}
            className={animClass}
          />
          <circle cx="73.5" cy="46.5" r="1.6" fill={inkHex} />
          {/* Chunky main rotary housing */}
          <path
            d="M 64 33 L 80.5 33 L 80.5 43.2 L 64 43.2 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Triple parallel rotary barrels */}
          <path
            d="M 80.5 34.4 L 97 34.4 M 80.5 38.2 L 97.5 38.2 M 80.5 42 L 97 42"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Two vertical barrel clamp rings */}
          <path
            d="M 86 32.6 L 86 43.8 M 93.8 32.6 L 93.8 43.8"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Housing bolt detail */}
          <path
            d="M 68 38.1 L 76.5 38.1"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      );

    case 0:
    default:
      // PISTOL: Classic hand-sketched sidearm with boxy slide/barrel, iron sight, trigger guard & grip
      return (
        <g>
          {/* Main pistol slide & grip silhouette */}
          <path
            d="M 66 33 L 90 32.4 L 90 39.2 L 75 39.8 L 72.5 49 L 66.5 49 L 67 40 L 66 39.2 Z"
            fill="#FDF8EC"
            stroke={inkHex}
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animClass}
          />
          {/* Front iron sight & rear hammer bump */}
          <path
            d="M 88 32.4 L 88.8 30.2 M 66.8 33 L 65 31.5"
            fill="none"
            stroke={inkHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Trigger guard loop & trigger */}
          <path
            d="M 74.8 39.8 C 80 39.8, 79.8 44.8, 73.8 44.8 M 76.2 40.2 L 75.3 43.2"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.8"
            strokeLinecap="round"
            pathLength={100}
            className={animClass}
          />
          {/* Slide ridge detail */}
          <path
            d="M 71 35.8 L 86.5 35.4"
            fill="none"
            stroke={inkHex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      );
  }
};

/**
 * Stage 6 Ready Indicator positioned cleanly near the active weapon's tip:
 * - Pistol / AK-47 / Gatling Gun: pulsing orange loaded bullet at the muzzle
 * - Katana: gleaming orange #D85A30 edge glint & curved ink-slash charge along the blade
 */
const renderStage6ReadyIndicator = ({
  gunVariant,
  isArmed,
  animClass,
}: {
  gunVariant: PartVariant;
  isArmed: boolean;
  animClass: string;
}) => {
  if (gunVariant === 1) {
    // KATANA: Gleaming orange blade glint & ink-slash energy arc near tip (99, 15)
    return (
      <g>
        <circle
          cx="97"
          cy="17"
          r="9"
          fill="#D85A30"
          opacity={isArmed ? '0.26' : '0.15'}
          className={isArmed ? 'animate-ping' : ''}
          style={{transformOrigin: '97px 17px'}}
        />
        {/* Curved orange ink-slash charge hugging the cutting edge */}
        <path
          d="M 80 35 Q 92 27, 102 15"
          fill="none"
          stroke="#D85A30"
          strokeWidth="2.8"
          strokeLinecap="round"
          pathLength={100}
          className={animClass}
        />
        {/* 4-point gleaming orange blade star at the tip */}
        <path
          d="M 99 8 L 100.5 13.5 L 106 15 L 100.5 16.5 L 99 22 L 97.5 16.5 L 92 15 L 97.5 13.5 Z"
          fill="#D85A30"
          stroke="#2B2B2B"
          strokeWidth="1.2"
          strokeLinejoin="round"
          pathLength={100}
          className={animClass}
        />
        {/* Slash glint streaks */}
        <path
          d="M 85 20 L 88 17 M 102 25 L 105.5 22.5"
          stroke="#D85A30"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  // Muzzle coordinate matched cleanly to Pistol, AK-47, and Gatling Gun barrels
  const muzzleX = gunVariant === 0 ? 95 : 101;
  const muzzleY = gunVariant === 0 ? 35.8 : gunVariant === 2 ? 36.8 : 38.2;

  return (
    <g>
      {/* Pulsing armed halo */}
      <circle
        cx={muzzleX}
        cy={muzzleY}
        r="8.5"
        fill="#D85A30"
        opacity={isArmed ? '0.25' : '0.14'}
        className={isArmed ? 'animate-ping' : ''}
        style={{transformOrigin: `${muzzleX}px ${muzzleY}px`}}
      />
      {/* Loaded orange ink bullet */}
      <path
        d={`M ${muzzleX - 4} ${muzzleY - 2.8} L ${muzzleX + 2.5} ${muzzleY - 2.8} C ${muzzleX + 6} ${muzzleY - 2.8}, ${muzzleX + 6.8} ${muzzleY}, ${muzzleX + 6.8} ${muzzleY} C ${muzzleX + 6.8} ${muzzleY}, ${muzzleX + 6} ${muzzleY + 2.8}, ${muzzleX + 2.5} ${muzzleY + 2.8} L ${muzzleX - 4} ${muzzleY + 2.8} Z`}
        fill="#D85A30"
        stroke="#2B2B2B"
        strokeWidth="1.7"
        strokeLinejoin="round"
        pathLength={100}
        className={animClass}
      />
      {/* Motion sparkles */}
      <path
        d={`M ${muzzleX} ${muzzleY - 10} L ${muzzleX + 1} ${muzzleY - 6.5} M ${muzzleX + 7} ${muzzleY - 6.5} L ${muzzleX + 4.5} ${muzzleY - 3.8} M ${muzzleX + 7} ${muzzleY + 6.5} L ${muzzleX + 4.5} ${muzzleY + 3.8}`}
        stroke="#D85A30"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </g>
  );
};

/**
 * Hand-sketched modular stick figure rendered with SVG paths that smoothly draw
 * themselves via stroke-dashoffset whenever a new stage is earned.
 *
 * Stage 1: Head (4 modular variations)
 * Stage 2: Body (4 modular variations)
 * Stage 3: Legs (4 modular variations)
 * Stage 4: Arms/Hands (4 modular variations)
 * Stage 5: Weapon/Gun (4 modular variations: Pistol, Katana, AK-47, Gatling Gun)
 * Stage 6: Loaded Ink Bullet / Katana Gleam + energy halo
 */
export const StickFigureSvg: React.FC<StickFigureSvgProps> = ({
  stage,
  partStyles,
  inkHex,
  specialInkId,
  penStyleId = 'pen_ballpoint',
  lastSketchedStage,
  nonce,
  crossOutActive,
  erasing,
  isArmed,
  isCpu,
  hideGroundLine = false,
}) => {
  const reactId = useId();
  const specialDef = getSpecialInkDef(specialInkId);
  const gradId = specialDef ? `ps-ink-${sanitizeId(reactId)}` : '';
  const effectiveInk = specialDef ? `url(#${gradId})` : inkHex;

  const animClass = (partStage: number) =>
    lastSketchedStage === partStage ? 'pageshot-draw-stroke' : '';

  const headVariant: HeadVariant = partStyles?.head ?? 0;
  const bodyVariant: PartVariant = partStyles?.body ?? 0;
  const legsVariant: PartVariant = partStyles?.legs ?? 0;
  const armsVariant: PartVariant = partStyles?.arms ?? 0;
  const gunVariant: PartVariant = partStyles?.gun ?? 0;

  return (
    <svg
      viewBox="0 0 110 92"
      className={`w-full h-full overflow-visible transition-opacity duration-300 ${
        erasing ? 'opacity-25' : 'opacity-100'
      }`}
      aria-hidden="true">
      {specialDef && specialDef.gradientStops && (
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1="15"
            y1="5"
            x2="100"
            y2="85">
            {specialDef.gradientStops.map((st) => (
              <stop key={st.offset} offset={st.offset} stopColor={st.color} />
            ))}
          </linearGradient>
        </defs>
      )}

      {/* Subtle notebook sketch ground line */}
      {!hideGroundLine && (
        <path
          d="M 18 82 Q 55 84 92 81"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          strokeLinecap="round"
          opacity="0.45"
        />
      )}

      {/* Empty slot watermark */}
      {stage === 0 && !crossOutActive && (
        <g opacity="0.24">
          <circle
            cx="48"
            cy="22"
            r="9"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <path
            d="M 48 31 L 48 56 M 48 56 L 37 78 M 48 56 L 59 78 M 36 44 L 62 42"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Mirror CPU stick figures so rivals face the player */}
      <g transform={isCpu ? 'translate(110, 0) scale(-1, 1)' : undefined}>
        <PenStyledGroup penStyleId={isCpu ? 'pen_ballpoint' : penStyleId}>
          {/* STAGE 3: LEGS (rendered below body hem/cape for crisp overlap) */}
          {stage >= 3 && (
            <g key={`s3-${legsVariant}-${lastSketchedStage === 3 ? nonce : 0}`}>
              {renderLegsPart({
                variant: legsVariant,
                inkHex: effectiveInk,
                animClass: animClass(3),
              })}
            </g>
          )}

          {/* STAGE 2: BODY */}
          {stage >= 2 && (
            <g key={`s2-${bodyVariant}-${lastSketchedStage === 2 ? nonce : 0}`}>
              {renderBodyPart({
                variant: bodyVariant,
                inkHex: effectiveInk,
                animClass: animClass(2),
              })}
            </g>
          )}

          {/* STAGE 1: HEAD */}
          {stage >= 1 && (
            <g key={`s1-${headVariant}-${lastSketchedStage === 1 ? nonce : 0}`}>
              {renderHeadPart({
                variant: headVariant,
                inkHex: effectiveInk,
                animClass: animClass(1),
                isFocusedFace: stage >= 5,
              })}
            </g>
          )}

          {/* STAGE 4: ARMS / HANDS */}
          {stage >= 4 && (
            <g key={`s4-${armsVariant}-${lastSketchedStage === 4 ? nonce : 0}`}>
              {renderArmsPart({
                variant: armsVariant,
                inkHex: effectiveInk,
                animClass: animClass(4),
              })}
            </g>
          )}

          {/* STAGE 5: MODULAR WEAPON / GUN (Pistol, Katana, AK-47, Gatling Gun) */}
          {stage >= 5 && (
            <g key={`s5-${gunVariant}-${lastSketchedStage === 5 ? nonce : 0}`}>
              {renderGunPart({
                variant: gunVariant,
                inkHex: effectiveInk,
                animClass: animClass(5),
              })}
            </g>
          )}
        </PenStyledGroup>

        {/* STAGE 6: WEAPON-MATCHED READY INDICATOR */}
        {stage >= 6 && (
          <g key={`s6-${gunVariant}-${lastSketchedStage === 6 ? nonce : 0}`}>
            {renderStage6ReadyIndicator({
              gunVariant,
              isArmed,
              animClass: animClass(6),
            })}
          </g>
        )}
      </g>

      {/* ANGRY INK CROSS-OUT SCRIBBLE ON HIT */}
      {crossOutActive && (
        <g className="pageshot-draw-scribble">
          <path
            d="M 16 14 L 96 78 M 94 14 L 18 78 M 20 44 C 45 26, 70 64, 92 40"
            fill="none"
            stroke="#DC2626"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
          />
        </g>
      )}
    </svg>
  );
};

interface PartPreviewSvgProps {
  partKey: ModularPartKey;
  variant: HeadVariant;
  inkHex: string;
  specialInkId?: string;
  penStyleId?: string;
  existingStyles?: BoxPartStyles;
}

const PREVIEW_VIEWBOX: Record<ModularPartKey, string> = {
  head: '24 0 50 40',
  body: '15 19 66 47',
  legs: '14 48 68 41',
  arms: '16 21 68 42',
  gun: '48 10 56 48',
};

/**
 * Isolated / ghosted-context SVG preview used inside the 4-option Style Picker cards.
 * Draws a faint dashed notebook reference figure (including any already-picked parts)
 * and renders the candidate variation boldly in the player's ink color!
 */
export const PartPreviewSvg: React.FC<PartPreviewSvgProps> = ({
  partKey,
  variant,
  inkHex,
  specialInkId,
  penStyleId = 'pen_ballpoint',
  existingStyles,
}) => {
  const reactId = useId();
  const specialDef = getSpecialInkDef(specialInkId);
  const gradId = specialDef ? `ps-prev-${sanitizeId(reactId)}` : '';
  const effectiveInk = specialDef ? `url(#${gradId})` : inkHex;
  const ghostStroke = '#64748B';

  return (
    <svg
      viewBox={PREVIEW_VIEWBOX[partKey]}
      className="w-full h-full overflow-visible"
      aria-hidden="true">
      {specialDef && specialDef.gradientStops && (
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1="20"
            y1="4"
            x2="96"
            y2="82">
            {specialDef.gradientStops.map((st) => (
              <stop key={st.offset} offset={st.offset} stopColor={st.color} />
            ))}
          </linearGradient>
        </defs>
      )}
      {/* Faint dashed ghost figure for instant anatomical context */}
      <g opacity="0.24">
        {partKey !== 'head' &&
          (existingStyles?.head !== null && existingStyles?.head !== undefined ? (
            renderHeadPart({
              variant: existingStyles.head,
              inkHex: ghostStroke,
              animClass: '',
            })
          ) : (
            <circle
              cx="48"
              cy="21"
              r="9.5"
              fill="none"
              stroke={ghostStroke}
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
          ))}

        {partKey !== 'body' &&
          (existingStyles?.body !== null && existingStyles?.body !== undefined ? (
            renderBodyPart({
              variant: existingStyles.body,
              inkHex: ghostStroke,
              animClass: '',
            })
          ) : (
            <path
              d="M 48 31 L 47.5 58"
              fill="none"
              stroke={ghostStroke}
              strokeWidth="2.0"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          ))}

        {partKey !== 'legs' &&
          (existingStyles?.legs !== null && existingStyles?.legs !== undefined ? (
            renderLegsPart({
              variant: existingStyles.legs,
              inkHex: ghostStroke,
              animClass: '',
            })
          ) : (
            <path
              d="M 47 58 L 35 80 M 48 58 L 61 80"
              fill="none"
              stroke={ghostStroke}
              strokeWidth="1.9"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          ))}

        {partKey !== 'arms' &&
          (existingStyles?.arms !== null && existingStyles?.arms !== undefined ? (
            renderArmsPart({
              variant: existingStyles.arms,
              inkHex: ghostStroke,
              animClass: '',
            })
          ) : (
            <path
              d="M 47 39 L 33 50 M 48 39 L 66 39"
              fill="none"
              stroke={ghostStroke}
              strokeWidth="1.7"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          ))}

        {/* Show faint dashed gun silhouette when picking Arms/Hands to show weapon grip alignment */}
        {partKey === 'arms' && (
          <path
            d="M 67 35 L 84 34 L 84 40 L 74 41 L 72 47 L 67 47 Z"
            fill="none"
            stroke={ghostStroke}
            strokeWidth="1.6"
            strokeDasharray="3 2.5"
            strokeLinejoin="round"
          />
        )}
      </g>

      {/* Bold inked candidate part */}
      <PenStyledGroup penStyleId={penStyleId}>
        {partKey === 'head' &&
          renderHeadPart({variant, inkHex: effectiveInk, animClass: ''})}
        {partKey === 'body' &&
          renderBodyPart({variant, inkHex: effectiveInk, animClass: ''})}
        {partKey === 'legs' &&
          renderLegsPart({variant, inkHex: effectiveInk, animClass: ''})}
        {partKey === 'arms' &&
          renderArmsPart({variant, inkHex: effectiveInk, animClass: ''})}
        {partKey === 'gun' &&
          renderGunPart({variant, inkHex: effectiveInk, animClass: ''})}
      </PenStyledGroup>
    </svg>
  );
};

/**
 * Miniature pen-squiggle preview SVG for Stationery Shop pen cards.
 */
export const PenSquigglePreviewSvg: React.FC<{
  penStyleId: string;
  inkHex: string;
  specialInkId?: string;
}> = ({penStyleId, inkHex, specialInkId}) => {
  const reactId = useId();
  const specialDef = getSpecialInkDef(specialInkId);
  const gradId = specialDef ? `ps-sq-${sanitizeId(reactId)}` : '';
  const effectiveInk = specialDef ? `url(#${gradId})` : inkHex;

  return (
    <svg
      viewBox="0 0 110 38"
      className="w-full h-full overflow-visible"
      aria-hidden="true">
      {specialDef && specialDef.gradientStops && (
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1="8"
            y1="8"
            x2="102"
            y2="30">
            {specialDef.gradientStops.map((st) => (
              <stop key={st.offset} offset={st.offset} stopColor={st.color} />
            ))}
          </linearGradient>
        </defs>
      )}
      <PenStyledGroup penStyleId={penStyleId}>
        <path
          d="M 10 24 C 24 8, 36 30, 52 14 C 66 2, 76 32, 92 16 L 100 11"
          fill="none"
          stroke={effectiveInk}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </PenStyledGroup>
    </svg>
  );
};
