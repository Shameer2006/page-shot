import {Sparkles} from 'lucide-react';
import React from 'react';
import {ASSETS_MANIFEST} from '../constants';

/**
 * Renders the player's equipped Win Stamp on the Victory overlay
 * and inside the Stationery Shop preview cards.
 */
export const WinStampGraphic: React.FC<{
  stampId: string;
  hasGoldStarAsset?: boolean;
  goldStarAspect?: number;
  sizePx?: number;
  className?: string;
}> = ({
  stampId,
  hasGoldStarAsset = true,
  goldStarAspect = 619 / 598,
  sizePx = 66,
  className = '',
}) => {
  if (stampId === 'stamp_medal') {
    return (
      <svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 80 80"
        fill="none"
        aria-label="Honor Medal Stamp"
        className={`shrink-0 ${className}`}>
        {/* Two trailing academic ribbon tails */}
        <path
          d="M 27 48 L 19 74 L 30 67 L 36 74 L 40 50 Z"
          fill="#2563EB"
          stroke="#1E293B"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M 53 48 L 61 74 L 50 67 L 44 74 L 40 50 Z"
          fill="#DC2626"
          stroke="#1E293B"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Outer scalloped seal circle */}
        <circle
          cx="40"
          cy="32"
          r="24"
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth="3.2"
        />
        <circle
          cx="40"
          cy="32"
          r="18"
          fill="#FEF08A"
          stroke="#B45309"
          strokeWidth="2"
          strokeDasharray="4 2.5"
        />
        {/* Inner five-point honor star */}
        <path
          d="M 40 19 L 43.4 27 L 52 27.6 L 45.4 33 L 47.5 41.2 L 40 36.7 L 32.5 41.2 L 34.6 33 L 28 27.6 L 36.6 27 Z"
          fill="#D97706"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (stampId === 'stamp_topper') {
    return (
      <svg
        width={Math.round(sizePx * 1.25)}
        height={Math.round(sizePx * 0.85)}
        viewBox="0 0 112 72"
        fill="none"
        aria-label="Topper Stamp"
        className={`shrink-0 ${className}`}>
        <g transform="rotate(-9 56 36)">
          {/* Outer ink rubber stamp rectangle */}
          <rect
            x="6"
            y="10"
            width="100"
            height="52"
            rx="8"
            fill="#FEF2F2"
            fillOpacity="0.92"
            stroke="#DC2626"
            strokeWidth="4.2"
          />
          <rect
            x="12"
            y="16"
            width="88"
            height="40"
            rx="5"
            fill="none"
            stroke="#DC2626"
            strokeWidth="1.8"
            strokeDasharray="5 2.5"
          />
          {/* Corner starbursts */}
          <path
            d="M 21 26 L 22.2 29 L 25.5 29.5 L 22.8 31.4 L 23.6 34.5 L 21 32.7 L 18.4 34.5 L 19.2 31.4 L 16.5 29.5 L 19.8 29 Z"
            fill="#D97706"
          />
          <path
            d="M 91 26 L 92.2 29 L 95.5 29.5 L 92.8 31.4 L 93.6 34.5 L 91 32.7 L 88.4 34.5 L 89.2 31.4 L 86.5 29.5 L 89.8 29 Z"
            fill="#D97706"
          />
          <text
            x="56"
            y="43"
            textAnchor="middle"
            fill="#DC2626"
            fontFamily="Caveat, Patrick Hand, cursive"
            fontWeight="700"
            fontSize="24"
            letterSpacing="1.2">
            TOPPER!
          </text>
        </g>
      </svg>
    );
  }

  // Default: Gold Star Stamp asset (with graceful Lucide fallback)
  if (hasGoldStarAsset) {
    return (
      <img
        src={ASSETS_MANIFEST.gold_star_stamp}
        alt="Gold Star Victory Stamp"
        style={{
          width: `${sizePx}px`,
          aspectRatio: `${goldStarAspect}`,
        }}
        className={`drop-shadow-md object-contain shrink-0 ${className}`}
      />
    );
  }

  return (
    <Sparkles
      size={Math.round(sizePx * 0.65)}
      className={`text-amber-500 shrink-0 ${className}`}
    />
  );
};

/**
 * Miniature Desk Theme preview swatch for the Stationery Shop.
 */
export const DeskThemeMiniPreview: React.FC<{deskId: string}> = ({deskId}) => {
  const styles: Record<string, {bg: string; spot: string; edge: string; flecks?: boolean}> = {
    desk_oak: {bg: '#F2B766', spot: 'rgba(255,230,170,0.45)', edge: '#D99A4E'},
    desk_library: {bg: '#7C5233', spot: 'rgba(251,191,36,0.34)', edge: '#4D2F1A'},
    desk_art: {bg: '#D7E3DC', spot: 'rgba(255,253,246,0.7)', edge: '#B9CFC3', flecks: true},
    desk_night: {bg: '#1E293B', spot: 'rgba(251,191,36,0.44)', edge: '#0F172A'},
  };
  const s = styles[deskId] ?? styles.desk_oak;
  return (
    <svg viewBox="0 0 96 54" className="w-full h-full rounded-md border border-[#2B2B2B]/50" aria-hidden="true">
      <rect width="96" height="54" fill={s.bg} />
      <line x1="4" y1="12" x2="62" y2="11" stroke={s.edge} strokeWidth="2" opacity="0.55" />
      <line x1="28" y1="28" x2="92" y2="29" stroke={s.edge} strokeWidth="2.5" opacity="0.5" />
      <line x1="8" y1="44" x2="72" y2="43" stroke={s.edge} strokeWidth="1.8" opacity="0.5" />
      {s.flecks && (
        <>
          <circle cx="14" cy="12" r="4" fill="#F9A8D4" opacity="0.6" />
          <circle cx="82" cy="14" r="3.5" fill="#93C5FD" opacity="0.65" />
          <circle cx="80" cy="43" r="4" fill="#FDE68A" opacity="0.7" />
        </>
      )}
      <ellipse cx="48" cy="27" rx="34" ry="20" fill={s.spot} />
      {/* Mini cream notebook card in center */}
      <rect x="28" y="10" width="40" height="34" rx="2" fill="#FDF8EC" stroke="#5F7480" strokeWidth="2" />
      <line x1="34" y1="12" x2="34" y2="42" stroke="#F2A0A0" strokeWidth="1.2" />
      <line x1="36" y1="22" x2="63" y2="22" stroke="#CFE0F2" strokeWidth="1" />
      <line x1="36" y1="30" x2="63" y2="30" stroke="#CFE0F2" strokeWidth="1" />
    </svg>
  );
};

/**
 * Miniature Notebook Paper Style preview swatch for the Stationery Shop.
 */
export const PaperStyleMiniPreview: React.FC<{paperId: string}> = ({paperId}) => {
  return (
    <svg viewBox="0 0 96 54" className="w-full h-full rounded-md border border-[#5F7480]" aria-hidden="true">
      <rect
        width="96"
        height="54"
        fill={
          paperId === 'paper_graph'
            ? '#FAF9F0'
            : paperId === 'paper_dotted'
              ? '#FDFBF4'
              : paperId === 'paper_blank'
                ? '#FCF7E8'
                : '#FDF8EC'
        }
      />
      {paperId === 'paper_ruled' &&
        [12, 20, 28, 36, 44].map((y) => (
          <line key={y} x1="0" y1={y} x2="96" y2={y} stroke="#CFE0F2" strokeWidth="1.3" />
        ))}
      {paperId === 'paper_graph' && (
        <>
          {[12, 24, 36, 48, 60, 72, 84].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="54" stroke="#BFDBFE" strokeWidth="0.9" />
          ))}
          {[11, 22, 33, 44].map((y) => (
            <line key={`hy-${y}`} x1="0" y1={y} x2="96" y2={y} stroke="#BFDBFE" strokeWidth="0.9" />
          ))}
        </>
      )}
      {paperId === 'paper_dotted' &&
        [12, 22, 32, 42].flatMap((y) =>
          [26, 38, 50, 62, 74, 86].map((x) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" fill="#94A3B8" opacity="0.65" />
          )),
        )}
      {paperId === 'paper_blank' && (
        <path
          d="M 32 34 Q 44 18 58 30 T 82 22"
          fill="none"
          stroke="#D6CFC2"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {/* Margin line + hole punch dot */}
      <line x1="18" y1="0" x2="18" y2="54" stroke="#F2A0A0" strokeWidth="1.8" />
      <circle cx="9" cy="14" r="2.8" fill="#F29A4B" />
      <circle cx="9" cy="40" r="2.8" fill="#F29A4B" />
    </svg>
  );
};
