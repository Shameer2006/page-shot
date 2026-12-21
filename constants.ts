import {SpriteConfig} from './utils/helper';

/**
 * Configuration for Page Shot.
 */
export const CONFIG = {
  // Core template & game identity
  title: {
    value: 'Page Shot',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },
  baseCanvasWidth: {
    value: 1376, // Matches desk_background.png original width
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768, // Matches desk_background.png original height
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // System Constants for the animation/VFX loop
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // Thematic palette & typography
  backgroundColor: {
    value: '#F2B766',
    type: 'color',
    label: 'Desk Wood Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#D85A30',
    type: 'color',
    label: 'Armed Accent Color',
    group: 'THEME',
  },
  paperColor: {
    value: '#FDF8EC',
    type: 'color',
    label: 'Notebook Paper Color',
    group: 'THEME',
  },
  ruledLineColor: {
    value: '#CFE0F2',
    type: 'color',
    label: 'Ruled Line Color',
    group: 'THEME',
  },
  marginLineColor: {
    value: '#F2A0A0',
    type: 'color',
    label: 'Margin Line Color',
    group: 'THEME',
  },
  stickyNoteColor: {
    value: '#FBE98A',
    type: 'color',
    label: 'Sticky Note Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Patrick Hand', 'Comic Sans MS', cursive, sans-serif",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Gameplay Rules & Tuning
  killsToWin: {
    value: 3,
    type: 'number',
    label: 'Kills to Win',
    group: 'Rules',
  },
  defaultShareRoll: {
    value: false,
    type: 'boolean',
    label: 'Share Roll (Default OFF)',
    group: 'Rules',
  },
  defaultRestAfterShot: {
    value: false,
    type: 'boolean',
    label: 'Rest After Shot',
    group: 'Rules',
  },
  scorePerPart: {
    value: 15,
    type: 'number',
    label: 'Points Per Part Sketched',
    group: 'Rules',
  },
  scorePerKnockout: {
    value: 150,
    type: 'number',
    label: 'Points Per Knockout',
    group: 'Rules',
  },
  scorePerVictimStageBonus: {
    value: 30,
    type: 'number',
    label: 'Disruption Bonus Per Stage',
    group: 'Rules',
  },
  victoryBonus: {
    value: 300,
    type: 'number',
    label: 'Victory Stamp Bonus',
    group: 'Rules',
  },
  cpuTurnDelayMs: {
    value: 750,
    type: 'number',
    label: 'CPU Turn Pace (ms)',
    group: 'Rules',
  },
  flipDurationMs: {
    value: 620,
    type: 'number',
    label: 'Book Flip Duration (ms)',
    group: 'Rules',
  },
  bookCloseDurationMs: {
    value: 480,
    type: 'number',
    label: 'Book Close Duration (ms)',
    group: 'Rules',
  },
  bulletFlightMs: {
    value: 340,
    type: 'number',
    label: 'Bullet Travel Duration (ms)',
    group: 'Rules',
  },
  eraserWipeMs: {
    value: 520,
    type: 'number',
    label: 'Eraser Wipe Duration (ms)',
    group: 'Rules',
  },
  minBookPage: {
    value: 10,
    type: 'number',
    label: 'Min Book Page',
    group: 'Rules',
  },
  maxBookPage: {
    value: 999,
    type: 'number',
    label: 'Max Book Page',
    group: 'Rules',
  },

  // Audio defaults
  defaultMusicVolume: {
    value: 0.45,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.65,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // Exact Asset Aspect Ratios & Dimensions derived from read_assets_metadata
  // desk_background.png: 1376x768
  assetDeskBgAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Desk Background Aspect Ratio',
    group: 'ASSETS',
  },
  assetDeskBgWidth: {
    value: 1376,
    type: 'number',
    label: 'Desk Background Width',
    group: 'ASSETS',
  },
  assetDeskBgHeight: {
    value: 768,
    type: 'number',
    label: 'Desk Background Height',
    group: 'ASSETS',
  },

  // open_book_prop.png: 876x616 (contentAspectRatio: 1.426)
  assetOpenBookAspectRatio: {
    value: 876 / 616,
    type: 'number',
    label: 'Open Book Aspect Ratio',
    group: 'ASSETS',
  },
  assetOpenBookWidth: {
    value: 224,
    type: 'number',
    label: 'Open Book Width',
    group: 'ASSETS',
  },
  assetOpenBookHeight: {
    value: Math.round(224 / (876 / 616)),
    type: 'number',
    label: 'Open Book Height',
    group: 'ASSETS',
  },

  // closed_book_prop.png: 618x821 (contentAspectRatio: 0.751)
  assetClosedBookAspectRatio: {
    value: 618 / 821,
    type: 'number',
    label: 'Closed Book Aspect Ratio',
    group: 'ASSETS',
  },
  assetClosedBookWidth: {
    value: Math.round(Math.round(224 / (876 / 616)) * (618 / 821)),
    type: 'number',
    label: 'Closed Book Width',
    group: 'ASSETS',
  },
  assetClosedBookHeight: {
    value: Math.round(224 / (876 / 616)),
    type: 'number',
    label: 'Closed Book Height',
    group: 'ASSETS',
  },

  // eraser_prop.png: 746x335
  assetEraserAspectRatio: {
    value: 746 / 335,
    type: 'number',
    label: 'Eraser Aspect Ratio',
    group: 'ASSETS',
  },
  assetEraserWidth: {
    value: 112,
    type: 'number',
    label: 'Eraser Width',
    group: 'ASSETS',
  },
  assetEraserHeight: {
    value: Math.round(112 / (746 / 335)),
    type: 'number',
    label: 'Eraser Height',
    group: 'ASSETS',
  },

  // gold_star_stamp.png: 619x598
  assetGoldStarAspectRatio: {
    value: 619 / 598,
    type: 'number',
    label: 'Gold Star Aspect Ratio',
    group: 'ASSETS',
  },
  assetGoldStarWidth: {
    value: 108,
    type: 'number',
    label: 'Gold Star Width',
    group: 'ASSETS',
  },
  assetGoldStarHeight: {
    value: Math.round(108 / (619 / 598)),
    type: 'number',
    label: 'Gold Star Height',
    group: 'ASSETS',
  },

  // pencil_case_prop.png: 825x660
  assetPencilCaseAspectRatio: {
    value: 825 / 660,
    type: 'number',
    label: 'Pencil Case Aspect Ratio',
    group: 'ASSETS',
  },
  assetPencilCaseWidth: {
    value: 165,
    type: 'number',
    label: 'Pencil Case Width',
    group: 'ASSETS',
  },
  assetPencilCaseHeight: {
    value: Math.round(165 / (825 / 660)),
    type: 'number',
    label: 'Pencil Case Height',
    group: 'ASSETS',
  },

  // desk_ruler_prop.png: 919x169
  assetRulerAspectRatio: {
    value: 919 / 169,
    type: 'number',
    label: 'Ruler Aspect Ratio',
    group: 'ASSETS',
  },
  assetRulerWidth: {
    value: 260,
    type: 'number',
    label: 'Ruler Width',
    group: 'ASSETS',
  },
  assetRulerHeight: {
    value: Math.round(260 / (919 / 169)),
    type: 'number',
    label: 'Ruler Height',
    group: 'ASSETS',
  },

  // desk_protractor_prop.png: 773x474
  assetProtractorAspectRatio: {
    value: 773 / 474,
    type: 'number',
    label: 'Protractor Aspect Ratio',
    group: 'ASSETS',
  },
  assetProtractorWidth: {
    value: 148,
    type: 'number',
    label: 'Protractor Width',
    group: 'ASSETS',
  },
  assetProtractorHeight: {
    value: Math.round(148 / (773 / 474)),
    type: 'number',
    label: 'Protractor Height',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 * @param key The configuration key.
 * @return The configuration value.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const PRESETS = {};

// --- Game-Specific Theme & Domain Constants ---

export interface InkOption {
  id: string;
  name: string;
  hex: string;
  softBg: string;
}

export const INK_PALETTE: InkOption[] = [
  {id: 'blue', name: 'Ballpoint Blue', hex: '#1D4ED8', softBg: '#EFF6FF'},
  {id: 'red', name: 'Teacher Red', hex: '#DC2626', softBg: '#FEF2F2'},
  {id: 'green', name: 'Gel Green', hex: '#16A34A', softBg: '#F0FDF4'},
  {id: 'purple', name: 'Grape Ink', hex: '#7C3AED', softBg: '#F5F3FF'},
  {id: 'orange', name: 'Marker Orange', hex: '#EA580C', softBg: '#FFF7ED'},
  {id: 'black', name: 'Graphite Black', hex: '#2B2B2B', softBg: '#F4F4F5'},
  {id: 'teal', name: 'Fountain Teal', hex: '#0F766E', softBg: '#F0FDFA'},
];

export const STAGE_NAMES = [
  'Empty',
  'Head',
  'Body',
  'Legs',
  'Arms',
  'Gun',
  'Bullet',
] as const;

export interface PartStyleMeta {
  variant: 0 | 1 | 2 | 3;
  name: string;
  tagline: string;
}

export const STAGE_TO_PART_KEY: Record<
  1 | 2 | 3 | 4 | 5,
  'head' | 'body' | 'legs' | 'arms' | 'gun'
> = {
  1: 'head',
  2: 'body',
  3: 'legs',
  4: 'arms',
  5: 'gun',
};

export const PART_STYLE_CATALOG: Record<
  'head' | 'body' | 'legs' | 'arms' | 'gun',
  {
    stage: 1 | 2 | 3 | 4 | 5;
    label: string;
    promptTitle: string;
    variants: [PartStyleMeta, PartStyleMeta, PartStyleMeta, PartStyleMeta];
  }
> = {
  head: {
    stage: 1,
    label: 'Head',
    promptTitle: 'Pick Head Style!',
    variants: [
      {variant: 0, name: 'Classic', tagline: 'Clean doodle'},
      {variant: 1, name: 'Spiky', tagline: 'Messy hair'},
      {variant: 2, name: 'Cap', tagline: 'Side visor'},
      {variant: 3, name: 'Crown', tagline: 'Paper crown'},
    ],
  },
  body: {
    stage: 2,
    label: 'Body',
    promptTitle: 'Pick Body Style!',
    variants: [
      {variant: 0, name: 'Stick', tagline: 'Classic line'},
      {variant: 1, name: 'Hoodie', tagline: 'Cozy jacket'},
      {variant: 2, name: 'Armor', tagline: 'Chest plate'},
      {variant: 3, name: 'Cape', tagline: 'Hero cape'},
    ],
  },
  legs: {
    stage: 3,
    label: 'Legs',
    promptTitle: 'Pick Leg Style!',
    variants: [
      {variant: 0, name: 'Classic', tagline: 'A-frame'},
      {variant: 1, name: 'Boots', tagline: 'Chunky kicks'},
      {variant: 2, name: 'Action', tagline: 'Sprint crouch'},
      {variant: 3, name: 'Spring', tagline: 'Boing coils'},
    ],
  },
  arms: {
    stage: 4,
    label: 'Hands',
    promptTitle: 'Pick Hand Style!',
    variants: [
      {variant: 0, name: 'Classic', tagline: 'Stick aim'},
      {variant: 1, name: 'Flexed', tagline: 'Hero cuffs'},
      {variant: 2, name: 'Gloved', tagline: 'Bold gloves'},
      {variant: 3, name: 'Tactical', tagline: 'Hip & brace'},
    ],
  },
  gun: {
    stage: 5,
    label: 'Weapon',
    promptTitle: 'Pick Weapon!',
    variants: [
      {variant: 0, name: 'Pistol', tagline: 'Sidearm ink'},
      {variant: 1, name: 'Katana', tagline: 'Curved blade'},
      {variant: 2, name: 'AK-47', tagline: 'Assault rifle'},
      {variant: 3, name: 'Gatling Gun', tagline: 'Rotary barrels'},
    ],
  },
};

export const CPU_CLASSMATES = [
  {name: 'Maya', defaultInkId: 'red'},
  {name: 'Sam', defaultInkId: 'green'},
  {name: 'Rory', defaultInkId: 'purple'},
] as const;

export const STORAGE_KEYS = {
  rules: 'pageshot_house_rules_v2',
  rulesLegacyV1: 'pageshot_house_rules_v1',
  setup: 'pageshot_setup_v1',
  stats: 'pageshot_stats_v1',
  audio: 'pageshot_audio_v1',
  emoteMute: 'pageshot_emote_mute_v1',
  profile: 'pageShotProfile_v1',
} as const;

export const DAILY_STREAK_REWARDS: ReadonlyArray<{
  day: number;
  ink: number;
  stars: number;
  label: string;
}> = [
  {day: 1, ink: 10, stars: 0, label: '10 Ink'},
  {day: 2, ink: 15, stars: 0, label: '15 Ink'},
  {day: 3, ink: 30, stars: 0, label: '30 Ink'},
  {day: 4, ink: 20, stars: 0, label: '20 Ink'},
  {day: 5, ink: 25, stars: 0, label: '25 Ink'},
  {day: 6, ink: 30, stars: 0, label: '30 Ink'},
  {day: 7, ink: 0, stars: 1, label: '1 Gold Star'},
];

export interface RankDef {
  id: 'cadet' | 'student' | 'prefect' | 'monitor' | 'topper' | 'headmaster';
  label: string;
  minScore: number;
  unlockIds: string[];
  unlockLabel: string;
}

export const RANKS: ReadonlyArray<RankDef> = [
  {
    id: 'cadet',
    label: 'Cadet',
    minScore: 0,
    unlockIds: [],
    unlockLabel: 'Starter Kit',
  },
  {
    id: 'student',
    label: 'Student',
    minScore: 250,
    unlockIds: ['pen_fountain', 'ink_silver'],
    unlockLabel: 'Fountain Pen & Silver Ink',
  },
  {
    id: 'prefect',
    label: 'Prefect',
    minScore: 650,
    unlockIds: ['paper_graph', 'desk_library'],
    unlockLabel: 'Graph Paper & Library Desk',
  },
  {
    id: 'monitor',
    label: 'Monitor',
    minScore: 1200,
    unlockIds: ['stamp_medal', 'head_cat'],
    unlockLabel: 'Medal Stamp & Cat Head',
  },
  {
    id: 'topper',
    label: 'Topper',
    minScore: 2000,
    unlockIds: ['ink_gold', 'emote_ez'],
    unlockLabel: 'Gold Ink & "EZ!" Sticker',
  },
  {
    id: 'headmaster',
    label: 'Headmaster',
    minScore: 3200,
    unlockIds: ['ink_rainbow', 'emote_crownflex'],
    unlockLabel: 'Rainbow Ink & "Bow down!" Sticker',
  },
];

export interface DailyTaskDef {
  id: 'play_2' | 'draw_10' | 'kill_3' | 'clean_win';
  tier: 'easy' | 'medium' | 'hard';
  title: string;
  target: number;
  rewardInk: number;
}

export const DAILY_TASK_POOL: ReadonlyArray<DailyTaskDef> = [
  {
    id: 'play_2',
    tier: 'easy',
    title: 'Play 2 duels',
    target: 2,
    rewardInk: 20,
  },
  {
    id: 'draw_10',
    tier: 'easy',
    title: 'Draw 10 body parts',
    target: 10,
    rewardInk: 20,
  },
  {
    id: 'kill_3',
    tier: 'medium',
    title: 'Get 3 kills in total',
    target: 3,
    rewardInk: 30,
  },
  {
    id: 'clean_win',
    tier: 'hard',
    title: 'Win a duel without losing a fighter',
    target: 1,
    rewardInk: 50,
  },
];

export interface WeeklyChallengeDef {
  id:
    | 'wk_win_5'
    | 'wk_all_4_bullet'
    | 'wk_erase_armed'
    | 'wk_share_win'
    | 'wk_streak_3';
  title: string;
  target: number;
  rewardStars: number;
}

export const WEEKLY_CHALLENGES: ReadonlyArray<WeeklyChallengeDef> = [
  {
    id: 'wk_win_5',
    title: 'Win 5 duels on Normal or Hard',
    target: 5,
    rewardStars: 1,
  },
  {
    id: 'wk_all_4_bullet',
    title: 'Reach a loaded bullet with all 4 fighters in one duel',
    target: 1,
    rewardStars: 1,
  },
  {
    id: 'wk_erase_armed',
    title: 'Erase an opponent fighter with an armed bullet',
    target: 1,
    rewardStars: 1,
  },
  {
    id: 'wk_share_win',
    title: 'Win a duel with a Shared Roll bonus hit',
    target: 1,
    rewardStars: 1,
  },
  {
    id: 'wk_streak_3',
    title: 'Win 3 duels in a row',
    target: 3,
    rewardStars: 2,
  },
];

export interface AchievementDef {
  id:
    | 'ach_first_blood'
    | 'ach_page_turner'
    | 'ach_ghost_writer'
    | 'ach_eraser_master'
    | 'ach_full_squad'
    | 'ach_number_whisperer';
  title: string;
  description: string;
  target: number;
  rewardStars: number;
  bonusUnlockId?: string;
  bonusLabel?: string;
}

export const ACHIEVEMENTS: ReadonlyArray<AchievementDef> = [
  {
    id: 'ach_first_blood',
    title: 'First Blood',
    description: 'Score your first kill',
    target: 1,
    rewardStars: 1,
  },
  {
    id: 'ach_page_turner',
    title: 'Page Turner',
    description: 'Flip 100 pages',
    target: 100,
    rewardStars: 1,
  },
  {
    id: 'ach_ghost_writer',
    title: 'Ghost Writer',
    description: 'Win 10 duels on Hard',
    target: 10,
    rewardStars: 2,
  },
  {
    id: 'ach_eraser_master',
    title: 'Eraser Master',
    description: 'Erase 50 fighters',
    target: 50,
    rewardStars: 1,
    bonusUnlockId: 'emote_crymore',
    bonusLabel: '+ "Tears!" Sticker',
  },
  {
    id: 'ach_full_squad',
    title: 'Full Squad',
    description: 'Complete all 4 fighters (6/6) in one duel',
    target: 1,
    rewardStars: 1,
  },
  {
    id: 'ach_number_whisperer',
    title: 'Number Whisperer',
    description: 'Win with each digit 0–9 at least once',
    target: 10,
    rewardStars: 2,
  },
];

export const DEFAULT_EQUIPPED_EMOTES = [
  'laugh',
  'smug',
  'shush',
  'cry',
  'angry',
  'gg',
] as const;

export const BONUS_HEAD_META: ReadonlyArray<{
  variant: 4 | 5 | 6 | 7;
  cosmeticId: 'head_cat' | 'head_robot' | 'head_ninja' | 'head_ghost';
  name: string;
  tagline: string;
}> = [
  {variant: 4, cosmeticId: 'head_cat', name: 'Cat', tagline: 'Whisker ears'},
  {variant: 5, cosmeticId: 'head_robot', name: 'Robot', tagline: 'Retro bot'},
  {variant: 6, cosmeticId: 'head_ninja', name: 'Ninja', tagline: 'Headband'},
  {variant: 7, cosmeticId: 'head_ghost', name: 'Ghost', tagline: 'Spooky cute'},
];

export const DEFAULT_EQUIPPED_COSMETICS = {
  ink: 'ink_standard',
  pen: 'pen_ballpoint',
  desk: 'desk_oak',
  paper: 'paper_ruled',
  stamp: 'stamp_star',
  sound: 'sound_pencil',
} as const;

export const EMOTE_TIMING = {
  playerCooldownMs: 2200,
  cpuCooldownMs: 2500,
  bubbleDurationMs: 2600,
  replyDelayMinMs: 800,
  replyDelayMaxMs: 1350,
} as const;

export const CPU_STYLE_PICK_TIMING = {
  stepMs: 180,
  lockAtMs: 540,
  commitAtMs: 890,
} as const;

export const ASSETS_MANIFEST: Record<string, string> = {
  desk_background: '/assets/images/desk_background.png',
  closed_book_prop: '/assets/images/closed_book_prop.png',
  open_book_prop: '/assets/images/open_book_prop.png',
  eraser_prop: '/assets/images/eraser_prop.png',
  gold_star_stamp: '/assets/images/gold_star_stamp.png',
  pencil_case_prop: '/assets/images/pencil_case_prop.png',
  desk_ruler_prop: '/assets/images/desk_ruler_prop.png',
  desk_protractor_prop: '/assets/images/desk_protractor_prop.png',
};

export const BACKGROUND_MUSIC_URL = '/assets/audio/bgm_classroom_desk.mp3';
