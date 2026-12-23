import React, {useCallback, useEffect, useRef, useState} from 'react';
import {createMulberry32, generateChallengeSeed} from '../challenge';
import {INK_PALETTE, PART_STYLE_CATALOG, STAGE_TO_PART_KEY} from '../constants';
import {createOnlineCompetitors, rollTextbookPage} from '../gameLogic';
import {
  createRoom,
  joinRoom,
  leave as netLeave,
  normalizeRoomCode,
  onMessage as netOnMessage,
  onStatus as netOnStatus,
  sanitizeDisplayName,
  send as netSend,
} from '../net';
import {
  ActiveEmoteBubble,
  Competitor,
  EmoteId,
  HeadVariant,
  HouseRules,
  MatchSetup,
  NetConnectionStatus,
  OnlineMatchSnapshot,
  OnlineMessage,
  OnlinePlayerHello,
  OnlineRole,
  PageShotProfile,
  PartVariant,
  RollLogEntry,
} from '../types';
import {recordMatchEnd} from '../profile';
import {recordFinishedDuel} from '../wall/api';
import {OnlineLobbyModal, OnlineLobbyView} from './OnlineLobbyModal';
import {
  OnlineMatchOverlay,
  TURN_TIMER_SECONDS,
} from './OnlineMatchOverlay';

interface OnlineDuelHostProps {
  initialView: OnlineLobbyView;
  initialJoinCode?: string;
  setup: MatchSetup;
  defaultRules: HouseRules;
  paperStyleClass: string;
  hasClosedBookAsset: boolean;
  hasOpenBookAsset: boolean;
  unlockedHeadVariants: HeadVariant[];
  isPageVisible: boolean;
  profile: PageShotProfile;
  onProfileUpdate: (next: PageShotProfile) => void;
  onClose: (notice?: string) => void;
}

function validateAndPickFallbackInk(myInk: string, oppInk: string): string {
  if (myInk !== oppInk) return myInk;
  const alt = INK_PALETTE.find((i) => i.id !== oppInk);
  return alt ? alt.id : INK_PALETTE[0].id;
}

export const OnlineDuelHost: React.FC<OnlineDuelHostProps> = ({
  initialView,
  initialJoinCode = '',
  setup,
  defaultRules,
  paperStyleClass,
  hasClosedBookAsset,
  hasOpenBookAsset,
  unlockedHeadVariants,
  isPageVisible,
  profile,
  onProfileUpdate,
  onClose,
}) => {
  const [view, setView] = useState<OnlineLobbyView | 'match'>(initialView);
  const [role, setRole] = useState<OnlineRole | null>(
    initialView === 'create' ? 'host' : initialView === 'join' ? 'guest' : null,
  );
  const [roomCode, setRoomCode] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState(
    normalizeRoomCode(initialJoinCode),
  );
  const [netStatus, setNetStatus] = useState<NetConnectionStatus>('idle');
  const [netError, setNetError] = useState<string | undefined>(undefined);
  const [netHint, setNetHint] = useState<string | undefined>(undefined);

  // Setup state
  const [myName, setMyName] = useState(() =>
    sanitizeDisplayName(setup.playerName || 'You', 16),
  );
  const [myInkId, setMyInkId] = useState(setup.inkId || 'blue');
  const [myDigits, setMyDigits] = useState<number[]>([...setup.digits]);
  const [myReady, setMyReady] = useState(false);

  const [oppHello, setOppHello] = useState<OnlinePlayerHello | null>(null);
  const [oppReady, setOppReady] = useState(false);
  const [hostRules, setHostRules] = useState<HouseRules>({
    ...defaultRules,
    turnTimerEnabled: Boolean(defaultRules.turnTimerEnabled),
  });

  // Match state
  const [snapshot, setSnapshot] = useState<OnlineMatchSnapshot | null>(null);
  const snapshotRef = useRef<OnlineMatchSnapshot | null>(null);
  snapshotRef.current = snapshot;

  const hostRngRef = useRef<() => number>(createMulberry32(1));
  const seedRef = useRef<number>(1);
  const startingTurnIdxRef = useRef<0 | 1>(0);
  const logIdRef = useRef(1);
  const rewardRecordedRef = useRef(false);

  const [remotePaused, setRemotePaused] = useState(false);
  const [myRematch, setMyRematch] = useState(false);
  const [oppRematch, setOppRematch] = useState(false);
  const [myBubble, setMyBubble] = useState<ActiveEmoteBubble | null>(null);
  const [oppBubble, setOppBubble] = useState<ActiveEmoteBubble | null>(null);
  const bubbleIdRef = useRef(1);
  const bubbleTimersRef = useRef<{my?: number; opp?: number}>({});

  const showBubble = useCallback(
    (side: 'my' | 'opp', emoteId: EmoteId) => {
      const snap = snapshotRef.current;
      const myIdx = roleRef.current === 'host' ? 0 : 1;
      const compIdx = side === 'my' ? myIdx : myIdx === 0 ? 1 : 0;
      const comp = snap?.competitors[compIdx];
      const bubble: ActiveEmoteBubble = {
        id: bubbleIdRef.current++,
        senderId: comp?.id ?? side,
        senderName: sanitizeDisplayName(
          comp?.name ?? (side === 'my' ? myNameRef.current : oppHelloRef.current?.name ?? 'Friend'),
          16,
        ),
        senderInk: comp?.inkHex ?? (side === 'my' ? '#2563EB' : '#DC2626'),
        isCpu: false,
        emoteId,
        createdAt: Date.now(),
        durationMs: 3200,
      };
      if (side === 'my') {
        setMyBubble(bubble);
        if (bubbleTimersRef.current.my) window.clearTimeout(bubbleTimersRef.current.my);
        bubbleTimersRef.current.my = window.setTimeout(() => setMyBubble(null), 3200);
      } else {
        setOppBubble(bubble);
        if (bubbleTimersRef.current.opp) window.clearTimeout(bubbleTimersRef.current.opp);
        bubbleTimersRef.current.opp = window.setTimeout(() => setOppBubble(null), 3200);
      }
    },
    [],
  );

  const roleRef = useRef(role);
  roleRef.current = role;
  const hostRulesRef = useRef(hostRules);
  hostRulesRef.current = hostRules;
  const myNameRef = useRef(myName);
  myNameRef.current = myName;
  const myInkRef = useRef(myInkId);
  myInkRef.current = myInkId;
  const myDigitsRef = useRef(myDigits);
  myDigitsRef.current = myDigits;
  const oppHelloRef = useRef(oppHello);
  oppHelloRef.current = oppHello;
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const makeHelloMessage = useCallback(
    (): OnlineMessage => ({
      v: 1,
      type: 'hello',
      name: sanitizeDisplayName(myNameRef.current, 16),
      ink: myInkRef.current,
      numbers: [...myDigitsRef.current],
    }),
    [],
  );

  const broadcastState = useCallback((next: OnlineMatchSnapshot) => {
    snapshotRef.current = next;
    setSnapshot(next);
    if (roleRef.current === 'host') {
      netSend({v: 1, type: 'state', state: next});
    }
  }, []);

  const makeTurnDeadline = useCallback((): number | null => {
    if (!hostRulesRef.current.turnTimerEnabled) return null;
    return Date.now() + TURN_TIMER_SECONDS * 1000;
  }, []);

  const buildFreshMatchSnapshot = useCallback(
    (startIdx: 0 | 1, seed: number): OnlineMatchSnapshot => {
      const opp = oppHelloRef.current;
      const hostInk = myInkRef.current;
      const guestInk = validateAndPickFallbackInk(
        opp?.ink ?? 'red',
        hostInk,
      );
      const comps = createOnlineCompetitors(
        {
          name: sanitizeDisplayName(myNameRef.current, 16),
          inkId: hostInk,
          digits: [...myDigitsRef.current],
        },
        {
          name: sanitizeDisplayName(opp?.name ?? 'Friend', 16),
          inkId: guestInk,
          digits: opp ? [...opp.numbers] : [1, 3, 6, 8],
        },
      );
      hostRngRef.current = createMulberry32(seed);
      seedRef.current = seed;
      rewardRecordedRef.current = false;
      const sysLog: RollLogEntry = {
        id: logIdRef.current++,
        actorName: 'System',
        actorInk: '#2B2B2B',
        summary: `Online duel started! ${comps[startIdx].name} goes first.`,
        kind: 'system',
      };
      return {
        competitors: comps,
        turn: startIdx,
        lastPage: null,
        lastDigit: null,
        log: [sysLog],
        status: 'PLAYING',
        winnerIdx: null,
        turnsTaken: 0,
        pagesFlipped: 0,
        pendingStylePick: null,
        turnDeadlineMs: hostRulesRef.current.turnTimerEnabled
          ? Date.now() + TURN_TIMER_SECONDS * 1000
          : null,
        lastAction: {kind: 'system', summary: sysLog.summary},
        nonce: 1,
      };
    },
    [],
  );

  const handleStartDuelAsHost = useCallback(
    (swapStarter = false) => {
      if (roleRef.current !== 'host') return;
      const nextStarter: 0 | 1 = swapStarter
        ? startingTurnIdxRef.current === 0
          ? 1
          : 0
        : 0;
      startingTurnIdxRef.current = nextStarter;
      const seed = generateChallengeSeed();
      const fresh = buildFreshMatchSnapshot(nextStarter, seed);
      setMyRematch(false);
      setOppRematch(false);
      setView('match');
      snapshotRef.current = fresh;
      setSnapshot(fresh);
      netSend({
        v: 1,
        type: 'start',
        state: fresh,
        startingTurnIdx: nextStarter,
      });
    },
    [buildFreshMatchSnapshot],
  );

  // Host-authoritative intent handler (used by BOTH host UI and guest intents)
  const processHostIntent = useCallback(
    (
      actorIdx: 0 | 1,
      intent: {
        intentType: 'flip' | 'shoot' | 'style';
        sourceBox?: number;
        targetBox?: number;
        variant?: number;
      },
    ) => {
      if (roleRef.current !== 'host') return;
      const cur = snapshotRef.current;
      if (!cur || cur.status !== 'PLAYING') return;
      if (cur.turn !== actorIdx) return;

      const rules = hostRulesRef.current;

      // 1. FLIP INTENT
      if (intent.intentType === 'flip') {
        if (cur.pendingStylePick) return;
        const nextNonce = cur.nonce + 1;
        const {page, digit} = rollTextbookPage(
          cur.competitors[actorIdx].boxes.map((b) => b.digit),
          true,
          false,
          hostRngRef.current,
        );

        const matchedSummaries: string[] = [];
        let pendingPick: OnlineMatchSnapshot['pendingStylePick'] = null;

        const nextCompetitors: Competitor[] = cur.competitors.map(
          (comp, cIdx) => {
            const eligible = rules.shareRoll || cIdx === actorIdx;
            if (!eligible) return comp;

            let changed = false;
            const nextBoxes = comp.boxes.map((box) => {
              if (box.digit !== digit) return box;
              if (box.stage >= 6) {
                matchedSummaries.push(`${comp.name} #${digit} already armed`);
                return box;
              }
              if (box.stage < 5) {
                const nextStage = (box.stage + 1) as 1 | 2 | 3 | 4 | 5;
                const partKey = STAGE_TO_PART_KEY[nextStage];
                if (cIdx === actorIdx && !pendingPick) {
                  pendingPick = {
                    actorIdx,
                    boxIndex: box.index,
                    digit: box.digit,
                    targetStage: nextStage,
                    partKey,
                    existingStyles: {...box.partStyles},
                    page,
                    rollNonce: nextNonce,
                  };
                  matchedSummaries.push(
                    `${comp.name} #${digit} picking ${PART_STYLE_CATALOG[partKey].label}...`,
                  );
                  return box;
                }
                // For non-active share-roll match, pick deterministic random style using seeded RNG
                const variant = Math.floor(hostRngRef.current() * 4) as PartVariant;
                changed = true;
                matchedSummaries.push(
                  `${comp.name} #${digit} +${PART_STYLE_CATALOG[partKey].variants[variant].name}`,
                );
                return {
                  ...box,
                  stage: nextStage,
                  partStyles: {...box.partStyles, [partKey]: variant},
                  lastSketchedStage: nextStage,
                  lastUpdateNonce: nextNonce,
                };
              }
              // Stage 5 -> Stage 6 (Bullet reload)
              changed = true;
              const req =
                rules.reloadScope === 'player'
                  ? comp.shotsFiredTotal + 1
                  : box.shotsFired + 1;
              const hits = box.rebuildHits + 1;
              if (hits >= req) {
                matchedSummaries.push(`${comp.name} #${digit} LOADED!`);
                return {
                  ...box,
                  stage: 6,
                  rebuildHits: 0,
                  lastSketchedStage: 6,
                  lastUpdateNonce: nextNonce,
                };
              }
              matchedSummaries.push(
                `${comp.name} #${digit} reload ${hits}/${req}`,
              );
              return {
                ...box,
                rebuildHits: hits,
                lastSketchedStage: 5,
                lastUpdateNonce: nextNonce,
              };
            });
            return changed ? {...comp, boxes: nextBoxes} : comp;
          },
        );

        const actor = cur.competitors[actorIdx];
        const summary =
          matchedSummaries.length > 0
            ? `${actor.name} flipped p.${page} (${digit}): ${matchedSummaries.join(', ')}`
            : `${actor.name} flipped p.${page} (${digit}) — miss`;

        const entry: RollLogEntry = {
          id: logIdRef.current++,
          actorName: actor.name,
          actorInk: actor.inkHex,
          page,
          digit,
          summary,
          kind: 'roll',
        };

        const actorNowArmed = nextCompetitors[actorIdx].boxes.some(
          (b) => b.stage >= 6,
        );
        const shouldAdvanceTurn = !pendingPick && !actorNowArmed;
        const nextTurn = shouldAdvanceTurn ? (actorIdx === 0 ? 1 : 0) : actorIdx;

        broadcastState({
          ...cur,
          competitors: nextCompetitors,
          turn: nextTurn,
          lastPage: page,
          lastDigit: digit,
          log: [entry, ...cur.log].slice(0, 20),
          turnsTaken: cur.turnsTaken + 1,
          pagesFlipped: cur.pagesFlipped + 1,
          pendingStylePick: pendingPick,
          turnDeadlineMs: makeTurnDeadline(),
          lastAction: {
            kind: 'flip',
            actorIdx,
            page,
            digit,
            matchedSummaries,
          },
          nonce: nextNonce,
        });
        return;
      }

      // 2. STYLE PICK INTENT
      if (intent.intentType === 'style') {
        const pending = cur.pendingStylePick;
        if (!pending || pending.actorIdx !== actorIdx) return;
        if (intent.sourceBox !== pending.boxIndex) return;
        const variantNum = Number(intent.variant);
        if (!Number.isInteger(variantNum) || variantNum < 0 || variantNum > 7) {
          return;
        }
        const variant = (
          pending.partKey === 'head' ? variantNum : Math.min(3, variantNum)
        ) as HeadVariant;

        const nextNonce = cur.nonce + 1;
        const nextCompetitors = cur.competitors.map((comp, cIdx) => {
          if (cIdx !== actorIdx) return comp;
          return {
            ...comp,
            boxes: comp.boxes.map((box) =>
              box.index === pending.boxIndex
                ? {
                    ...box,
                    stage: pending.targetStage,
                    partStyles: {
                      ...box.partStyles,
                      [pending.partKey]: variant,
                    },
                    lastSketchedStage: pending.targetStage,
                    lastUpdateNonce: nextNonce,
                  }
                : box,
            ),
          };
        });

        const actor = nextCompetitors[actorIdx];
        const partLabel = PART_STYLE_CATALOG[pending.partKey].label;
        const summary = `${actor.name} sketched #${pending.digit} ${partLabel}!`;
        const entry: RollLogEntry = {
          id: logIdRef.current++,
          actorName: actor.name,
          actorInk: actor.inkHex,
          summary,
          kind: 'roll',
        };

        const actorArmed = actor.boxes.some((b) => b.stage >= 6);
        const nextTurn = actorArmed ? actorIdx : actorIdx === 0 ? 1 : 0;

        broadcastState({
          ...cur,
          competitors: nextCompetitors,
          turn: nextTurn,
          pendingStylePick: null,
          log: [entry, ...cur.log].slice(0, 20),
          turnDeadlineMs: makeTurnDeadline(),
          lastAction: {
            kind: 'style',
            actorIdx,
            boxIndex: pending.boxIndex,
            stage: pending.targetStage,
            partKey: pending.partKey,
            variant,
            summary,
          },
          nonce: nextNonce,
        });
        return;
      }

      // 3. SHOOT INTENT
      if (intent.intentType === 'shoot') {
        if (cur.pendingStylePick) return;
        const srcIdx = Number(intent.sourceBox);
        const tgtIdx = Number(intent.targetBox);
        if (
          !Number.isInteger(srcIdx) ||
          srcIdx < 0 ||
          srcIdx > 3 ||
          !Number.isInteger(tgtIdx) ||
          tgtIdx < 0 ||
          tgtIdx > 3
        ) {
          return;
        }
        const targetCompIdx = actorIdx === 0 ? 1 : 0;
        const shooterBox = cur.competitors[actorIdx].boxes[srcIdx];
        if (!shooterBox || shooterBox.stage < 6) return;

        const nextNonce = cur.nonce + 1;
        const weaponVariant = (shooterBox.partStyles.gun ?? 0) as PartVariant;
        let killsForShooter = cur.competitors[actorIdx].kills + 1;

        const nextCompetitors = cur.competitors.map((comp, cIdx) => {
          if (cIdx === actorIdx) {
            return {
              ...comp,
              kills: comp.kills + 1,
              shotsFiredTotal: comp.shotsFiredTotal + 1,
              boxes: comp.boxes.map((b) =>
                b.index === srcIdx
                  ? {
                      ...b,
                      stage: 5,
                      shotsFired: b.shotsFired + 1,
                      rebuildHits: 0,
                      lastUpdateNonce: nextNonce,
                    }
                  : b,
              ),
            };
          }
          if (cIdx === targetCompIdx) {
            return {
              ...comp,
              boxes: comp.boxes.map((b) =>
                b.index === tgtIdx
                  ? {
                      ...b,
                      stage: 0,
                      partStyles: {
                        head: null,
                        body: null,
                        legs: null,
                        arms: null,
                        gun: null,
                      },
                      shotsFired: 0,
                      rebuildHits: 0,
                      lastSketchedStage: 0,
                      lastUpdateNonce: nextNonce,
                    }
                  : b,
              ),
            };
          }
          return comp;
        });

        const shooter = cur.competitors[actorIdx];
        const target = cur.competitors[targetCompIdx];
        const targetDigit = target.boxes[tgtIdx].digit;
        const summary = `${shooter.name} erased ${target.name} #${targetDigit}! (${killsForShooter}/${rules.killsToWin})`;
        const entry: RollLogEntry = {
          id: logIdRef.current++,
          actorName: shooter.name,
          actorInk: shooter.inkHex,
          summary,
          kind: 'shot',
        };

        const won = killsForShooter >= rules.killsToWin;
        const nextStatus: OnlineMatchSnapshot['status'] = won
          ? actorIdx === 0
            ? 'VICTORY'
            : 'GAME_OVER'
          : 'PLAYING';

        broadcastState({
          ...cur,
          competitors: nextCompetitors,
          turn: won ? actorIdx : targetCompIdx,
          status: nextStatus,
          winnerIdx: won ? actorIdx : null,
          log: [entry, ...cur.log].slice(0, 20),
          pendingStylePick: null,
          turnDeadlineMs: won ? null : makeTurnDeadline(),
          lastAction: {
            kind: 'shoot',
            shooterIdx: actorIdx,
            shooterBox: srcIdx,
            targetIdx: targetCompIdx,
            targetBox: tgtIdx,
            weaponVariant,
            summary,
          },
          nonce: nextNonce,
        });
      }
    },
    [broadcastState, makeTurnDeadline],
  );

  // Record capped online Ink Drops reward once per finished match
  useEffect(() => {
    if (!snapshot || snapshot.status === 'PLAYING' || rewardRecordedRef.current) {
      return;
    }
    rewardRecordedRef.current = true;
    const myIdx = role === 'host' ? 0 : 1;
    const me = snapshot.competitors[myIdx];
    if (!me) return;
    const result = recordMatchEnd(profileRef.current, {
      mode: 'online',
      won: snapshot.winnerIdx === myIdx,
      difficulty: 'normal',
      humanKills: me.kills,
      partsDrawn: me.boxes.reduce((sum, b) => sum + b.stage, 0),
      pagesFlipped: snapshot.pagesFlipped,
      turnsTaken: snapshot.turnsTaken,
      humanBoxesLost: snapshot.competitors[myIdx === 0 ? 1 : 0]?.kills ?? 0,
      reachedAll4Bullet: me.boxes.every((b) => b.stage >= 6),
      erasedArmedOpponent: false,
      sharedRollBonusHit: false,
      playerDigits: me.boxes.map((b) => b.digit),
    });
    onProfileUpdate(result.profile);

    // Also record finished online duel for Last Bench Wall pinning
    const opp = snapshot.competitors[myIdx === 0 ? 1 : 0];
    const gunIdx = me.boxes.find((b) => b.partStyles.gun !== null)?.partStyles.gun ?? 0;
    const weaponName = PART_STYLE_CATALOG.gun.variants[gunIdx]?.name ?? 'Pistol';
    void recordFinishedDuel({
      kills_for: me.kills,
      kills_against: opp?.kills ?? 0,
      pages_flipped: snapshot.pagesFlipped,
      bullets_fired: me.shotsFiredTotal,
      best_streak: result.profile.totals.currentWinStreak,
      weapon: weaponName,
      mode: 'online',
      rival_name: opp?.name ?? 'Friend',
      nickname: me.name,
      ink: me.inkHex,
      rank: 'Cadet',
    });
  }, [snapshot, role, onProfileUpdate]);

  // Host enforces optional 30-second turn timer
  useEffect(() => {
    if (
      role !== 'host' ||
      !snapshot ||
      snapshot.status !== 'PLAYING' ||
      !hostRules.turnTimerEnabled ||
      !snapshot.turnDeadlineMs ||
      remotePaused ||
      !isPageVisible
    ) {
      return;
    }
    const msLeft = Math.max(0, snapshot.turnDeadlineMs - Date.now());
    const id = window.setTimeout(() => {
      const cur = snapshotRef.current;
      if (!cur || cur.status !== 'PLAYING') return;
      const actor = cur.competitors[cur.turn];
      const nextTurn = cur.turn === 0 ? 1 : 0;
      const summary = `${actor.name} ran out of time — turn skipped.`;
      const entry: RollLogEntry = {
        id: logIdRef.current++,
        actorName: actor.name,
        actorInk: actor.inkHex,
        summary,
        kind: 'system',
      };
      broadcastState({
        ...cur,
        turn: nextTurn,
        pendingStylePick: null,
        log: [entry, ...cur.log].slice(0, 20),
        turnDeadlineMs: makeTurnDeadline(),
        lastAction: {kind: 'timeout', actorIdx: cur.turn, summary},
        nonce: cur.nonce + 1,
      });
    }, msLeft);
    return () => window.clearTimeout(id);
  }, [
    role,
    snapshot,
    hostRules.turnTimerEnabled,
    remotePaused,
    isPageVisible,
    broadcastState,
    makeTurnDeadline,
  ]);

  // Notify peer when local tab visibility changes
  useEffect(() => {
    if (view === 'match' && netStatus === 'connected') {
      netSend({v: 1, type: 'paused', paused: !isPageVisible});
    }
  }, [isPageVisible, view, netStatus]);

  // Listen for local host UI intents dispatched by OnlineMatchOverlay
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        intentType: 'flip' | 'shoot' | 'style';
        sourceBox?: number;
        targetBox?: number;
        variant?: number;
      };
      if (detail) processHostIntent(0, detail);
    };
    window.addEventListener('pageshot-online-host-intent', handler);
    return () =>
      window.removeEventListener('pageshot-online-host-intent', handler);
  }, [processHostIntent]);

  // Subscribe to net status & protocol messages
  useEffect(() => {
    const offStatus = netOnStatus((p) => {
      setNetStatus(p.status);
      setNetError(p.error);
      setNetHint(p.hint);
      if (p.roomCode) setRoomCode(p.roomCode);
      if (p.status === 'connected') {
        netSend(makeHelloMessage());
        if (roleRef.current === 'host') {
          netSend({
            v: 1,
            type: 'settings',
            houseRules: hostRulesRef.current,
            killsToWin: hostRulesRef.current.killsToWin,
            turnTimerEnabled: Boolean(hostRulesRef.current.turnTimerEnabled),
            seed: seedRef.current,
          });
          // Re-send snapshot if guest reconnected mid-match
          if (snapshotRef.current) {
            netSend({v: 1, type: 'state', state: snapshotRef.current});
            setView('match');
            return;
          }
        }
        setView((prev) => (prev === 'match' ? 'match' : 'setup'));
      }
    });

    const offMsg = netOnMessage((msg) => {
      if (msg.type === 'hello') {
        setOppHello({
          name: sanitizeDisplayName(msg.name, 16),
          ink: msg.ink,
          numbers: [
            msg.numbers[0],
            msg.numbers[1],
            msg.numbers[2],
            msg.numbers[3],
          ],
        });
        return;
      }
      if (msg.type === 'ready') {
        setOppReady(msg.ready);
        return;
      }
      if (msg.type === 'settings' && roleRef.current === 'guest') {
        setHostRules({
          ...msg.houseRules,
          killsToWin: msg.killsToWin,
          turnTimerEnabled: msg.turnTimerEnabled,
        });
        return;
      }
      if (msg.type === 'start' && roleRef.current === 'guest') {
        rewardRecordedRef.current = false;
        setMyRematch(false);
        setOppRematch(false);
        snapshotRef.current = msg.state;
        setSnapshot(msg.state);
        setView('match');
        return;
      }
      if (msg.type === 'state' && roleRef.current === 'guest') {
        snapshotRef.current = msg.state;
        setSnapshot(msg.state);
        return;
      }
      if (msg.type === 'intent' && roleRef.current === 'host') {
        processHostIntent(1, msg);
        return;
      }
      if (msg.type === 'paused') {
        setRemotePaused(msg.paused);
        return;
      }
      if (msg.type === 'emote') {
        showBubble('opp', msg.emoteId);
        return;
      }
      if (msg.type === 'rematch') {
        setOppRematch(msg.accept);
        return;
      }
      if (msg.type === 'leave') {
        const notice =
          roleRef.current === 'guest'
            ? 'Host left the room'
            : 'Your friend left the room';
        netLeave();
        onClose(notice);
      }
    });

    return () => {
      offStatus();
      offMsg();
    };
  }, [makeHelloMessage, processHostIntent, onClose, showBubble]);

  // If both players accepted rematch, host starts a new match swapping starter
  useEffect(() => {
    if (role === 'host' && myRematch && oppRematch) {
      handleStartDuelAsHost(true);
    }
  }, [role, myRematch, oppRematch, handleStartDuelAsHost]);

  // Auto-create room when opening in 'create' view
  useEffect(() => {
    if (initialView !== 'create') return;
    createRoom()
      .then((code) => {
        setRoomCode(code);
        setRole('host');
      })
      .catch(() => {
        // Status callback already displays friendly error & hint
      });
    return () => {
      netLeave();
    };
  }, [initialView]);

  const handleConnectJoin = useCallback(() => {
    const code = normalizeRoomCode(joinCodeInput);
    if (code.length !== 5) return;
    setNetError(undefined);
    setNetHint(undefined);
    setRole('guest');
    joinRoom(code).catch(() => {
      // Status callback handles error display
    });
  }, [joinCodeInput]);

  // Sync hello updates while in setup
  const pushHello = useCallback(
    (name: string, inkId: string, digits: number[]) => {
      if (netStatus !== 'connected') return;
      netSend({
        v: 1,
        type: 'hello',
        name: sanitizeDisplayName(name, 16),
        ink: inkId,
        numbers: [...digits],
      });
    },
    [netStatus],
  );

  if (view === 'match' && snapshot && role) {
    return (
      <OnlineMatchOverlay
        role={role}
        roomCode={roomCode}
        netStatus={netStatus}
        netError={netError}
        netHint={netHint}
        hostRules={hostRules}
        snapshot={snapshot}
        paperStyleClass={paperStyleClass}
        hasClosedBookAsset={hasClosedBookAsset}
        hasOpenBookAsset={hasOpenBookAsset}
        unlockedHeadVariants={unlockedHeadVariants}
        equippedEmotes={profile.equippedEmotes}
        myBubble={myBubble}
        oppBubble={oppBubble}
        onSendEmote={(emoteId) => {
          showBubble('my', emoteId);
          netSend({v: 1, type: 'emote', emoteId});
        }}
        remotePaused={remotePaused}
        localPaused={!isPageVisible}
        myRematchAccepted={myRematch}
        oppRematchAccepted={oppRematch}
        onHostApplySnapshot={broadcastState}
        onRequestRematch={() => {
          setMyRematch(true);
          netSend({v: 1, type: 'rematch', accept: true});
        }}
        onLeave={() => {
          netLeave();
          onClose();
        }}
      />
    );
  }

  return (
    <OnlineLobbyModal
      view={view === 'match' ? 'setup' : view}
      role={role}
      roomCode={roomCode}
      joinCodeInput={joinCodeInput}
      status={netStatus}
      error={netError}
      hint={netHint}
      paperStyleClass={paperStyleClass}
      myName={myName}
      myInkId={myInkId}
      myDigits={myDigits}
      myReady={myReady}
      oppHello={oppHello}
      oppReady={oppReady}
      hostRules={hostRules}
      onChangeJoinCode={setJoinCodeInput}
      onConnectJoin={handleConnectJoin}
      onCancel={() => {
        netLeave();
        onClose();
      }}
      onChangeMyName={(name) => {
        setMyName(name);
        pushHello(name, myInkId, myDigits);
      }}
      onChangeMyInk={(inkId) => {
        setMyInkId(inkId);
        pushHello(myName, inkId, myDigits);
      }}
      onChangeMyDigits={(digits) => {
        setMyDigits(digits);
        pushHello(myName, myInkId, digits);
      }}
      onToggleReady={() => {
        const next = !myReady;
        setMyReady(next);
        netSend({v: 1, type: 'ready', ready: next});
      }}
      onChangeHostRules={(next) => {
        setHostRules(next);
        if (role === 'host' && netStatus === 'connected') {
          netSend({
            v: 1,
            type: 'settings',
            houseRules: next,
            killsToWin: next.killsToWin,
            turnTimerEnabled: Boolean(next.turnTimerEnabled),
            seed: seedRef.current,
          });
        }
      }}
      onStartDuel={() => handleStartDuelAsHost(false)}
    />
  );
};
