import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  LogOut,
  PenTool,
  RotateCw,
  Timer,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {getConfig} from '../constants';
import {
  applyRolledDigit,
  rollTextbookPage,
} from '../gameLogic';
import {
  leave as netLeave,
  RECONNECT_WAIT_MS,
  sanitizeDisplayName,
  send as netSend,
  TURN_HINT,
} from '../net';
import {
  ActiveEmoteBubble,
  Competitor,
  EmoteId,
  HeadVariant,
  HouseRules,
  NetConnectionStatus,
  OnlineMatchSnapshot,
  OnlineRole,
  PendingStylePick,
  RollLogEntry,
} from '../types';
import {gameAudio} from '../utils/helper';
import {DoodleBoxCard} from './DoodleBoxCard';
import {
  EmoteSpeechBubble,
  EmoteTriggerButton,
  loadRivalEmotesMuted,
  QuickEmoteTray,
  saveRivalEmotesMuted,
} from './EmoteSystem';
import {
  BookVisualState,
  InteractiveTextbook,
} from './InteractiveTextbook';
import {StylePickerModal} from './StylePickerModal';

const TURN_TIMER_SECONDS = 30;

interface OnlineMatchOverlayProps {
  role: OnlineRole;
  roomCode: string;
  netStatus: NetConnectionStatus;
  netError?: string;
  netHint?: string;
  hostRules: HouseRules;
  snapshot: OnlineMatchSnapshot;
  paperStyleClass: string;
  hasClosedBookAsset: boolean;
  hasOpenBookAsset: boolean;
  unlockedHeadVariants: HeadVariant[];
  equippedEmotes: EmoteId[];
  myBubble: ActiveEmoteBubble | null;
  oppBubble: ActiveEmoteBubble | null;
  onSendEmote: (emoteId: EmoteId) => void;
  remotePaused: boolean;
  localPaused: boolean;
  myRematchAccepted: boolean;
  oppRematchAccepted: boolean;
  onHostApplySnapshot: (next: OnlineMatchSnapshot) => void;
  onRequestRematch: () => void;
  onLeave: () => void;
}

export const OnlineMatchOverlay: React.FC<OnlineMatchOverlayProps> = ({
  role,
  roomCode,
  netStatus,
  netError,
  netHint,
  hostRules,
  snapshot,
  paperStyleClass,
  hasClosedBookAsset,
  hasOpenBookAsset,
  unlockedHeadVariants,
  equippedEmotes,
  myBubble,
  oppBubble,
  onSendEmote,
  remotePaused,
  myRematchAccepted,
  oppRematchAccepted,
  onRequestRematch,
  onLeave,
}) => {
  const myIdx = role === 'host' ? 0 : 1;
  const oppIdx = myIdx === 0 ? 1 : 0;
  const isMyTurn =
    snapshot.status === 'PLAYING' && snapshot.turn === myIdx;

  const me = snapshot.competitors[myIdx];
  const opp = snapshot.competitors[oppIdx];

  const [selectedShooterBox, setSelectedShooterBox] = useState<number | null>(
    null,
  );
  const [bookState, setBookState] = useState<BookVisualState>('closed');
  const [flipNonce, setFlipNonce] = useState(0);
  const [closeNonce, setCloseNonce] = useState(0);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [disconnectCountdown, setDisconnectCountdown] = useState<number>(
    Math.ceil(RECONNECT_WAIT_MS / 1000),
  );
  const [isEmoteTrayOpen, setIsEmoteTrayOpen] = useState(false);
  const [emoteCooldown, setEmoteCooldown] = useState(0);
  const [rivalMuted, setRivalMuted] = useState(() => loadRivalEmotesMuted());
  const [isLogOpen, setIsLogOpen] = useState(false);

  const lastFlipNonceRef = useRef<number>(0);
  const cooldownTimerRef = useRef<number | null>(null);
  const noopRegisterBoxEl = useCallback(() => {}, []);

  // Animate book flip: opening -> open (show page) -> closing -> closed
  useEffect(() => {
    const action = snapshot.lastAction;
    if (!action || action.kind !== 'flip') return;
    if (snapshot.nonce === lastFlipNonceRef.current) return;
    lastFlipNonceRef.current = snapshot.nonce;

    setFlipNonce((n) => n + 1);
    setBookState('opening');
    gameAudio.playPageFlip('next');
    const tOpen = window.setTimeout(() => {
      setBookState('open');
    }, 520);
    const tClose = window.setTimeout(() => {
      setCloseNonce((n) => n + 1);
      setBookState('closing');
    }, 2100);
    const tClosed = window.setTimeout(() => {
      setBookState('closed');
    }, 2620);
    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tClose);
      window.clearTimeout(tClosed);
    };
  }, [snapshot.lastAction, snapshot.nonce]);

  // Reset shooter box selection when turn changes or match ends
  useEffect(() => {
    setSelectedShooterBox(null);
  }, [snapshot.turn, snapshot.status]);

  // Live 30s turn timer countdown display
  useEffect(() => {
    if (
      snapshot.status !== 'PLAYING' ||
      !hostRules.turnTimerEnabled ||
      !snapshot.turnDeadlineMs
    ) {
      setRemainingSec(null);
      return;
    }
    const tick = () => {
      const left = Math.max(
        0,
        Math.ceil((snapshot.turnDeadlineMs! - Date.now()) / 1000),
      );
      setRemainingSec(left);
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [snapshot.status, snapshot.turnDeadlineMs, hostRules.turnTimerEnabled]);

  // Disconnect 20s countdown banner
  useEffect(() => {
    if (netStatus !== 'reconnecting' && netStatus !== 'lost') {
      setDisconnectCountdown(Math.ceil(RECONNECT_WAIT_MS / 1000));
      return;
    }
    if (netStatus === 'lost') {
      setDisconnectCountdown(0);
      return;
    }
    const id = window.setInterval(() => {
      setDisconnectCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [netStatus]);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        window.clearInterval(cooldownTimerRef.current);
      }
    };
  }, []);

  const myArmedBoxes = useMemo(
    () => (me ? me.boxes.filter((b) => b.stage >= 6) : []),
    [me],
  );

  const isMyStylePick =
    snapshot.status === 'PLAYING' &&
    Boolean(snapshot.pendingStylePick) &&
    snapshot.pendingStylePick?.actorIdx === myIdx;

  // IMPORTANT: Do NOT block Flip/Shoot on remotePaused so two-tab testing works smoothly!
  // Tab visibility only pauses the optional 30s timer and shows a non-blocking pill.
  const canFlip =
    isMyTurn &&
    !snapshot.pendingStylePick &&
    bookState !== 'opening' &&
    netStatus === 'connected';

  const canShoot =
    isMyTurn &&
    !snapshot.pendingStylePick &&
    myArmedBoxes.length > 0 &&
    netStatus === 'connected';

  const handleFlipAction = useCallback(() => {
    if (!canFlip) return;
    gameAudio.playCrispClick();
    if (role === 'guest') {
      netSend({v: 1, type: 'intent', intentType: 'flip'});
      return;
    }
    window.dispatchEvent(
      new CustomEvent('pageshot-online-host-intent', {
        detail: {intentType: 'flip'},
      }),
    );
  }, [canFlip, role]);

  const handlePickStyle = useCallback(
    (variant: HeadVariant) => {
      if (!snapshot.pendingStylePick || !isMyStylePick) return;
      gameAudio.playConfirmSelect();
      if (role === 'guest') {
        netSend({
          v: 1,
          type: 'intent',
          intentType: 'style',
          sourceBox: snapshot.pendingStylePick.boxIndex,
          variant,
        });
        return;
      }
      window.dispatchEvent(
        new CustomEvent('pageshot-online-host-intent', {
          detail: {
            intentType: 'style',
            sourceBox: snapshot.pendingStylePick.boxIndex,
            variant,
          },
        }),
      );
    },
    [isMyStylePick, role, snapshot.pendingStylePick],
  );

  const handleShootTarget = useCallback(
    (targetBoxIdx: number) => {
      if (!canShoot) return;
      const sourceBox =
        selectedShooterBox !== null
          ? selectedShooterBox
          : (myArmedBoxes[0]?.index ?? null);
      if (sourceBox === null) return;
      gameAudio.playCrispClick();
      if (role === 'guest') {
        netSend({
          v: 1,
          type: 'intent',
          intentType: 'shoot',
          sourceBox,
          targetBox: targetBoxIdx,
        });
      } else {
        window.dispatchEvent(
          new CustomEvent('pageshot-online-host-intent', {
            detail: {
              intentType: 'shoot',
              sourceBox,
              targetBox: targetBoxIdx,
            },
          }),
        );
      }
      setSelectedShooterBox(null);
    },
    [canShoot, myArmedBoxes, role, selectedShooterBox],
  );

  const handleSelectEmote = useCallback(
    (emoteId: EmoteId) => {
      if (emoteCooldown > 0.01) return;
      gameAudio.playCrispClick();
      onSendEmote(emoteId);
      setIsEmoteTrayOpen(false);
      setEmoteCooldown(1);
      const started = Date.now();
      const duration = 2200;
      if (cooldownTimerRef.current) {
        window.clearInterval(cooldownTimerRef.current);
      }
      cooldownTimerRef.current = window.setInterval(() => {
        const left = 1 - (Date.now() - started) / duration;
        if (left <= 0) {
          setEmoteCooldown(0);
          if (cooldownTimerRef.current) {
            window.clearInterval(cooldownTimerRef.current);
            cooldownTimerRef.current = null;
          }
        } else {
          setEmoteCooldown(left);
        }
      }, 60);
    },
    [emoteCooldown, onSendEmote],
  );

  // Keyboard shortcuts matching single-player: Space/Enter flip, S shoot, E emotes, 1-4 select box
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (snapshot.status !== 'PLAYING' || isMyStylePick) return;
      const key = e.key.toLowerCase();
      if (e.code === 'Space' || e.code === 'Enter') {
        if (canFlip) {
          e.preventDefault();
          handleFlipAction();
        }
      } else if (key === 's' && canShoot) {
        e.preventDefault();
        setSelectedShooterBox((prev) =>
          prev === null ? (myArmedBoxes[0]?.index ?? null) : null,
        );
      } else if (key === 'e') {
        e.preventDefault();
        setIsEmoteTrayOpen((prev) => !prev);
      } else if (['1', '2', '3', '4'].includes(key) && canShoot) {
        const idx = Number(key) - 1;
        if (me && me.boxes[idx]?.stage >= 6) {
          setSelectedShooterBox(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    snapshot.status,
    isMyStylePick,
    canFlip,
    canShoot,
    handleFlipAction,
    myArmedBoxes,
    me,
  ]);

  if (!me || !opp) return null;

  const winnerComp =
    snapshot.winnerIdx !== null
      ? snapshot.competitors[snapshot.winnerIdx]
      : null;
  const didIWin = snapshot.winnerIdx === myIdx;
  const pendingPickModal: PendingStylePick | null =
    isMyStylePick && snapshot.pendingStylePick
      ? {
          boxIndex: snapshot.pendingStylePick.boxIndex,
          digit: snapshot.pendingStylePick.digit,
          targetStage: snapshot.pendingStylePick.targetStage,
          partKey: snapshot.pendingStylePick.partKey,
          actorIdx: snapshot.pendingStylePick.actorIdx,
          page: snapshot.pendingStylePick.page,
          rollNonce: snapshot.pendingStylePick.rollNonce,
          existingStyles: snapshot.pendingStylePick.existingStyles,
          otherMatchedSummaries: [],
          otherNewlyArmedIds: [],
          otherMatchedCompIds: [],
          deferredCpuStylePicks: [],
        }
      : null;

  const latestLog = snapshot.log[0];
  const isTouchLike =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;

  const stickyTitle =
    snapshot.lastPage !== null && snapshot.lastDigit !== null
      ? `Page ${snapshot.lastPage} (${snapshot.lastDigit})`
      : isMyTurn
        ? 'Duel Ready!'
        : `${sanitizeDisplayName(opp.name, 16)}'s Turn`;

  const stickySubtitle = remotePaused
    ? `${sanitizeDisplayName(opp.name, 16)} switched tabs`
    : latestLog
      ? latestLog.summary
      : isMyTurn
        ? 'Your turn! Flip the book to sketch.'
        : `Waiting for ${sanitizeDisplayName(opp.name, 16)}...`;

  return (
    // Transparent outer wrapper so the REAL DeskBackdrop (ruler, pencil, crayons, eraser) stays visible!
    <div className="fixed inset-0 z-[65] flex flex-col bg-transparent overflow-hidden font-notebook text-[#1E293B]">
      {/* TOP BAR: Connection status, Score Pills, Turn Timer, Room Code, Leave */}
      <header className="relative z-20 w-full flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 shrink-0 bg-[#3B2614]/85 backdrop-blur-[2px] border-b-2 border-[#2B2B2B]/60 text-[#FDF8EC]">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
              netStatus === 'connected'
                ? 'bg-[#DCFCE7] text-[#166534] border-[#16A34A]'
                : netStatus === 'reconnecting'
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]'
                  : 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]'
            }`}>
            {netStatus === 'connected' ? (
              <Wifi size={12} />
            ) : (
              <WifiOff size={12} />
            )}
            <span>
              {netStatus === 'connected'
                ? 'Connected'
                : netStatus === 'reconnecting'
                  ? 'Reconnecting'
                  : 'Lost'}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${
              snapshot.turn === myIdx && snapshot.status === 'PLAYING'
                ? 'bg-[#FBE98A] text-[#1E293B] border-[#2B2B2B]'
                : 'bg-[#FDF8EC]/90 text-[#1E293B] border-[#2B2B2B]/40'
            }`}>
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/30"
              style={{backgroundColor: me.inkHex}}
            />
            <span className="truncate max-w-[90px]">
              {sanitizeDisplayName(me.name, 16)}
            </span>
            <span className="text-[#D85A30]">
              {me.kills}/{hostRules.killsToWin}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${
              snapshot.turn === oppIdx && snapshot.status === 'PLAYING'
                ? 'bg-[#FBE98A] text-[#1E293B] border-[#2B2B2B]'
                : 'bg-[#FDF8EC]/90 text-[#1E293B] border-[#2B2B2B]/40'
            }`}>
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/30"
              style={{backgroundColor: opp.inkHex}}
            />
            <span className="truncate max-w-[90px]">
              {sanitizeDisplayName(opp.name, 16)}
            </span>
            <span className="text-[#D85A30]">
              {opp.kills}/{hostRules.killsToWin}
            </span>
          </span>

          {hostRules.turnTimerEnabled && remainingSec !== null && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${
                remainingSec <= 8
                  ? 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626] animate-pulse'
                  : 'bg-[#E0F2FE] text-[#075985] border-[#0284C7]'
              }`}>
              <Timer size={12} />
              <span>0:{String(remainingSec).padStart(2, '0')}</span>
            </span>
          )}

          {remotePaused && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]">
              Paused
            </span>
          )}

          <span className="hidden sm:inline-block text-[11px] font-mono opacity-80 px-1">
            Room {roomCode}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            gameAudio.playCrispClick();
            netLeave();
            onLeave();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FDF8EC] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] hover:bg-[#FEE2E2] text-xs font-bold cursor-pointer">
          <LogOut size={13} />
          <span>Leave</span>
        </button>
      </header>

      {/* MAIN PLAYFIELD — identical framing to single-player notebook sheet */}
      <main className="relative z-10 flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden pageshot-playfield-main">
        <div className="relative w-full max-w-[820px] h-full max-h-[680px]">
          {/* Left Metallic Spiral Binding Rings matching single-player */}
          <div
            className="pointer-events-none select-none hidden min-[460px]:flex [@media(max-height:450px)]:hidden absolute -left-[11px] inset-y-6 w-[22px] flex-col justify-evenly z-20"
            aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((ring) => (
              <div
                key={ring}
                className="relative w-[22px] h-[12px] rounded-full bg-[#33383C] shadow-[0_2px_3px_rgba(30,20,10,0.3)] shrink-0">
                <span className="absolute top-[1.5px] left-[3px] right-[3px] h-[2px] rounded-full bg-[#6D767C]" />
              </div>
            ))}
          </div>

          <div
            className={`relative w-full h-full ${paperStyleClass} pageshot-notebook-sheet pl-5 min-[460px]:pl-11 pr-3 sm:pr-5 py-3 sm:py-4 flex flex-col justify-between gap-2 overflow-hidden`}>
            {/* Subtle Punched Paper Holes */}
            <div
              className="pointer-events-none select-none hidden min-[460px]:flex [@media(max-height:450px)]:hidden absolute left-3 inset-y-6 flex-col justify-evenly"
              aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((hole) => (
                <span
                  key={hole}
                  className="w-2.5 h-2.5 rounded-full bg-[#D7C4A3]/70 border border-[#9E8B6E]/40"
                />
              ))}
            </div>

            {/* Opponent Emote Speech Bubble */}
            {oppBubble && !rivalMuted && (
              <div className="absolute top-12 right-3 sm:right-6 z-40 pointer-events-none">
                <EmoteSpeechBubble
                  bubble={oppBubble}
                  tailPosition="top-right"
                />
              </div>
            )}

            {/* Player Emote Speech Bubble */}
            {myBubble && (
              <div className="absolute bottom-14 right-3 sm:right-6 z-40 pointer-events-none">
                <EmoteSpeechBubble
                  bubble={myBubble}
                  tailPosition="bottom-right"
                />
              </div>
            )}

            {/* 1. OPPONENT'S 4 BOXES */}
            <section className="flex flex-col gap-1 shrink-0">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/30"
                    style={{backgroundColor: opp.inkHex}}
                  />
                  <span>{sanitizeDisplayName(opp.name, 16)}</span>
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    (ONLINE FRIEND)
                  </span>
                </span>
                {selectedShooterBox !== null && canShoot && (
                  <span className="text-[#DC2626] animate-pulse">
                    Tap a rival box to erase!
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {opp.boxes.map((box) => (
                  <DoodleBoxCard
                    key={`opp-${box.index}`}
                    competitor={opp}
                    box={box}
                    rules={hostRules}
                    isSelectedShooter={false}
                    isValidTarget={canShoot && selectedShooterBox !== null}
                    canSelectAsShooter={false}
                    isRolledMatch={
                      snapshot.lastDigit !== null &&
                      box.digit === snapshot.lastDigit &&
                      snapshot.lastAction?.kind === 'flip'
                    }
                    showKeyHint={false}
                    registerBoxEl={noopRegisterBoxEl}
                    onClick={() => {
                      if (canShoot && selectedShooterBox !== null) {
                        handleShootTarget(box.index);
                      }
                    }}
                  />
                ))}
              </div>
            </section>

            {/* 2. CENTER ROW: Book (left) · Sticky Note (middle) · Action Stack (right) */}
            <section className="flex-1 min-h-0 flex items-center justify-between gap-2 sm:gap-4 my-1">
              {/* Left: Interactive Hardcover Textbook */}
              <div className="shrink-0 flex items-center justify-center">
                <InteractiveTextbook
                  bookState={bookState}
                  canHumanFlip={canFlip}
                  showTouchControls={isTouchLike}
                  hasClosedAsset={hasClosedBookAsset}
                  hasOpenAsset={hasOpenBookAsset}
                  flipPreviewPage={snapshot.lastPage ?? 123}
                  rollDisplay={
                    snapshot.lastPage !== null && snapshot.lastDigit !== null
                      ? {
                          page: snapshot.lastPage,
                          digit: snapshot.lastDigit,
                          actorName:
                            snapshot.competitors[
                              snapshot.lastAction?.kind === 'flip'
                                ? snapshot.lastAction.actorIdx
                                : snapshot.turn
                            ]?.name ?? '',
                          actorInk:
                            snapshot.competitors[
                              snapshot.lastAction?.kind === 'flip'
                                ? snapshot.lastAction.actorIdx
                                : snapshot.turn
                            ]?.inkHex ?? '#2B2B2B',
                          anyMatched: Boolean(
                            snapshot.lastAction?.kind === 'flip' &&
                              snapshot.lastAction.matchedSummaries.length > 0,
                          ),
                          nonce: flipNonce,
                        }
                      : null
                  }
                  flipNonce={flipNonce}
                  closeNonce={closeNonce}
                  onFlip={handleFlipAction}
                />
              </div>

              {/* Center: Tilted Yellow Sticky Note Banner */}
              <div
                className="relative flex-1 max-w-[230px] hidden min-[560px]:flex flex-col items-center justify-center text-center px-3 py-2.5 rounded-md border border-[#B5982B]/60 shadow-[3px_4px_0px_rgba(120,70,20,0.22)]"
                style={{
                  backgroundColor: getConfig('stickyNoteColor'),
                  transform: 'rotate(-1.5deg)',
                }}>
                <span
                  className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-2.5 bg-white/60 border border-[#2B2B2B]/15 rotate-1 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="font-bold text-xs sm:text-sm text-[#1E293B]">
                  {stickyTitle}
                </div>
                <div className="text-[11px] font-semibold text-[#334155] line-clamp-2">
                  {stickySubtitle}
                </div>
              </div>

              {/* Right: Stacked Action Controls (matches single-player!) */}
              <div className="flex flex-col gap-2 w-[155px] sm:w-[190px] shrink-0">
                {isMyTurn ? (
                  <>
                    <button
                      type="button"
                      disabled={!canFlip}
                      onClick={handleFlipAction}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-white hover:bg-[#FBE98A] text-[#1E293B] border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45">
                      <span>FLIP BOOK</span>
                    </button>

                    <button
                      type="button"
                      disabled={!canShoot}
                      onClick={() => {
                        if (myArmedBoxes.length > 0) {
                          setSelectedShooterBox((prev) =>
                            prev === null ? myArmedBoxes[0].index : null,
                          );
                        }
                      }}
                      className={`w-full min-h-[44px] px-3 rounded-xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                        selectedShooterBox !== null
                          ? 'bg-[#D85A30] text-white border-[#231F20] shadow-[3px_3px_0px_#231F20]'
                          : 'bg-[#F1F5F9] text-[#475569] border-[#94A3B8]'
                      }`}>
                      <Zap size={14} />
                      <span>
                        {selectedShooterBox !== null
                          ? 'PICK TARGET ↑'
                          : 'SHOOT (S)'}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="w-full min-h-[92px] px-3 py-2 rounded-xl bg-white/95 border-2 border-[#231F20]/70 shadow-[2px_2px_0px_rgba(35,31,32,0.16)] flex flex-col items-center justify-center gap-1 text-center">
                    <PenTool
                      size={18}
                      className="text-[#D85A30] animate-bounce"
                    />
                    <span className="text-xs font-bold text-[#334155]">
                      {sanitizeDisplayName(opp.name, 16)} is flipping...
                    </span>
                  </div>
                )}

                {/* Emotes + Roll Log Row */}
                <div className="flex items-center gap-1.5">
                  <EmoteTriggerButton
                    isOpen={isEmoteTrayOpen}
                    cooldownProgress={emoteCooldown}
                    showKeyHint={!isTouchLike}
                    label="Emotes"
                    className="flex-1 min-h-[44px]"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsEmoteTrayOpen((prev) => !prev);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsLogOpen((prev) => !prev);
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl bg-[#FFFDF5] hover:bg-[#FEF3C7] text-[#231F20] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer shrink-0">
                    <Activity size={13} />
                    <span>Log ({snapshot.log.length})</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 3. MY 4 BOXES */}
            <section className="flex flex-col gap-1 shrink-0">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/30"
                    style={{backgroundColor: me.inkHex}}
                  />
                  <span>{sanitizeDisplayName(me.name, 16)}</span>
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    (Your Sketch Pad)
                  </span>
                </span>
                {myArmedBoxes.length > 0 && isMyTurn && (
                  <span className="text-[#16A34A]">
                    {myArmedBoxes.length} Armed!
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {me.boxes.map((box, idx) => (
                  <DoodleBoxCard
                    key={`me-${box.index}`}
                    competitor={me}
                    box={box}
                    rules={hostRules}
                    isSelectedShooter={selectedShooterBox === box.index}
                    isValidTarget={false}
                    canSelectAsShooter={canShoot && box.stage >= 6}
                    isRolledMatch={
                      snapshot.lastDigit !== null &&
                      box.digit === snapshot.lastDigit &&
                      snapshot.lastAction?.kind === 'flip'
                    }
                    showKeyHint={!isTouchLike}
                    keyLabel={String(idx + 1)}
                    registerBoxEl={noopRegisterBoxEl}
                    onClick={() => {
                      if (canShoot && box.stage >= 6) {
                        setSelectedShooterBox(box.index);
                      }
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Quick Emote Sticker Sheet Tray */}
            {isEmoteTrayOpen && (
              <QuickEmoteTray
                isOpen={isEmoteTrayOpen}
                equippedEmotes={equippedEmotes}
                cooldownProgress={emoteCooldown}
                rivalEmotesMuted={rivalMuted}
                onSelectEmote={handleSelectEmote}
                onToggleMuteRivals={() => {
                  const next = !rivalMuted;
                  setRivalMuted(next);
                  saveRivalEmotesMuted(next);
                }}
                onClose={() => setIsEmoteTrayOpen(false)}
                positionClassName="bottom-16 right-3 sm:right-5"
              />
            )}

            {/* Collapsible Roll Log Popover */}
            {isLogOpen && (
              <div className="absolute bottom-16 right-3 sm:right-5 z-40 w-[280px] max-w-[calc(100%-24px)] max-h-[220px] flex flex-col rounded-xl bg-[#FDF8EC] border-2 border-[#231F20] shadow-[4px_4px_0px_#231F20] p-2.5">
                <div className="flex items-center justify-between pb-1 mb-1 border-b border-dashed border-[#231F20]/25">
                  <span className="font-bold text-xs">Duel Roll Log</span>
                  <button
                    type="button"
                    onClick={() => setIsLogOpen(false)}
                    className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                    aria-label="Close Roll Log">
                    <X size={14} />
                  </button>
                </div>
                <div className="overflow-y-auto flex flex-col gap-1 text-[11px]">
                  {snapshot.log.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-1.5 py-1 rounded bg-white/80 border border-[#231F20]/15">
                      <span
                        className="font-bold"
                        style={{color: entry.actorInk}}>
                        {entry.actorName}:{' '}
                      </span>
                      <span>{entry.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* STYLE PICKER MODAL (when active player draws stage 1..5) */}
      {pendingPickModal && (
        <StylePickerModal
          pendingPick={pendingPickModal}
          inkHex={me.inkHex}
          inkSoftBg={me.inkSoftBg}
          paperStyleClass={paperStyleClass}
          unlockedHeadVariants={unlockedHeadVariants}
          showKeyHints={!isTouchLike}
          onSelectVariant={handlePickStyle}
          onSelectRandom={() => {
            const pick = unlockedHeadVariants[
              Math.floor(Math.random() * unlockedHeadVariants.length)
            ] as HeadVariant;
            handlePickStyle(pick);
          }}
        />
      )}

      {/* DISCONNECT / CONNECTION LOST OVERLAY */}
      {(netStatus === 'reconnecting' || netStatus === 'lost') && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#FDF8EC] border-[3px] border-[#231F20] shadow-[5px_5px_0px_#231F20] p-5 text-center flex flex-col gap-3">
            <WifiOff size={32} className="mx-auto text-[#DC2626]" />
            <h2 className="font-stamp text-3xl font-bold">
              {netError || 'Connection lost'}
            </h2>
            {netStatus === 'reconnecting' ? (
              <p className="text-sm font-bold text-[#475569]">
                Waiting for reconnect ({disconnectCountdown}s)...
              </p>
            ) : (
              <p className="text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B] rounded-lg px-2.5 py-1.5">
                {netHint || TURN_HINT}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onRequestRematch}
                disabled={netStatus !== 'connected'}
                className="min-h-[44px] rounded-xl bg-[#FBE98A] border-2 border-[#231F20] font-bold disabled:opacity-45 cursor-pointer">
                Rematch
              </button>
              <button
                type="button"
                onClick={() => {
                  netLeave();
                  onLeave();
                }}
                className="min-h-[44px] rounded-xl bg-[#D85A30] text-white border-2 border-[#231F20] font-bold cursor-pointer">
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MATCH OVER / WINNER SCREEN WITH REMATCH + EMOTES */}
      {snapshot.status !== 'PLAYING' && (
        <div className="fixed inset-0 z-[78] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-[#FDF8EC] border-[3px] border-[#231F20] shadow-[6px_6px_0px_#231F20] p-5 text-center flex flex-col gap-3">
            <h2
              className="font-stamp text-4xl sm:text-5xl font-bold leading-none"
              style={{color: winnerComp?.inkHex ?? '#1E293B'}}>
              {didIWin ? 'YOU WIN!' : 'DEFEAT'}
            </h2>
            <p className="text-base font-bold text-[#334155]">
              {sanitizeDisplayName(me.name, 16)} {me.kills} – {opp.kills}{' '}
              {sanitizeDisplayName(opp.name, 16)}
            </p>
            <div className="flex justify-center gap-3 text-xs font-bold text-[#475569]">
              <span>Pages Flipped: {snapshot.pagesFlipped}</span>
              <span>Turns: {snapshot.turnsTaken}</span>
              <span>Target: {hostRules.killsToWin} KO</span>
            </div>

            <div className="text-xs font-bold text-[#0369A1] min-h-[18px]">
              {myRematchAccepted && !oppRematchAccepted
                ? `Waiting for ${sanitizeDisplayName(opp.name, 16)} to accept rematch...`
                : !myRematchAccepted && oppRematchAccepted
                  ? `${sanitizeDisplayName(opp.name, 16)} wants a rematch!`
                  : ''}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onRequestRematch();
                }}
                disabled={myRematchAccepted}
                className="min-h-[48px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60">
                <RotateCw size={16} />
                <span>{myRematchAccepted ? 'Waiting...' : 'Rematch'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  netLeave();
                  onLeave();
                }}
                className="min-h-[48px] rounded-xl bg-[#FBE98A] hover:bg-[#FDE047] text-[#1E293B] border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold cursor-pointer">
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export {
  TURN_TIMER_SECONDS,
  applyRolledDigit,
  rollTextbookPage,
};
export type {Competitor, RollLogEntry};
