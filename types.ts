export type Difficulty = 'easy' | 'normal' | 'hard';

export type ReloadScope = 'box' | 'player';

export type CutsceneMode = 'full' | 'fast';

export interface HouseRules {
  shareRoll: boolean;
  restAfterShot: boolean;
  reloadScope: ReloadScope;
  killsToWin: number;
  cutsceneMode: CutsceneMode;
  turnTimerEnabled?: boolean; // Optional 30s turn timer for online duels (off by default)
}

export type GameMode = 'cpu' | 'local' | 'online';

export interface Player2Setup {
  name: string;
  inkId: string;
  digits: number[]; // 4 unique digits 0-9
}

export interface MatchSetup {
  gameMode: GameMode;
  playerName: string;
  inkId: string;
  digits: number[]; // 4 unique digits 0-9
  player2: Player2Setup;
  rivalCount: 0 | 1 | 2 | 3;
  difficulty: Difficulty;
}

export interface PlayerStats {
  bestScore: number;
  winStreak: number;
  bestStreak: number;
  wins: number;
}

export type PartVariant = 0 | 1 | 2 | 3; // 4 hand-sketched starter variations per customizable part
export type HeadVariant = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7; // 4 starter heads + 4 unlockable bonus heads

export type ModularPartKey = 'head' | 'body' | 'legs' | 'arms' | 'gun';
export type CustomizablePartKey = ModularPartKey;

export interface BoxPartStyles {
  head: HeadVariant | null;
  body: PartVariant | null;
  legs: PartVariant | null;
  arms: PartVariant | null;
  gun: PartVariant | null;
}

export interface DoodleBox {
  index: number; // 0..3
  digit: number; // 0..9
  stage: number; // 0..6 (0=empty, 1=head, 2=body, 3=legs, 4=arms, 5=gun/weapon, 6=bullet)
  partStyles: BoxPartStyles; // per-box modular design choices for stages 1..5
  shotsFired: number; // shots fired from this box
  rebuildHits: number; // partial reload hits accumulated at stage 5
  lastSketchedStage: number; // triggers SVG stroke draw-in animation
  lastUpdateNonce: number; // increments when box changes
  crossOutActive: boolean; // shows angry ink scribble before eraser wipe
  erasing: boolean; // true while eraser is sweeping across box
}

export interface PendingCpuStylePick {
  compIndex: number;
  compId: string;
  compName: string;
  inkHex: string;
  inkSoftBg: string;
  boxIndex: number;
  digit: number;
  targetStage: 1 | 2 | 3 | 4 | 5;
  partKey: ModularPartKey;
  chosenVariant: PartVariant;
  existingStyles: BoxPartStyles;
  page: number;
  rollNonce: number;
}

export interface CpuStyleShowcaseState {
  primaryPick: PendingCpuStylePick;
  extraCount: number;
  highlightedVariant: PartVariant;
  isLocked: boolean;
}

export interface PendingStylePick {
  boxIndex: number;
  digit: number;
  targetStage: 1 | 2 | 3 | 4 | 5;
  partKey: ModularPartKey;
  ownerIdx: number; // competitor index who owns the matching box
  actorIdx: number; // active turn player who flipped the book
  page: number;
  rollNonce: number;
  existingStyles: BoxPartStyles;
  otherMatchedSummaries: string[];
  otherNewlyArmedIds: string[];
  otherMatchedCompIds: string[];
  deferredCpuStylePicks: PendingCpuStylePick[];
  deferredHumanStylePicks: PendingStylePick[];
}

export interface Competitor {
  id: string;
  name: string;
  isCpu: boolean;
  inkId: string;
  inkHex: string;
  inkSoftBg: string;
  specialInkId?: string;
  penStyleId?: string;
  kills: number;
  shotsFiredTotal: number;
  restTurns: number;
  boxes: DoodleBox[];
}

export type TurnPhase =
  | 'PLAYER_FLIP' // Human can flip book (or shoot if already armed from share roll)
  | 'FLIPPING' // Book page flutter animation in progress
  | 'PLAYER_PICK_STYLE' // Human picks 1 of 4 modular doodle styles for stages 1..5
  | 'CPU_PICK_STYLE' // Non-blocking CPU style-selection showcase strip for stages 1..5
  | 'PLAYER_SHOOT' // Human has >=1 armed box after flipping and picks target (or passes)
  | 'SHOT_ANIM' // Bullet travel -> scribble cross-out -> eraser wipe
  | 'CPU_THINKING' // CPU turn pause before flipping/shooting
  | 'MATCH_OVER';

export interface RollLogEntry {
  id: number;
  actorName: string;
  actorInk: string;
  page?: number;
  digit?: number;
  summary: string;
  kind: 'roll' | 'shot' | 'rest' | 'system';
}

export type EraserWipeMode = 'sweep' | 'diagonal' | 'scrub' | 'fast-sweep';

export type BoxKillFx =
  | 'recoil-pistol'
  | 'lean-katana'
  | 'shake-ak'
  | 'spin-gatling'
  | 'hit-rattle'
  | 'katana-hide'
  | 'wipe-hide'
  | null;

export interface BoxRectSnapshot {
  x: number; // center X relative to playfield
  y: number; // center Y relative to playfield
  left: number;
  top: number;
  w: number;
  h: number;
  figLeft: number;
  figTop: number;
  figW: number;
  figH: number;
}

export interface KillAnimState {
  id: number;
  weaponVariant: PartVariant;
  phase: 'anticipation' | 'travel' | 'impact' | 'wipe';
  shooterId: string;
  shooterBoxIdx: number;
  shooterIsCpu: boolean;
  shooterInk: string;
  shooterRect: BoxRectSnapshot;
  victimId: string;
  victimBoxIdx: number;
  victimIsCpu: boolean;
  victimInk: string;
  victimStage: number;
  victimPartStyles: BoxPartStyles;
  victimRect: BoxRectSnapshot;
  playfieldW: number;
  playfieldH: number;
  totalDurationMs: number;
  phaseStartNonce: number;
  burstShotCount: number; // used for staggered AK-47 / Gatling callouts & muzzle pops
  muzzleFlashOn: boolean;
  akRingCount: number; // 0..3 staggered impact rings
}

export interface BulletVfx {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  weaponVariant: PartVariant;
  elapsed: number;
  duration: number;
  arcHeight?: number;
  radius?: number;
  trail: { x: number; y: number }[];
}

export interface EraserVfx {
  id: number;
  centerX: number;
  centerY: number;
  boxW: number;
  boxH: number;
  mode: EraserWipeMode;
  elapsed: number;
  duration: number;
}

export interface ParticleVfx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  shape: 'crumb' | 'ink' | 'sparkle' | 'smoke';
}

export type EmoteId =
  | 'laugh'
  | 'smug'
  | 'shush'
  | 'cry'
  | 'angry'
  | 'gg'
  | 'yawn'
  | 'oops'
  | 'slowclap'
  | 'sweat'
  | 'bye'
  | 'shrug'
  | 'clown'
  | 'crymore'
  | 'ez'
  | 'crownflex';

export interface ActiveEmoteBubble {
  id: number;
  senderId: string;
  senderName: string;
  senderInk: string;
  isCpu: boolean;
  emoteId: EmoteId;
  agitated?: boolean;
  createdAt: number;
  durationMs: number;
}

export type DuelBeat = 'intro' | 'exchange' | 'finish' | 'stamp' | 'wipe';

export interface DuelCutsceneState {
  id: number;
  mode: CutsceneMode;
  weaponVariant: PartVariant;
  defenderWeaponVariant: PartVariant | null;
  beat: DuelBeat;
  attackerCompIdx: number;
  attackerId: string;
  attackerName: string;
  attackerInk: string;
  attackerSpecialInk?: string;
  attackerPenStyle?: string;
  attackerDigit: number;
  attackerBoxIdx: number;
  attackerStage: number;
  attackerPartStyles: BoxPartStyles;
  defenderCompIdx: number;
  defenderId: string;
  defenderName: string;
  defenderInk: string;
  defenderSpecialInk?: string;
  defenderPenStyle?: string;
  defenderDigit: number;
  defenderBoxIdx: number;
  defenderStage: number;
  defenderPartStyles: BoxPartStyles;
  defenderArmed: boolean;
  defenderGhost: boolean;
  totalDurationMs: number;
  wipeDurationMs: number;
  skipGraceActive: boolean;
  beatNonce: number;
  burstIndex: number;
}

// ==================== PROGRESSION, TASKS, ACHIEVEMENTS & ECONOMY ====================

export type RankId =
  | 'cadet'
  | 'student'
  | 'prefect'
  | 'monitor'
  | 'topper'
  | 'headmaster';

export type DailyTaskId = 'play_2' | 'draw_10' | 'kill_3' | 'clean_win';

export type WeeklyChallengeId =
  | 'wk_win_5'
  | 'wk_all_4_bullet'
  | 'wk_erase_armed'
  | 'wk_share_win'
  | 'wk_streak_3';

export type AchievementId =
  | 'ach_first_blood'
  | 'ach_page_turner'
  | 'ach_ghost_writer'
  | 'ach_eraser_master'
  | 'ach_full_squad'
  | 'ach_number_whisperer';

export type ShopCategory =
  | 'all'
  | 'ink'
  | 'pen'
  | 'head'
  | 'desk'
  | 'paper'
  | 'stamp'
  | 'sound';

export type CosmeticCategory = Exclude<ShopCategory, 'all'>;

export type SoundPackId = 'sound_pencil' | 'sound_chalk' | 'sound_marker';

export interface EquippedCosmetics {
  ink: string;
  pen: string;
  desk: string;
  paper: string;
  stamp: string;
  sound: string;
}

export interface DailyTaskProgress {
  id: DailyTaskId;
  progress: number;
  target: number;
  rewardInk: number;
  completed: boolean;
  claimed: boolean;
}

export interface WeeklyChallengeProgress {
  id: WeeklyChallengeId;
  progress: number;
  target: number;
  rewardStars: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementProgress {
  id: AchievementId;
  progress: number;
  target: number;
  rewardStars: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StreakState {
  streakDays: number; // >= 1
  lastPlayedDate: string; // YYYY-MM-DD or ''
  dailyClaimedDate: string; // YYYY-MM-DD or ''
  freePassesRemaining: number; // 0 or 1 (refills weekly)
  passWeekKey: string; // ISO week YYYY-W##
}

export interface ProfileTotals {
  duelsPlayed: number;
  duelsWon: number;
  hardWins: number;
  killsTotal: number;
  pagesFlipped: number;
  fightersErased: number;
  partsDrawn: number;
  currentWinStreak: number;
  bestWinStreak: number;
}

export interface PageShotProfile {
  version: 1;
  inkDrops: number;
  goldStars: number;
  duelScore: number;
  streak: StreakState;
  dailyDateKey: string;
  dailyTasks: DailyTaskProgress[];
  dailyBonusClaimed: boolean;
  weeklyKey: string;
  weeklyChallenges: WeeklyChallengeProgress[];
  achievements: Record<AchievementId, AchievementProgress>;
  digitsWon: number[]; // unique 0..9 digits won with
  difficultyCleared: {
    easy: boolean;
    normal: boolean;
    hard: boolean;
  };
  totals: ProfileTotals;
  unlockedIds: string[]; // cosmetic & emote unlock IDs (ready for Pass 2)
  equippedEmotes: EmoteId[]; // strictly length 6
  equipped: EquippedCosmetics;
  hasUnseenBadge: boolean;
  onlineFriendRewardDate?: string;
  onlineFriendRewardInk?: number;
}

export interface MatchOutcomeSummary {
  won: boolean;
  difficulty: Difficulty;
  humanKills: number;
  partsDrawn: number;
  pagesFlipped: number;
  turnsTaken: number;
  humanBoxesLost: number;
  reachedAll4Bullet: boolean;
  erasedArmedOpponent: boolean;
  sharedRollBonusHit: boolean;
  playerDigits: number[];
}

export interface DuelScoreBreakdown {
  base: number;
  kills: number;
  result: number;
  speed: number;
  parts: number;
  total: number;
}

export interface CompletedBadgeNotice {
  kind: 'daily' | 'daily_bonus' | 'weekly' | 'achievement' | 'rank_unlock';
  label: string;
  rewardText: string;
}

export interface MatchRewardReport {
  scoreBreakdown: DuelScoreBreakdown;
  prevScore: number;
  newScore: number;
  prevRankId: RankId;
  newRankId: RankId;
  rankedUp: boolean;
  inkEarned: number;
  starsEarned: number;
  newCompletions: CompletedBadgeNotice[];
}

export interface StreakLoginResult {
  claimedNow: boolean;
  daySlot: number; // 1..7
  inkEarned: number;
  starsEarned: number;
  usedFreePass: boolean;
  streakDropped: boolean;
  streakDays: number;
}

// ==================== ONLINE FRIEND DUEL (WEBRTC / PEERJS) ====================

export type OnlineRole = 'host' | 'guest';

export type NetConnectionStatus =
  | 'idle'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'lost';

export interface OnlinePlayerHello {
  name: string;
  ink: string;
  numbers: [number, number, number, number];
}

export interface OnlineRoomSettings {
  houseRules: HouseRules;
  killsToWin: number;
  turnTimerEnabled: boolean;
  seed: number;
}

export type OnlineLastAction =
  | {
    kind: 'flip';
    actorIdx: number;
    page: number;
    digit: number;
    matchedSummaries: string[];
  }
  | {
    kind: 'style';
    actorIdx: number;
    boxIndex: number;
    stage: 1 | 2 | 3 | 4 | 5;
    partKey: ModularPartKey;
    variant: HeadVariant;
    summary: string;
  }
  | {
    kind: 'shoot';
    shooterIdx: number;
    shooterBox: number;
    targetIdx: number;
    targetBox: number;
    weaponVariant: PartVariant;
    summary: string;
  }
  | {
    kind: 'timeout';
    actorIdx: number;
    summary: string;
  }
  | {
    kind: 'system';
    summary: string;
  };

export interface OnlineMatchSnapshot {
  competitors: Competitor[];
  turn: number;
  lastPage: number | null;
  lastDigit: number | null;
  log: RollLogEntry[];
  status: 'PLAYING' | 'VICTORY' | 'GAME_OVER';
  winnerIdx: number | null;
  turnsTaken: number;
  pagesFlipped: number;
  pendingStylePick?: {
    actorIdx: number;
    boxIndex: number;
    digit: number;
    targetStage: 1 | 2 | 3 | 4 | 5;
    partKey: ModularPartKey;
    existingStyles: BoxPartStyles;
    page: number;
    rollNonce: number;
  } | null;
  turnDeadlineMs?: number | null;
  lastAction?: OnlineLastAction | null;
  nonce: number;
}

export type OnlineMessage =
  | { v: 1; type: 'hello'; name: string; ink: string; numbers: number[] }
  | { v: 1; type: 'ready'; ready: boolean }
  | {
    v: 1;
    type: 'settings';
    houseRules: HouseRules;
    killsToWin: number;
    turnTimerEnabled: boolean;
    seed: number;
  }
  | { v: 1; type: 'start'; state: OnlineMatchSnapshot; startingTurnIdx: number }
  | {
    v: 1;
    type: 'intent';
    intentType: 'flip' | 'shoot' | 'style';
    sourceBox?: number;
    targetBox?: number;
    variant?: number;
  }
  | { v: 1; type: 'state'; state: OnlineMatchSnapshot }
  | { v: 1; type: 'rematch'; accept: boolean }
  | { v: 1; type: 'ping'; ts: number }
  | { v: 1; type: 'pong'; ts: number }
  | { v: 1; type: 'emote'; emoteId: EmoteId }
  | { v: 1; type: 'paused'; paused: boolean }
  | { v: 1; type: 'leave' }
  | { v: 1; type: 'error'; reason: 'full' | 'invalid' };
