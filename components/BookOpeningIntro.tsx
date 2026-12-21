import React, {useCallback, useEffect, useRef, useState} from 'react';
import {ASSETS_MANIFEST, getConfig} from '../constants';
import {gameAudio} from '../utils/helper';

type IntroBeat = 'settle' | 'swing' | 'sketch' | 'reveal';

const INTRO_STYLES = `
/* ==================== BOOK-OPENING INTRO CUTSCENE (~1.8s) ==================== */
@keyframes psIntroBookDrop {
  0% {
    opacity: 0;
    transform: translate3d(0, -44px, 0) scale(0.86) rotate(-2.5deg);
  }
  52% {
    opacity: 1;
    transform: translate3d(0, 7px, 0) scale(1.025) rotate(0.6deg);
  }
  76% {
    opacity: 1;
    transform: translate3d(0, -4px, 0) scale(0.996) rotate(-0.3deg);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
}

.ps-intro-drop {
  animation: psIntroBookDrop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes psIntroShadowBounce {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) scale(0.62);
  }
  52% {
    opacity: 0.48;
    transform: translate3d(0, 2px, 0) scale(1.06);
  }
  76% {
    opacity: 0.34;
    transform: translate3d(0, 0, 0) scale(0.96);
  }
  100% {
    opacity: 0.42;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

.ps-intro-shadow-bounce {
  animation: psIntroShadowBounce 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes psIntroCoverSwing {
  0% {
    transform: rotateY(0deg) translateZ(4px);
    opacity: 1;
  }
  76% {
    transform: rotateY(-158deg) translateZ(4px);
    opacity: 1;
  }
  92% {
    transform: rotateY(-174deg) translateZ(4px);
    opacity: 0.52;
  }
  100% {
    transform: rotateY(-180deg) translateZ(4px);
    opacity: 0;
  }
}

.ps-intro-cover-swing {
  animation: psIntroCoverSwing 0.68s cubic-bezier(0.26, 0.06, 0.22, 1) forwards;
}

@keyframes psIntroLeafFlutter {
  0% {
    transform: rotateY(0deg) translateZ(2px);
    opacity: 0;
  }
  12% {
    opacity: 0.98;
    transform: rotateY(-14deg) translateZ(2px);
  }
  50% {
    opacity: 1;
    transform: rotateY(-92deg) translateZ(2px);
  }
  88% {
    opacity: 0.9;
    transform: rotateY(-164deg) translateZ(2px);
  }
  100% {
    opacity: 0;
    transform: rotateY(-178deg) translateZ(2px);
  }
}

.ps-intro-leaf {
  animation: psIntroLeafFlutter 0.52s cubic-bezier(0.32, 0.04, 0.2, 1) both;
}

@keyframes psIntroLeafShade {
  0% { opacity: 0; }
  50% { opacity: 0.28; }
  100% { opacity: 0.04; }
}

.ps-intro-leaf-shade {
  animation: psIntroLeafShade 0.52s linear both;
}

@keyframes psIntroTitleDraw {
  0% {
    stroke-dashoffset: 320;
    opacity: 0.15;
  }
  18% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

.ps-intro-svg-draw {
  stroke-dasharray: 320;
  stroke-dashoffset: 320;
  animation: psIntroTitleDraw 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes psIntroWordIn {
  0% {
    opacity: 0;
    transform: translate3d(0, 6px, 0) scale(0.95);
    clip-path: inset(0 100% 0 0);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    clip-path: inset(0 0% 0 0);
  }
}

.ps-intro-word-in {
  animation: psIntroWordIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes psIntroOverlayReveal {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.045);
  }
}

.ps-intro-reveal {
  animation: psIntroOverlayReveal 0.32s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes psIntroReducedFade {
  0% { opacity: 1; }
  100% { opacity: 0; }
}

.ps-intro-reduced-fade {
  animation: psIntroReducedFade 0.28s ease-out forwards;
}
`;

interface BookOpeningIntroProps {
  paperStyleClass: string;
  hasClosedBookAsset: boolean;
  onComplete: () => void;
}

const getPrefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * 1.8-second Book-Opening Intro Loading Cutscene played once on initial app launch.
 * Renders directly over the live L0-L2 desk backdrop (zero black flash).
 */
export const BookOpeningIntro: React.FC<BookOpeningIntroProps> = ({
  paperStyleClass,
  hasClosedBookAsset,
  onComplete,
}) => {
  const [beat, setBeat] = useState<IntroBeat>('settle');
  const [reducedMotion] = useState<boolean>(getPrefersReducedMotion);
  const [fadingOut, setFadingOut] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const closedAspect = getConfig('assetClosedBookAspectRatio');

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finishOnce = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    onCompleteRef.current();
  }, [clearTimers]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current || fadingOut) return;
    clearTimers();
    setFadingOut(true);
    setBeat('reveal');
    const id = window.setTimeout(() => {
      finishOnce();
    }, 180);
    timersRef.current.push(id);
  }, [clearTimers, fadingOut, finishOnce]);

  // Choreograph the 3 beats (~1.8s total) or quick fade under prefers-reduced-motion
  useEffect(() => {
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        fn();
      }, ms);
      timersRef.current.push(id);
    };

    if (reducedMotion) {
      setBeat('sketch');
      schedule(() => {
        setFadingOut(true);
        setBeat('reveal');
      }, 240);
      schedule(() => {
        finishOnce();
      }, 520);
      return clearTimers;
    }

    // Beat 1: Settle (0.0 - 0.45s) -> tiny soft book-thud cue (silently no-ops if locked/muted)
    schedule(() => {
      gameAudio.playFootstepWood();
    }, 220);

    // Beat 2: 3D Cover Swing + Fluttering Cream Paper Leaves (0.45 - 1.15s)
    schedule(() => {
      setBeat('swing');
      gameAudio.playPageFlip('next');
    }, 450);

    schedule(() => {
      gameAudio.playCrispClick();
    }, 690);

    // Beat 3: Title & Stick-Figure Doodle Self-Draw (1.15 - 1.54s)
    schedule(() => {
      setBeat('sketch');
    }, 1120);

    // Smooth Reveal into Main Menu (1.54 - 1.86s)
    schedule(() => {
      setBeat('reveal');
      setFadingOut(true);
    }, 1540);

    schedule(() => {
      finishOnce();
    }, 1860);

    return clearTimers;
  }, [clearTimers, finishOnce, reducedMotion]);

  // Skip via Space / Enter / Escape in capture phase so underlying menu doesn't also trigger
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleSkip]);

  const isSwinging = beat === 'swing' || beat === 'sketch' || beat === 'reveal';
  const showSketch = beat === 'sketch' || beat === 'reveal';

  return (
    <div
      role="dialog"
      aria-label="Page Shot book opening intro"
      aria-live="polite"
      onClick={handleSkip}
      className={`fixed inset-0 z-[70] w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer ${
        fadingOut
          ? reducedMotion
            ? 'ps-intro-reduced-fade'
            : 'ps-intro-reveal'
          : ''
      }`}
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
        background:
          'radial-gradient(ellipse at 50% 45%, rgba(255, 245, 220, 0.14) 0%, rgba(35, 20, 8, 0.34) 100%)',
      }}>
      <style>{INTRO_STYLES}</style>
      {/* 3D Perspective Hardcover Stage */}
      <div
        className={`relative flex items-center justify-center ${
          reducedMotion ? '' : 'ps-intro-drop'
        }`}
        style={{
          width: 'clamp(224px, 56vw, 310px)',
          maxWidth: 'calc(100vw - 48px)',
          aspectRatio: `${closedAspect}`,
          perspective: '1500px',
          perspectiveOrigin: '25% 50%',
        }}>
        {/* Soft Desk Contact Shadow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-3 left-1/2 -ml-[46%] w-[92%] h-7 rounded-full bg-[#241306]/45 blur-[8px] ${
            reducedMotion ? '' : 'ps-intro-shadow-bounce'
          }`}
        />

        {/* Back Hardcover + Stacked Cream Page Block */}
        <div
          className="relative w-full h-full rounded-r-xl rounded-l-[5px] border-[3px] border-[#15244A] bg-[#1C2F61] p-[4px] pl-[10px]"
          style={{
            boxShadow:
              '5px 0 0 #EDE3C9, 7px 0 0 #C9B996, 10px 0 0 #F5EFE0, 12px 0 0 #B6A480, 15px 6px 20px rgba(24, 14, 6, 0.42)',
            transformStyle: 'preserve-3d',
          }}>
          {/* Subtle left spine stitching */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-2 left-[5px] w-[2px] border-l border-dashed border-[#D4AF37]/55"
          />

          {/* Red Ribbon Bookmark peeking from bottom edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 left-[24%] w-5 h-9 bg-gradient-to-b from-[#B91C1C] to-[#991B1B] border border-[#450A0A] shadow-md"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)',
            }}
          />

          {/* OPEN FIRST INSIDE PAGE (Equipped paperStyle preserved!) */}
          <div
            className={`relative w-full h-full rounded-r-lg rounded-l-[2px] border border-[#C6B692] overflow-hidden flex flex-col items-center justify-center px-5 py-6 text-center ${paperStyleClass}`}
            style={{
              boxShadow: 'inset 12px 0 18px rgba(45, 30, 15, 0.16)',
            }}>
            {/* Left binding shadow crease */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#2B1B0E]/20 to-transparent"
            />

            {/* Hand-Sketched Title & Stick-Figure Doodle Flourish */}
            <div
              className={`relative z-10 flex flex-col items-center justify-center gap-3 pl-3 ${
                showSketch ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-200`}>
              {/* Mini Hand-Sketched Stick-Figure Doodle (stroke-dashoffset self-draw) */}
              <svg
                viewBox="0 0 120 96"
                className="w-24 h-20 sm:w-28 sm:h-24 overflow-visible"
                fill="none"
                aria-hidden="true">
                {/* Tiny sparkle ticks */}
                <path
                  d="M22 22 L28 18 M25 14 L25 26"
                  stroke="#D85A30"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '60ms'}}
                />
                <path
                  d="M94 20 L100 16 M97 12 L97 24"
                  stroke="#D97706"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '100ms'}}
                />
                {/* Head */}
                <circle
                  cx="54"
                  cy="28"
                  r="12"
                  stroke="#1D4ED8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                />
                {/* Happy competitive brow + eyes */}
                <path
                  d="M49 26 L50 26 M58 26 L59 26 M50 32 Q55 35 60 31"
                  stroke="#1E293B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '80ms'}}
                />
                {/* Paper crown accent */}
                <path
                  d="M44 19 L46 10 L54 16 L62 10 L64 19"
                  stroke="#D97706"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '50ms'}}
                />
                {/* Torso */}
                <path
                  d="M54 40 L54 65"
                  stroke="#1D4ED8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '90ms'}}
                />
                {/* Legs */}
                <path
                  d="M54 65 L40 84 M54 65 L68 84"
                  stroke="#1D4ED8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '130ms'}}
                />
                {/* Arms + playful ink pencil blaster */}
                <path
                  d="M54 49 L38 56 M54 49 L76 47"
                  stroke="#1D4ED8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '120ms'}}
                />
                <path
                  d="M76 47 L92 47 M76 47 L76 55"
                  stroke="#2B2B2B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '160ms'}}
                />
                {/* Ink bullet zip */}
                <circle cx="104" cy="46" r="4" fill="#D85A30" stroke="#2B2B2B" strokeWidth="1.6" />
                <path
                  d="M95 46 L100 46"
                  stroke="#D85A30"
                  strokeWidth="2.2"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
                {/* Sketchy floor scribble */}
                <path
                  d="M28 86 Q56 82 88 86"
                  stroke="#475569"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.55"
                  className={showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''}
                  style={{animationDelay: '180ms'}}
                />
              </svg>

              {/* Title Self-Draw */}
              <div className="flex flex-col items-center">
                <div
                  className={`font-stamp text-[38px] sm:text-[44px] font-bold tracking-wide text-[#1E293B] leading-none whitespace-nowrap ${
                    showSketch && !reducedMotion ? 'ps-intro-word-in' : ''
                  }`}>
                  Page Shot
                </div>
                <svg
                  viewBox="0 0 180 18"
                  className="w-36 sm:w-44 h-4 mt-1 overflow-visible"
                  fill="none"
                  aria-hidden="true">
                  <path
                    d="M8 9 C54 14, 122 3, 172 10"
                    stroke="#D85A30"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    className={
                      showSketch && !reducedMotion ? 'ps-intro-svg-draw' : ''
                    }
                    style={{animationDelay: '90ms'}}
                  />
                </svg>
                <span className="text-[11px] sm:text-xs font-bold text-[#64748B] tracking-wider uppercase mt-0.5">
                  Notebook Showdown
                </span>
              </div>
            </div>
          </div>

          {/* 3 FLUTTERING CREAM RULED PAPER LEAVES (Beat 2) */}
          {!reducedMotion && isSwinging && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] left-[8px]"
              style={{transformStyle: 'preserve-3d'}}>
              {[0, 1, 2].map((leafIdx) => {
                const delayMs = 70 + leafIdx * 95;
                return (
                  <div
                    key={leafIdx}
                    className="ps-intro-leaf absolute inset-0 rounded-r-lg border border-[#C6B692] overflow-hidden shadow-[-3px_3px_10px_rgba(30,20,10,0.18)]"
                    style={{
                      transformOrigin: 'left center',
                      animationDelay: `${delayMs}ms`,
                      background:
                        'linear-gradient(90deg, #E7DBBE 0%, #FDF8EC 14%, #FAF3DF 88%, #EADCB8 100%)',
                      zIndex: 25 - leafIdx,
                    }}>
                    <div className="w-full h-full flex flex-col justify-evenly px-6 py-8 opacity-40">
                      <div className="h-[2px] w-4/5 bg-[#93C5FD] rounded-full" />
                      <div className="h-[2px] w-full bg-[#93C5FD] rounded-full" />
                      <div className="h-[2px] w-3/4 bg-[#93C5FD] rounded-full" />
                      <div className="h-[2px] w-5/6 bg-[#93C5FD] rounded-full" />
                      <div className="h-[2px] w-2/3 bg-[#93C5FD] rounded-full" />
                      <div className="h-[2px] w-4/5 bg-[#93C5FD] rounded-full" />
                    </div>
                    <div
                      className="ps-intro-leaf-shade absolute inset-0 bg-[#231F20]"
                      style={{animationDelay: `${delayMs}ms`}}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* 3D HINGED HARDCOVER FRONT (Swings open from left spine) */}
          {!reducedMotion && (
            <div
              className={`pointer-events-none absolute inset-0 ${
                isSwinging ? 'ps-intro-cover-swing' : ''
              }`}
              style={{
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                zIndex: 40,
                willChange: 'transform, opacity',
              }}>
              {/* Front Cover Face */}
              <div
                className="absolute inset-0 rounded-r-xl rounded-l-[5px] overflow-hidden flex items-center justify-center border-[3px] border-[#132248] bg-gradient-to-br from-[#233F84] via-[#1B336B] to-[#132550]"
                style={{backfaceVisibility: 'hidden'}}>
                {hasClosedBookAsset && (
                  <img
                    src={ASSETS_MANIFEST.closed_book_prop}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="w-full h-full object-cover opacity-95"
                  />
                )}

                {/* Fallback crisp gold stitched frame if closed_book_prop isn't loaded yet */}
                {!hasClosedBookAsset && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-md border-[2.5px] border-[#D4AF37]/90 shadow-inner"
                  />
                )}

                {/* Bold Embossed Gold/Cream PAGE SHOT Title Plaque */}
                <div className="absolute inset-x-[12%] top-[36%] flex flex-col items-center justify-center px-3 py-2.5 rounded-lg bg-[#162754]/95 border-[2.5px] border-[#EAB308] shadow-[0_6px_14px_rgba(10,14,28,0.52)]">
                  <span className="font-stamp text-3xl sm:text-[34px] font-bold tracking-wide text-[#FEF08A] leading-none drop-shadow whitespace-nowrap">
                    PAGE SHOT
                  </span>
                  <span className="mt-1 h-[2px] w-2/3 rounded-full bg-[#EAB308]/80" />
                  <span className="mt-1 text-[9px] sm:text-[10px] font-bold tracking-[0.22em] text-[#DBEAFE] uppercase">
                    Notebook Duel
                  </span>
                </div>
              </div>

              {/* Inner Endpaper Backface (visible past -90deg) */}
              <div
                className="absolute inset-0 rounded-l-xl rounded-r-[4px] border-[3px] border-[#132248] bg-[#1A2E60] p-2.5"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}>
                <div
                  className="w-full h-full rounded-sm border border-[#C9B791]"
                  style={{
                    background:
                      'linear-gradient(270deg, #DED0AE 0%, #F5ECD4 18%, #FAF3E0 100%)',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Discreet Tap-to-Skip Pill (>= 44px tap target, respects safe areas) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        aria-label="Skip intro cutscene"
        className="absolute min-h-[44px] min-w-[116px] px-4 py-2 rounded-full bg-[#FDF8EC]/90 hover:bg-[#FBE98A] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-xs sm:text-sm tracking-wide transition-colors"
        style={{
          bottom: 'max(18px, env(safe-area-inset-bottom, 0px))',
          right: 'max(18px, env(safe-area-inset-right, 0px))',
        }}>
        Tap to Skip
      </button>
    </div>
  );
};
