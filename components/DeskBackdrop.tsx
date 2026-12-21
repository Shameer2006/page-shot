// tslint:disable
/* eslint-disable */
import React from 'react';

const DESK_BACKDROP_STYLES = `
/* ==================== L0-L2 STATIC SCHOOL DESK LAYERS ==================== */
.pageshot-desk-root {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  will-change: auto;
}

.pageshot-desk-l0 {
  position: absolute;
  inset: 0;
  background-color: #F2B766;
  will-change: auto;
}

.pageshot-desk-light {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(ellipse at 50% 40%, rgba(255, 230, 170, 0.35) 0%, rgba(255, 230, 170, 0) 55%),
    radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 55%, rgba(120, 70, 20, 0.28) 100%);
  will-change: auto;
}

.pageshot-desk-l1,
.pageshot-desk-l2 {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
  will-change: auto;
}

.pageshot-desk-l1 {
  z-index: 1;
}

.pageshot-desk-l2 {
  z-index: 2;
}

.pageshot-prop-shadow-shape {
  width: 100%;
  height: 100%;
  border-radius: 9999px;
  background: rgba(65, 34, 8, 0.22);
  filter: blur(5px);
}

/* ---------- Mobile-first (360px - 479px) prop sizing & placement ---------- */

/* 1. Pencil Case (top-left, ~34vw x 14vw, ~40% cropped by top-left corner, -4deg) */
.pageshot-prop-case {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 32px);
  left: calc(env(safe-area-inset-left, 0px) - 11vw);
  width: clamp(120px, 34vw, 164px);
  height: clamp(50px, 14vw, 68px);
  transform: rotate(-4deg);
}
.pageshot-prop-case-shadow {
  transform: translate(5px, 6px) rotate(-4deg);
}

/* 2. Loose Paper Sheet (top-right, ~26vw x 16vw, lower-left corner peeking, +6deg) */
.pageshot-prop-paper {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 30px);
  right: calc(env(safe-area-inset-right, 0px) - 9vw);
  width: clamp(92px, 26vw, 130px);
  height: clamp(56px, 16vw, 80px);
  transform: rotate(6deg);
}
.pageshot-prop-paper-shadow {
  transform: translate(5px, 6px) rotate(6deg);
}

/* 3. Ruler (lower-middle left edge, ~8vw x 70vw, ~50% tucked under notebook) */
.pageshot-prop-ruler {
  position: absolute;
  left: calc(env(safe-area-inset-left, 0px) - 3px);
  bottom: calc(env(safe-area-inset-bottom, 0px) + 9dvh);
  width: clamp(24px, 8vw, 34px);
  height: clamp(216px, 70vw, 300px);
}
.pageshot-prop-ruler-shadow {
  transform: translate(5px, 6px);
}

/* 4. Crayons (right edge, three ~5vw x 32vw fanned -6/0/+6deg, cropped on right) */
.pageshot-prop-crayons {
  position: absolute;
  top: 33%;
  right: calc(env(safe-area-inset-right, 0px) - 3.5vw);
  width: clamp(62px, 17vw, 84px);
  height: clamp(132px, 38vw, 178px);
}
.pageshot-prop-crayons-shadow {
  transform: translate(5px, 6px);
}

/* 5. Eraser (bottom-right, ~16vw x 8vw, -20deg) */
.pageshot-prop-eraser {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
  right: calc(env(safe-area-inset-right, 0px) + 16px);
  width: clamp(56px, 16vw, 76px);
  height: clamp(28px, 8vw, 38px);
  transform: rotate(-20deg);
}
.pageshot-prop-eraser-shadow {
  transform: translate(5px, 6px) rotate(-20deg);
}

/* 6. Pencil (bottom-left, ~34vw x 3.4vw, -4deg, clear of main buttons) */
.pageshot-prop-pencil {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 16px);
  left: calc(env(safe-area-inset-left, 0px) + 16px);
  width: clamp(122px, 34vw, 164px);
  height: clamp(12px, 3.4vw, 17px);
  transform: rotate(-4deg);
}
.pageshot-prop-pencil-shadow {
  transform: translate(5px, 6px) rotate(-4deg);
}

/* ---------- Medium screens (480px - 768px): scale props ~1.2x with caps ---------- */
@media (min-width: 480px) and (max-width: 768px) {
  .pageshot-prop-case {
    top: calc(env(safe-area-inset-top, 0px) + 34px);
    left: calc(env(safe-area-inset-left, 0px) - 10vw);
    width: clamp(162px, 34vw, 214px);
    height: clamp(67px, 14vw, 88px);
  }
  .pageshot-prop-paper {
    top: calc(env(safe-area-inset-top, 0px) + 32px);
    right: calc(env(safe-area-inset-right, 0px) - 8vw);
    width: clamp(128px, 26vw, 172px);
    height: clamp(78px, 16vw, 106px);
  }
  .pageshot-prop-ruler {
    left: calc(env(safe-area-inset-left, 0px) - 6px);
    bottom: calc(env(safe-area-inset-bottom, 0px) + 8dvh);
    width: clamp(34px, 7.6vw, 48px);
    height: clamp(280px, 62vw, 372px);
  }
  .pageshot-prop-crayons {
    top: 32%;
    right: calc(env(safe-area-inset-right, 0px) - 5.5vw);
    width: clamp(84px, 17.5vw, 114px);
    height: clamp(164px, 34vw, 224px);
  }
  .pageshot-prop-eraser {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 14px);
    right: calc(env(safe-area-inset-right, 0px) + 22px);
    width: clamp(78px, 16.5vw, 108px);
    height: clamp(39px, 8.2vw, 54px);
  }
  .pageshot-prop-pencil {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 18px);
    left: calc(env(safe-area-inset-left, 0px) + 22px);
    width: clamp(166px, 34vw, 222px);
    height: clamp(16px, 3.4vw, 22px);
  }
}

/* ---------- Desktop (> 768px): tasteful px caps framing centered notebook ---------- */
@media (min-width: 769px) {
  .pageshot-prop-case {
    top: calc(env(safe-area-inset-top, 0px) + 28px);
    left: calc(env(safe-area-inset-left, 0px) - 68px);
    width: 224px;
    height: 92px;
  }
  .pageshot-prop-paper {
    top: calc(env(safe-area-inset-top, 0px) + 26px);
    right: calc(env(safe-area-inset-right, 0px) - 54px);
    width: 184px;
    height: 114px;
  }
  .pageshot-prop-ruler {
    left: max(0px, calc(50vw - 436px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + 8dvh);
    width: 50px;
    height: 386px;
  }
  .pageshot-prop-crayons {
    top: 31%;
    right: calc(env(safe-area-inset-right, 0px) - 24px);
    width: 116px;
    height: 232px;
  }
  .pageshot-prop-eraser {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 24px);
    right: calc(env(safe-area-inset-right, 0px) + 32px);
    width: 114px;
    height: 57px;
  }
  .pageshot-prop-pencil {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 28px);
    left: calc(env(safe-area-inset-left, 0px) + 30px);
    width: 236px;
    height: 24px;
  }
}

/* ---------- Short viewport height (<= 400px): hide props 1, 2, and 6 ---------- */
@media (max-height: 400px) {
  .pageshot-prop-case,
  .pageshot-prop-paper,
  .pageshot-prop-pencil {
    display: none !important;
  }
  .pageshot-prop-ruler {
    height: 220px;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
  }
  .pageshot-prop-crayons {
    top: 22%;
    height: 160px;
    width: 82px;
  }
  .pageshot-prop-eraser {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 8px);
    right: calc(env(safe-area-inset-right, 0px) + 10px);
    width: 68px;
    height: 34px;
  }
}
`;

interface GrainStreak {
  top: string;
  left: string;
  width: string;
  height: number;
  color: string;
  opacity: number;
  tiltDeg: number;
}

const DESK_THEME_PALETTES: Record<
  string,
  {
    bg: string;
    grainLight: string;
    grainDark: string;
    matrixValues: string;
    lightOverlay: string;
    showArtFlecks?: boolean;
  }
> = {
  desk_oak: {
    bg: '#F2B766',
    grainLight: '#FFD592',
    grainDark: '#D99A4E',
    matrixValues:
      '0 0 0 0 0.54  0 0 0 0 0.30  0 0 0 0 0.09  0.22 0 0 0 0',
    lightOverlay:
      'radial-gradient(ellipse at 50% 40%, rgba(255, 230, 170, 0.35) 0%, rgba(255, 230, 170, 0) 55%), radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 55%, rgba(120, 70, 20, 0.28) 100%)',
  },
  desk_library: {
    bg: '#7C5233',
    grainLight: '#A8744A',
    grainDark: '#4D2F1A',
    matrixValues:
      '0 0 0 0 0.24  0 0 0 0 0.13  0 0 0 0 0.05  0.30 0 0 0 0',
    lightOverlay:
      'radial-gradient(ellipse at 50% 38%, rgba(251, 191, 36, 0.28) 0%, rgba(217, 119, 6, 0.06) 44%, rgba(30, 14, 6, 0) 68%), radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 48%, rgba(44, 18, 6, 0.48) 100%)',
  },
  desk_art: {
    bg: '#D7E3DC',
    grainLight: '#EAE2D6',
    grainDark: '#B9CFC3',
    matrixValues:
      '0 0 0 0 0.58  0 0 0 0 0.65  0 0 0 0 0.60  0.14 0 0 0 0',
    lightOverlay:
      'radial-gradient(ellipse at 50% 42%, rgba(255, 253, 246, 0.58) 0%, rgba(255, 253, 246, 0) 62%), radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 56%, rgba(82, 108, 96, 0.22) 100%)',
    showArtFlecks: true,
  },
  desk_night: {
    bg: '#1E293B',
    grainLight: '#334155',
    grainDark: '#0F172A',
    matrixValues:
      '0 0 0 0 0.06  0 0 0 0 0.10  0 0 0 0 0.18  0.28 0 0 0 0',
    lightOverlay:
      'radial-gradient(ellipse at 50% 46%, rgba(251, 191, 36, 0.34) 0%, rgba(245, 158, 11, 0.12) 32%, rgba(15, 23, 42, 0.1) 58%, rgba(2, 6, 23, 0.72) 100%)',
  },
};

const ART_CORNER_FLECKS = [
  {top: '6%', left: '12%', size: 12, color: '#F9A8D4', op: 0.45, rot: 14},
  {top: '14%', left: '4%', size: 8, color: '#93C5FD', op: 0.5, rot: -22},
  {top: '9%', right: '11%', size: 11, color: '#FDE68A', op: 0.52, rot: 28},
  {top: '18%', right: '5%', size: 7, color: '#A7F3D0', op: 0.48, rot: -12},
  {bottom: '10%', left: '9%', size: 10, color: '#FDBA74', op: 0.44, rot: 18},
  {bottom: '14%', right: '8%', size: 13, color: '#C4B5FD', op: 0.42, rot: -18},
];

const WOOD_GRAIN_STREAKS: Array<Omit<GrainStreak, 'color'> & {tone: 'light' | 'dark'}> = [
  {top: '4%', left: '6%', width: '54%', height: 2.5, tone: 'light', opacity: 0.4, tiltDeg: -0.25},
  {top: '13%', left: '34%', width: '60%', height: 3.5, tone: 'dark', opacity: 0.38, tiltDeg: 0.3},
  {top: '25%', left: '-4%', width: '42%', height: 2, tone: 'light', opacity: 0.34, tiltDeg: 0.18},
  {top: '39%', left: '46%', width: '48%', height: 3, tone: 'dark', opacity: 0.36, tiltDeg: -0.35},
  {top: '53%', left: '10%', width: '66%', height: 2, tone: 'light', opacity: 0.32, tiltDeg: 0.22},
  {top: '67%', left: '28%', width: '52%', height: 3.5, tone: 'dark', opacity: 0.42, tiltDeg: -0.2},
  {top: '80%', left: '2%', width: '46%', height: 2, tone: 'light', opacity: 0.36, tiltDeg: 0.35},
  {top: '90%', left: '38%', width: '56%', height: 3, tone: 'dark', opacity: 0.4, tiltDeg: -0.3},
  {top: '96%', left: '14%', width: '36%', height: 1.5, tone: 'light', opacity: 0.42, tiltDeg: 0.15},
];

// Ruler ticks spaced every ~3vw along a 70vw tall ruler (viewBox height 350 -> 15 units = 3vw)
const RULER_TICKS = Array.from({length: 22}, (_, idx) => ({
  y: 16 + idx * 15,
  isMajor: (idx + 1) % 5 === 0,
}));

export const DeskBackdrop: React.FC<{deskThemeId?: string}> = React.memo(
  ({deskThemeId = 'desk_oak'}) => {
    const palette =
      DESK_THEME_PALETTES[deskThemeId] ?? DESK_THEME_PALETTES.desk_oak;
    return (
      <div className="pageshot-desk-root z-0" aria-hidden="true">
        <style>{DESK_BACKDROP_STYLES}</style>

        {/* ==================== L0: THEMED SCHOOL DESK SURFACE ==================== */}
        <div
          className="pageshot-desk-l0 transition-colors duration-300"
          style={{backgroundColor: palette.bg}}>
          {/* Horizontal-only SVG procedural wood grain (static) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none">
            <defs>
              <filter
                id="pageshot-wood-grain-filter"
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                colorInterpolationFilters="sRGB">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.002 0.09"
                  numOctaves={2}
                  seed={7}
                  result="woodNoise"
                />
                <feColorMatrix
                  in="woodNoise"
                  type="matrix"
                  values={palette.matrixValues}
                />
              </filter>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              filter="url(#pageshot-wood-grain-filter)"
            />
          </svg>

          {/* 9 hand-placed thin horizontal grain streaks */}
          {WOOD_GRAIN_STREAKS.map((streak, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                top: streak.top,
                left: streak.left,
                width: streak.width,
                height: `${streak.height}px`,
                backgroundColor:
                  streak.tone === 'light'
                    ? palette.grainLight
                    : palette.grainDark,
                opacity: streak.opacity,
                borderRadius: '9999px',
                transform: `rotate(${streak.tiltDeg}deg)`,
              }}
            />
          ))}

          {/* Subtle pastel paint-smudge flecks in L0 corners for Art-Class Desk */}
          {palette.showArtFlecks &&
            ART_CORNER_FLECKS.map((f, idx) => (
              <div
                key={`fleck-${idx}`}
                style={{
                  position: 'absolute',
                  top: f.top,
                  bottom: f.bottom,
                  left: f.left,
                  right: f.right,
                  width: `${f.size * 2.2}px`,
                  height: `${f.size}px`,
                  backgroundColor: f.color,
                  opacity: f.op,
                  borderRadius: '9999px',
                  transform: `rotate(${f.rot}deg)`,
                }}
              />
            ))}

          {/* Soft overhead light patch / reading lamp pool + subtle vignette */}
          <div
            className="pageshot-desk-light"
            style={{backgroundImage: palette.lightOverlay}}
          />
        </div>

      {/* ==================== L1: SOFT PROP CONTACT SHADOWS (+5px right, +6px down) ==================== */}
      <div className="pageshot-desk-l1">
        {/* Shadow 1: Pencil Case */}
        <div className="pageshot-prop-case pageshot-prop-case-shadow">
          <div className="pageshot-prop-shadow-shape" style={{borderRadius: '20px'}} />
        </div>

        {/* Shadow 2: Loose Paper Sheet */}
        <div className="pageshot-prop-paper pageshot-prop-paper-shadow">
          <div className="pageshot-prop-shadow-shape" style={{borderRadius: '10px'}} />
        </div>

        {/* Shadow 3: Ruler */}
        <div className="pageshot-prop-ruler pageshot-prop-ruler-shadow">
          <div className="pageshot-prop-shadow-shape" style={{borderRadius: '6px'}} />
        </div>

        {/* Shadow 4: Crayons */}
        <div className="pageshot-prop-crayons pageshot-prop-crayons-shadow">
          <div
            className="pageshot-prop-shadow-shape"
            style={{width: '86%', height: '94%', margin: '3% auto', borderRadius: '40%'}}
          />
        </div>

        {/* Shadow 5: Eraser */}
        <div className="pageshot-prop-eraser pageshot-prop-eraser-shadow">
          <div className="pageshot-prop-shadow-shape" style={{borderRadius: '12px'}} />
        </div>

        {/* Shadow 6: Pencil */}
        <div className="pageshot-prop-pencil pageshot-prop-pencil-shadow">
          <div className="pageshot-prop-shadow-shape" />
        </div>
      </div>

      {/* ==================== L2: SIX FLAT CARTOON INLINE-SVG STATIONERY PROPS ==================== */}
      <div className="pageshot-desk-l2">
        {/* 1. Pencil Case (top-left) */}
        <div className="pageshot-prop-case">
          <svg
            viewBox="0 0 220 90"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            {/* Darker side face along bottom & right edges */}
            <rect x="4" y="4" width="214" height="84" rx="18" fill="#35596E" />
            {/* Main pencil case body */}
            <rect x="2" y="2" width="204" height="74" rx="16" fill="#4C7A94" />
            {/* Lighter top highlight strip */}
            <rect x="14" y="9" width="180" height="12" rx="6" fill="#6C98B0" />
            {/* Subtle stitched seam */}
            <line
              x1="18"
              y1="66"
              x2="190"
              y2="66"
              stroke="#35596E"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.65"
            />
            {/* Tan zipper line & pull tab */}
            <line
              x1="18"
              y1="38"
              x2="188"
              y2="38"
              stroke="#C9A24A"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="22"
              y1="38"
              x2="182"
              y2="38"
              stroke="#E3C16F"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
            <rect
              x="182"
              y="32"
              width="14"
              height="12"
              rx="4"
              fill="#C9A24A"
              stroke="#9C7A2F"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* 2. Loose Paper Sheet (top-right) */}
        <div className="pageshot-prop-paper">
          <svg
            viewBox="0 0 180 112"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <rect
              x="2"
              y="2"
              width="176"
              height="108"
              rx="8"
              fill="#FFFFFF"
              stroke="#E6E2D8"
              strokeWidth="2.5"
            />
            {/* 2 faint grey ruled lines */}
            <line
              x1="16"
              y1="44"
              x2="164"
              y2="44"
              stroke="#E5E7EB"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="16"
              y1="74"
              x2="164"
              y2="74"
              stroke="#E5E7EB"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 3. Ruler (lower-middle left edge) */}
        <div className="pageshot-prop-ruler">
          <svg
            viewBox="0 0 40 350"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none">
            <rect
              x="1.5"
              y="1.5"
              width="37"
              height="347"
              rx="4"
              fill="#F6E27A"
              stroke="#C9B34A"
              strokeWidth="2.5"
            />
            {/* Subtle flat left bevel highlight */}
            <rect x="4.5" y="6" width="5" height="338" rx="2" fill="#FBF0A8" opacity="0.7" />
            {/* Tick marks along right edge (every 5th tick longer) */}
            {RULER_TICKS.map((tick, idx) => (
              <line
                key={idx}
                x1={tick.isMajor ? 22 : 29}
                y1={tick.y}
                x2={37.5}
                y2={tick.y}
                stroke="#6B5A1E"
                strokeWidth={tick.isMajor ? 2 : 1.4}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </div>

        {/* 4. Three Fanned Crayons (right edge: Red #E3342F, Green #2FA84F, Yellow #F6C81E) */}
        <div className="pageshot-prop-crayons">
          <svg
            viewBox="0 0 112 246"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            {/* Crayon 1: Red (-6deg) */}
            <g transform="translate(26, 6) rotate(-6, 15, 110)">
              {/* Pointed tip (lighter tint) */}
              <polygon points="15,2 27,32 3,32" fill="#F26B66" />
              <polygon points="15,2 20,14 10,14" fill="#F89A96" />
              {/* Main body */}
              <rect x="2" y="31" width="26" height="162" rx="2" fill="#E3342F" />
              {/* Flat end cap */}
              <rect x="2" y="187" width="26" height="8" rx="2" fill="#B9231E" />
              {/* Two #33383C wrapper bands */}
              <rect x="2" y="54" width="26" height="14" fill="#33383C" />
              <rect x="2" y="158" width="26" height="14" fill="#33383C" />
              {/* Subtle vertical sheen */}
              <rect x="6" y="34" width="4" height="150" rx="2" fill="#FFFFFF" opacity="0.18" />
            </g>

            {/* Crayon 2: Green (0deg) */}
            <g transform="translate(48, 22)">
              {/* Pointed tip (lighter tint) */}
              <polygon points="15,2 27,32 3,32" fill="#64C97E" />
              <polygon points="15,2 20,14 10,14" fill="#92DFA5" />
              {/* Main body */}
              <rect x="2" y="31" width="26" height="162" rx="2" fill="#2FA84F" />
              {/* Flat end cap */}
              <rect x="2" y="187" width="26" height="8" rx="2" fill="#21803A" />
              {/* Two #33383C wrapper bands */}
              <rect x="2" y="54" width="26" height="14" fill="#33383C" />
              <rect x="2" y="158" width="26" height="14" fill="#33383C" />
              {/* Subtle vertical sheen */}
              <rect x="6" y="34" width="4" height="150" rx="2" fill="#FFFFFF" opacity="0.18" />
            </g>

            {/* Crayon 3: Yellow (+6deg) */}
            <g transform="translate(70, 38) rotate(6, 15, 110)">
              {/* Pointed tip (lighter tint) */}
              <polygon points="15,2 27,32 3,32" fill="#FCE068" />
              <polygon points="15,2 20,14 10,14" fill="#FEF0A4" />
              {/* Main body */}
              <rect x="2" y="31" width="26" height="162" rx="2" fill="#F6C81E" />
              {/* Flat end cap */}
              <rect x="2" y="187" width="26" height="8" rx="2" fill="#CFA110" />
              {/* Two #33383C wrapper bands */}
              <rect x="2" y="54" width="26" height="14" fill="#33383C" />
              <rect x="2" y="158" width="26" height="14" fill="#33383C" />
              {/* Subtle vertical sheen */}
              <rect x="6" y="34" width="4" height="150" rx="2" fill="#FFFFFF" opacity="0.22" />
            </g>
          </svg>
        </div>

        {/* 5. Eraser (bottom-right: Pink #F7A8C0, White #FFFFFF, Blue #6CB4F0, outline #B0A0A8) */}
        <div className="pageshot-prop-eraser">
          <svg
            viewBox="0 0 120 60"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <defs>
              <clipPath id="pageshot-eraser-clip">
                <rect x="2" y="2" width="116" height="56" rx="11" />
              </clipPath>
            </defs>
            <g clipPath="url(#pageshot-eraser-clip)">
              <rect x="2" y="2" width="48" height="56" fill="#F7A8C0" />
              <rect x="50" y="2" width="26" height="56" fill="#FFFFFF" />
              <rect x="76" y="2" width="42" height="56" fill="#6CB4F0" />
              {/* Subtle top highlight */}
              <rect x="2" y="2" width="116" height="8" fill="#FFFFFF" opacity="0.28" />
              {/* Clean band dividers */}
              <line x1="50" y1="2" x2="50" y2="58" stroke="#B0A0A8" strokeWidth="1.2" opacity="0.6" />
              <line x1="76" y1="2" x2="76" y2="58" stroke="#B0A0A8" strokeWidth="1.2" opacity="0.6" />
            </g>
            <rect
              x="2"
              y="2"
              width="116"
              height="56"
              rx="11"
              stroke="#B0A0A8"
              strokeWidth="2.4"
            />
          </svg>
        </div>

        {/* 6. Pencil (bottom-left: Blue #2F66D6, Ferrule #9AA3AB, Wood #E9C48A, Graphite #3A3A3A) */}
        <div className="pageshot-prop-pencil">
          <svg
            viewBox="0 0 240 24"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            {/* Rounded eraser stub at far left */}
            <rect x="2" y="4" width="14" height="16" rx="6" fill="#F2A4B4" />
            {/* Grey metal ferrule */}
            <rect x="13" y="3.5" width="18" height="17" rx="1.5" fill="#9AA3AB" />
            <line x1="18" y1="4" x2="18" y2="20" stroke="#75808A" strokeWidth="1.2" />
            <line x1="25" y1="4" x2="25" y2="20" stroke="#75808A" strokeWidth="1.2" />
            {/* Blue pencil body */}
            <rect x="30" y="3.5" width="172" height="17" fill="#2F66D6" />
            {/* Subtle top & bottom barrel facets */}
            <rect x="30" y="3.5" width="172" height="4.5" fill="#4D80E8" />
            <rect x="30" y="16" width="172" height="4.5" fill="#234FAD" />
            {/* Wooden sharpened cone */}
            <polygon points="202,3.5 237,12 202,20.5" fill="#E9C48A" />
            <polygon points="202,3.5 237,12 202,9" fill="#F3D8A8" opacity="0.65" />
            {/* Graphite point */}
            <polygon points="225,9.1 238,12 225,14.9" fill="#3A3A3A" />
          </svg>
        </div>
      </div>
    </div>
    );
  },
);

DeskBackdrop.displayName = 'DeskBackdrop';
