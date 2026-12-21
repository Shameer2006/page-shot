import {Volume2, VolumeX, X} from 'lucide-react';
import React, {useEffect, useRef} from 'react';
import {DEFAULT_EQUIPPED_EMOTES, STORAGE_KEYS} from '../constants';
import {
  EMOTE_CATALOG,
  EMOTE_CATALOG_MAP,
  EmoteUnlockSpec,
} from '../profile';
import {ActiveEmoteBubble, Difficulty, EmoteId} from '../types';
import {EmoteBubbleTriggerIcon, StickerEmojiSvg} from './StickerEmojiSvg';

export {EmoteBubbleTriggerIcon, StickerEmojiSvg};
export const EmoteDoodleSvg = StickerEmojiSvg;

export type EmoteMeta = EmoteUnlockSpec;

export const EMOTE_LIST: ReadonlyArray<EmoteMeta> = EMOTE_CATALOG;

export const EMOTE_MAP: Record<EmoteId, EmoteMeta> = EMOTE_CATALOG_MAP;

export function loadRivalEmotesMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.emoteMute) === 'true';
  } catch {
    return false;
  }
}

export function saveRivalEmotesMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.emoteMute, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function pickOne<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export interface CpuReplyContext {
  playerEmote: EmoteId;
  matchStatus: 'PLAYING' | 'VICTORY' | 'GAME_OVER';
  humanKills: number;
  rivalKills: number;
  recentlyWipedRivalBox: boolean;
  difficulty: Difficulty;
}

/**
 * Picks a context-aware CPU emote reply based on BOTH the player's emote
 * and the current match situation + CPU difficulty.
 */
export function pickCpuEmoteReply(ctx: CpuReplyContext): {
  emoteId: EmoteId;
  agitated: boolean;
} {
  const {
    playerEmote,
    matchStatus,
    humanKills,
    rivalKills,
    recentlyWipedRivalBox,
    difficulty,
  } = ctx;

  const isHeavyTease =
    playerEmote === 'clown' ||
    playerEmote === 'yawn' ||
    playerEmote === 'ez' ||
    playerEmote === 'crymore' ||
    playerEmote === 'crownflex' ||
    playerEmote === 'slowclap' ||
    playerEmote === 'bye' ||
    playerEmote === 'shrug';
  const isTaunt =
    isHeavyTease ||
    playerEmote === 'laugh' ||
    playerEmote === 'smug' ||
    playerEmote === 'shush';
  const playerLeadingOrWon =
    matchStatus === 'VICTORY' ||
    humanKills > rivalKills ||
    recentlyWipedRivalBox;
  const cpuLeadingOrWon =
    matchStatus === 'GAME_OVER' || rivalKills > humanKills;

  // Good sportsmanship reply
  if (playerEmote === 'gg') {
    if (
      matchStatus === 'GAME_OVER' &&
      difficulty === 'hard' &&
      Math.random() < 0.4
    ) {
      return {emoteId: pickOne<EmoteId>(['smug', 'ez', 'crownflex']), agitated: false};
    }
    return {emoteId: 'gg', agitated: false};
  }

  // Apology / nervous relief banter
  if (playerEmote === 'oops' || playerEmote === 'sweat') {
    if (playerLeadingOrWon && !cpuLeadingOrWon) {
      return {
        emoteId: pickOne<EmoteId>(['angry', 'shrug', 'cry']),
        agitated: true,
      };
    }
    if (cpuLeadingOrWon) {
      return {
        emoteId: pickOne<EmoteId>(['laugh', 'smug', 'slowclap']),
        agitated: false,
      };
    }
    return {
      emoteId: pickOne<EmoteId>(['sweat', 'gg', 'shrug']),
      agitated: false,
    };
  }

  // Player won or is leading / just erased a rival box -> strong irritated reaction!
  if (playerLeadingOrWon && !cpuLeadingOrWon) {
    if (isHeavyTease) {
      if (difficulty === 'easy') {
        return {
          emoteId: pickOne<EmoteId>(['cry', 'cry', 'angry', 'sweat']),
          agitated: true,
        };
      }
      if (difficulty === 'hard') {
        return {
          emoteId: pickOne<EmoteId>(['angry', 'angry', 'clown', 'shrug']),
          agitated: true,
        };
      }
      return {
        emoteId: pickOne<EmoteId>(['angry', 'cry', 'sweat']),
        agitated: true,
      };
    }
    if (isTaunt) {
      if (difficulty === 'easy') {
        return {
          emoteId: Math.random() < 0.65 ? 'cry' : 'angry',
          agitated: true,
        };
      }
      if (difficulty === 'hard') {
        return {
          emoteId: Math.random() < 0.72 ? 'angry' : 'cry',
          agitated: true,
        };
      }
      return {
        emoteId: pickOne<EmoteId>(['angry', 'cry']),
        agitated: true,
      };
    }
    // Player sent cry/angry while ahead
    return {
      emoteId:
        difficulty === 'hard'
          ? pickOne<EmoteId>(['shush', 'smug', 'shrug'])
          : pickOne<EmoteId>(['angry', 'shush']),
      agitated: false,
    };
  }

  // CPU won or is leading -> CPU fires back with smug/teasing counters!
  if (cpuLeadingOrWon) {
    if (isHeavyTease) {
      const counterPool: EmoteId[] =
        difficulty === 'hard'
          ? ['laugh', 'yawn', 'ez', 'shrug', 'crownflex', 'bye']
          : ['laugh', 'smug', 'shrug', 'yawn'];
      return {
        emoteId: pickOne<EmoteId>(counterPool),
        agitated: false,
      };
    }
    if (
      playerEmote === 'laugh' ||
      playerEmote === 'angry' ||
      playerEmote === 'cry'
    ) {
      return {
        emoteId: pickOne<EmoteId>(['smug', 'laugh', 'shush', 'slowclap']),
        agitated: false,
      };
    }
    return {
      emoteId: pickOne<EmoteId>(['laugh', 'smug', 'ez', 'bye']),
      agitated: false,
    };
  }

  // Tied match
  if (isHeavyTease) {
    if (difficulty === 'hard') {
      const pick = pickOne<EmoteId>(['shrug', 'yawn', 'slowclap', 'angry', 'clown']);
      return {emoteId: pick, agitated: pick === 'angry'};
    }
    if (difficulty === 'easy') {
      const pick = pickOne<EmoteId>(['cry', 'sweat', 'angry', 'shrug']);
      return {emoteId: pick, agitated: pick === 'angry' || pick === 'cry'};
    }
    const pick = pickOne<EmoteId>(['angry', 'shrug', 'laugh', 'slowclap']);
    return {emoteId: pick, agitated: pick === 'angry'};
  }

  if (isTaunt) {
    if (difficulty === 'hard') {
      return {
        emoteId: pickOne<EmoteId>(['smug', 'shush', 'shrug', 'angry']),
        agitated: false,
      };
    }
    if (difficulty === 'easy') {
      const pick = pickOne<EmoteId>(['cry', 'angry', 'shush']);
      return {emoteId: pick, agitated: pick === 'angry' || pick === 'cry'};
    }
    const pick = pickOne<EmoteId>(['angry', 'shush', 'smug']);
    return {emoteId: pick, agitated: pick === 'angry'};
  }

  // Tied & player sent cry or angry
  if (difficulty === 'hard') {
    return {emoteId: pickOne<EmoteId>(['laugh', 'smug', 'shrug']), agitated: false};
  }
  if (difficulty === 'easy') {
    return {emoteId: pickOne<EmoteId>(['gg', 'shush', 'oops']), agitated: false};
  }
  return {emoteId: pickOne<EmoteId>(['smug', 'shush', 'shrug']), agitated: false};
}

/**
 * Tactile Hand-Inked Emote Trigger Button with miniature comic-bubble sticker smiley
 * and smooth radial cooldown ring + sweep.
 */
export const EmoteTriggerButton: React.FC<{
  isOpen: boolean;
  cooldownProgress: number; // 0 = ready, 1..0 = cooling down
  showKeyHint: boolean;
  compact?: boolean;
  hideLabelOnNarrow?: boolean;
  label?: string;
  className?: string;
  onClick: () => void;
}> = ({
  isOpen,
  cooldownProgress,
  showKeyHint,
  compact = false,
  hideLabelOnNarrow = false,
  label = 'Emotes',
  className = '',
  onClick,
}) => {
  const clamped = Math.max(0, Math.min(1, cooldownProgress));
  const isCooling = clamped > 0.01;
  const ringR = 14;
  const ringCirc = 2 * Math.PI * ringR;
  const dashOffset = ringCirc * (1 - clamped);
  const sweepDeg = Math.round(clamped * 360);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Quick Emotes"
      aria-expanded={isOpen}
      className={`group relative min-h-[44px] min-w-[44px] ${
        compact ? 'px-1.5 py-1' : 'px-2 sm:px-3 py-1.5'
      } rounded-xl border-2 border-[#231F20] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all select-none ${
        isOpen
          ? 'bg-[#FBE98A] text-[#231F20] shadow-[1px_1px_0px_#231F20] translate-y-0.5'
          : 'bg-[#FFFDF5] text-[#231F20] shadow-[2.5px_2.5px_0px_#231F20] hover:bg-[#FEF3C7] hover:-translate-y-0.5 active:translate-y-0.5'
      } ${className}`}>
      <span className="relative inline-flex items-center justify-center w-8 h-8 shrink-0">
        <span className="transition-transform duration-150 group-hover:scale-110 group-active:scale-95 inline-flex">
          <EmoteBubbleTriggerIcon size={26} />
        </span>

        {/* Smooth radial cooldown sweep + crisp progress ring */}
        {isCooling && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `conic-gradient(rgba(216, 90, 48, 0.28) ${sweepDeg}deg, transparent ${sweepDeg}deg)`,
              }}
            />
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              className="absolute inset-0 -rotate-90 pointer-events-none"
              aria-hidden="true">
              <circle
                cx="16"
                cy="16"
                r={ringR}
                fill="none"
                stroke="rgba(35,31,32,0.16)"
                strokeWidth="2.5"
              />
              <circle
                cx="16"
                cy="16"
                r={ringR}
                fill="none"
                stroke="#D85A30"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={dashOffset}
              />
            </svg>
          </>
        )}
      </span>

      {!compact && (
        <span
          className={`leading-tight whitespace-nowrap tracking-wide ${
            hideLabelOnNarrow ? 'max-[539px]:hidden' : ''
          }`}>
          {label}
        </span>
      )}
      {!compact && showKeyHint && (
        <span
          className={`hidden sm:inline [@media(max-height:450px)]:hidden text-[10px] opacity-70 ${
            hideLabelOnNarrow ? 'max-[539px]:hidden' : ''
          }`}>
          (E)
        </span>
      )}
    </button>
  );
};

/**
 * Charming Notebook Sticker Sheet Quick Emote Tray (3x2 die-cut sticker grid + tilted header strip + Rival Mute toggle).
 */
export const QuickEmoteTray: React.FC<{
  isOpen: boolean;
  equippedEmotes?: ReadonlyArray<EmoteId>;
  cooldownProgress: number; // 0 = ready, >0 = cooling down
  rivalEmotesMuted: boolean;
  onSelectEmote: (emoteId: EmoteId) => void;
  onToggleMuteRivals: () => void;
  onClose: () => void;
  positionClassName?: string;
}> = ({
  isOpen,
  equippedEmotes = DEFAULT_EQUIPPED_EMOTES,
  cooldownProgress,
  rivalEmotesMuted,
  onSelectEmote,
  onToggleMuteRivals,
  onClose,
  positionClassName = 'bottom-14 right-2',
}) => {
  const trayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (trayRef.current?.contains(target)) return;
      // Let the trigger button handle its own toggle without double-firing
      if (target.closest('[aria-label="Open Quick Emotes"]')) return;
      onClose();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => window.removeEventListener('pointerdown', onPointerDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isCooling = cooldownProgress > 0.01;

  return (
    <div
      ref={trayRef}
      role="region"
      aria-label="Quick Emote Sticker Sheet"
      className={`absolute ${positionClassName} z-50 w-[294px] max-w-[calc(100vw-20px)] bg-[#FDF7E6] border-[2.5px] border-[#231F20] rounded-2xl shadow-[5px_6px_0px_#231F20] p-2.5 [@media(max-height:450px)]:p-1.5 pageshot-tray-pop pointer-events-auto`}
      style={{
        backgroundImage:
          'radial-gradient(rgba(148, 163, 184, 0.36) 1.1px, transparent 1.1px), repeating-linear-gradient(to bottom, transparent 0px, transparent 21px, rgba(207, 224, 242, 0.45) 21px, rgba(207, 224, 242, 0.45) 22px)',
        backgroundSize: '14px 14px, 100% 22px',
      }}>
      {/* Playful Tilted Sticker-Sheet Header Strip + Rival Mute Toggle + Close */}
      <div className="flex items-center justify-between gap-1.5 pb-2 [@media(max-height:450px)]:pb-1 mb-2 [@media(max-height:450px)]:mb-1 border-b-2 border-dashed border-[#231F20]/20">
        <div
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FBE98A] border-[1.5px] border-[#231F20] shadow-[1.5px_1.5px_0px_#231F20] -rotate-1 shrink-0">
          <span className="font-stamp text-sm sm:text-base font-bold text-[#231F20] leading-none tracking-wide">
            Sticker Sheet
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleMuteRivals}
            aria-pressed={rivalEmotesMuted}
            title={
              rivalEmotesMuted
                ? 'Unmute CPU rival emotes'
                : 'Mute CPU rival emotes'
            }
            className={`inline-flex items-center gap-1 px-2 py-0.5 min-h-[28px] rounded-lg border-[1.5px] text-[10px] font-bold transition-colors ${
              rivalEmotesMuted
                ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C] shadow-[1px_1px_0px_#B91C1C]'
                : 'bg-[#FFFDF6] text-[#231F20] border-[#231F20]/60 hover:bg-[#FEF3C7]'
            }`}>
            {rivalEmotesMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
            <span>{rivalEmotesMuted ? 'Rivals Muted' : 'Mute Rivals'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Emote Tray"
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg border border-transparent hover:border-[#231F20]/30 hover:bg-black/5 text-[#231F20] transition-colors">
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Smooth Cooldown Recharge Bar */}
      {isCooling && (
        <div className="w-full h-1.5 rounded-full bg-[#231F20]/10 overflow-hidden mb-1.5 border border-[#231F20]/15">
          <div
            className="h-full bg-[#D85A30] rounded-full transition-[width] duration-75"
            style={{width: `${Math.round(cooldownProgress * 100)}%`}}
          />
        </div>
      )}

      {/* 3x2 Tactile Die-Cut Sticker Grid — strictly the player's 6 equipped stickers */}
      <div className="grid grid-cols-3 gap-2 [@media(max-height:450px)]:gap-1.5">
        {equippedEmotes.slice(0, 6).map((emoteId) => {
          const em = EMOTE_MAP[emoteId];
          if (!em) return null;
          return (
            <button
              key={em.id}
              type="button"
              disabled={isCooling}
              aria-label={em.ariaLabel}
              onClick={() => onSelectEmote(em.id)}
              className={`group relative min-h-[70px] [@media(max-height:450px)]:min-h-[54px] min-w-[44px] px-1 py-1.5 [@media(max-height:450px)]:py-1 rounded-xl border-2 border-[#231F20] flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                isCooling
                  ? 'opacity-55 cursor-not-allowed bg-[#F1F5F9]'
                  : 'bg-[#FFFDF8] hover:-translate-y-1 hover:scale-[1.04] hover:-rotate-1 active:scale-95 active:translate-y-0.5 shadow-[2.5px_3px_0px_#231F20] hover:shadow-[3.5px_4.5px_0px_#231F20] cursor-pointer'
              }`}
              style={{
                backgroundColor: isCooling ? undefined : em.accentBg,
              }}>
              <span className="inline-flex items-center justify-center transition-transform duration-150 group-hover:scale-110">
                <StickerEmojiSvg
                  emoteId={em.id}
                  size={40}
                  animate={!isCooling}
                  className="[@media(max-height:450px)]:w-8 [@media(max-height:450px)]:h-8"
                />
              </span>
              <span className="px-1.5 py-[1px] rounded-full bg-white/90 border border-[#231F20]/20 text-[11px] [@media(max-height:450px)]:text-[10px] leading-tight font-bold text-[#231F20] whitespace-nowrap">
                {em.caption}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Floating Comic-Book Speech Bubble featuring a large centerpiece animated sticker emoji,
 * vibrant ink-colored accent border, crisp curved comic tail, and compact sender + caption pills.
 */
export const EmoteSpeechBubble: React.FC<{
  bubble: ActiveEmoteBubble;
  tailPosition: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  className?: string;
}> = ({bubble, tailPosition, className = ''}) => {
  const meta = EMOTE_MAP[bubble.emoteId];

  const isTopTail = tailPosition === 'top-left' || tailPosition === 'top-right';
  const isRightTail =
    tailPosition === 'bottom-right' || tailPosition === 'top-right';

  return (
    <div
      key={bubble.id}
      className={`pointer-events-none select-none pageshot-bubble-lifecycle max-w-[calc(100%-20px)] ${className}`}
      style={{
        animationDuration: `${bubble.durationMs}ms`,
      }}>
      <div
        className={`relative flex items-center gap-2 sm:gap-2.5 pl-2 pr-3 sm:pl-2.5 sm:pr-3.5 py-1.5 sm:py-2 rounded-[20px] bg-[#FFFDF7] shadow-[4px_5px_0px_rgba(35,31,32,0.38)] ${
          bubble.agitated ? 'pageshot-bubble-agitated' : ''
        }`}
        style={{
          border: `3px solid ${bubble.senderInk}`,
          backgroundImage:
            'radial-gradient(rgba(35,31,32,0.06) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}>
        {/* Vibrant circular sticker spotlight behind centerpiece emoji */}
        <div
          className="relative rounded-full p-1 flex items-center justify-center shrink-0 border-2 shadow-inner"
          style={{
            backgroundColor: meta.accentBg,
            borderColor: `${meta.accentRing}66`,
          }}>
          <StickerEmojiSvg
            emoteId={bubble.emoteId}
            size={48}
            animate
            className="w-11 h-11 sm:w-[52px] sm:h-[52px] [@media(max-height:450px)]:w-9 [@media(max-height:450px)]:h-9"
          />
        </div>

        {/* Compact sender tag pill + bold handwritten caption */}
        <div className="flex flex-col items-start gap-0.5 min-w-0">
          <span
            className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-full text-[10px] sm:text-[11px] font-bold leading-tight bg-white/95 border max-w-[96px]"
            style={{
              color: bubble.senderInk,
              borderColor: `${bubble.senderInk}55`,
            }}>
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{backgroundColor: bubble.senderInk}}
            />
            <span className="truncate">{bubble.senderName}</span>
          </span>

          <span
            className="font-stamp text-lg sm:text-xl [@media(max-height:450px)]:text-base font-bold text-[#231F20] whitespace-nowrap leading-none px-1.5 py-0.5 rounded-lg"
            style={{
              backgroundColor: `${meta.accentBg}CC`,
            }}>
            {meta.caption}
          </span>
        </div>

        {/* Crisp Curved Comic-Book Speech Bubble Tail */}
        <svg
          width="20"
          height="14"
          viewBox="0 0 20 14"
          fill="none"
          aria-hidden="true"
          className={`absolute pointer-events-none drop-shadow-[1px_2px_0px_rgba(35,31,32,0.22)] ${
            isTopTail ? '-top-[12px] rotate-180' : '-bottom-[12px]'
          } ${isRightTail ? 'right-5 -scale-x-100' : 'left-5'}`}>
          <path d="M2 0 C5 5, 6 9, 4 13 C9 11, 14 6, 17 0 Z" fill="#FFFDF7" />
          <path
            d="M2.5 0.5 C5.2 5.2, 6.0 9.0, 4.2 12.6 C9.0 10.6, 13.8 5.8, 16.8 0.5"
            stroke={bubble.senderInk}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
