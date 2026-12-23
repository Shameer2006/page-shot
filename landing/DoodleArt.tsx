import React from 'react';

/**
 * Original inline SVG stick-figure duel poster (16:9) for the video block.
 */
export const DuelPosterSvg: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 640 360"
    className={`w-full h-full block ${className}`}
    role="img"
    aria-label="Two hand-drawn stick-figure fighters dueling on a ruled notebook page with an eraser nearby">
    {/* Cream notebook paper background */}
    <rect width="640" height="360" fill="#FDF8EC" />
    {/* Horizontal ruled lines */}
    {Array.from({length: 11}).map((_, i) => (
      <line
        key={i}
        x1="0"
        y1={36 + i * 30}
        x2="640"
        y2={36 + i * 30}
        stroke="#CFE0F2"
        strokeWidth="2"
      />
    ))}
    {/* Pink left margin line */}
    <line x1="66" y1="0" x2="66" y2="360" stroke="#F0A0A0" strokeWidth="3" />

    {/* Left Fighter (Blue Ink) */}
    <g stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="180" cy="148" r="24" />
      <line x1="180" y1="172" x2="180" y2="244" />
      <line x1="180" y1="196" x2="148" y2="224" />
      <line x1="180" y1="196" x2="232" y2="196" />
      {/* Simple ink blaster */}
      <rect x="230" y="185" width="28" height="14" rx="3" fill="#1D4ED8" stroke="none" />
      <rect x="232" y="196" width="9" height="14" rx="2" fill="#1D4ED8" stroke="none" />
      <line x1="180" y1="244" x2="152" y2="298" />
      <line x1="180" y1="244" x2="208" y2="298" />
    </g>

    {/* Flying Orange Bullet & motion streaks */}
    <g>
      <line x1="276" y1="192" x2="314" y2="192" stroke="#D85A30" strokeWidth="4" strokeLinecap="round" />
      <line x1="286" y1="182" x2="306" y2="182" stroke="#FBE98A" strokeWidth="3" strokeLinecap="round" />
      <line x1="286" y1="202" x2="306" y2="202" stroke="#FBE98A" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="332" cy="192" rx="16" ry="9" fill="#D85A30" stroke="#2B2B2B" strokeWidth="3" />
    </g>

    {/* Right Fighter (Red Ink) */}
    <g stroke="#DC2626" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="462" cy="148" r="24" />
      <line x1="462" y1="172" x2="462" y2="244" />
      <line x1="462" y1="196" x2="494" y2="224" />
      <line x1="462" y1="196" x2="412" y2="196" />
      {/* Simple rival blaster */}
      <rect x="384" y="185" width="28" height="14" rx="3" fill="#DC2626" stroke="none" />
      <rect x="401" y="196" width="9" height="14" rx="2" fill="#DC2626" stroke="none" />
      <line x1="462" y1="244" x2="434" y2="298" />
      <line x1="462" y1="244" x2="490" y2="298" />
    </g>

    {/* Small notebook page doodle badge */}
    <g transform="translate(520 52) rotate(8)">
      <rect width="74" height="58" rx="6" fill="#FBE98A" stroke="#2B2B2B" strokeWidth="3" />
      <text x="37" y="25" textAnchor="middle" fill="#2B2B2B" fontSize="14" fontWeight="700" fontFamily="Patrick Hand, Comic Sans MS, cursive">
        p. 247
      </text>
      <circle cx="46" cy="40" r="10" fill="none" stroke="#D85A30" strokeWidth="2.5" />
      <text x="46" y="45" textAnchor="middle" fill="#D85A30" fontSize="13" fontWeight="700" fontFamily="Patrick Hand, Comic Sans MS, cursive">
        7
      </text>
    </g>
  </svg>
);

export const ModeIconSvg: React.FC<{mode: 'cpu' | 'local' | 'online'}> = ({mode}) => {
  if (mode === 'cpu') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="8" y="10" width="32" height="24" rx="5" fill="#FDF8EC" stroke="#2B2B2B" strokeWidth="3" />
        <circle cx="19" cy="22" r="2.5" fill="#1D4ED8" />
        <circle cx="29" cy="22" r="2.5" fill="#1D4ED8" />
        <path d="M18 28h12" stroke="#2B2B2B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 34v6M16 40h16" stroke="#2B2B2B" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (mode === 'local') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="14" y="6" width="20" height="36" rx="4" fill="#FDF8EC" stroke="#2B2B2B" strokeWidth="3" />
        <line x1="20" y1="36" x2="28" y2="36" stroke="#2B2B2B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="21" cy="19" r="3" fill="#1D4ED8" />
        <circle cx="27" cy="25" r="3" fill="#DC2626" />
      </svg>
    );
  }
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="15" cy="18" r="6" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.8" />
      <circle cx="33" cy="18" r="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.8" />
      <path d="M7 36c0-5 3.6-8 8-8s8 3 8 8" stroke="#1D4ED8" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M25 36c0-5 3.6-8 8-8s8 3 8 8" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M20 12c2.5-2 5.5-2 8 0" stroke="#2B2B2B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};
