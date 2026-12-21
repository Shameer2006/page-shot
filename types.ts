export type Difficulty = 'easy' | 'normal' | 'hard';

export type ReloadScope = 'box' | 'player';

export type CutsceneMode = 'full' | 'fast';

export interface HouseRules {
  shareRoll: boolean;
  restAfterShot: boolean;
  reloadScope: ReloadScope;
  killsToWin: number;
  cutsceneMode: CutsceneMode;
}

export type GameMode = 'cpu' | 'local';

export interface MatchSetup {
  mode: GameMode;
  playerName: string;
  inkId: string;
  digits: number[]; // 4 unique digits 0-9
  friendName: string;
  friendInkId: string;
  friendDigits: number[];
  rivalCount: 1 | 2 | 3;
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
  actorIdx: number; // active turn player who flipped the book
  page: number;
  rollNonce: number;
  existingStyles: BoxPartStyles;
  otherMatchedSummaries: string[];
  otherNewlyArmedIds: string[];
  otherMatchedCompIds: string[];
  deferredCpuStylePicks: PendingCpuStylePick[];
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
  trail: {x: number; y: number}[];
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
  lastShareRewardDate?: string; // YYYY-MM-DD anti-spam cap for +10 Ink daily share reward
  localFriendRewardDate?: string;
  localFriendRewardInk?: number;
}

export interface MatchOutcomeSummary {
  mode: GameMode;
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
  challengeBeaten?: boolean;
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
  kind:
    | 'daily'
    | 'daily_bonus'
    | 'weekly'
    | 'achievement'
    | 'rank_unlock'
    | 'challenge';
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

// ==================== SCORE CARD & SEEDED CHALLENGE LINK ====================

export type ScoreCardFormat = 'square' | 'story';

export interface ChallengePayload {
  v: 1;
  s: number; // 32-bit unsigned PRNG seed
  n: string; // challenger nickname (sanitized max 14 chars)
  d: [number, number, number, number]; // 4 unique digits 0-9
  k: number; // killsToWin (2-5)
  r: 1 | 2 | 3; // CPU rival count (1-3)
  diff: Difficulty;
  sr: 0 | 1; // shareRoll flag
  my: number; // challenger kills
  opp: number; // top rival kills
  t: number; // turns/flips taken
  won: 0 | 1; // did challenger win
}

export interface ScoreCardFighterSnapshot {
  name: string;
  inkHex: string;
  specialInkId?: string;
  penStyleId?: string;
  isCpu: boolean;
  stage: number;
  partStyles: BoxPartStyles;
  kills: number;
  digit: number;
}

export interface MatchScoreCardData {
  won: boolean;
  challengeBeaten: boolean;
  playerName: string;
  rivalName: string;
  playerKills: number;
  rivalKills: number;
  killsToWin: number;
  pagesFlipped: number;
  bulletsFired: number;
  turnsTaken: number;
  favoriteDigit: number;
  difficulty: Difficulty;
  rankLabel: string;
  score: number;
  winnerInkHex: string;
  winnerSpecialInkId?: string;
  paperStyleId: string;
  deskThemeId: string;
  playerFighter: ScoreCardFighterSnapshot;
  rivalFighter: ScoreCardFighterSnapshot;
  challengeCode: string;
  challengeUrl: string;
}
