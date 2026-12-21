import React, {useEffect, useRef, useState} from 'react';
import {pickRandomUniqueDigits} from '../gameLogic';
import {gameAudio} from '../utils/helper';

interface FourNumberPickerProps {
  digits: number[];
  inkHex: string;
  inkGradient?: string;
  inkSoftBg?: string;
  label?: string;
  note?: string;
  compact?: boolean;
  centered?: boolean;
  onChange: (nextDigits: number[]) => void;
}

const DIGITS_0_9 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const ShuffleDiceIcon: React.FC<{size?: number}> = ({size = 16}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0">
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="4"
      fill="#FFFDF5"
      stroke="currentColor"
      strokeWidth="2.4"
    />
    <circle cx="8.2" cy="8.2" r="1.7" fill="currentColor" />
    <circle cx="15.8" cy="8.2" r="1.7" fill="currentColor" />
    <circle cx="12" cy="12" r="1.7" fill="currentColor" />
    <circle cx="8.2" cy="15.8" r="1.7" fill="currentColor" />
    <circle cx="15.8" cy="15.8" r="1.7" fill="currentColor" />
  </svg>
);

/**
 * Reusable authentic notebook 4-Box Number Picker with 0–9 digit keypad,
 * automatic duplicate swapping (zero error alerts), slot owner badges, and Shuffle.
 */
export const FourNumberPicker: React.FC<FourNumberPickerProps> = ({
  digits,
  inkHex,
  inkGradient,
  inkSoftBg = '#EFF6FF',
  label = 'Your 4 Numbers',
  note,
  compact = false,
  centered = false,
  onChange,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [poppedSlots, setPoppedSlots] = useState<number[]>([]);
  const [swapHint, setSwapHint] = useState<string | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    };
  }, []);

  const flashSlots = (slots: number[], message?: string) => {
    setPoppedSlots(slots);
    if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setPoppedSlots([]), 260);

    if (message) {
      setSwapHint(message);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setSwapHint(null), 1600);
    }
  };

  const handleDigitTap = (digit: number) => {
    const safeDigits =
      digits.length === 4 ? [...digits] : pickRandomUniqueDigits(4);
    const ownerIdx = safeDigits.indexOf(digit);

    if (ownerIdx === selectedSlot) {
      gameAudio.playCrispClick();
      flashSlots([selectedSlot]);
      return;
    }

    if (ownerIdx !== -1) {
      // Automatic clean swap between selectedSlot and ownerIdx!
      const prevVal = safeDigits[selectedSlot];
      safeDigits[ownerIdx] = prevVal;
      safeDigits[selectedSlot] = digit;
      onChange(safeDigits);
      gameAudio.playHoverMicroTone();
      gameAudio.playCrispClick();
      flashSlots(
        [selectedSlot, ownerIdx],
        `Swapped #${selectedSlot + 1} ↔ #${ownerIdx + 1}`,
      );
      return;
    }

    // Place unassigned digit and smoothly advance to the next slot
    safeDigits[selectedSlot] = digit;
    onChange(safeDigits);
    gameAudio.playCrispClick();
    flashSlots([selectedSlot]);
    setSelectedSlot((prev) => (prev + 1) % 4);
  };

  const handleShuffle = () => {
    const next = pickRandomUniqueDigits(4);
    onChange(next);
    gameAudio.playHoverMicroTone();
    gameAudio.playCrispClick();
    flashSlots([0, 1, 2, 3], 'Shuffled fresh digits!');
  };

  const safeSlots = digits.length === 4 ? digits : [2, 5, 7, 9];

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Header Row: Label + Optional Note + Swap Status + Shuffle Button */}
      <div
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 ${
          centered ? 'justify-center text-center' : 'justify-between'
        }`}>
        <div
          className={`flex flex-wrap items-center gap-1.5 min-w-0 ${
            centered ? 'justify-center text-center' : ''
          }`}>
          <span
            className={`font-bold text-[#1E293B] leading-none ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}>
            {label}
          </span>
          {note && (
            <span className="px-1.5 py-0.5 rounded-md bg-[#FBE98A]/80 border border-[#B48A1E]/60 text-[10px] sm:text-[11px] font-bold text-[#3B2614] leading-none whitespace-nowrap">
              {note}
            </span>
          )}
          {swapHint ? (
            <span
              role="status"
              className="px-1.5 py-0.5 rounded-full bg-[#FFF7ED] border border-[#D85A30] text-[10px] sm:text-[11px] font-bold text-[#D85A30] leading-none whitespace-nowrap">
              {swapHint}
            </span>
          ) : (
            <span className="text-[10px] sm:text-[11px] font-bold text-[#64748B] leading-none">
              Tap slot, pick 0–9 (duplicates swap!)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          aria-label="Shuffle 4 unique random digits"
          className="shrink-0 min-h-[40px] sm:min-h-[42px] px-3 py-1 rounded-xl bg-[#FFFDF5] hover:bg-[#FBE98A] active:translate-y-0.5 text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all cursor-pointer">
          <ShuffleDiceIcon size={15} />
          <span>Shuffle</span>
        </button>
      </div>

      {/* 4 Large Authentic Notebook Digit Boxes */}
      <div
        role="group"
        aria-label="Four selected duel numbers"
        className={`w-full grid grid-cols-4 ${
          centered ? 'mx-auto max-w-[460px]' : ''
        } ${compact ? 'gap-2' : 'gap-2 sm:gap-3'}`}>
        {safeSlots.map((digit, slotIdx) => {
          const isSelected = selectedSlot === slotIdx;
          const isPopped = poppedSlots.includes(slotIdx);
          return (
            <button
              key={`slot-${slotIdx}`}
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setSelectedSlot(slotIdx);
              }}
              aria-pressed={isSelected}
              aria-label={`Slot ${slotIdx + 1}, digit ${digit}${isSelected ? ', selected' : ''}`}
              className={`relative w-full ${
                compact
                  ? 'min-h-[56px] sm:min-h-[62px] py-1.5'
                  : 'min-h-[58px] sm:min-h-[66px] py-1.5'
              } rounded-xl border-[3px] flex flex-col items-center justify-center transition-all cursor-pointer select-none ${
                isSelected
                  ? 'border-[#D85A30] -translate-y-0.5 shadow-[0_0_0_3px_rgba(216,90,48,0.28),3px_4px_0px_#231F20]'
                  : 'border-[#231F20] shadow-[2px_3px_0px_rgba(35,31,32,0.75)] hover:-translate-y-0.5 hover:border-[#1E293B]'
              } ${isPopped ? 'scale-105' : 'scale-100'}`}
              style={{
                backgroundColor: isSelected ? '#FFF8F2' : '#FFFDF5',
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 15px, rgba(207, 224, 242, 0.55) 15px, rgba(207, 224, 242, 0.55) 16px)',
              }}>
              {/* Mini Slot Label (#1–#4) */}
              <span
                className={`absolute top-1 left-1.5 text-[10px] sm:text-[11px] font-bold leading-none ${
                  isSelected ? 'text-[#D85A30]' : 'text-[#64748B]'
                }`}>
                #{slotIdx + 1}
              </span>

              {/* Active ink corner dot */}
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border border-[#231F20]/40"
                  style={{background: inkGradient ?? inkHex}}
                />
              )}

              {/* Big Bold Ink Digit */}
              <span
                className={`font-stamp font-bold leading-none mt-1 ${
                  compact
                    ? 'text-3xl sm:text-4xl'
                    : 'text-3xl sm:text-[42px]'
                }`}
                style={{
                  color: inkHex,
                  textShadow: '0 1px 0 rgba(255,255,255,0.65)',
                }}>
                {digit}
              </span>

              {/* Subtle bottom ink accent bar */}
              <span
                aria-hidden="true"
                className="w-7 sm:w-9 h-[3px] rounded-full mt-0.5"
                style={{
                  background: isSelected
                    ? '#D85A30'
                    : inkGradient ?? inkHex,
                  opacity: isSelected ? 1 : 0.65,
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Responsive Bold Digit Keypad (5x2 compact/mobile, single 10-key row on wide Main Menu) */}
      <div
        role="group"
        aria-label="Choose digit 0 through 9"
        className={`w-full grid gap-1.5 ${
          centered ? 'mx-auto max-w-[560px]' : ''
        } ${
          compact ? 'grid-cols-5 sm:grid-cols-10' : 'grid-cols-5 sm:grid-cols-10'
        }`}>
        {DIGITS_0_9.map((d) => {
          const ownerIdx = safeSlots.indexOf(d);
          const isOwned = ownerIdx !== -1;
          const isCurrentSlotValue = ownerIdx === selectedSlot;

          return (
            <button
              key={d}
              type="button"
              onClick={() => handleDigitTap(d)}
              aria-label={
                isCurrentSlotValue
                  ? `Digit ${d}, already in slot ${selectedSlot + 1}`
                  : isOwned
                    ? `Digit ${d}, in slot ${ownerIdx + 1}; tap to swap with slot ${selectedSlot + 1}`
                    : `Assign digit ${d} to slot ${selectedSlot + 1}`
              }
              className={`relative min-h-[46px] sm:min-h-[48px] rounded-xl border-2 font-bold text-lg sm:text-xl leading-none flex items-center justify-center transition-all cursor-pointer active:translate-y-0.5 select-none ${
                isCurrentSlotValue
                  ? 'bg-[#D85A30] text-white border-[#231F20] shadow-[2px_2px_0px_#231F20] ring-2 ring-[#D85A30]/35'
                  : isOwned
                    ? 'text-[#1E293B] border-[#231F20] shadow-[1.5px_2px_0px_#231F20] hover:bg-[#FBE98A]'
                    : 'bg-[#FFFDF5] text-[#1E293B] border-[#231F20]/55 shadow-[1px_2px_0px_rgba(35,31,32,0.22)] hover:bg-[#FEF9C3] hover:border-[#231F20]'
              }`}
              style={
                isOwned && !isCurrentSlotValue
                  ? {backgroundColor: inkSoftBg}
                  : undefined
              }>
              <span>{d}</span>
              {isOwned && (
                <span
                  aria-hidden="true"
                  className={`absolute -top-1.5 -right-1 px-1 py-[1px] rounded-full text-[9px] font-bold leading-none border ${
                    isCurrentSlotValue
                      ? 'bg-[#FBE98A] text-[#231F20] border-[#231F20]'
                      : 'bg-[#231F20] text-[#FBE98A] border-white'
                  }`}>
                  #{ownerIdx + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
