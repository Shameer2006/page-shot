import React, {useId} from 'react';
import {EmoteId} from '../types';

const INK = '#231F20';

const MOOD_ANIM_CLASS: Record<EmoteId, string> = {
  laugh: 'pageshot-emote-bounce',
  smug: 'pageshot-emote-tilt',
  shush: 'pageshot-emote-sway',
  cry: 'pageshot-emote-tremble',
  angry: 'pageshot-emote-shake',
  gg: 'pageshot-emote-pop',
  yawn: 'pageshot-emote-yawn',
  oops: 'pageshot-emote-oops',
  slowclap: 'pageshot-emote-clap',
  sweat: 'pageshot-emote-sweat',
  bye: 'pageshot-emote-wave',
  shrug: 'pageshot-emote-shrug',
  clown: 'pageshot-emote-honk',
  crymore: 'pageshot-emote-violin',
  ez: 'pageshot-emote-cool',
  crownflex: 'pageshot-emote-royal',
};

interface StickerFaceProps {
  uid: string;
  animate: boolean;
}

/**
 * Shared warm golden die-cut face shading gradients + tactile paper sticker shadow filter.
 */
const SharedStickerDefs: React.FC<{uid: string}> = ({uid}) => (
  <defs>
    {/* Tactile die-cut sticker lift shadow */}
    <filter
      id={`${uid}-shadow`}
      x="-18%"
      y="-18%"
      width="136%"
      height="140%">
      <feDropShadow
        dx="0"
        dy="2"
        stdDeviation="1.35"
        floodColor="#231F20"
        floodOpacity="0.28"
      />
    </filter>

    {/* Warm expressive golden radial face gradient */}
    <radialGradient id={`${uid}-gold`} cx="36%" cy="28%" r="72%">
      <stop offset="0%" stopColor="#FFF6BF" />
      <stop offset="52%" stopColor="#FFD43B" />
      <stop offset="86%" stopColor="#F7AE1B" />
      <stop offset="100%" stopColor="#E68A0A" />
    </radialGradient>

    {/* Pale warm gold for crying sticker base */}
    <radialGradient id={`${uid}-crygold`} cx="40%" cy="60%" r="68%">
      <stop offset="0%" stopColor="#FFF9DB" />
      <stop offset="62%" stopColor="#FDE067" />
      <stop offset="100%" stopColor="#E9A825" />
    </radialGradient>

    {/* Cool forehead dread flush for crying sticker */}
    <linearGradient id={`${uid}-cryflush`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.72" />
      <stop offset="44%" stopColor="#93C5FD" stopOpacity="0.34" />
      <stop offset="68%" stopColor="#93C5FD" stopOpacity="0" />
    </linearGradient>

    {/* Fiery coral-to-red angry face gradient */}
    <radialGradient id={`${uid}-angry`} cx="50%" cy="68%" r="74%">
      <stop offset="0%" stopColor="#FDBA74" />
      <stop offset="40%" stopColor="#FB7185" />
      <stop offset="76%" stopColor="#EF4444" />
      <stop offset="100%" stopColor="#B91C1C" />
    </radialGradient>

    {/* Sparkling blue tear gradient */}
    <linearGradient id={`${uid}-tear`} x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stopColor="#BAE6FD" />
      <stop offset="45%" stopColor="#38BDF8" />
      <stop offset="100%" stopColor="#0284C7" />
    </linearGradient>

    {/* Hand / finger warm sticker gradient */}
    <linearGradient id={`${uid}-hand`} x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stopColor="#FFF1A8" />
      <stop offset="58%" stopColor="#FFD13B" />
      <stop offset="100%" stopColor="#EA9A15" />
    </linearGradient>

    {/* Subtle top brow glossy highlight */}
    <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>

    {/* Royal gold crown gradient */}
    <linearGradient id={`${uid}-crown`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FEF08A" />
      <stop offset="45%" stopColor="#FACC15" />
      <stop offset="100%" stopColor="#D97706" />
    </linearGradient>

    {/* Clown red nose gradient */}
    <radialGradient id={`${uid}-nose`} cx="35%" cy="32%" r="70%">
      <stop offset="0%" stopColor="#FCA5A5" />
      <stop offset="45%" stopColor="#EF4444" />
      <stop offset="100%" stopColor="#991B1B" />
    </radialGradient>

    {/* Cry face clip so blue brow flush stays neatly inside contour */}
    <clipPath id={`${uid}-cryclip`}>
      <circle cx="32" cy="31" r="19.5" />
    </clipPath>
  </defs>
);

/**
 * 1. LAUGH ("Haha!") — Tilted golden face in uncontrollable laughter + animated sparkling tears of joy
 */
const LaughSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* Die-cut white sticker halo rim */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="32" cy="33" r="20.4" />
      <path d="M13.8 29.2 C8.0 29.8, 3.2 34.0, 5.2 38.0 C7.0 41.2, 12.2 39.6, 14.2 34.6 Z" />
      <path d="M50.2 29.2 C56.0 29.8, 60.8 34.0, 58.8 38.0 C57.0 41.2, 51.8 39.6, 49.8 34.6 Z" />
    </g>

    {/* Face tilted playfully back in laughter */}
    <g transform="rotate(-5 32 33)">
      <circle
        cx="32"
        cy="33"
        r="20.2"
        fill={`url(#${uid}-gold)`}
        stroke={INK}
        strokeWidth="2.8"
      />
      {/* Upper glossy sheen */}
      <ellipse
        cx="27"
        cy="20.5"
        rx="11.5"
        ry="5.2"
        transform="rotate(-12 27 20.5)"
        fill={`url(#${uid}-sheen)`}
      />
      {/* Rosy blush cheeks with cute shine dots */}
      <ellipse cx="18.5" cy="35" rx="4.5" ry="2.7" fill="#FB7185" opacity="0.72" />
      <circle cx="17.2" cy="34.2" r="0.9" fill="#FFFFFF" opacity="0.8" />
      <ellipse cx="45.5" cy="35" rx="4.5" ry="2.7" fill="#FB7185" opacity="0.72" />
      <circle cx="44.2" cy="34.2" r="0.9" fill="#FFFFFF" opacity="0.8" />

      {/* Joyful arched brow creases */}
      <path
        d="M17.2 20.6 Q21.5 17.6 25.8 20.2"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M38.2 20.2 Q42.5 17.6 46.8 20.6"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Thick arched laughing > < eyes */}
      <path
        d="M17.8 24.4 L26.2 28.4 L17.8 32.0"
        stroke={INK}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M46.2 24.4 L37.8 28.4 L46.2 32.0"
        stroke={INK}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Wide open joyful mouth with white teeth and coral tongue */}
      <path
        d="M19.4 35.2 Q32 33.4 44.6 35.2 C43.8 45.6, 38.6 49.4, 32 49.4 C25.4 49.4, 20.2 45.6, 19.4 35.2 Z"
        fill="#7F1D1D"
      />
      <path
        d="M21.2 35.7 Q32 34.4 42.8 35.7 L41.8 39.6 Q32 40.3 22.2 39.6 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24.8 46.6 C26.6 41.8, 37.4 41.8, 39.2 46.6 C36.6 48.8, 27.4 48.8, 24.8 46.6 Z"
        fill="#FB7185"
      />
      <ellipse cx="32" cy="44.8" rx="3.8" ry="1.3" fill="#FDA4AF" opacity="0.7" />
      <path
        d="M19.4 35.2 Q32 33.4 44.6 35.2 C43.8 45.6, 38.6 49.4, 32 49.4 C25.4 49.4, 20.2 45.6, 19.4 35.2 Z"
        fill="none"
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </g>

    {/* Animated sparkling blue tears of joy popping out on both sides */}
    <g className={animate ? 'pageshot-tear-fly-left' : ''}>
      <path
        d="M14.2 29.2 C8.2 29.8, 3.4 34.0, 5.4 38.0 C7.2 41.2, 12.6 39.6, 14.5 34.6 Z"
        fill={`url(#${uid}-tear)`}
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="8.8"
        cy="34.8"
        rx="1.8"
        ry="1.0"
        transform="rotate(-30 8.8 34.8)"
        fill="#FFFFFF"
      />
      <circle cx="5.2" cy="42.5" r="1.7" fill="#38BDF8" stroke={INK} strokeWidth="1.2" />
    </g>
    <g className={animate ? 'pageshot-tear-fly-right' : ''}>
      <path
        d="M49.8 29.2 C55.8 29.8, 60.6 34.0, 58.6 38.0 C56.8 41.2, 51.4 39.6, 49.5 34.6 Z"
        fill={`url(#${uid}-tear)`}
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="55.2"
        cy="34.8"
        rx="1.8"
        ry="1.0"
        transform="rotate(30 55.2 34.8)"
        fill="#FFFFFF"
      />
      <circle cx="58.8" cy="42.5" r="1.7" fill="#38BDF8" stroke={INK} strokeWidth="1.2" />
    </g>
  </g>
);

/**
 * 2. SMUG ("Too Easy") — Confident tilted face, half-lidded side-glancing eyes, cocked brow, twinkling star glints
 */
const SmugSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* White die-cut sticker halo */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="32" cy="33" r="20.4" />
      <path d="M52.5 7.5 L54.2 12.2 L59 13.8 L54.2 15.4 L52.5 20 L50.8 15.4 L46 13.8 L50.8 12.2 Z" />
      <path d="M10.5 11 L11.6 14 L14.6 15.1 L11.6 16.2 L10.5 19.2 L9.4 16.2 L6.4 15.1 L9.4 14 Z" />
    </g>

    <g transform="rotate(3 32 33)">
      <circle
        cx="32"
        cy="33"
        r="20.2"
        fill={`url(#${uid}-gold)`}
        stroke={INK}
        strokeWidth="2.8"
      />
      {/* Soft top glossy highlight */}
      <ellipse
        cx="27.5"
        cy="20.5"
        rx="11"
        ry="4.8"
        transform="rotate(-10 27.5 20.5)"
        fill={`url(#${uid}-sheen)`}
      />

      {/* Subtle warm cheek shine */}
      <ellipse cx="19.8" cy="37.5" rx="4.0" ry="2.2" fill="#FB7185" opacity="0.46" />
      <ellipse cx="44.2" cy="36.2" rx="4.0" ry="2.2" fill="#FB7185" opacity="0.46" />
      <ellipse cx="45.2" cy="34.8" rx="1.6" ry="0.8" fill="#FFFFFF" opacity="0.7" />

      {/* Left sleek cool brow + Right cocky high-raised eyebrow */}
      <path
        d="M16.2 24.4 Q22.0 23.6 28.0 24.8"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M35.6 22.8 Q41.8 16.4 48.2 20.8"
        stroke={INK}
        strokeWidth="3.0"
        strokeLinecap="round"
        fill="none"
      />

      {/* Half-lidded side-glancing glossy eyes */}
      {/* Left eye */}
      <path
        d="M17.0 28.8 L28.2 28.8 C27.8 34.8, 17.4 34.8, 17.0 28.8 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="24.6" cy="31.0" r="2.6" fill={INK} />
      <circle cx="25.5" cy="30.2" r="0.95" fill="#FFFFFF" />
      <path
        d="M15.8 28.8 Q22.6 27.8 29.2 29.0"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Right eye */}
      <path
        d="M35.8 28.4 L47.0 28.4 C46.6 34.4, 36.2 34.4, 35.8 28.4 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="43.4" cy="30.6" r="2.6" fill={INK} />
      <circle cx="44.3" cy="29.8" r="0.95" fill="#FFFFFF" />
      <path
        d="M34.8 28.4 Q41.4 27.4 48.2 28.6"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Sly asymmetrical smirk + cheeky dimple */}
      <path
        d="M21.4 41.6 C28.8 44.6, 39.0 42.8, 44.6 36.6"
        stroke={INK}
        strokeWidth="2.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M43.2 35.0 Q46.0 36.2 45.4 38.6"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M28.6 44.8 Q33.2 45.4 36.8 43.8"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
        fill="none"
      />
    </g>

    {/* Animated twinkling star glints near the brow */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path
        d="M52.5 7.5 L54.2 12.2 L59 13.8 L54.2 15.4 L52.5 20 L50.8 15.4 L46 13.8 L50.8 12.2 Z"
        fill="#FEF08A"
        stroke={INK}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="52.5" cy="13.8" r="1.4" fill="#FFFFFF" />
    </g>
    <g className={animate ? 'pageshot-sparkle-twinkle-delay' : ''}>
      <path
        d="M10.5 11 L11.6 14 L14.6 15.1 L11.6 16.2 L10.5 19.2 L9.4 16.2 L6.4 15.1 L9.4 14 Z"
        fill="#BAE6FD"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
  </g>
);

/**
 * 3. SHUSH ("Shhh!") — Playful wide-eyed face, puckered "oo" mouth, cartoon shushing hand + animated hush ripples
 */
const ShushSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* White die-cut sticker halo */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="32" cy="30.5" r="20" />
      <path d="M27.6 34.5 C27.6 31.2, 36.4 31.2, 36.4 34.5 L39.8 44.5 C43.4 45.6, 43.2 54.4, 38.4 56.2 L26.2 56.2 C21.2 54.6, 21.0 46.8, 25.0 45.0 Z" />
    </g>

    {/* Animated floating ripple/hush arcs pulsing outward */}
    <g className={animate ? 'pageshot-hush-ripple' : ''}>
      <path
        d="M8.8 30.8 C6.4 33.4, 6.4 37.8, 8.8 40.4"
        stroke="#7C3AED"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M55.2 30.8 C57.6 33.4, 57.6 37.8, 55.2 40.4"
        stroke="#7C3AED"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
    <g className={animate ? 'pageshot-hush-ripple-delay' : ''}>
      <path
        d="M5.2 28.2 C2.0 32.2, 2.0 39.0, 5.2 43.0"
        stroke="#A855F7"
        strokeWidth="2.0"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M58.8 28.2 C62.0 32.2, 62.0 39.0, 58.8 43.0"
        stroke="#A855F7"
        strokeWidth="2.0"
        strokeLinecap="round"
        fill="none"
      />
    </g>

    {/* Golden face */}
    <circle
      cx="32"
      cy="30.5"
      r="19.8"
      fill={`url(#${uid}-gold)`}
      stroke={INK}
      strokeWidth="2.8"
    />
    <ellipse
      cx="27.5"
      cy="18.2"
      rx="10.8"
      ry="4.5"
      transform="rotate(-10 27.5 18.2)"
      fill={`url(#${uid}-sheen)`}
    />

    {/* Soft rosy cheeks */}
    <ellipse cx="18.5" cy="34.2" rx="4.0" ry="2.3" fill="#FB7185" opacity="0.62" />
    <ellipse cx="45.5" cy="34.2" rx="4.0" ry="2.3" fill="#FB7185" opacity="0.62" />

    {/* Raised curious eyebrows */}
    <path
      d="M16.5 20.4 Q21.6 16.4 26.8 19.6"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M37.2 19.6 Q42.4 16.4 47.5 20.4"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
    />

    {/* Playful wide glossy eyes */}
    <ellipse
      cx="22.4"
      cy="26.8"
      rx="4.6"
      ry="5.0"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2.2"
    />
    <circle cx="23.2" cy="27.2" r="2.7" fill={INK} />
    <circle cx="24.2" cy="25.8" r="1.1" fill="#FFFFFF" />
    <circle cx="21.9" cy="28.3" r="0.55" fill="#FFFFFF" />

    <ellipse
      cx="41.6"
      cy="26.8"
      rx="4.6"
      ry="5.0"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2.2"
    />
    <circle cx="40.8" cy="27.2" r="2.7" fill={INK} />
    <circle cx="41.8" cy="25.8" r="1.1" fill="#FFFFFF" />
    <circle cx="39.5" cy="28.3" r="0.55" fill="#FFFFFF" />

    {/* Puckered "oo" hush lips */}
    <ellipse
      cx="32"
      cy="37.4"
      rx="3.7"
      ry="3.3"
      fill="#FB7185"
      stroke={INK}
      strokeWidth="2.3"
    />
    <ellipse cx="31.2" cy="36.4" rx="1.1" ry="0.8" fill="#FFE4E6" />

    {/* Illustrated cartoon hand holding upright index finger over lips */}
    <g className={animate ? 'pageshot-shush-finger' : ''}>
      {/* Palm base */}
      <path
        d="M25.6 44.5 C23.6 46.2, 23.6 54.4, 27.6 56.0 L37.2 56.0 C41.6 54.8, 42.2 46.8, 39.2 44.6 Z"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Curled thumb on left */}
      <path
        d="M27.8 44.6 C22.8 44.2, 21.8 49.4, 25.6 51.0 L28.4 51.2"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Three neatly tucked fingers on right */}
      <rect
        x="35.0"
        y="43.6"
        width="6.4"
        height="4.0"
        rx="2"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.1"
      />
      <rect
        x="35.2"
        y="47.4"
        width="6.2"
        height="4.0"
        rx="2"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.1"
      />
      <rect
        x="34.8"
        y="51.2"
        width="5.6"
        height="3.8"
        rx="1.9"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.1"
      />
      {/* Upright index finger cleanly crossing the lips */}
      <path
        d="M28.6 35.4 C28.6 31.8, 35.4 31.8, 35.4 35.4 L35.6 50.8 C35.6 52.8, 28.4 52.8, 28.4 50.8 Z"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cute fingertip nail highlight */}
      <path
        d="M30.4 35.0 C30.4 33.4, 33.6 33.4, 33.6 35.0 L33.6 37.0 Q32 37.6 30.4 37.0 Z"
        fill="#FFFBEB"
        opacity="0.88"
      />
    </g>
  </g>
);

/**
 * 4. CRY ("Nooo!") — Blue-flushed brow, puppy brows, shimmering tear eyes + cascading twin tear waterfalls
 */
const CrySticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* White die-cut sticker halo */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="32" cy="31" r="20" />
      <path d="M17.2 28.2 L26.0 28.2 L25.4 55.2 C23.0 57.6, 19.6 57.6, 17.0 55.2 Z" />
      <path d="M38.0 28.2 L46.8 28.2 L47.0 55.2 C44.4 57.6, 41.0 57.6, 38.6 55.2 Z" />
    </g>

    {/* Pale-warm base face + blue-tinted forehead flush */}
    <circle
      cx="32"
      cy="31"
      r="19.8"
      fill={`url(#${uid}-crygold)`}
      stroke={INK}
      strokeWidth="2.8"
    />
    <rect
      x="11"
      y="10"
      width="42"
      height="32"
      fill={`url(#${uid}-cryflush)`}
      clipPath={`url(#${uid}-cryclip)`}
    />
    {/* Re-stroke clean face outline on top of clipped flush */}
    <circle
      cx="32"
      cy="31"
      r="19.8"
      fill="none"
      stroke={INK}
      strokeWidth="2.8"
    />

    {/* Animated cascading twin blue tear waterfalls */}
    <g className={animate ? 'pageshot-waterfall' : ''}>
      {/* Left waterfall */}
      <path
        d="M17.4 28.4 L26.0 28.4 L25.2 55.0 C23.2 57.6, 19.6 57.6, 17.2 55.0 Z"
        fill={`url(#${uid}-tear)`}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M20.2 32.0 L19.8 51.8"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M23.4 35.2 L23.0 47.4"
        stroke="#E0F2FE"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Right waterfall */}
      <path
        d="M38.0 28.4 L46.6 28.4 L46.8 55.0 C44.4 57.6, 40.8 57.6, 38.8 55.0 Z"
        fill={`url(#${uid}-tear)`}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M41.0 32.0 L41.4 51.8"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M44.2 35.2 L44.6 47.4"
        stroke="#E0F2FE"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>

    {/* Bouncing splash droplets at bottom of waterfalls */}
    <g className={animate ? 'pageshot-splash-drop' : ''}>
      <circle cx="13.0" cy="54.2" r="2.2" fill="#38BDF8" stroke={INK} strokeWidth="1.5" />
      <circle cx="12.5" cy="53.6" r="0.7" fill="#FFFFFF" />
    </g>
    <g className={animate ? 'pageshot-splash-drop-delay' : ''}>
      <circle cx="51.0" cy="54.2" r="2.2" fill="#38BDF8" stroke={INK} strokeWidth="1.5" />
      <circle cx="50.5" cy="53.6" r="0.7" fill="#FFFFFF" />
    </g>

    {/* Deeply curved puppy/wobbly brows */}
    <path
      d="M15.8 22.8 Q21.5 21.8 26.8 17.4"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M48.2 22.8 Q42.5 21.8 37.2 17.4"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />

    {/* Shimmering tear-filled eyes */}
    <ellipse
      cx="21.8"
      cy="27.2"
      rx="4.6"
      ry="3.7"
      fill="#E0F2FE"
      stroke={INK}
      strokeWidth="2.4"
    />
    <circle cx="21.8" cy="27.4" r="2.2" fill={INK} />
    <circle cx="20.2" cy="26.0" r="1.4" fill="#FFFFFF" />
    <circle cx="23.4" cy="28.4" r="0.85" fill="#FFFFFF" />

    <ellipse
      cx="42.2"
      cy="27.2"
      rx="4.6"
      ry="3.7"
      fill="#E0F2FE"
      stroke={INK}
      strokeWidth="2.4"
    />
    <circle cx="42.2" cy="27.4" r="2.2" fill={INK} />
    <circle cx="40.6" cy="26.0" r="1.4" fill="#FFFFFF" />
    <circle cx="43.8" cy="28.4" r="0.85" fill="#FFFFFF" />

    {/* Quivering open sad mouth */}
    <path
      d="M25.6 44.4 C26.6 37.4, 37.4 37.4, 38.4 44.4 C35.6 42.4, 28.4 42.4, 25.6 44.4 Z"
      fill="#7F1D1D"
      stroke={INK}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M28.6 42.6 Q32 40.6 35.4 42.6"
      stroke="#FB7185"
      strokeWidth="2.2"
      strokeLinecap="round"
      fill="none"
    />
  </g>
);

/**
 * 5. ANGRY ("Grrr!") — Fiery coral-to-red face, sharp V-brows, clenched gritting teeth, temple anger mark & steam clouds
 */
const AngrySticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* White die-cut sticker halo */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="32" cy="33.5" r="19.8" />
      <path d="M12.5 23 C8.2 21.8, 4.4 18.8, 5.4 14.8 C6.4 11.4, 10.6 10.6, 13.0 13.2 C15.2 10.8, 18.8 12.6, 18.0 16.0" />
      <path d="M51.5 23 C55.8 21.8, 59.6 18.8, 58.6 14.8 C57.6 11.4, 53.4 10.6, 51.0 13.2 C48.8 10.8, 45.2 12.6, 46.0 16.0" />
    </g>

    {/* Animated swirling ink-and-white steam clouds puffing out from both sides */}
    <g className={animate ? 'pageshot-steam-puff' : ''}>
      <path
        d="M14.2 24.0 C9.6 24.4, 5.0 21.2, 5.4 16.8 C5.8 12.8, 10.2 11.2, 13.2 13.4 C15.4 10.6, 19.6 12.6, 18.4 16.8 C19.8 19.2, 17.6 23.4, 14.2 24.0 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M10.8 17.4 C10.0 15.8, 12.2 14.6, 13.4 16.2"
        stroke="#94A3B8"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
    <g className={animate ? 'pageshot-steam-puff-delay' : ''}>
      <path
        d="M49.8 24.0 C54.4 24.4, 59.0 21.2, 58.6 16.8 C58.2 12.8, 53.8 11.2, 50.8 13.4 C48.6 10.6, 44.4 12.6, 45.6 16.8 C44.2 19.2, 46.4 23.4, 49.8 24.0 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M53.2 17.4 C54.0 15.8, 51.8 14.6, 50.6 16.2"
        stroke="#94A3B8"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>

    {/* Fiery coral-to-red flushed face */}
    <circle
      cx="32"
      cy="33.5"
      r="19.8"
      fill={`url(#${uid}-angry)`}
      stroke={INK}
      strokeWidth="2.8"
    />
    <ellipse
      cx="27.5"
      cy="21.2"
      rx="10.2"
      ry="4.2"
      transform="rotate(-10 27.5 21.2)"
      fill={`url(#${uid}-sheen)`}
      opacity="0.6"
    />

    {/* Pulsing comic anger cross-mark on upper-right temple */}
    <g className={animate ? 'pageshot-vein-pulse' : ''}>
      <path
        d="M42.8 19.2 Q44.8 21.2 42.8 23.2 M48.8 19.2 Q46.8 21.2 48.8 23.2 M43.8 18.2 Q45.8 20.2 47.8 18.2 M43.8 24.2 Q45.8 22.2 47.8 24.2"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M42.8 19.2 Q44.8 21.2 42.8 23.2 M48.8 19.2 Q46.8 21.2 48.8 23.2 M43.8 18.2 Q45.8 20.2 47.8 18.2 M43.8 24.2 Q45.8 22.2 47.8 24.2"
        stroke="#7F1D1D"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
    </g>

    {/* Intense glaring eyes tucked below furrowed V-brows */}
    <path
      d="M17.6 27.6 L28.2 31.2 C26.6 35.6, 18.2 35.0, 17.6 27.6 Z"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="23.4" cy="31.5" r="2.2" fill={INK} />
    <circle cx="24.1" cy="30.8" r="0.75" fill="#FFFFFF" />

    <path
      d="M46.4 27.6 L35.8 31.2 C37.4 35.6, 45.8 35.0, 46.4 27.6 Z"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="40.6" cy="31.5" r="2.2" fill={INK} />
    <circle cx="39.9" cy="30.8" r="0.75" fill="#FFFFFF" />

    {/* Sharp heavy V-shaped furrowed brows */}
    <path
      d="M16.2 24.8 L29.4 30.2"
      stroke={INK}
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M47.8 24.8 L34.6 30.2"
      stroke={INK}
      strokeWidth="3.6"
      strokeLinecap="round"
    />

    {/* Clenched gritting teeth mouth */}
    <rect
      x="20.8"
      y="37.8"
      width="22.4"
      height="8.8"
      rx="4.2"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2.6"
    />
    <path
      d="M21.8 42.2 L42.2 42.2 M26.6 38.2 L26.6 46.2 M32.0 38.2 L32.0 46.2 M37.4 38.2 L37.4 46.2"
      stroke={INK}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </g>
);

/**
 * 6. GG ("Nice!") — Beaming golden face with sparkling star-struck eyes + bold thumbs-up hand + sparkle stars
 */
const GgSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    {/* White die-cut sticker halo covering face + overlapping thumbs-up + stars */}
    <g
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="6.8"
      strokeLinejoin="round"
      strokeLinecap="round">
      <circle cx="28.2" cy="30.5" r="19.2" />
      <path d="M35.5 41.2 L42.0 41.2 C43.2 37.8, 43.8 31.8, 45.8 29.2 C47.8 26.8, 51.4 28.4, 50.6 32.6 L49.6 37.8 L55.4 37.8 C58.4 37.8, 58.6 42.2, 56.2 43.2 C58.2 44.6, 57.6 48.2, 55.2 48.8 C56.8 50.4, 55.6 53.6, 53.2 54.0 C54.2 56.2, 52.0 58.0, 49.2 58.0 L35.5 57.4 Z" />
      <path d="M51.5 7.5 L53.2 12.2 L58 13.8 L53.2 15.4 L51.5 20 L49.8 15.4 L45 13.8 L49.8 12.2 Z" />
      <path d="M9.5 11.5 L10.6 14.5 L13.6 15.6 L10.6 16.7 L9.5 19.7 L8.4 16.7 L5.4 15.6 L8.4 14.5 Z" />
    </g>

    {/* Beaming golden face */}
    <circle
      cx="28.2"
      cy="30.5"
      r="19.0"
      fill={`url(#${uid}-gold)`}
      stroke={INK}
      strokeWidth="2.8"
    />
    <ellipse
      cx="23.8"
      cy="18.8"
      rx="10.2"
      ry="4.4"
      transform="rotate(-12 23.8 18.8)"
      fill={`url(#${uid}-sheen)`}
    />

    {/* Warm rosy cheeks */}
    <ellipse cx="16.2" cy="33.4" rx="3.9" ry="2.3" fill="#FB7185" opacity="0.68" />
    <ellipse cx="40.2" cy="33.4" rx="3.9" ry="2.3" fill="#FB7185" opacity="0.68" />

    {/* Bright sparkling star-struck / happy eyes */}
    <g>
      <circle cx="21.0" cy="26.4" r="4.3" fill={INK} />
      <path
        d="M21.0 22.8 L22.0 25.4 L24.6 26.4 L22.0 27.4 L21.0 30.0 L20.0 27.4 L17.4 26.4 L20.0 25.4 Z"
        fill="#FEF08A"
      />
      <circle cx="19.6" cy="24.8" r="0.8" fill="#FFFFFF" />
    </g>
    <g>
      <circle cx="35.4" cy="26.4" r="4.3" fill={INK} />
      <path
        d="M35.4 22.8 L36.4 25.4 L39.0 26.4 L36.4 27.4 L35.4 30.0 L34.4 27.4 L31.8 26.4 L34.4 25.4 Z"
        fill="#FEF08A"
      />
      <circle cx="34.0" cy="24.8" r="0.8" fill="#FFFFFF" />
    </g>

    {/* Warm big joyful open grin */}
    <path
      d="M18.2 34.4 Q28.2 33.2 38.2 34.4 C37.4 42.6, 33.4 45.6, 28.2 45.6 C23.0 45.6, 19.0 42.6, 18.2 34.4 Z"
      fill="#7F1D1D"
    />
    <path
      d="M19.8 34.8 Q28.2 34.0 36.6 34.8 L35.8 38.0 Q28.2 38.6 20.6 38.0 Z"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M22.8 43.4 C24.4 39.8, 32.0 39.8, 33.6 43.4 C31.4 45.0, 25.0 45.0, 22.8 43.4 Z"
      fill="#FB7185"
    />
    <path
      d="M18.2 34.4 Q28.2 33.2 38.2 34.4 C37.4 42.6, 33.4 45.6, 28.2 45.6 C23.0 45.6, 19.0 42.6, 18.2 34.4 Z"
      fill="none"
      stroke={INK}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Bold illustrated thumbs-up hand overlapping lower-right corner */}
    <g>
      {/* Crisp white separation rim so hand pops cleanly over golden face */}
      <path
        d="M35.5 41.2 L42.0 41.2 C43.2 37.8, 43.8 31.8, 45.8 29.2 C47.8 26.8, 51.4 28.4, 50.6 32.6 L49.6 37.8 L55.4 37.8 C58.4 37.8, 58.6 42.2, 56.2 43.2 C58.2 44.6, 57.6 48.2, 55.2 48.8 C56.8 50.4, 55.6 53.6, 53.2 54.0 C54.2 56.2, 52.0 58.0, 49.2 58.0 L35.5 57.4 Z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Notebook-blue sleeve cuff */}
      <rect
        x="35.2"
        y="41.4"
        width="6.8"
        height="15.6"
        rx="2.2"
        fill="#3B82F6"
        stroke={INK}
        strokeWidth="2.3"
      />
      <circle cx="38.6" cy="53.4" r="1.15" fill="#EFF6FF" />

      {/* Thumbs-up palm + upright thumb + stacked curled fingers */}
      <path
        d="M41.8 42.0 C43.4 38.8, 44.0 32.2, 45.8 29.4 C47.6 26.8, 51.4 28.0, 50.6 32.4 C50.0 35.4, 49.2 37.4, 49.2 38.2 L55.2 38.2 C58.2 38.2, 58.4 42.2, 55.8 43.2 C57.8 44.4, 57.4 48.0, 54.8 48.6 C56.4 50.2, 55.4 53.2, 53.0 53.6 C54.0 55.8, 51.8 57.6, 49.0 57.6 L41.8 57.0 Z"
        fill={`url(#${uid}-hand)`}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Curled finger divider creases & highlight */}
      <path
        d="M50.6 43.2 L55.6 43.2 M50.2 48.5 L54.8 48.5 M49.6 53.5 L53.2 53.5"
        stroke={INK}
        strokeWidth="2.0"
        strokeLinecap="round"
      />
      <path
        d="M46.6 31.6 Q47.2 30.2 48.4 30.6"
        stroke="#FFFBEB"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>

    {/* Animated celebratory sparkle stars */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path
        d="M51.5 7.5 L53.2 12.2 L58 13.8 L53.2 15.4 L51.5 20 L49.8 15.4 L45 13.8 L49.8 12.2 Z"
        fill="#FACC15"
        stroke={INK}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="51.5" cy="13.8" r="1.2" fill="#FFFFFF" />
    </g>
    <g className={animate ? 'pageshot-sparkle-twinkle-delay' : ''}>
      <path
        d="M9.5 11.5 L10.6 14.5 L13.6 15.6 L10.6 16.7 L9.5 19.7 L8.4 16.7 L5.4 15.6 L8.4 14.5 Z"
        fill="#4ADE80"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
  </g>
);

/**
 * 7. YAWN ("Boring…") — Sleepy half-closed eyes, wide yawn mouth, floating Zzz doodles
 */
const YawnSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="30" cy="34" r="19.5" />
      <path d="M44 12 H55 L46 21 H56" />
    </g>
    <circle cx="30" cy="34" r="19.4" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.8" />
    <ellipse cx="25" cy="22" rx="10" ry="4.5" transform="rotate(-12 25 22)" fill={`url(#${uid}-sheen)`} />
    {/* Soft droopy cheeks */}
    <ellipse cx="17.5" cy="37" rx="3.8" ry="2.2" fill="#FDBA74" opacity="0.65" />
    <ellipse cx="42.5" cy="37" rx="3.8" ry="2.2" fill="#FDBA74" opacity="0.65" />
    {/* Sleepy half-closed curved eyes */}
    <path d="M16.8 29 Q21.5 32.5 26.2 29" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    <path d="M33.8 29 Q38.5 32.5 43.2 29" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    {/* Droopy eyebrows */}
    <path d="M16.5 24 Q21 22.5 25.5 24.5" stroke={INK} strokeWidth="2.1" strokeLinecap="round" fill="none" />
    <path d="M34.5 24.5 Q39 22.5 43.5 24" stroke={INK} strokeWidth="2.1" strokeLinecap="round" fill="none" />
    {/* Wide open sleepy yawn */}
    <ellipse cx="30" cy="42.2" rx="7.2" ry="8.2" fill="#7F1D1D" stroke={INK} strokeWidth="2.6" />
    <ellipse cx="30" cy="45.8" rx="4.5" ry="2.8" fill="#FB7185" />
    <path d="M24.2 37 Q30 35.4 35.8 37" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    {/* Cute tiny sleepy tear */}
    <circle cx="44" cy="31.5" r="2.1" fill={`url(#${uid}-tear)`} stroke={INK} strokeWidth="1.2" />
    {/* Floating purple Zzz doodles */}
    <g className={animate ? 'pageshot-zzz-float' : ''}>
      <path d="M44 10 H52 L44.5 17.5 H52.5" stroke="#6D28D9" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M52 21 H58 L52.5 26.5 H58.5" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="42" cy="7.5" r="1.4" fill="#A78BFA" />
    </g>
  </g>
);

/**
 * 8. OOPS ("My bad!") — Blushing awkward grin, peeking one eye, tiny sweat bead
 */
const OopsSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="33" r="20" />
      <path d="M48 16 C44 21, 45 26, 48 27 C51 26, 52 21, 48 16 Z" />
    </g>
    <g transform="rotate(-4 32 33)">
      <circle cx="32" cy="33" r="19.8" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.8" />
      <ellipse cx="27" cy="21" rx="10.5" ry="4.5" transform="rotate(-12 27 21)" fill={`url(#${uid}-sheen)`} />
      {/* Big rosy embarrassed blush */}
      <ellipse cx="18.2" cy="36" rx="5.2" ry="3.0" fill="#FB7185" opacity="0.78" />
      <ellipse cx="45.8" cy="36" rx="5.2" ry="3.0" fill="#FB7185" opacity="0.78" />
      <path d="M15.8 35.8 L17.6 34.4 M18.6 36.2 L20.4 34.8 M43.4 35.8 L45.2 34.4 M46.2 36.2 L48 34.8" stroke="#E11D48" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      {/* Left tightly pinched > eye */}
      <path d="M17.5 24.5 L25.5 28.5 L17.5 31.8" stroke={INK} strokeWidth="3.0" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* Right sheepishly peeking wide eye */}
      <ellipse cx="41.5" cy="27.5" rx="4.5" ry="4.8" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
      <circle cx="42.5" cy="28" r="2.5" fill={INK} />
      <circle cx="43.4" cy="26.8" r="1.0" fill="#FFFFFF" />
      {/* Sheepish raised brows */}
      <path d="M16.5 21.5 Q21.5 19.5 26 17.5" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
      <path d="M37 18.5 Q42 17.5 46.5 21" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
      {/* Awkward toothy grimace-grin */}
      <rect x="23" y="38.5" width="18" height="7.4" rx="3.7" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
      <path d="M23.5 42.2 H40.5 M28.5 38.8 V45.6 M35.5 38.8 V45.6" stroke={INK} strokeWidth="1.5" />
    </g>
    {/* Tiny pulsing sweat drop */}
    <g className={animate ? 'pageshot-sweat-drop' : ''}>
      <path d="M49.5 15 C45.8 20.5, 45.8 25.5, 49.5 26.8 C53.2 25.5, 53.2 20.5, 49.5 15 Z" fill={`url(#${uid}-tear)`} stroke={INK} strokeWidth="2.0" strokeLinejoin="round" />
      <ellipse cx="48.2" cy="22" rx="1.1" ry="1.8" transform="rotate(-14 48.2 22)" fill="#FFFFFF" opacity="0.88" />
    </g>
  </g>
);

/**
 * 9. SLOWCLAP ("Bravo") — Deadpan smirk with clapping cartoon hands & impact lines
 */
const SlowclapSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="27.5" r="17.8" />
      <path d="M18 44 L31 39 L46 44 L43 56 L21 56 Z" />
    </g>
    {/* Face */}
    <circle cx="32" cy="27.5" r="17.6" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.6" />
    <ellipse cx="28" cy="17.2" rx="9.5" ry="4" transform="rotate(-10 28 17.2)" fill={`url(#${uid}-sheen)`} />
    {/* Flat unimpressed brows */}
    <path d="M18.8 22.8 H27.2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M36.8 22.8 H45.2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    {/* Half-lidded deadpan eyes */}
    <path d="M19.5 25.8 H27 C26.6 30.2, 19.9 30.2, 19.5 25.8 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.0" />
    <circle cx="24" cy="27.4" r="1.9" fill={INK} />
    <path d="M37 25.8 H44.5 C44.1 30.2, 37.4 30.2, 37 25.8 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.0" />
    <circle cx="41.5" cy="27.4" r="1.9" fill={INK} />
    {/* Deadpan tiny smirk */}
    <path d="M25.5 35.8 Q32.5 36.2 38.8 33.6" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    {/* Impact clap lines */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path d="M32 36.5 V39.8 M24.5 39 L27 41.2 M39.5 39 L37 41.2" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
    </g>
    {/* Left & right cartoon clapping hands */}
    <g className={animate ? 'pageshot-clap-left' : ''}>
      <path d="M22 41 C18 42, 17 48, 21 53 L28 55 C30 55, 31 53, 30 49 L29 41 C28 38.5, 24 38.5, 22 41 Z" fill={`url(#${uid}-hand)`} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M23.8 43.2 L25.5 48.2 M26.5 42.4 L28 47.4" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    </g>
    <g className={animate ? 'pageshot-clap-right' : ''}>
      <path d="M42 41 C46 42, 47 48, 43 53 L36 55 C34 55, 33 53, 34 49 L35 41 C36 38.5, 40 38.5, 42 41 Z" fill={`url(#${uid}-hand)`} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M40.2 43.2 L38.5 48.2 M37.5 42.4 L36 47.4" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    </g>
  </g>
);

/**
 * 10. SWEAT ("Phew!") — Nervous relieved tight smile with big pulsing blue sweat drop
 */
const SweatSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="30.5" cy="33" r="19.8" />
      <path d="M51 11 C45 20, 44.5 29, 51 32 C57.5 29, 57 20, 51 11 Z" />
    </g>
    <circle cx="30.5" cy="33" r="19.6" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.8" />
    <ellipse cx="26" cy="21" rx="10" ry="4.4" transform="rotate(-12 26 21)" fill={`url(#${uid}-sheen)`} />
    {/* Soft cool brow shadow */}
    <ellipse cx="30.5" cy="18.8" rx="13" ry="5" fill="#93C5FD" opacity="0.32" />
    {/* Relieved arched curved eyes */}
    <path d="M17.2 28.5 Q21.8 23.2 26.4 28.5" stroke={INK} strokeWidth="3.0" strokeLinecap="round" fill="none" />
    <path d="M34.6 28.5 Q39.2 23.2 43.8 28.5" stroke={INK} strokeWidth="3.0" strokeLinecap="round" fill="none" />
    {/* High worried brows */}
    <path d="M15.8 21.8 Q21 19 25.5 17.6" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
    <path d="M45.2 21.8 Q40 19 35.5 17.6" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
    {/* Tight relieved smile + rosy cheeks */}
    <ellipse cx="17.5" cy="35" rx="4.0" ry="2.2" fill="#FB7185" opacity="0.58" />
    <ellipse cx="43.5" cy="35" rx="4.0" ry="2.2" fill="#FB7185" opacity="0.58" />
    <path d="M21 38.8 Q30.5 46.2 40 38.8" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    {/* Big pulsing sky-blue sweat drop */}
    <g className={animate ? 'pageshot-sweat-drop' : ''}>
      <path d="M51 11.5 C44.8 20.5, 44.5 29.5, 51 31.8 C57.5 29.5, 57.2 20.5, 51 11.5 Z" fill={`url(#${uid}-tear)`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="48.8" cy="24" rx="1.9" ry="3.2" transform="rotate(-14 48.8 24)" fill="#FFFFFF" opacity="0.92" />
    </g>
  </g>
);

/**
 * 11. BYE ("See ya!") — Cheeky wink & waving hand with motion arcs
 */
const ByeSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="27.5" cy="33" r="18.8" />
      <path d="M44 26 C42 20, 49 18, 52 24 C55 20, 60 24, 57 32 L54 44 C51 49, 43 48, 42 42 Z" />
    </g>
    {/* Face */}
    <circle cx="27.5" cy="33" r="18.6" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.8" />
    <ellipse cx="23" cy="21" rx="9.5" ry="4.2" transform="rotate(-12 23 21)" fill={`url(#${uid}-sheen)`} />
    <ellipse cx="16.2" cy="35.5" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.65" />
    <ellipse cx="38.8" cy="35.5" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.65" />
    {/* Left cheeky open eye */}
    <ellipse cx="21" cy="28.5" rx="3.8" ry="4.2" fill="#FFFFFF" stroke={INK} strokeWidth="2.1" />
    <circle cx="21.8" cy="28.8" r="2.2" fill={INK} />
    <circle cx="22.5" cy="27.6" r="0.9" fill="#FFFFFF" />
    {/* Right cheeky wink */}
    <path d="M31 28.8 Q35 24.4 39 28.8" stroke={INK} strokeWidth="3.0" strokeLinecap="round" fill="none" />
    {/* Grin */}
    <path d="M18.8 36.8 Q27.5 35.8 36.2 36.8 C35.2 44.2, 31.8 46.6, 27.5 46.6 C23.2 46.6, 19.8 44.2, 18.8 36.8 Z" fill="#7F1D1D" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M21 37.3 H34 L33.2 39.8 H21.8 Z" fill="#FFFFFF" />
    <path d="M23.5 44.6 Q27.5 41.2 31.5 44.6" fill="#FB7185" />
    {/* Waving cartoon hand with motion arcs */}
    <g className={animate ? 'pageshot-wave-hand' : ''} style={{transformOrigin: '48px 44px'}}>
      <path d="M43 32 C41 25, 44.5 22.5, 46.8 27 L48.2 21.8 C49.2 18.5, 53 19.5, 52.2 23.8 L51.4 28.5 L53.8 23.8 C55.2 21.2, 58.6 22.8, 57.2 26.5 L54.6 33.8 L56.8 30.8 C58.6 29.2, 60.8 31.8, 58.8 34.8 L54.4 42.2 C51.8 46.2, 45.4 46.2, 43.2 41.8 Z" fill={`url(#${uid}-hand)`} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M56.5 16.5 Q61 19 61.5 24" stroke="#0F766E" strokeWidth="2.0" strokeLinecap="round" fill="none" />
      <path d="M52 12.5 Q56.5 12 60 15" stroke="#14B8A6" strokeWidth="1.9" strokeLinecap="round" fill="none" />
    </g>
  </g>
);

/**
 * 12. SHRUG ("Lucky!") — Tilted goofy face with raised shoulders/palms
 */
const ShrugSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="29.5" r="18.2" />
      <circle cx="11" cy="39" r="6.8" />
      <circle cx="53" cy="39" r="6.8" />
    </g>
    {/* Raised shoulders arc */}
    <path d="M12 48 Q32 39 52 48" stroke="#EA580C" strokeWidth="6.5" strokeLinecap="round" fill="none" />
    <path d="M12 48 Q32 39 52 48" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    {/* Tilted goofy face */}
    <g transform="rotate(6 32 29.5)">
      <circle cx="32" cy="29.5" r="18.0" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.6" />
      <ellipse cx="27" cy="19" rx="9" ry="4" transform="rotate(-12 27 19)" fill={`url(#${uid}-sheen)`} />
      {/* Raised goofy brows */}
      <path d="M18.5 20.5 Q22.5 17 26.8 20" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M37.2 20 Q41.5 17 45.5 20.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* Asymmetric silly eyes */}
      <circle cx="23.5" cy="27.2" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="2.1" />
      <circle cx="24" cy="26.8" r="1.6" fill={INK} />
      <circle cx="40.5" cy="27.2" r="4.0" fill="#FFFFFF" stroke={INK} strokeWidth="2.1" />
      <circle cx="40" cy="26.8" r="1.8" fill={INK} />
      {/* Goofy flat wavy mouth */}
      <path d="M23.5 37.5 Q28 35.5 32 38 Q36 40.5 40.5 36.8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </g>
    {/* Two raised cartoon palms */}
    <g className={animate ? 'pageshot-shrug-palms' : ''}>
      <path d="M5.5 38 C5 34.5, 9 34, 10 37 L11 33 C12 31, 15 31.8, 14.5 35 L16 37 C17.5 38.5, 16.2 44, 12.2 45 C8.5 46, 5.5 42.5, 5.5 38 Z" fill={`url(#${uid}-hand)`} stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M58.5 38 C59 34.5, 55 34, 54 37 L53 33 C52 31, 49 31.8, 49.5 35 L48 37 C46.5 38.5, 47.8 44, 51.8 45 C55.5 46, 58.5 42.5, 58.5 38 Z" fill={`url(#${uid}-hand)`} stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    </g>
  </g>
);

/**
 * 13. CLOWN ("Honk!") — Silly rosy round nose, colorful goofy wig tufts, mischievous grin
 */
const ClownSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="34" r="19" />
      <circle cx="11" cy="24" r="8.5" />
      <circle cx="53" cy="24" r="8.5" />
      <circle cx="16" cy="15" r="7" />
      <circle cx="48" cy="15" r="7" />
    </g>
    {/* Colorful goofy wig tufts (left blue/red, right green/orange) */}
    <circle cx="11" cy="24" r="7.8" fill="#EF4444" stroke={INK} strokeWidth="2.3" />
    <circle cx="16.5" cy="15.5" r="6.2" fill="#3B82F6" stroke={INK} strokeWidth="2.3" />
    <circle cx="53" cy="24" r="7.8" fill="#22C55E" stroke={INK} strokeWidth="2.3" />
    <circle cx="47.5" cy="15.5" r="6.2" fill="#F97316" stroke={INK} strokeWidth="2.3" />
    {/* Cream painted face base */}
    <circle cx="32" cy="34.5" r="18.8" fill="#FFFDF5" stroke={INK} strokeWidth="2.7" />
    {/* Rosy cheeks */}
    <circle cx="19.5" cy="36.5" r="4.0" fill="#FDA4AF" opacity="0.72" />
    <circle cx="44.5" cy="36.5" r="4.0" fill="#FDA4AF" opacity="0.72" />
    {/* Mischievous star/wink eyes */}
    <path d="M19.5 28.5 L25.5 25.5" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M44.5 28.5 L38.5 25.5" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="23.5" cy="30.2" r="2.8" fill={INK} />
    <circle cx="24.3" cy="29.4" r="1.0" fill="#FFFFFF" />
    <circle cx="40.5" cy="30.2" r="2.8" fill={INK} />
    <circle cx="41.3" cy="29.4" r="1.0" fill="#FFFFFF" />
    {/* Big goofy painted red smile */}
    <path d="M19.5 40.5 C23.5 49.5, 40.5 49.5, 44.5 40.5 C40.5 42.5, 23.5 42.5, 19.5 40.5 Z" fill="#EF4444" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M23.5 42.2 Q32 45.8 40.5 42.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
    {/* Big shiny honking round red nose */}
    <g className={animate ? 'pageshot-honk-nose' : ''} style={{transformOrigin: '32px 35px'}}>
      <circle cx="32" cy="35" r="5.6" fill={`url(#${uid}-nose)`} stroke={INK} strokeWidth="2.2" />
      <ellipse cx="30" cy="32.8" rx="2.0" ry="1.3" transform="rotate(-24 30 32.8)" fill="#FFFFFF" opacity="0.88" />
    </g>
  </g>
);

/**
 * 14. CRYMORE ("Tears!") — Mocking tiny violin & exaggerated laughing-tears tease
 */
const CrymoreSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="29" cy="31" r="18.6" />
      <path d="M40 36 L58 26 L60 32 L46 56 L36 52 Z" />
    </g>
    <circle cx="29" cy="31" r="18.4" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.7" />
    <ellipse cx="24" cy="19.5" rx="9" ry="4" transform="rotate(-12 24 19.5)" fill={`url(#${uid}-sheen)`} />
    {/* Dramatic fake eyebrow droop + smug eye */}
    <path d="M16 23.5 Q20 22.5 24 20" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <path d="M42 23.5 Q38 22.5 34 20" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <path d="M17.5 27.5 Q21.5 24.5 25.5 27.5" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    <path d="M32.5 27.5 Q36.5 24.5 40.5 27.5" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    {/* Big teasing grin */}
    <path d="M20 35.5 Q29 44.5 38 35.5 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    {/* Tiny bouncing fake tears */}
    <g className={animate ? 'pageshot-tear-fly-left' : ''}>
      <path d="M15 30 C11 32.5, 10 36, 12.5 37 C14.5 37.5, 16 34.5, 15 30 Z" fill={`url(#${uid}-tear)`} stroke={INK} strokeWidth="1.5" />
    </g>
    {/* Animated tiny violin + bow */}
    <g className={animate ? 'pageshot-violin-saw' : ''} style={{transformOrigin: '48px 42px'}}>
      {/* Violin neck */}
      <path d="M49 38 L57.5 26" stroke="#78350F" strokeWidth="3.6" strokeLinecap="round" />
      {/* Violin body */}
      <path d="M46.5 37.5 C42 35.5, 38.5 39.5, 41 43 C38 45.5, 38.5 52, 43.5 53.5 C48.5 55, 53 50.5, 51 46.5 C54 43.5, 52 38, 46.5 37.5 Z" fill="#D97706" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
      <circle cx="44" cy="48.5" r="1.3" fill={INK} />
      <path d="M44 43.5 L48.5 46.5" stroke="#FEF08A" strokeWidth="1.6" strokeLinecap="round" />
      {/* Bow sweeping across */}
      <line x1="34" y1="40.5" x2="58.5" y2="49.5" stroke="#FEF3C7" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="34" y1="40.5" x2="58.5" y2="49.5" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
    </g>
    {/* Music note */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path d="M51 12 V20 M51 12 L58 10 V18" stroke="#4F46E5" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      <circle cx="49" cy="20.5" r="2.1" fill="#4F46E5" />
      <circle cx="56" cy="18.5" r="2.1" fill="#4F46E5" />
    </g>
  </g>
);

/**
 * 15. EZ ("EZ!") — Cool notebook sunglasses, cheeky grin & sparkling glint
 */
const EzSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="33" r="20" />
      <rect x="11" y="21" width="42" height="14" rx="4" />
    </g>
    <circle cx="32" cy="33" r="19.8" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.8" />
    <ellipse cx="27" cy="19.5" rx="10" ry="4" transform="rotate(-10 27 19.5)" fill={`url(#${uid}-sheen)`} />
    {/* Cool pixel/notebook sunglasses */}
    <path d="M11 23 H53 V28 C53 33.5, 44 35.5, 39 34.5 C35 33.8, 34 30, 32 30 C30 30, 29 33.8, 25 34.5 C20 35.5, 11 33.5, 11 28 Z" fill="#1E293B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    {/* Bright mint/white lens reflections */}
    <path d="M15.5 25.5 L20.5 25.5 L17.5 32 L13.8 30.8 Z" fill="#4ADE80" opacity="0.9" />
    <path d="M22.5 25.5 L25 25.5 L22 32.5 L20 32 Z" fill="#FFFFFF" opacity="0.82" />
    <path d="M37 25.5 L42 25.5 L39 32 L35.2 30.8 Z" fill="#4ADE80" opacity="0.9" />
    <path d="M44 25.5 L46.5 25.5 L43.5 32.5 L41.5 32 Z" fill="#FFFFFF" opacity="0.82" />
    {/* Cheeky confident grin */}
    <path d="M22 40.2 C28 46.8, 41 44.5, 44.5 37.5" stroke={INK} strokeWidth="3.0" strokeLinecap="round" fill="none" />
    <path d="M43 36.2 Q46 37 45.8 39.2" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    {/* Twinkling lens sparkle */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path d="M51 11 L52.6 15.6 L57 17.2 L52.6 18.8 L51 23.2 L49.4 18.8 L45 17.2 L49.4 15.6 Z" fill="#4ADE80" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </g>
    <g className={animate ? 'pageshot-sparkle-twinkle-delay' : ''}>
      <path d="M11 43 L12.2 46 L15.2 47.2 L12.2 48.4 L11 51.4 L9.8 48.4 L6.8 47.2 L9.8 46 Z" fill="#FACC15" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    </g>
  </g>
);

/**
 * 16. CROWNFLEX ("Bow down!") — Sparkling tilted gold paper crown, confident wink, royal glitter
 */
const CrownflexSticker: React.FC<StickerFaceProps> = ({uid, animate}) => (
  <g filter={`url(#${uid}-shadow)`}>
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="36" r="18.6" />
      <path d="M15 24 L18 8 L28 17 L35 5 L42 17 L50 9 L48 25 Z" />
    </g>
    {/* Face */}
    <circle cx="32" cy="36.5" r="18.4" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth="2.7" />
    <ellipse cx="27" cy="26" rx="9" ry="4" transform="rotate(-10 27 26)" fill={`url(#${uid}-sheen)`} />
    <ellipse cx="19" cy="39" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.65" />
    <ellipse cx="45" cy="39" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.65" />
    {/* Confident wink + star eye */}
    <path d="M18.5 33.2 Q22.5 28.8 26.5 33.2" stroke={INK} strokeWidth="3.0" strokeLinecap="round" fill="none" />
    <circle cx="40.5" cy="32.5" r="4.0" fill={INK} />
    <path d="M40.5 29.3 L41.5 31.6 L43.8 32.5 L41.5 33.4 L40.5 35.7 L39.5 33.4 L37.2 32.5 L39.5 31.6 Z" fill="#FEF08A" />
    {/* Royal smirk grin */}
    <path d="M22.2 41.2 Q32 48.2 42.5 39.8" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    <path d="M24.2 42.2 Q32 44 40 41.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
    {/* Tilted gleaming gold paper crown */}
    <g transform="rotate(8 32 16)">
      <path d="M16 23 L17.5 8.5 L27 16.5 L33.5 5.5 L40 16.5 L49.5 8.5 L48 23 Z" fill={`url(#${uid}-crown)`} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="16" y="20" width="32" height="4.8" rx="1.8" fill="#F59E0B" stroke={INK} strokeWidth="2.0" />
      {/* Crown jewels */}
      <circle cx="24" cy="22.4" r="1.8" fill="#EF4444" stroke={INK} strokeWidth="1.0" />
      <circle cx="32" cy="22.4" r="2.0" fill="#38BDF8" stroke={INK} strokeWidth="1.0" />
      <circle cx="40" cy="22.4" r="1.8" fill="#22C55E" stroke={INK} strokeWidth="1.0" />
      <circle cx="33.5" cy="5.5" r="2.0" fill="#FEF9C3" stroke={INK} strokeWidth="1.3" />
    </g>
    {/* Royal sparkles */}
    <g className={animate ? 'pageshot-sparkle-twinkle' : ''}>
      <path d="M54 14 L55.4 17.8 L59.2 19.2 L55.4 20.6 L54 24.4 L52.6 20.6 L48.8 19.2 L52.6 17.8 Z" fill="#FEF08A" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    </g>
    <g className={animate ? 'pageshot-sparkle-twinkle-delay' : ''}>
      <path d="M9 19 L10.2 22 L13.2 23.2 L10.2 24.4 L9 27.4 L7.8 24.4 L4.8 23.2 L7.8 22 Z" fill="#FACC15" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    </g>
  </g>
);

/**
 * Modular, high-craft illustrated die-cut notebook sticker emoji renderer.
 * Uses React `useId()` per instance so SVG gradients/filters never collide across tray & bubbles.
 */
export const StickerEmojiSvg: React.FC<{
  emoteId: EmoteId;
  size?: number;
  animate?: boolean;
  className?: string;
}> = ({emoteId, size = 44, animate = true, className = ''}) => {
  const rawId = useId();
  const uid = `ps-st-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const animClass = animate ? MOOD_ANIM_CLASS[emoteId] : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${animClass} ${className}`}>
      <SharedStickerDefs uid={uid} />
      {emoteId === 'laugh' && <LaughSticker uid={uid} animate={animate} />}
      {emoteId === 'smug' && <SmugSticker uid={uid} animate={animate} />}
      {emoteId === 'shush' && <ShushSticker uid={uid} animate={animate} />}
      {emoteId === 'cry' && <CrySticker uid={uid} animate={animate} />}
      {emoteId === 'angry' && <AngrySticker uid={uid} animate={animate} />}
      {emoteId === 'gg' && <GgSticker uid={uid} animate={animate} />}
      {emoteId === 'yawn' && <YawnSticker uid={uid} animate={animate} />}
      {emoteId === 'oops' && <OopsSticker uid={uid} animate={animate} />}
      {emoteId === 'slowclap' && <SlowclapSticker uid={uid} animate={animate} />}
      {emoteId === 'sweat' && <SweatSticker uid={uid} animate={animate} />}
      {emoteId === 'bye' && <ByeSticker uid={uid} animate={animate} />}
      {emoteId === 'shrug' && <ShrugSticker uid={uid} animate={animate} />}
      {emoteId === 'clown' && <ClownSticker uid={uid} animate={animate} />}
      {emoteId === 'crymore' && <CrymoreSticker uid={uid} animate={animate} />}
      {emoteId === 'ez' && <EzSticker uid={uid} animate={animate} />}
      {emoteId === 'crownflex' && <CrownflexSticker uid={uid} animate={animate} />}
    </svg>
  );
};

/**
 * Crisp miniature die-cut sticker smiley nestled inside a comic speech bubble silhouette
 * for the Emote Trigger Button.
 */
export const EmoteBubbleTriggerIcon: React.FC<{size?: number}> = ({
  size = 26,
}) => {
  const rawId = useId();
  const uid = `ps-trg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible">
      <defs>
        <radialGradient id={`${uid}-face`} cx="36%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFF5B8" />
          <stop offset="56%" stopColor="#FFD43B" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
      </defs>
      {/* Crisp white comic bubble silhouette with bold ink outline */}
      <path
        d="M8.5 5.5 C16.0 3.8, 28.0 4.2, 32.8 8.0 C36.6 11.2, 37.0 21.8, 32.8 26.2 C29.0 30.2, 20.5 30.0, 14.8 29.5 L7.2 35.0 L9.4 27.6 C5.2 25.0, 4.4 18.4, 5.2 12.2 C5.8 8.8, 6.8 6.4, 8.5 5.5 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Miniature golden sticker smiley inside the comic bubble */}
      <circle
        cx="20.6"
        cy="17.2"
        r="9.4"
        fill={`url(#${uid}-face)`}
        stroke={INK}
        strokeWidth="2.0"
      />
      {/* Gloss sheen */}
      <ellipse
        cx="18.2"
        cy="12.2"
        rx="4.2"
        ry="1.8"
        transform="rotate(-14 18.2 12.2)"
        fill="#FFFFFF"
        opacity="0.65"
      />
      {/* Rosy cheeks */}
      <ellipse cx="14.8" cy="19.0" rx="1.9" ry="1.1" fill="#FB7185" opacity="0.72" />
      <ellipse cx="26.4" cy="19.0" rx="1.9" ry="1.1" fill="#FB7185" opacity="0.72" />
      {/* Friendly sparkling eyes */}
      <circle cx="17.4" cy="15.8" r="1.45" fill={INK} />
      <circle cx="17.8" cy="15.3" r="0.5" fill="#FFFFFF" />
      <circle cx="23.8" cy="15.8" r="1.45" fill={INK} />
      <circle cx="24.2" cy="15.3" r="0.5" fill="#FFFFFF" />
      {/* Warm happy smile */}
      <path
        d="M16.8 19.6 C18.6 22.6, 22.6 22.6, 24.4 19.6"
        stroke={INK}
        strokeWidth="2.0"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};
