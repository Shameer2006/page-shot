import React from 'react';
import {ASSETS_MANIFEST, getConfig} from '../constants';

export type BookVisualState = 'closed' | 'opening' | 'open' | 'closing';

export interface BookRollDisplay {
  page: number;
  digit: number;
  actorName: string;
  actorInk: string;
  anyMatched: boolean;
  nonce: number;
}

interface InteractiveTextbookProps {
  bookState: BookVisualState;
  canHumanFlip: boolean;
  showTouchControls: boolean;
  hasClosedAsset: boolean;
  hasOpenAsset: boolean;
  flipPreviewPage: number;
  rollDisplay: BookRollDisplay | null;
  flipNonce: number;
  closeNonce: number;
  onFlip: () => void;
}

/**
 * Interactive hand-sketched hardcover school textbook centerpiece.
 * Uses a fixed-bounds, GPU-composited 3D perspective stage so surrounding
 * notebook elements never reflow or shift. A persistent Book Carriage smoothly
 * glides between centered closed alignment and spine-aligned open spread while
 * the hinged hardcover (closed_book_prop) and dual-sided cream paper leaves
 * rotate seamlessly around the exact center spine in both opening and closing.
 */
export const InteractiveTextbook: React.FC<InteractiveTextbookProps> = ({
  bookState,
  canHumanFlip,
  showTouchControls,
  hasClosedAsset,
  hasOpenAsset,
  rollDisplay,
  flipNonce,
  closeNonce,
  onFlip,
}) => {
  const openAspect = getConfig('assetOpenBookAspectRatio');
  const closedAspect = getConfig('assetClosedBookAspectRatio');

  const isClosed = bookState === 'closed';
  const isOpening = bookState === 'opening';
  const isOpen = bookState === 'open';
  const isClosing = bookState === 'closing';

  // Leading digits & final digit for the settled rolled page
  const pageStr = rollDisplay ? String(rollDisplay.page) : '';
  const leadingDigits = pageStr.length > 1 ? pageStr.slice(0, -1) : '';
  const finalDigit = rollDisplay ? String(rollDisplay.digit) : '';
  const circleInk = rollDisplay?.anyMatched ? '#D85A30' : '#475569';

  const carriageStateClass = isOpening
    ? 'pageshot-book-carriage-opening'
    : isOpen
      ? 'pageshot-book-carriage-open'
      : isClosing
        ? 'pageshot-book-carriage-closing'
        : 'pageshot-book-carriage-closed';

  const shadowStateClass = isOpening
    ? 'pageshot-book-shadow-opening'
    : isOpen
      ? 'pageshot-book-shadow-open'
      : isClosing
        ? 'pageshot-book-shadow-closing'
        : 'pageshot-book-shadow-closed';

  const spreadRightClass = isOpening
    ? 'pageshot-spread-right-opening'
    : isOpen
      ? 'pageshot-spread-visible'
      : isClosing
        ? 'pageshot-spread-right-closing'
        : 'pageshot-spread-hidden';

  const spreadLeftClass = isOpening
    ? 'pageshot-spread-left-opening'
    : isOpen
      ? 'pageshot-spread-visible'
      : isClosing
        ? 'pageshot-spread-left-closing'
        : 'pageshot-spread-hidden';

  const coverStateClass = isOpening
    ? 'pageshot-cover-opening'
    : isOpen
      ? 'pageshot-cover-open-rest'
      : isClosing
        ? 'pageshot-cover-closing'
        : 'pageshot-cover-closed';

  const spineShadowClass = isOpening
    ? 'pageshot-spine-shadow-opening'
    : isOpen
      ? 'pageshot-spine-shadow-open'
      : isClosing
        ? 'pageshot-spine-shadow-closing'
        : 'pageshot-spine-shadow-closed';

  const renderOpenSpreadBase = () =>
    hasOpenAsset ? (
      <img
        src={ASSETS_MANIFEST.open_book_prop}
        alt="Open hardcover textbook"
        draggable={false}
        className="w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(30,20,10,0.26)] pointer-events-none"
      />
    ) : (
      <div className="w-full h-full rounded-lg border-2 border-[#1E3A8A] bg-[#FDF8EC] shadow-md flex">
        <div className="w-1/2 h-full border-r border-[#CBD5E1]" />
        <div className="w-1/2 h-full" />
      </div>
    );

  return (
    <button
      type="button"
      onClick={onFlip}
      disabled={!canHumanFlip}
      aria-label={
        canHumanFlip
          ? 'Tap closed hardcover textbook to open and roll a random page'
          : rollDisplay && isOpen
            ? `Open textbook showing page ${rollDisplay.page}, last digit ${rollDisplay.digit}`
            : 'Hardcover school textbook'
      }
      className={`group relative flex flex-col items-center justify-center shrink-0 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A30] rounded-xl transition-transform duration-200 ease-out ${
        canHumanFlip
          ? 'cursor-pointer hover:-translate-y-1 active:translate-y-0.5'
          : 'cursor-default'
      }`}>
      {/* Fixed-Bounds 3D Perspective Stage (prevents any layout shift/reflow) */}
      <div
        className="relative flex items-center justify-center w-[198px] min-[410px]:w-[204px] sm:w-[264px] md:w-[288px] [@media(min-width:640px)_and_(min-height:451px)_and_(max-height:650px)]:w-[238px] [@media(max-height:450px)]:w-[150px]"
        style={{
          aspectRatio: `${openAspect}`,
          perspective: '1180px',
          perspectiveOrigin: '50% 48%',
        }}>
        {/* GPU-Composited Dynamic Desk Drop Shadow (transform + opacity only) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 left-1/2 -ml-[43%] w-[86%] h-4 sm:h-[18px] [@media(max-height:450px)]:h-3.5 rounded-full bg-[#2B1B0E]/32 blur-[5px] ${shadowStateClass}`}
          style={{willChange: 'transform, opacity'}}
        />

        {/* Subtle Warm Ready Glow Behind Closed Book (avoids transform keyframe snap on click) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-[6%] left-[24%] right-[24%] rounded-xl bg-[#D85A30]/20 blur-[10px] transition-opacity duration-300 ${
            isClosed && canHumanFlip
              ? 'pageshot-ready-halo opacity-100'
              : 'opacity-0'
          }`}
        />

        {/* ==================== PERSISTENT 3D BOOK CARRIAGE ==================== */}
        <div
          className={`absolute inset-0 ${carriageStateClass}`}
          style={{
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}>
          {/* ---- LAYER 1A: RIGHT HALF OF OPEN SPREAD (Reveals smoothly beneath lifting cover) ---- */}
          <div
            aria-hidden={!isOpen && !isOpening && !isClosing}
            className={`absolute inset-0 pointer-events-none ${spreadRightClass}`}
            style={{
              clipPath: 'inset(0 0 0 49.5%)',
              willChange: 'opacity',
            }}>
            {renderOpenSpreadBase()}
          </div>

          {/* ---- LAYER 1B: LEFT HALF OF OPEN SPREAD (Reveals only as cover crosses -90deg) ---- */}
          <div
            aria-hidden={!isOpen && !isOpening && !isClosing}
            className={`absolute inset-0 pointer-events-none ${spreadLeftClass}`}
            style={{
              clipPath: 'inset(0 49.5% 0 0)',
              willChange: 'opacity',
            }}>
            {renderOpenSpreadBase()}
          </div>

          {/* ---- LAYER 1C: DYNAMIC SPINE CREASE SHADOW ---- */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-[7.5%] bottom-[14.5%] left-1/2 -translate-x-1/2 w-[11%] ${spineShadowClass}`}
            style={{
              background:
                'linear-gradient(90deg, rgba(30,20,10,0) 0%, rgba(30,20,10,0.22) 50%, rgba(30,20,10,0) 100%)',
              willChange: 'opacity',
            }}
          />

          {/* ---- LAYER 1D: LEFT PAGE NOTES OVERLAY ---- */}
          <div
            className={`absolute top-[11%] bottom-[19%] left-[12%] right-[52%] flex flex-col justify-between p-1 sm:p-1.5 md:p-2 pointer-events-none overflow-hidden ${
              isOpen
                ? 'pageshot-left-page-in'
                : isClosing
                  ? 'pageshot-overlay-fade-out'
                  : 'opacity-0'
            }`}
            style={{willChange: 'opacity, transform'}}>
            <div className="flex items-center justify-between gap-1 border-b border-[#94A3B8]/45 pb-0.5">
              <span className="text-[9px] sm:text-[11px] md:text-xs [@media(max-height:450px)]:text-[8px] font-bold tracking-wide text-[#64748B] uppercase truncate">
                {rollDisplay ? `Ch. ${(rollDisplay.page % 9) + 1}` : 'Notes'}
              </span>
              {rollDisplay && (
                <span
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5 rounded-full shrink-0 border border-black/25"
                  style={{backgroundColor: rollDisplay.actorInk}}
                />
              )}
            </div>

            <div className="flex flex-col gap-1 md:gap-1.5 my-auto py-0.5">
              {rollDisplay && (
                <div
                  className="text-[10px] sm:text-xs md:text-[13px] [@media(max-height:450px)]:text-[9px] font-bold leading-none truncate"
                  style={{color: rollDisplay.actorInk}}>
                  {rollDisplay.actorName}
                </div>
              )}
              <div className="w-[88%] h-[2px] md:h-[2.5px] rounded-full bg-[#94A3B8]/40" />
              <div className="w-[72%] h-[2px] md:h-[2.5px] rounded-full bg-[#94A3B8]/35" />
              <div className="w-[80%] h-[2px] md:h-[2.5px] rounded-full bg-[#94A3B8]/30 [@media(max-height:450px)]:hidden" />
              <div className="w-[58%] h-[2px] md:h-[2.5px] rounded-full bg-[#94A3B8]/25 hidden sm:block [@media(max-height:450px)]:hidden" />
            </div>

            <div className="text-[8px] sm:text-[10px] md:text-[11px] [@media(max-height:450px)]:hidden font-bold text-[#64748B]/80 leading-none">
              {rollDisplay ? `p. ${Math.max(1, rollDisplay.page - 1)}` : ''}
            </div>
          </div>

          {/* ---- LAYER 1E: RIGHT PAGE ROLLED NUMBER & ANIMATED INK CIRCLE ---- */}
          <div className="absolute top-[10%] bottom-[18%] left-[52.5%] right-[11.5%] flex flex-col items-center justify-center p-0.5 sm:p-1 pointer-events-none overflow-hidden">
            {(isOpen || isClosing) && rollDisplay && (
              <div
                key={rollDisplay.nonce}
                className={`w-full h-full flex flex-col items-center justify-between py-0.5 sm:py-1 [@media(max-height:450px)]:py-0.5 ${
                  isClosing
                    ? 'pageshot-overlay-fade-out'
                    : 'pageshot-page-num-settle'
                }`}
                style={{willChange: 'opacity, transform'}}>
                {/* Full Rolled Page Number */}
                <div className="flex items-baseline justify-center gap-0.5 leading-none">
                  <span className="text-[11px] sm:text-[13px] md:text-sm [@media(max-height:450px)]:text-[9px] font-bold text-[#475569]">
                    p.
                  </span>
                  <span className="font-stamp text-base sm:text-xl md:text-[22px] [@media(max-height:450px)]:text-sm font-bold text-[#1E293B] tracking-tight leading-none">
                    {leadingDigits}
                  </span>
                  <span
                    className="font-stamp text-base sm:text-xl md:text-[22px] [@media(max-height:450px)]:text-sm font-bold tracking-tight leading-none"
                    style={{color: circleInk}}>
                    {finalDigit}
                  </span>
                </div>

                {/* Big Handwritten Last Digit with Animated Hand-Drawn Ink Circle */}
                <div className="relative flex items-center justify-center w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] md:w-[74px] md:h-[74px] [@media(min-width:640px)_and_(min-height:451px)_and_(max-height:650px)]:w-[60px] [@media(min-width:640px)_and_(min-height:451px)_and_(max-height:650px)]:h-[60px] [@media(max-height:450px)]:w-[40px] [@media(max-height:450px)]:h-[40px] my-auto shrink-0">
                  <svg
                    viewBox="0 0 64 64"
                    className="absolute inset-0 w-full h-full overflow-visible"
                    aria-hidden="true">
                    <path
                      d="M 35 7 C 51 6, 59 18, 57 34 C 55 49, 43 58, 28 57 C 13 56, 5 45, 7 30 C 9 15, 20 7, 38 10"
                      fill="none"
                      stroke={circleInk}
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={
                        isClosing ? '' : 'pageshot-ink-circle-draw'
                      }
                    />
                  </svg>
                  <span
                    className="font-stamp text-[30px] sm:text-[42px] md:text-[46px] [@media(min-width:640px)_and_(min-height:451px)_and_(max-height:650px)]:text-[36px] [@media(max-height:450px)]:text-[24px] font-bold leading-none select-none"
                    style={{color: '#1E293B'}}>
                    {finalDigit}
                  </span>
                </div>

                {/* Tiny Match / Miss Tag */}
                <span
                  className={`text-[9px] sm:text-[11px] md:text-xs [@media(max-height:450px)]:text-[8px] font-bold uppercase tracking-wide leading-none ${
                    rollDisplay.anyMatched
                      ? 'text-[#D85A30]'
                      : 'text-[#64748B]'
                  }`}>
                  {rollDisplay.anyMatched ? 'Draw!' : 'Miss'}
                </span>
              </div>
            )}
          </div>

          {/* ---- LAYER 2A: OPENING STAGGERED DUAL-SIDED CREAM PAPER LEAVES (0deg -> -180deg) ---- */}
          {isOpening && (
            <div
              key={`open-leaves-${flipNonce}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{transformStyle: 'preserve-3d'}}>
              {[0, 1, 2].map((leafIdx) => {
                const delayMs = 115 + leafIdx * 95;
                return (
                  <div
                    key={leafIdx}
                    className="pageshot-leaf-open absolute top-[7.5%] bottom-[14.5%] left-[50%] w-[38.5%]"
                    style={{
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                      animationDelay: `${delayMs}ms`,
                      willChange: 'transform, opacity',
                      zIndex: 20 - leafIdx,
                    }}>
                    {/* Front face of turning cream paper */}
                    <div
                      className="absolute inset-0 rounded-r-md border border-[#C5B38E]/85 overflow-hidden shadow-[-2px_2px_6px_rgba(30,20,10,0.16)]"
                      style={{
                        backfaceVisibility: 'hidden',
                        background:
                          'linear-gradient(90deg, #E8DBBC 0%, #FDF8EC 16%, #FAF3DF 88%, #E9DBB9 100%)',
                      }}>
                      <div className="w-full h-full flex flex-col justify-evenly px-2 py-2 opacity-40">
                        <div className="h-[1.5px] w-4/5 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-3/5 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-5/6 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-2/3 bg-[#94A3B8] rounded-full" />
                      </div>
                      {/* Moving fold shading overlay */}
                      <div
                        className="pageshot-leaf-shade-open-front absolute inset-0"
                        style={{animationDelay: `${delayMs}ms`}}
                      />
                    </div>

                    {/* Reverse face of turning cream paper (visible past -90deg) */}
                    <div
                      className="absolute inset-0 rounded-l-md border border-[#C5B38E]/85 overflow-hidden shadow-[2px_2px_6px_rgba(30,20,10,0.14)]"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        background:
                          'linear-gradient(270deg, #E6D8B7 0%, #FAF2DE 18%, #FDF8EC 88%, #EDE1C5 100%)',
                      }}>
                      <div className="w-full h-full flex flex-col justify-evenly px-2 py-2 opacity-35">
                        <div className="h-[1.5px] w-3/4 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-4/5 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-1/2 bg-[#94A3B8] rounded-full" />
                        <div className="h-[1.5px] w-2/3 bg-[#94A3B8] rounded-full" />
                      </div>
                      <div
                        className="pageshot-leaf-shade-open-back absolute inset-0"
                        style={{animationDelay: `${delayMs}ms`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ---- LAYER 2B: CLOSING TRAILING CREAM PAPER LEAF (-180deg -> 0deg) ---- */}
          {isClosing && (
            <div
              key={`close-leaf-${closeNonce}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{transformStyle: 'preserve-3d'}}>
              <div
                className="pageshot-leaf-close absolute top-[7.5%] bottom-[14.5%] left-[50%] w-[38.5%]"
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity',
                  zIndex: 20,
                }}>
                {/* Front face (visible as page settles back onto right side, -90deg -> 0deg) */}
                <div
                  className="absolute inset-0 rounded-r-md border border-[#C5B38E]/85 overflow-hidden shadow-[-2px_2px_6px_rgba(30,20,10,0.15)]"
                  style={{
                    backfaceVisibility: 'hidden',
                    background:
                      'linear-gradient(90deg, #E8DBBC 0%, #FDF8EC 16%, #FAF3DF 88%, #E9DBB9 100%)',
                  }}>
                  <div className="w-full h-full flex flex-col justify-evenly px-2 py-2 opacity-35">
                    <div className="h-[1.5px] w-4/5 bg-[#94A3B8] rounded-full" />
                    <div className="h-[1.5px] w-3/5 bg-[#94A3B8] rounded-full" />
                    <div className="h-[1.5px] w-5/6 bg-[#94A3B8] rounded-full" />
                    <div className="h-[1.5px] w-2/3 bg-[#94A3B8] rounded-full" />
                  </div>
                  <div className="pageshot-leaf-shade-close-front absolute inset-0" />
                </div>

                {/* Reverse face (visible as page lifts from left side, -180deg -> -90deg) */}
                <div
                  className="absolute inset-0 rounded-l-md border border-[#C5B38E]/85 overflow-hidden shadow-[2px_2px_6px_rgba(30,20,10,0.14)]"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    background:
                      'linear-gradient(270deg, #E6D8B7 0%, #FAF2DE 18%, #FDF8EC 88%, #EDE1C5 100%)',
                  }}>
                  <div className="w-full h-full flex flex-col justify-evenly px-2 py-2 opacity-35">
                    <div className="h-[1.5px] w-3/4 bg-[#94A3B8] rounded-full" />
                    <div className="h-[1.5px] w-4/5 bg-[#94A3B8] rounded-full" />
                    <div className="h-[1.5px] w-2/3 bg-[#94A3B8] rounded-full" />
                  </div>
                  <div className="pageshot-leaf-shade-close-back absolute inset-0" />
                </div>
              </div>
            </div>
          )}

          {/* ---- LAYER 3: PERSISTENT HINGED HARDCOVER (NEVER REMOUNTED) ---- */}
          <div
            className={`absolute pointer-events-none ${coverStateClass}`}
            style={{
              left: '50%',
              top: '2%',
              height: '96%',
              aspectRatio: `${closedAspect}`,
              transformStyle: 'preserve-3d',
              transformOrigin: 'left center',
              willChange: 'transform, opacity',
              zIndex: 26,
            }}>
            {/* Front Face: Royal-Navy Hardcover Textbook (closed_book_prop) */}
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{backfaceVisibility: 'hidden'}}>
              {hasClosedAsset ? (
                <img
                  src={ASSETS_MANIFEST.closed_book_prop}
                  alt="Closed hardcover school textbook"
                  draggable={false}
                  className={`w-full h-full object-contain transition-[filter] duration-200 ${
                    canHumanFlip && isClosed
                      ? 'drop-shadow-[0_6px_12px_rgba(216,90,48,0.34)] group-hover:drop-shadow-[0_10px_16px_rgba(216,90,48,0.46)]'
                      : 'drop-shadow-[0_5px_8px_rgba(30,20,10,0.34)]'
                  }`}
                />
              ) : (
                <div className="w-full h-full rounded-r-lg rounded-l-sm border-2 border-[#1E293B] bg-[#1E3A8A] flex items-center justify-center text-[#FBE98A] font-stamp text-lg font-bold shadow-md">
                  BOOK
                </div>
              )}
            </div>

            {/* Inner Cover Backface: clean navy binding + warm cream endpaper */}
            <div
              className="absolute inset-y-[3%] inset-x-[4%] rounded-l-md rounded-r-[3px] border-2 border-[#172554] bg-gradient-to-br from-[#1E3A8A] to-[#172554] p-1.5 shadow-inner"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}>
              <div
                className="w-full h-full rounded-sm border border-[#C9B791]"
                style={{
                  background:
                    'linear-gradient(270deg, #DFD0AE 0%, #F5ECD4 18%, #FAF3E0 100%)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Fixed-Height Handwritten Cue Underneath Book (zero layout jump) */}
      <div className="relative z-10 h-[22px] [@media(max-height:450px)]:h-[14px] flex items-center justify-center mt-0.5 [@media(max-height:450px)]:-mt-0.5">
        {isClosed && canHumanFlip ? (
          <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 [@media(max-height:450px)]:px-2 py-0.5 rounded-full bg-[#FFFDF5]/95 border border-[#D85A30] text-[10px] sm:text-xs [@media(max-height:450px)]:text-[9px] font-bold text-[#D85A30] shadow-sm leading-none whitespace-nowrap">
            <span>{showTouchControls ? 'Tap to open' : 'Click to open'}</span>
            {!showTouchControls && (
              <span className="hidden sm:inline text-[9px] px-1 py-0.5 rounded bg-[#2B2B2B] text-[#FDF8EC] leading-none">
                Space
              </span>
            )}
          </span>
        ) : isOpening ? (
          <span className="text-[10px] sm:text-xs [@media(max-height:450px)]:text-[9px] font-bold text-[#1E3A8A] leading-none whitespace-nowrap">
            Opening pages...
          </span>
        ) : isClosing ? (
          <span className="text-[10px] sm:text-xs [@media(max-height:450px)]:text-[9px] font-bold text-[#64748B] leading-none whitespace-nowrap">
            Closing book...
          </span>
        ) : isOpen && rollDisplay ? (
          <span className="text-[10px] sm:text-xs [@media(max-height:450px)]:text-[9px] font-bold text-[#475569] leading-none whitespace-nowrap">
            Page {rollDisplay.page} · Digit{' '}
            <b className="text-[#D85A30]">{rollDisplay.digit}</b>
          </span>
        ) : (
          <span className="text-[10px] sm:text-xs [@media(max-height:450px)]:text-[9px] font-bold text-[#64748B] leading-none whitespace-nowrap">
            Textbook
          </span>
        )}
      </div>
    </button>
  );
};
