import {
  CPU_CLASSMATES,
  getConfig,
  INK_PALETTE,
  PART_STYLE_CATALOG,
  STAGE_TO_PART_KEY,
  STORAGE_KEYS,
} from './constants';
import {BONUS_HEAD_META} from './constants';
import {
  BoxPartStyles,
  Competitor,
  Difficulty,
  DoodleBox,
  HeadVariant,
  HouseRules,
  MatchSetup,
  ModularPartKey,
  PartVariant,
  PendingCpuStylePick,
  PendingStylePick,
  PlayerStats,
} from './types';

export const DEFAULT_RULES = (): HouseRules => ({
  shareRoll: getConfig('defaultShareRoll'),
  restAfterShot: getConfig('defaultRestAfterShot'),
  reloadScope: 'box',
  killsToWin: getConfig('killsToWin'),
  cutsceneMode: 'full',
  turnTimerEnabled: false,
});

export const DEFAULT_SETUP = (): MatchSetup => ({
  mode: 'cpu',
  playerName: 'You',
  inkId: 'blue',
  digits: [2, 5, 7, 9],
  friendName: 'Friend',
  friendInkId: 'red',
  friendDigits: [1, 3, 6, 8],
  rivalCount: 1,
  difficulty: 'normal',
});

export const DEFAULT_STATS: PlayerStats = {
  bestScore: 0,
  winStreak: 0,
  bestStreak: 0,
  wins: 0,
};

export function loadRules(): HouseRules {
  const fallback = DEFAULT_RULES();
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEYS.rules);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<HouseRules>;
      return {
        shareRoll:
          typeof parsed.shareRoll === 'boolean'
            ? parsed.shareRoll
            : fallback.shareRoll,
        restAfterShot:
          typeof parsed.restAfterShot === 'boolean'
            ? parsed.restAfterShot
            : fallback.restAfterShot,
        reloadScope:
          parsed.reloadScope === 'player' || parsed.reloadScope === 'box'
            ? parsed.reloadScope
            : fallback.reloadScope,
        killsToWin:
          typeof parsed.killsToWin === 'number' &&
          parsed.killsToWin >= 2 &&
          parsed.killsToWin <= 5
            ? Math.round(parsed.killsToWin)
            : fallback.killsToWin,
        cutsceneMode:
          parsed.cutsceneMode === 'fast' || parsed.cutsceneMode === 'full'
            ? parsed.cutsceneMode
            : fallback.cutsceneMode,
        turnTimerEnabled:
          typeof parsed.turnTimerEnabled === 'boolean'
            ? parsed.turnTimerEnabled
            : false,
      };
    }

    // One-time migration from v1: preserve other house rules while resetting
    // stale v1 shareRoll default (previously true) to the new default (false).
    const rawV1 = window.localStorage.getItem(STORAGE_KEYS.rulesLegacyV1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<HouseRules>;
      const migrated: HouseRules = {
        shareRoll: fallback.shareRoll,
        restAfterShot:
          typeof parsed.restAfterShot === 'boolean'
            ? parsed.restAfterShot
            : fallback.restAfterShot,
        reloadScope:
          parsed.reloadScope === 'player' || parsed.reloadScope === 'box'
            ? parsed.reloadScope
            : fallback.reloadScope,
        killsToWin:
          typeof parsed.killsToWin === 'number' &&
          parsed.killsToWin >= 2 &&
          parsed.killsToWin <= 5
            ? Math.round(parsed.killsToWin)
            : fallback.killsToWin,
        cutsceneMode: fallback.cutsceneMode,
      };
      window.localStorage.setItem(STORAGE_KEYS.rules, JSON.stringify(migrated));
      window.localStorage.removeItem(STORAGE_KEYS.rulesLegacyV1);
      return migrated;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function saveRules(rules: HouseRules): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.rules, JSON.stringify(rules));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadSetup(): MatchSetup {
  const fallback = DEFAULT_SETUP();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.setup);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MatchSetup>;
    const validDigits =
      Array.isArray(parsed.digits) &&
      parsed.digits.length === 4 &&
      new Set(parsed.digits).size === 4 &&
      parsed.digits.every((d) => Number.isInteger(d) && d >= 0 && d <= 9);

    const validFriendDigits =
      Array.isArray(parsed.friendDigits) &&
      parsed.friendDigits.length === 4 &&
      new Set(parsed.friendDigits).size === 4 &&
      parsed.friendDigits.every((d) => Number.isInteger(d) && d >= 0 && d <= 9);

    return {
      mode: parsed.mode === 'local' ? 'local' : 'cpu',
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim()
          ? parsed.playerName.trim().slice(0, 14)
          : fallback.playerName,
      inkId: INK_PALETTE.some((i) => i.id === parsed.inkId)
        ? (parsed.inkId as string)
        : fallback.inkId,
      digits: validDigits ? (parsed.digits as number[]) : fallback.digits,
      friendName:
        typeof parsed.friendName === 'string' && parsed.friendName.trim()
          ? parsed.friendName.trim().slice(0, 14)
          : fallback.friendName,
      friendInkId: INK_PALETTE.some((i) => i.id === parsed.friendInkId)
        ? (parsed.friendInkId as string)
        : fallback.friendInkId,
      friendDigits: validFriendDigits
        ? (parsed.friendDigits as number[])
        : fallback.friendDigits,
      rivalCount:
        parsed.rivalCount === 1 ||
        parsed.rivalCount === 2 ||
        parsed.rivalCount === 3
          ? parsed.rivalCount
          : fallback.rivalCount,
      difficulty:
        parsed.difficulty === 'easy' ||
        parsed.difficulty === 'normal' ||
        parsed.difficulty === 'hard'
          ? parsed.difficulty
          : fallback.difficulty,
    };
  } catch {
    return fallback;
  }
}

export function saveSetup(setup: MatchSetup): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.setup, JSON.stringify(setup));
  } catch {
    // Ignore storage errors
  }
}

export function loadStats(): PlayerStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.stats);
    if (!raw) return {...DEFAULT_STATS};
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      winStreak: typeof parsed.winStreak === 'number' ? parsed.winStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
    };
  } catch {
    return {...DEFAULT_STATS};
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function pickRandomUniqueDigits(count = 4): number[] {
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

/**
 * Picks 4 unique digits for a CPU rival.
 * Hard AI strategically shares 2 digits with the human player when Share Roll is on
 * so it can ride the human's hits while still holding 2 exclusive digits.
 */
function pickCpuDigits(
  playerDigits: number[],
  difficulty: Difficulty,
  shareRoll: boolean,
): number[] {
  if (difficulty === 'hard' && shareRoll) {
    const shuffledPlayer = [...playerDigits].sort(() => Math.random() - 0.5);
    const shared = shuffledPlayer.slice(0, 2);
    const others = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .filter((d) => !playerDigits.includes(d))
      .sort(() => Math.random() - 0.5);
    return [...shared, ...others.slice(0, 2)].sort((a, b) => a - b);
  }
  return pickRandomUniqueDigits(4);
}

export function createEmptyPartStyles(): BoxPartStyles {
  return {
    head: null,
    body: null,
    legs: null,
    arms: null,
    gun: null,
  };
}

export function randomPartVariant(): PartVariant {
  return Math.floor(Math.random() * 4) as PartVariant;
}

const HARD_CPU_STYLE_WEIGHTS: Record<ModularPartKey, [number, number, number, number]> = {
  head: [0.85, 1.35, 1.15, 1.55], // Crown & Spiky slightly favored, all 4 mixed
  body: [0.85, 1.15, 1.55, 1.4], // Armor & Cape slightly favored
  legs: [0.85, 1.35, 1.55, 1.15], // Action & Boots slightly favored
  arms: [0.85, 1.4, 1.15, 1.55], // Tactical & Flexed slightly favored
  gun: [0.85, 1.4, 1.45, 1.55], // Gatling Gun, AK-47 & Katana slightly favored, all 4 mixed
};

const NORMAL_CPU_STYLE_WEIGHTS: [number, number, number, number] = [0.95, 1.15, 1.15, 1.15];
const EASY_CPU_STYLE_WEIGHTS: [number, number, number, number] = [1.0, 1.15, 1.1, 1.2];

/**
 * Selects a modular part style (0 | 1 | 2 | 3) for a CPU rival box.
 * Guarantees genuine variety across all 4 styles, avoids repeating the same look
 * across the CPU's 4 boxes, and adds subtle personality flavor by CPU difficulty.
 */
export function chooseCpuPartVariant(
  cpu: Competitor,
  boxIndex: number,
  partKey: ModularPartKey,
  difficulty: Difficulty,
): PartVariant {
  const baseWeights: [number, number, number, number] =
    difficulty === 'hard'
      ? [...HARD_CPU_STYLE_WEIGHTS[partKey]]
      : difficulty === 'easy'
        ? [...EASY_CPU_STYLE_WEIGHTS]
        : [...NORMAL_CPU_STYLE_WEIGHTS];

  // Down-weight styles already used on this CPU's other boxes so its 4 figures stay diverse
  for (const otherBox of cpu.boxes) {
    if (otherBox.index === boxIndex) continue;
    const existing = otherBox.partStyles[partKey];
    if (
      existing === 0 ||
      existing === 1 ||
      existing === 2 ||
      existing === 3
    ) {
      baseWeights[existing] *= 0.2;
    }
  }

  const total = baseWeights[0] + baseWeights[1] + baseWeights[2] + baseWeights[3];
  let roll = Math.random() * total;
  for (let v = 0; v < 4; v++) {
    roll -= baseWeights[v];
    if (roll <= 0) {
      return v as PartVariant;
    }
  }
  return 3;
}

/**
 * Builds a lively 3-card sweep order visiting the 3 non-chosen variants
 * so the final lock onto `chosenVariant` is always a distinct, unmistakable snap.
 */
export function buildCpuSweepSequence(
  chosenVariant: PartVariant,
): [PartVariant, PartVariant, PartVariant] {
  const others = ([0, 1, 2, 3] as PartVariant[]).filter(
    (v) => v !== chosenVariant,
  );
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  return [others[0], others[1], others[2]];
}

export function stageToPartKey(stage: number): ModularPartKey | null {
  if (stage === 1 || stage === 2 || stage === 3 || stage === 4 || stage === 5) {
    return STAGE_TO_PART_KEY[stage];
  }
  return null;
}

export function createBox(index: number, digit: number): DoodleBox {
  return {
    index,
    digit,
    stage: 0,
    partStyles: createEmptyPartStyles(),
    shotsFired: 0,
    rebuildHits: 0,
    lastSketchedStage: 0,
    lastUpdateNonce: 0,
    crossOutActive: false,
    erasing: false,
  };
}

export function createOnlineCompetitors(
  hostPlayer: {name: string; inkId: string; digits: number[]},
  guestPlayer: {name: string; inkId: string; digits: number[]},
): Competitor[] {
  const hostInk =
    INK_PALETTE.find((i) => i.id === hostPlayer.inkId) ?? INK_PALETTE[0];
  const guestInk =
    INK_PALETTE.find((i) => i.id === guestPlayer.inkId && i.id !== hostInk.id) ??
    INK_PALETTE.find((i) => i.id !== hostInk.id) ??
    INK_PALETTE[1];

  return [
    {
      id: 'online-host',
      name: hostPlayer.name.trim().slice(0, 16) || 'Host',
      isCpu: false,
      inkId: hostInk.id,
      inkHex: hostInk.hex,
      inkSoftBg: hostInk.softBg,
      kills: 0,
      shotsFiredTotal: 0,
      restTurns: 0,
      boxes: [...hostPlayer.digits].map((digit, idx) => createBox(idx, digit)),
    },
    {
      id: 'online-guest',
      name: guestPlayer.name.trim().slice(0, 16) || 'Guest',
      isCpu: false,
      inkId: guestInk.id,
      inkHex: guestInk.hex,
      inkSoftBg: guestInk.softBg,
      kills: 0,
      shotsFiredTotal: 0,
      restTurns: 0,
      boxes: [...guestPlayer.digits].map((digit, idx) => createBox(idx, digit)),
    },
  ];
}

export function createCompetitors(
  setup: MatchSetup,
  rules: HouseRules,
  humanCosmetics?: {specialInkId?: string; penStyleId?: string},
): Competitor[] {
  const playerInk =
    INK_PALETTE.find((i) => i.id === setup.inkId) ?? INK_PALETTE[0];
  const usedInkIds = new Set<string>([playerInk.id]);

  const human: Competitor = {
    id: 'human',
    name: setup.playerName.trim() || 'You',
    isCpu: false,
    inkId: playerInk.id,
    inkHex: playerInk.hex,
    inkSoftBg: playerInk.softBg,
    specialInkId:
      humanCosmetics?.specialInkId &&
      humanCosmetics.specialInkId !== 'ink_standard'
        ? humanCosmetics.specialInkId
        : undefined,
    penStyleId: humanCosmetics?.penStyleId ?? 'pen_ballpoint',
    kills: 0,
    shotsFiredTotal: 0,
    restTurns: 0,
    boxes: [...setup.digits].map((digit, idx) => createBox(idx, digit)),
  };

  const competitors: Competitor[] = [human];

  if (setup.mode === 'local') {
    const friendInk =
      INK_PALETTE.find((i) => i.id === setup.friendInkId && i.id !== human.inkId) ??
      INK_PALETTE.find((i) => i.id !== human.inkId) ??
      INK_PALETTE[1];
    competitors.push({
      id: 'friend',
      name: setup.friendName.trim() || 'Friend',
      isCpu: false,
      inkId: friendInk.id,
      inkHex: friendInk.hex,
      inkSoftBg: friendInk.softBg,
      kills: 0,
      shotsFiredTotal: 0,
      restTurns: 0,
      boxes: [...setup.friendDigits].map((digit, idx) => createBox(idx, digit)),
    });
    return competitors;
  }

  for (let i = 0; i < setup.rivalCount; i++) {
    const template = CPU_CLASSMATES[i] ?? {
      name: `CPU ${i + 1}`,
      defaultInkId: 'red',
    };
    let ink = INK_PALETTE.find(
      (opt) => opt.id === template.defaultInkId && !usedInkIds.has(opt.id),
    );
    if (!ink) {
      ink =
        INK_PALETTE.find((opt) => !usedInkIds.has(opt.id)) ?? INK_PALETTE[1];
    }
    usedInkIds.add(ink.id);

    const digits = pickCpuDigits(
      setup.digits,
      setup.difficulty,
      rules.shareRoll,
    );

    competitors.push({
      id: `cpu-${i + 1}`,
      name: template.name,
      isCpu: true,
      inkId: ink.id,
      inkHex: ink.hex,
      inkSoftBg: ink.softBg,
      kills: 0,
      shotsFiredTotal: 0,
      restTurns: 0,
      boxes: digits.map((digit, idx) => createBox(idx, digit)),
    });
  }

  return competitors;
}

/**
 * Returns how many matching hits are required at Stage 5 (Gun) to load a Bullet (Stage 6).
 * 1st bullet (shotsFired = 0): 1 hit.
 * 2nd bullet (shotsFired = 1): 2 hits.
 * 3rd bullet (shotsFired = 2): 3 hits, etc.
 */
export function getRequiredReloadHits(
  competitor: Competitor,
  box: DoodleBox,
  rules: HouseRules,
): number {
  const shots =
    rules.reloadScope === 'player'
      ? competitor.shotsFiredTotal
      : box.shotsFired;
  return shots + 1;
}

export interface RollApplyResult {
  competitors: Competitor[];
  humanPartsGained: number;
  newlyArmedIds: string[];
  matchedCompIds: string[];
  matchedSummaries: string[];
  anyMatched: boolean;
  pendingHumanStylePick: PendingStylePick | null;
  pendingCpuStylePicks: PendingCpuStylePick[];
}

/**
 * Applies a rolled last digit (0-9) across eligible competitors according to Share Roll
 * and Escalating Reload rules.
 * - When a human box earns stage 1 (Head), 2 (Body), 3 (Legs), 4 (Arms/Hands), or 5 (Weapon),
 *   its stage increment is deferred into `pendingHumanStylePick` so the live 4-style
 *   picker pops up before sketching the part.
 * - When a CPU box earns stage 1..5, it selects across all 4 variations via
 *   `chooseCpuPartVariant` and defers commitment into `pendingCpuStylePicks` so the
 *   non-blocking CPU Style Pick Showcase can animate before sketching the part.
 * - Stage 5 -> Stage 6 (Bullet / Escalating Reload) preserves the box's chosen `partStyles.gun`
 *   and applies immediately with zero interruption.
 */
export function applyRolledDigit(
  competitors: Competitor[],
  activeTurnIndex: number,
  digit: number,
  rules: HouseRules,
  nonce: number,
  page = 0,
  difficulty: Difficulty = 'normal',
): RollApplyResult {
  let humanPartsGained = 0;
  const newlyArmedIds: string[] = [];
  const matchedCompIds: string[] = [];
  const matchedSummaries: string[] = [];
  const pendingCpuStylePicks: PendingCpuStylePick[] = [];
  let anyMatched = false;
  const pendingHolder: {pick: PendingStylePick | null} = {pick: null};

  const updated = competitors.map((comp, compIdx) => {
    const eligible = rules.shareRoll || compIdx === activeTurnIndex;
    if (!eligible) return comp;

    let changed = false;
    const nextBoxes = comp.boxes.map((box) => {
      if (box.digit !== digit) return box;
      anyMatched = true;
      if (!matchedCompIds.includes(comp.id)) {
        matchedCompIds.push(comp.id);
      }

      if (box.stage >= 6) {
        matchedSummaries.push(`${comp.name} #${digit} already armed`);
        return box;
      }

      if (box.stage < 5) {
        const nextStage = (box.stage + 1) as 1 | 2 | 3 | 4 | 5;
        const partKey = STAGE_TO_PART_KEY[nextStage];

        // Human player chooses among 4 modular styles live
        if (!comp.isCpu) {
          pendingHolder.pick = {
            boxIndex: box.index,
            digit: box.digit,
            targetStage: nextStage,
            partKey,
            actorIdx: activeTurnIndex,
            page,
            rollNonce: nonce,
            existingStyles: {...box.partStyles},
            otherMatchedSummaries: [],
            otherNewlyArmedIds: [],
            otherMatchedCompIds: [],
            deferredCpuStylePicks: [],
          };
          return box;
        }

        // CPU rival picks among all 4 variations (0..3) and showcases via non-blocking strip
        const cpuVariant = chooseCpuPartVariant(
          comp,
          box.index,
          partKey,
          difficulty,
        );
        pendingCpuStylePicks.push({
          compIndex: compIdx,
          compId: comp.id,
          compName: comp.name,
          inkHex: comp.inkHex,
          inkSoftBg: comp.inkSoftBg,
          boxIndex: box.index,
          digit: box.digit,
          targetStage: nextStage,
          partKey,
          chosenVariant: cpuVariant,
          existingStyles: {...box.partStyles},
          page,
          rollNonce: nonce,
        });
        return box;
      }

      changed = true;
      if (!comp.isCpu) humanPartsGained += 1;

      // Stage 5 (Weapon) -> Reloading Bullet (Stage 6) with Escalating Reload
      // Preserves existing `box.partStyles.gun` intact!
      const req = getRequiredReloadHits(comp, box, rules);
      const nextHits = box.rebuildHits + 1;
      if (nextHits >= req) {
        newlyArmedIds.push(`${comp.id}:${box.index}`);
        matchedSummaries.push(`${comp.name} #${digit} LOADED!`);
        return {
          ...box,
          stage: 6,
          rebuildHits: 0,
          lastSketchedStage: 6,
          lastUpdateNonce: nonce,
        };
      }

      matchedSummaries.push(
        `${comp.name} #${digit} reload ${nextHits}/${req}`,
      );
      return {
        ...box,
        rebuildHits: nextHits,
        lastSketchedStage: 5,
        lastUpdateNonce: nonce,
      };
    });

    return changed ? {...comp, boxes: nextBoxes} : comp;
  });

  const pendingHumanStylePick: PendingStylePick | null = pendingHolder.pick
    ? {
        ...pendingHolder.pick,
        otherMatchedSummaries: [...matchedSummaries],
        otherNewlyArmedIds: [...newlyArmedIds],
        otherMatchedCompIds: [...matchedCompIds],
        deferredCpuStylePicks: [...pendingCpuStylePicks],
      }
    : null;

  return {
    competitors: updated,
    humanPartsGained,
    newlyArmedIds,
    matchedCompIds,
    matchedSummaries,
    anyMatched,
    pendingHumanStylePick,
    pendingCpuStylePicks,
  };
}

/**
 * Commits one or more deferred CPU modular style picks (Stage 1..5), updating each
 * CPU box's stage, `partStyles[partKey]`, and stroke draw-in trigger nonce.
 */
export function applyCpuStylePicks(
  competitors: Competitor[],
  picks: PendingCpuStylePick[],
  primaryPick?: PendingCpuStylePick,
): {
  competitors: Competitor[];
  summaries: string[];
  bannerText: string;
} {
  if (picks.length === 0) {
    return {competitors, summaries: [], bannerText: ''};
  }

  const pickByKey = new Map<string, PendingCpuStylePick>();
  const summaries: string[] = [];

  for (const pick of picks) {
    pickByKey.set(`${pick.compIndex}:${pick.boxIndex}`, pick);
    const partMeta = PART_STYLE_CATALOG[pick.partKey];
    const styleName = partMeta.variants[pick.chosenVariant].name;
    summaries.push(
      pick.partKey === 'gun'
        ? `${pick.compName} #${pick.digit} +${styleName}`
        : `${pick.compName} #${pick.digit} +${partMeta.label} (${styleName})`,
    );
  }

  const updated = competitors.map((comp, compIdx) => {
    let changed = false;
    const nextBoxes = comp.boxes.map((box) => {
      const pick = pickByKey.get(`${compIdx}:${box.index}`);
      if (!pick) return box;
      changed = true;
      return {
        ...box,
        stage: pick.targetStage,
        partStyles: {
          ...box.partStyles,
          [pick.partKey]: pick.chosenVariant,
        },
        lastSketchedStage: pick.targetStage,
        lastUpdateNonce: pick.rollNonce,
      };
    });
    return changed ? {...comp, boxes: nextBoxes} : comp;
  });

  const featured = primaryPick ?? picks[0];
  const featuredPart = PART_STYLE_CATALOG[featured.partKey];
  const featuredStyle = featuredPart.variants[featured.chosenVariant].name;
  const actionPhrase =
    featured.partKey === 'gun'
      ? `equipped ${featuredStyle}`
      : `sketched ${featuredStyle} ${featuredPart.label}`;
  const bannerText =
    picks.length > 1
      ? `${featured.compName} ${actionPhrase} on #${featured.digit} (+${picks.length - 1} rival)!`
      : `${featured.compName} ${actionPhrase} on #${featured.digit}!`;

  return {competitors: updated, summaries, bannerText};
}

/**
 * Applies the human player's chosen style variant (0..3) for a pending modular part pick
 * (Stage 1 Head, Stage 2 Body, Stage 3 Legs, Stage 4 Arms/Hands, or Stage 5 Weapon).
 */
export function applyHumanStylePick(
  competitors: Competitor[],
  pending: PendingStylePick,
  variant: HeadVariant,
): {
  competitors: Competitor[];
  summary: string;
  styleName: string;
} {
  const partMeta = PART_STYLE_CATALOG[pending.partKey];
  const bonusMeta =
    pending.partKey === 'head' && variant >= 4
      ? BONUS_HEAD_META.find((b) => b.variant === variant)
      : undefined;
  const styleName = bonusMeta
    ? bonusMeta.name
    : partMeta.variants[(variant <= 3 ? variant : 0) as PartVariant].name;
  const humanName = competitors[0]?.name ?? 'You';
  const summary =
    pending.partKey === 'gun'
      ? `${humanName} #${pending.digit} +${styleName}`
      : `${humanName} #${pending.digit} +${partMeta.label} (${styleName})`;

  const updated = competitors.map((comp, compIdx) => {
    if (compIdx !== 0) return comp;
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
              lastUpdateNonce: pending.rollNonce,
            }
          : box,
      ),
    };
  });

  return {competitors: updated, summary, styleName};
}

/**
 * Generates a random textbook page number between minBookPage (10) and maxBookPage (999).
 * When an explicit deterministic `rng` is passed (Seeded Challenge duel), bypasses random
 * assist nudges so every player gets the exact same book page sequence.
 */
export function rollTextbookPage(
  humanDigits: number[],
  isHumanTurn: boolean,
  assistEnabled: boolean,
  rng?: () => number,
): {page: number; digit: number} {
  const rand = rng ?? Math.random;
  const minP = getConfig('minBookPage');
  const maxP = getConfig('maxBookPage');
  let page = Math.floor(rand() * (maxP - minP + 1)) + minP;
  let digit = page % 10;

  if (
    !rng &&
    isHumanTurn &&
    assistEnabled &&
    !humanDigits.includes(digit) &&
    rand() < 0.18
  ) {
    const luckyDigit =
      humanDigits[Math.floor(rand() * humanDigits.length)];
    const tens = Math.floor(page / 10);
    page = Math.max(minP, Math.min(maxP, tens * 10 + luckyDigit));
    digit = page % 10;
  }

  return {page, digit};
}

export interface TargetChoice {
  shooterBoxIndex: number;
  targetCompIndex: number;
  targetBoxIndex: number;
}

/**
 * Selects a target for a CPU rival based on Difficulty (Easy / Normal / Hard)
 * and optional Assist mode.
 */
export function chooseCpuShotTarget(
  competitors: Competitor[],
  cpuIndex: number,
  difficulty: Difficulty,
  assistEnabled: boolean,
): TargetChoice | null {
  const cpu = competitors[cpuIndex];
  if (!cpu) return null;

  const armedBoxes = cpu.boxes.filter((b) => b.stage >= 6);
  if (armedBoxes.length === 0) return null;

  // Pick shooter box with lowest shotsFired to minimize reload escalation
  const shooterBox = [...armedBoxes].sort(
    (a, b) => a.shotsFired - b.shotsFired,
  )[0];

  const candidates: {
    compIdx: number;
    boxIdx: number;
    stage: number;
    kills: number;
    isHuman: boolean;
    rebuildHits: number;
  }[] = [];

  competitors.forEach((comp, compIdx) => {
    if (compIdx === cpuIndex) return;
    comp.boxes.forEach((box, boxIdx) => {
      candidates.push({
        compIdx,
        boxIdx,
        stage: box.stage,
        kills: comp.kills,
        isHuman: !comp.isCpu,
        rebuildHits: box.rebuildHits,
      });
    });
  });

  if (candidates.length === 0) return null;

  // Easy AI (or Assist nudge 35% of the time): random opponent box
  if (difficulty === 'easy' || (assistEnabled && Math.random() < 0.35)) {
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    return {
      shooterBoxIndex: shooterBox.index,
      targetCompIndex: pick.compIdx,
      targetBoxIndex: pick.boxIdx,
    };
  }

  if (difficulty === 'normal') {
    const maxStage = Math.max(...candidates.map((c) => c.stage));
    const best = candidates.filter((c) => c.stage === maxStage);
    const pick = best[Math.floor(Math.random() * best.length)];
    return {
      shooterBoxIndex: shooterBox.index,
      targetCompIndex: pick.compIdx,
      targetBoxIndex: pick.boxIdx,
    };
  }

  // Hard AI: prioritize armed (stage 6) or stage 5 threats on the leading opponent
  const scored = candidates.map((c) => {
    let threat = c.stage * 10 + c.rebuildHits * 4 + c.kills * 8;
    if (c.stage === 6) threat += 35;
    else if (c.stage === 5) threat += 15;
    threat += Math.random() * 2;
    return {...c, threat};
  });
  scored.sort((a, b) => b.threat - a.threat);
  const pick = scored[0];
  return {
    shooterBoxIndex: shooterBox.index,
    targetCompIndex: pick.compIdx,
    targetBoxIndex: pick.boxIdx,
  };
}
