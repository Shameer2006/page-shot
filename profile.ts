import {
  ACHIEVEMENTS,
  BONUS_HEAD_META,
  DAILY_STREAK_REWARDS,
  DAILY_TASK_POOL,
  DEFAULT_EQUIPPED_COSMETICS,
  DEFAULT_EQUIPPED_EMOTES,
  RANKS,
  RankDef,
  STORAGE_KEYS,
  WEEKLY_CHALLENGES,
} from './constants';
import {
  AchievementId,
  AchievementProgress,
  CompletedBadgeNotice,
  CosmeticCategory,
  DailyTaskId,
  DailyTaskProgress,
  DuelScoreBreakdown,
  EmoteId,
  HeadVariant,
  MatchOutcomeSummary,
  MatchRewardReport,
  PageShotProfile,
  RankId,
  SoundPackId,
  StreakLoginResult,
  WeeklyChallengeProgress,
} from './types';

// ==================== EMOTE UNLOCK CATALOG (Single Source of Truth) ====================

export interface EmoteUnlockSpec {
  id: EmoteId;
  caption: string;
  moodAnim: string;
  accentBg: string;
  accentRing: string;
  ariaLabel: string;
  isTaunt: boolean;
  costType: 'free' | 'ink' | 'stars';
  cost: number;
  unlockAchievementId?: AchievementId;
  unlockRankId?: RankId;
  unlockHint: string;
}

export const EMOTE_CATALOG: ReadonlyArray<EmoteUnlockSpec> = [
  // 6 Starter Die-Cut Stickers
  {
    id: 'laugh',
    caption: 'Haha!',
    moodAnim: 'pageshot-emote-bounce',
    accentBg: '#FEF3C7',
    accentRing: '#F59E0B',
    ariaLabel: 'Laugh emote: Haha!',
    isTaunt: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'smug',
    caption: 'Too Easy',
    moodAnim: 'pageshot-emote-tilt',
    accentBg: '#E0F2FE',
    accentRing: '#0284C7',
    ariaLabel: 'Smug emote: Too Easy',
    isTaunt: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'shush',
    caption: 'Shhh!',
    moodAnim: 'pageshot-emote-sway',
    accentBg: '#F3E8FF',
    accentRing: '#7C3AED',
    ariaLabel: 'Shush emote: Shhh!',
    isTaunt: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'cry',
    caption: 'Nooo!',
    moodAnim: 'pageshot-emote-tremble',
    accentBg: '#DBEAFE',
    accentRing: '#2563EB',
    ariaLabel: 'Cry emote: Nooo!',
    isTaunt: false,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'angry',
    caption: 'Grrr!',
    moodAnim: 'pageshot-emote-shake',
    accentBg: '#FEE2E2',
    accentRing: '#DC2626',
    ariaLabel: 'Angry emote: Grrr!',
    isTaunt: false,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'gg',
    caption: 'Nice!',
    moodAnim: 'pageshot-emote-pop',
    accentBg: '#DCFCE7',
    accentRing: '#16A34A',
    ariaLabel: 'Good game emote: Nice!',
    isTaunt: false,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },

  // 6 Ink Drop Unlock Stickers
  {
    id: 'yawn',
    caption: 'Boring…',
    moodAnim: 'pageshot-emote-yawn',
    accentBg: '#EDE9FE',
    accentRing: '#6D28D9',
    ariaLabel: 'Yawn emote: Boring…',
    isTaunt: true,
    costType: 'ink',
    cost: 60,
    unlockHint: '60 Ink Drops',
  },
  {
    id: 'oops',
    caption: 'My bad!',
    moodAnim: 'pageshot-emote-oops',
    accentBg: '#FFE4E6',
    accentRing: '#E11D48',
    ariaLabel: 'Oops emote: My bad!',
    isTaunt: false,
    costType: 'ink',
    cost: 60,
    unlockHint: '60 Ink Drops',
  },
  {
    id: 'slowclap',
    caption: 'Bravo',
    moodAnim: 'pageshot-emote-clap',
    accentBg: '#FEF9C3',
    accentRing: '#CA8A04',
    ariaLabel: 'Slow clap emote: Bravo',
    isTaunt: true,
    costType: 'ink',
    cost: 80,
    unlockHint: '80 Ink Drops',
  },
  {
    id: 'sweat',
    caption: 'Phew!',
    moodAnim: 'pageshot-emote-sweat',
    accentBg: '#E0F2FE',
    accentRing: '#0369A1',
    ariaLabel: 'Sweat emote: Phew!',
    isTaunt: false,
    costType: 'ink',
    cost: 50,
    unlockHint: '50 Ink Drops',
  },
  {
    id: 'bye',
    caption: 'See ya!',
    moodAnim: 'pageshot-emote-wave',
    accentBg: '#CCFBF1',
    accentRing: '#0F766E',
    ariaLabel: 'Bye emote: See ya!',
    isTaunt: true,
    costType: 'ink',
    cost: 75,
    unlockHint: '75 Ink Drops',
  },
  {
    id: 'shrug',
    caption: 'Lucky!',
    moodAnim: 'pageshot-emote-shrug',
    accentBg: '#FFEDD5',
    accentRing: '#EA580C',
    ariaLabel: 'Shrug emote: Lucky!',
    isTaunt: true,
    costType: 'ink',
    cost: 70,
    unlockHint: '70 Ink Drops',
  },

  // 4 Gold Star / Achievement / Rank Unlock Stickers
  {
    id: 'clown',
    caption: 'Honk!',
    moodAnim: 'pageshot-emote-honk',
    accentBg: '#FCE7F3',
    accentRing: '#DB2777',
    ariaLabel: 'Clown emote: Honk!',
    isTaunt: true,
    costType: 'stars',
    cost: 2,
    unlockHint: '2 Gold Stars',
  },
  {
    id: 'crymore',
    caption: 'Tears!',
    moodAnim: 'pageshot-emote-violin',
    accentBg: '#E0E7FF',
    accentRing: '#4F46E5',
    ariaLabel: 'Crymore emote: Tears!',
    isTaunt: true,
    costType: 'stars',
    cost: 2,
    unlockAchievementId: 'ach_eraser_master',
    unlockHint: '2 Stars or Eraser Master',
  },
  {
    id: 'ez',
    caption: 'EZ!',
    moodAnim: 'pageshot-emote-cool',
    accentBg: '#DCFCE7',
    accentRing: '#059669',
    ariaLabel: 'EZ emote: EZ!',
    isTaunt: true,
    costType: 'stars',
    cost: 3,
    unlockRankId: 'topper',
    unlockHint: 'Topper Rank or 3 Stars',
  },
  {
    id: 'crownflex',
    caption: 'Bow down!',
    moodAnim: 'pageshot-emote-royal',
    accentBg: '#FEF3C7',
    accentRing: '#D97706',
    ariaLabel: 'Crown flex emote: Bow down!',
    isTaunt: true,
    costType: 'stars',
    cost: 4,
    unlockRankId: 'headmaster',
    unlockHint: 'Headmaster Rank or 4 Stars',
  },
];

export const EMOTE_CATALOG_MAP: Record<EmoteId, EmoteUnlockSpec> =
  EMOTE_CATALOG.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<EmoteId, EmoteUnlockSpec>,
  );

const ALL_EMOTE_IDS = new Set<string>(EMOTE_CATALOG.map((e) => e.id));

// ==================== COMPLETE STATIONERY SHOP COSMETIC CATALOG ====================

export interface CosmeticItemDef {
  id: string;
  category: CosmeticCategory;
  name: string;
  tagline: string;
  defaultOwned?: boolean;
  costType: 'free' | 'ink' | 'stars';
  cost: number;
  altInkCost?: number; // optional secondary Ink Drop price (e.g., Ninja head)
  unlockRankId?: RankId;
  unlockHint: string;
  headVariant?: 4 | 5 | 6 | 7;
  // Special ink visuals
  cssGradient?: string;
  gradientStops?: ReadonlyArray<{offset: string; color: string}>;
  accentHex?: string;
  softBg?: string;
  // Pen visuals
  strokeScale?: number;
  penOpacity?: number;
}

export const COSMETIC_CATALOG: ReadonlyArray<CosmeticItemDef> = [
  // --- 1. Special Inks (3 premium + 7 standard inks always free in Setup) ---
  {
    id: 'ink_silver',
    category: 'ink',
    name: 'Silver Ink',
    tagline: 'Metallic slate shimmer',
    costType: 'ink',
    cost: 100,
    unlockRankId: 'student',
    unlockHint: 'Student or 100 Ink',
    cssGradient: 'linear-gradient(135deg, #64748B 0%, #CBD5E1 50%, #475569 100%)',
    gradientStops: [
      {offset: '0%', color: '#64748B'},
      {offset: '50%', color: '#CBD5E1'},
      {offset: '100%', color: '#475569'},
    ],
    accentHex: '#475569',
    softBg: '#F1F5F9',
  },
  {
    id: 'ink_gold',
    category: 'ink',
    name: 'Metallic Gold',
    tagline: 'Honor-roll shimmer',
    costType: 'stars',
    cost: 2,
    unlockRankId: 'topper',
    unlockHint: 'Topper or 2 Stars',
    cssGradient: 'linear-gradient(135deg, #B45309 0%, #FDE047 50%, #CA8A04 100%)',
    gradientStops: [
      {offset: '0%', color: '#B45309'},
      {offset: '50%', color: '#FDE047'},
      {offset: '100%', color: '#CA8A04'},
    ],
    accentHex: '#B45309',
    softBg: '#FEFCE8',
  },
  {
    id: 'ink_rainbow',
    category: 'ink',
    name: 'Rainbow Ink',
    tagline: 'Gel-pen spectrum',
    costType: 'stars',
    cost: 3,
    unlockRankId: 'headmaster',
    unlockHint: 'Headmaster or 3 Stars',
    cssGradient:
      'linear-gradient(135deg, #DC2626 0%, #EA580C 25%, #16A34A 50%, #2563EB 75%, #7C3AED 100%)',
    gradientStops: [
      {offset: '0%', color: '#DC2626'},
      {offset: '25%', color: '#EA580C'},
      {offset: '50%', color: '#16A34A'},
      {offset: '75%', color: '#2563EB'},
      {offset: '100%', color: '#7C3AED'},
    ],
    accentHex: '#7C3AED',
    softBg: '#F5F3FF',
  },

  // --- 2. Pen Styles (5 visibly distinct sketch textures) ---
  {
    id: 'pen_ballpoint',
    category: 'pen',
    name: 'Ballpoint',
    tagline: 'Crisp classic ink',
    defaultOwned: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
    strokeScale: 1.0,
    penOpacity: 1,
  },
  {
    id: 'pen_fountain',
    category: 'pen',
    name: 'Fountain Pen',
    tagline: 'Bold calligraphic nib',
    costType: 'ink',
    cost: 90,
    unlockRankId: 'student',
    unlockHint: 'Student or 90 Ink',
    strokeScale: 1.18,
    penOpacity: 1,
  },
  {
    id: 'pen_crayon',
    category: 'pen',
    name: 'Crayon',
    tagline: 'Chunky waxy edge',
    costType: 'ink',
    cost: 80,
    unlockHint: '80 Ink',
    strokeScale: 1.28,
    penOpacity: 0.94,
  },
  {
    id: 'pen_marker',
    category: 'pen',
    name: 'Marker',
    tagline: 'Thick felt-tip stroke',
    costType: 'ink',
    cost: 100,
    unlockHint: '100 Ink',
    strokeScale: 1.4,
    penOpacity: 0.96,
  },
  {
    id: 'pen_pencil',
    category: 'pen',
    name: 'Pencil',
    tagline: 'Double sketchy lead',
    costType: 'ink',
    cost: 70,
    unlockHint: '70 Ink',
    strokeScale: 0.92,
    penOpacity: 0.88,
  },

  // --- 3. Bonus Fighter Head Doodles (4 unlockable heads sharing neck anchor) ---
  {
    id: 'head_cat',
    category: 'head',
    name: 'Cat Head',
    tagline: 'Pointy ears & whiskers',
    costType: 'ink',
    cost: 110,
    unlockRankId: 'monitor',
    unlockHint: 'Monitor or 110 Ink',
    headVariant: 4,
  },
  {
    id: 'head_robot',
    category: 'head',
    name: 'Robot Head',
    tagline: 'Retro monitor & antenna',
    costType: 'ink',
    cost: 120,
    unlockHint: '120 Ink',
    headVariant: 5,
  },
  {
    id: 'head_ninja',
    category: 'head',
    name: 'Ninja Head',
    tagline: 'Shinobi ribbon band',
    costType: 'stars',
    cost: 1,
    altInkCost: 150,
    unlockHint: '1 Star or 150 Ink',
    headVariant: 6,
  },
  {
    id: 'head_ghost',
    category: 'head',
    name: 'Ghost Head',
    tagline: 'Bouncy sheet doodle',
    costType: 'stars',
    cost: 2,
    unlockHint: '2 Gold Stars',
    headVariant: 7,
  },

  // --- 4. Desk Themes (4 cartoon school desk palettes) ---
  {
    id: 'desk_oak',
    category: 'desk',
    name: 'Honey Oak',
    tagline: 'Warm classic wood',
    defaultOwned: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'desk_library',
    category: 'desk',
    name: 'Library Table',
    tagline: 'Rich walnut & gold lamp',
    costType: 'ink',
    cost: 120,
    unlockRankId: 'prefect',
    unlockHint: 'Prefect or 120 Ink',
  },
  {
    id: 'desk_art',
    category: 'desk',
    name: 'Art-Class Desk',
    tagline: 'Birch & pastel flecks',
    costType: 'ink',
    cost: 130,
    unlockHint: '130 Ink',
  },
  {
    id: 'desk_night',
    category: 'desk',
    name: 'Night Study Lamp',
    tagline: 'Cozy midnight amber glow',
    costType: 'stars',
    cost: 2,
    unlockHint: '2 Gold Stars',
  },

  // --- 5. Notebook Paper Styles (4 L3 sheet patterns) ---
  {
    id: 'paper_ruled',
    category: 'paper',
    name: 'Ruled',
    tagline: 'Classic blue lines',
    defaultOwned: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'paper_graph',
    category: 'paper',
    name: 'Graph Paper',
    tagline: 'Fine engineering grid',
    costType: 'ink',
    cost: 90,
    unlockRankId: 'prefect',
    unlockHint: 'Prefect or 90 Ink',
  },
  {
    id: 'paper_dotted',
    category: 'paper',
    name: 'Dotted',
    tagline: 'Bullet-journal dots',
    costType: 'ink',
    cost: 90,
    unlockHint: '90 Ink',
  },
  {
    id: 'paper_blank',
    category: 'paper',
    name: 'Sketchpad',
    tagline: 'Warm cream artist page',
    costType: 'ink',
    cost: 80,
    unlockHint: '80 Ink',
  },

  // --- 6. Win Stamps (3 Victory overlay stamps) ---
  {
    id: 'stamp_star',
    category: 'stamp',
    name: 'Gold Star',
    tagline: 'Classic teacher sticker',
    defaultOwned: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'stamp_medal',
    category: 'stamp',
    name: 'Honor Medal',
    tagline: 'Ribboned academic seal',
    costType: 'stars',
    cost: 1,
    unlockRankId: 'monitor',
    unlockHint: 'Monitor or 1 Star',
  },
  {
    id: 'stamp_topper',
    category: 'stamp',
    name: '"Topper!" Stamp',
    tagline: 'Slanted rubber-ink seal',
    costType: 'stars',
    cost: 2,
    unlockHint: '2 Gold Stars',
  },

  // --- 7. Sound Packs (3 Web Audio sketch foley styles) ---
  {
    id: 'sound_pencil',
    category: 'sound',
    name: 'Pencil Scratch',
    tagline: 'Crisp graphite rasp',
    defaultOwned: true,
    costType: 'free',
    cost: 0,
    unlockHint: 'Starter',
  },
  {
    id: 'sound_chalk',
    category: 'sound',
    name: 'Chalkboard',
    tagline: 'Soft dusty chalk rub',
    costType: 'ink',
    cost: 90,
    unlockHint: '90 Ink',
  },
  {
    id: 'sound_marker',
    category: 'sound',
    name: 'Marker Squeak',
    tagline: 'Bright felt-tip chirp',
    costType: 'ink',
    cost: 100,
    unlockHint: '100 Ink',
  },
];

export const COSMETIC_CATALOG_MAP: Record<string, CosmeticItemDef> =
  COSMETIC_CATALOG.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<string, CosmeticItemDef>,
  );

export function getSpecialInkDef(inkId?: string): CosmeticItemDef | null {
  if (!inkId || inkId === 'ink_standard' || inkId === 'ink_blue') return null;
  const item = COSMETIC_CATALOG_MAP[inkId];
  return item && item.category === 'ink' ? item : null;
}

export function getPenStyleDef(penId?: string): CosmeticItemDef {
  const item = penId ? COSMETIC_CATALOG_MAP[penId] : undefined;
  return item && item.category === 'pen'
    ? item
    : COSMETIC_CATALOG_MAP['pen_ballpoint'];
}

export function normalizeLegacyCosmeticId(
  category: 'ink' | 'pen' | 'desk' | 'paper' | 'stamp' | 'sound',
  rawId: unknown,
): string {
  const fallback = DEFAULT_EQUIPPED_COSMETICS[category];
  if (typeof rawId !== 'string' || !rawId) return fallback;
  if (category === 'ink' && rawId === 'ink_blue') return 'ink_standard';
  if (category === 'paper' && rawId === 'paper_lined') return 'paper_ruled';
  if (category === 'stamp' && rawId === 'stamp_gold_star') return 'stamp_star';
  if (category === 'sound' && rawId === 'sound_classic') return 'sound_pencil';
  if (category === 'ink' && rawId === 'ink_standard') return 'ink_standard';
  const def = COSMETIC_CATALOG_MAP[rawId];
  return def && def.category === category ? rawId : fallback;
}

export function isCosmeticUnlocked(
  profile: PageShotProfile,
  itemId: string,
): boolean {
  const def = COSMETIC_CATALOG_MAP[itemId];
  if (!def) return false;
  if (def.defaultOwned || def.costType === 'free') return true;
  if (profile.unlockedIds.includes(itemId)) return true;
  if (def.unlockRankId) {
    const rankDef = RANKS.find((r) => r.id === def.unlockRankId);
    if (rankDef && profile.duelScore >= rankDef.minScore) return true;
  }
  return false;
}

export function getUnlockedHeadVariants(
  profile: PageShotProfile,
): HeadVariant[] {
  const list: HeadVariant[] = [0, 1, 2, 3];
  for (const meta of BONUS_HEAD_META) {
    if (isCosmeticUnlocked(profile, meta.cosmeticId)) {
      list.push(meta.variant);
    }
  }
  return list;
}

export function buyCosmetic(
  profile: PageShotProfile,
  itemId: string,
  payWith: 'primary' | 'ink' = 'primary',
): {profile: PageShotProfile; ok: boolean; error?: string; item?: CosmeticItemDef} {
  const def = COSMETIC_CATALOG_MAP[itemId];
  if (!def) return {profile, ok: false, error: 'Unknown item'};
  if (isCosmeticUnlocked(profile, itemId)) {
    // Already owned: equip cleanly if not a head
    if (def.category !== 'head') {
      return {profile: equipCosmetic(profile, itemId), ok: true, item: def};
    }
    return {profile, ok: true, item: def};
  }

  let inkDrops = profile.inkDrops;
  let goldStars = profile.goldStars;

  if (payWith === 'ink' && def.altInkCost !== undefined) {
    if (inkDrops < def.altInkCost) {
      return {profile, ok: false, error: `Need ${def.altInkCost} Ink Drops`};
    }
    inkDrops -= def.altInkCost;
  } else if (def.costType === 'ink') {
    if (inkDrops < def.cost) {
      return {profile, ok: false, error: `Need ${def.cost} Ink Drops`};
    }
    inkDrops -= def.cost;
  } else if (def.costType === 'stars') {
    if (goldStars < def.cost) {
      return {
        profile,
        ok: false,
        error: `Need ${def.cost} Gold Star${def.cost > 1 ? 's' : ''}`,
      };
    }
    goldStars -= def.cost;
  } else {
    return {profile, ok: false, error: 'Cannot purchase item'};
  }

  const unlockedSet = new Set(profile.unlockedIds);
  unlockedSet.add(itemId);

  const nextEquipped = {...profile.equipped};
  // Auto-equip newly purchased cosmetics for instant delight!
  if (def.category === 'ink') nextEquipped.ink = itemId;
  else if (def.category === 'pen') nextEquipped.pen = itemId;
  else if (def.category === 'desk') nextEquipped.desk = itemId;
  else if (def.category === 'paper') nextEquipped.paper = itemId;
  else if (def.category === 'stamp') nextEquipped.stamp = itemId;
  else if (def.category === 'sound') nextEquipped.sound = itemId;

  const next: PageShotProfile = {
    ...profile,
    inkDrops,
    goldStars,
    unlockedIds: Array.from(unlockedSet),
    equipped: nextEquipped,
  };
  saveProfile(next);
  return {profile: next, ok: true, item: def};
}

export function equipCosmetic(
  profile: PageShotProfile,
  itemId: string,
): PageShotProfile {
  if (itemId === 'ink_standard') {
    const next: PageShotProfile = {
      ...profile,
      equipped: {...profile.equipped, ink: 'ink_standard'},
    };
    saveProfile(next);
    return next;
  }
  const def = COSMETIC_CATALOG_MAP[itemId];
  if (!def || def.category === 'head') return profile;
  if (!isCosmeticUnlocked(profile, itemId)) return profile;

  const nextEquipped = {...profile.equipped};
  if (def.category === 'ink') nextEquipped.ink = itemId;
  else if (def.category === 'pen') nextEquipped.pen = itemId;
  else if (def.category === 'desk') nextEquipped.desk = itemId;
  else if (def.category === 'paper') nextEquipped.paper = itemId;
  else if (def.category === 'stamp') nextEquipped.stamp = itemId;
  else if (def.category === 'sound') nextEquipped.sound = itemId as SoundPackId;

  const next: PageShotProfile = {...profile, equipped: nextEquipped};
  saveProfile(next);
  return next;
}

// ==================== DATE & ISO WEEK HELPERS ====================

export function getTodayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoWeekKey(now = new Date()): string {
  const d = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function parseDateKeyUtc(key: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const dt = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(dt) ? dt : null;
}

export function daysBetweenDateKeys(fromKey: string, toKey: string): number {
  const a = parseDateKeyUtc(fromKey);
  const b = parseDateKeyUtc(toKey);
  if (a === null || b === null) return 999;
  return Math.round((b - a) / 86400000);
}

// ==================== RANK HELPERS ====================

export function getRankForScore(duelScore: number): RankDef {
  let current: RankDef = RANKS[0];
  for (const r of RANKS) {
    if (duelScore >= r.minScore) {
      current = r;
    }
  }
  return current;
}

export function getNextRankForScore(duelScore: number): RankDef | null {
  for (const r of RANKS) {
    if (duelScore < r.minScore) {
      return r;
    }
  }
  return null;
}

export function getRankProgressPct(duelScore: number): number {
  const curr = getRankForScore(duelScore);
  const next = getNextRankForScore(duelScore);
  if (!next) return 100;
  const span = Math.max(1, next.minScore - curr.minScore);
  return Math.max(0, Math.min(100, Math.round(((duelScore - curr.minScore) / span) * 100)));
}

// ==================== DETERMINISTIC DAILY & WEEKLY GENERATORS ====================

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildDailyTasksForDate(dateKey: string): DailyTaskProgress[] {
  const easyPool = DAILY_TASK_POOL.filter((t) => t.tier === 'easy');
  const easyPick = easyPool[hashString(dateKey) % easyPool.length];
  const medPick = DAILY_TASK_POOL.find((t) => t.id === 'kill_3')!;
  const hardPick = DAILY_TASK_POOL.find((t) => t.id === 'clean_win')!;

  return [easyPick, medPick, hardPick].map((def) => ({
    id: def.id,
    progress: 0,
    target: def.target,
    rewardInk: def.rewardInk,
    completed: false,
    claimed: false,
  }));
}

export function buildWeeklyChallenges(): WeeklyChallengeProgress[] {
  return WEEKLY_CHALLENGES.map((def) => ({
    id: def.id,
    progress: 0,
    target: def.target,
    rewardStars: def.rewardStars,
    completed: false,
    claimed: false,
  }));
}

export function buildInitialAchievements(): Record<
  AchievementId,
  AchievementProgress
> {
  const map = {} as Record<AchievementId, AchievementProgress>;
  for (const def of ACHIEVEMENTS) {
    map[def.id] = {
      id: def.id,
      progress: 0,
      target: def.target,
      rewardStars: def.rewardStars,
      unlocked: false,
    };
  }
  return map;
}

export function createDefaultProfile(now = new Date()): PageShotProfile {
  const today = getTodayKey(now);
  const weekKey = getIsoWeekKey(now);

  return {
    version: 1,
    inkDrops: 0,
    goldStars: 0,
    duelScore: 0,
    streak: {
      streakDays: 0,
      lastPlayedDate: '',
      dailyClaimedDate: '',
      freePassesRemaining: 1,
      passWeekKey: weekKey,
    },
    dailyDateKey: today,
    dailyTasks: buildDailyTasksForDate(today),
    dailyBonusClaimed: false,
    weeklyKey: weekKey,
    weeklyChallenges: buildWeeklyChallenges(),
    achievements: buildInitialAchievements(),
    digitsWon: [],
    difficultyCleared: {
      easy: false,
      normal: false,
      hard: false,
    },
    totals: {
      duelsPlayed: 0,
      duelsWon: 0,
      hardWins: 0,
      killsTotal: 0,
      pagesFlipped: 0,
      fightersErased: 0,
      partsDrawn: 0,
      currentWinStreak: 0,
      bestWinStreak: 0,
    },
    unlockedIds: [
      'emote_laugh',
      'emote_smug',
      'emote_shush',
      'emote_cry',
      'emote_angry',
      'emote_gg',
      DEFAULT_EQUIPPED_COSMETICS.ink,
      DEFAULT_EQUIPPED_COSMETICS.pen,
      DEFAULT_EQUIPPED_COSMETICS.desk,
      DEFAULT_EQUIPPED_COSMETICS.paper,
      DEFAULT_EQUIPPED_COSMETICS.stamp,
      DEFAULT_EQUIPPED_COSMETICS.sound,
    ],
    equippedEmotes: [...DEFAULT_EQUIPPED_EMOTES],
    equipped: {...DEFAULT_EQUIPPED_COSMETICS},
    hasUnseenBadge: false,
    lastShareRewardDate: '',
  };
}

// ==================== EMOTE OWNERSHIP & LOADOUT HELPERS ====================

export function isEmoteUnlocked(
  profile: PageShotProfile,
  emoteId: EmoteId,
): boolean {
  const spec = EMOTE_CATALOG_MAP[emoteId];
  if (!spec) return false;
  if (spec.costType === 'free') return true;
  if (profile.unlockedIds.includes(`emote_${emoteId}`)) return true;
  if (
    spec.unlockAchievementId &&
    profile.achievements[spec.unlockAchievementId]?.unlocked
  ) {
    return true;
  }
  if (spec.unlockRankId) {
    const rankDef = RANKS.find((r) => r.id === spec.unlockRankId);
    if (rankDef && profile.duelScore >= rankDef.minScore) return true;
  }
  return false;
}

export function normalizeEquippedEmotes(
  rawList: unknown,
  profile: PageShotProfile,
): EmoteId[] {
  const result: EmoteId[] = [];
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      if (
        typeof item === 'string' &&
        ALL_EMOTE_IDS.has(item) &&
        !result.includes(item as EmoteId) &&
        isEmoteUnlocked(profile, item as EmoteId)
      ) {
        result.push(item as EmoteId);
      }
      if (result.length === 6) break;
    }
  }
  for (const fallbackId of DEFAULT_EQUIPPED_EMOTES) {
    if (result.length === 6) break;
    if (!result.includes(fallbackId)) {
      result.push(fallbackId);
    }
  }
  return result.slice(0, 6);
}

// ==================== SANITIZE / LOAD / SAVE ====================

function sanitizeProfile(
  raw: Partial<PageShotProfile> | null | undefined,
  now = new Date(),
): PageShotProfile {
  const base = createDefaultProfile(now);
  if (!raw || typeof raw !== 'object') return base;

  const today = getTodayKey(now);
  const weekKey = getIsoWeekKey(now);

  const achievements = buildInitialAchievements();
  if (raw.achievements && typeof raw.achievements === 'object') {
    for (const def of ACHIEVEMENTS) {
      const saved = raw.achievements[def.id];
      if (saved && typeof saved === 'object') {
        achievements[def.id] = {
          id: def.id,
          progress: Math.max(0, Number(saved.progress) || 0),
          target: def.target,
          rewardStars: def.rewardStars,
          unlocked: Boolean(saved.unlocked),
          unlockedAt:
            typeof saved.unlockedAt === 'string' ? saved.unlockedAt : undefined,
        };
      }
    }
  }

  const dailyTasks =
    raw.dailyDateKey === today &&
    Array.isArray(raw.dailyTasks) &&
    raw.dailyTasks.length === 3
      ? raw.dailyTasks.map((t) => {
          const def = DAILY_TASK_POOL.find((d) => d.id === t.id);
          return {
            id: (def?.id ?? 'play_2') as DailyTaskId,
            progress: Math.max(0, Number(t.progress) || 0),
            target: def?.target ?? 2,
            rewardInk: def?.rewardInk ?? 20,
            completed: Boolean(t.completed),
            claimed: Boolean(t.claimed),
          };
        })
      : buildDailyTasksForDate(today);

  const weeklyChallenges =
    raw.weeklyKey === weekKey && Array.isArray(raw.weeklyChallenges)
      ? WEEKLY_CHALLENGES.map((def) => {
          const saved = raw.weeklyChallenges?.find((w) => w.id === def.id);
          return {
            id: def.id,
            progress: Math.max(0, Number(saved?.progress) || 0),
            target: def.target,
            rewardStars: def.rewardStars,
            completed: Boolean(saved?.completed),
            claimed: Boolean(saved?.claimed),
          };
        })
      : buildWeeklyChallenges();

  const mergedUnlocks = new Set<string>(base.unlockedIds);
  if (Array.isArray(raw.unlockedIds)) {
    for (const u of raw.unlockedIds) {
      if (typeof u === 'string' && u.length > 0) mergedUnlocks.add(u);
    }
  }

  const sanitized: PageShotProfile = {
    version: 1,
    inkDrops: Math.max(0, Math.floor(Number(raw.inkDrops) || 0)),
    goldStars: Math.max(0, Math.floor(Number(raw.goldStars) || 0)),
    duelScore: Math.max(0, Math.floor(Number(raw.duelScore) || 0)),
    streak: {
      streakDays: Math.max(0, Math.floor(Number(raw.streak?.streakDays) || 0)),
      lastPlayedDate:
        typeof raw.streak?.lastPlayedDate === 'string'
          ? raw.streak.lastPlayedDate
          : '',
      dailyClaimedDate:
        typeof raw.streak?.dailyClaimedDate === 'string'
          ? raw.streak.dailyClaimedDate
          : '',
      freePassesRemaining:
        raw.streak?.passWeekKey === weekKey
          ? Math.max(0, Math.min(1, Number(raw.streak.freePassesRemaining) || 0))
          : 1,
      passWeekKey: weekKey,
    },
    dailyDateKey: today,
    dailyTasks,
    dailyBonusClaimed:
      raw.dailyDateKey === today ? Boolean(raw.dailyBonusClaimed) : false,
    weeklyKey: weekKey,
    weeklyChallenges,
    achievements,
    digitsWon: Array.isArray(raw.digitsWon)
      ? Array.from(
          new Set(
            raw.digitsWon.filter(
              (d): d is number => Number.isInteger(d) && d >= 0 && d <= 9,
            ),
          ),
        ).sort((a, b) => a - b)
      : [],
    difficultyCleared: {
      easy: Boolean(raw.difficultyCleared?.easy),
      normal: Boolean(raw.difficultyCleared?.normal),
      hard: Boolean(raw.difficultyCleared?.hard),
    },
    totals: {
      duelsPlayed: Math.max(0, Math.floor(Number(raw.totals?.duelsPlayed) || 0)),
      duelsWon: Math.max(0, Math.floor(Number(raw.totals?.duelsWon) || 0)),
      hardWins: Math.max(0, Math.floor(Number(raw.totals?.hardWins) || 0)),
      killsTotal: Math.max(0, Math.floor(Number(raw.totals?.killsTotal) || 0)),
      pagesFlipped: Math.max(
        0,
        Math.floor(Number(raw.totals?.pagesFlipped) || 0),
      ),
      fightersErased: Math.max(
        0,
        Math.floor(Number(raw.totals?.fightersErased) || 0),
      ),
      partsDrawn: Math.max(0, Math.floor(Number(raw.totals?.partsDrawn) || 0)),
      currentWinStreak: Math.max(
        0,
        Math.floor(Number(raw.totals?.currentWinStreak) || 0),
      ),
      bestWinStreak: Math.max(
        0,
        Math.floor(Number(raw.totals?.bestWinStreak) || 0),
      ),
    },
    unlockedIds: Array.from(mergedUnlocks),
    equippedEmotes: [...DEFAULT_EQUIPPED_EMOTES],
    equipped: {
      ink: normalizeLegacyCosmeticId('ink', raw.equipped?.ink),
      pen: normalizeLegacyCosmeticId('pen', raw.equipped?.pen),
      desk: normalizeLegacyCosmeticId('desk', raw.equipped?.desk),
      paper: normalizeLegacyCosmeticId('paper', raw.equipped?.paper),
      stamp: normalizeLegacyCosmeticId('stamp', raw.equipped?.stamp),
      sound: normalizeLegacyCosmeticId('sound', raw.equipped?.sound),
    },
    hasUnseenBadge: Boolean(raw.hasUnseenBadge),
    lastShareRewardDate:
      typeof raw.lastShareRewardDate === 'string'
        ? raw.lastShareRewardDate
        : '',
  };

  sanitized.equippedEmotes = normalizeEquippedEmotes(
    raw.equippedEmotes,
    sanitized,
  );
  return sanitized;
}

export function saveProfile(profile: PageShotProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // ignore storage quota/privacy errors
  }
}

/**
 * Loads `pageShotProfile_v1`, rolls over daily/weekly resets, refills weekly free pass,
 * applies forgiving streak logic, and auto-grants today's login streak reward once per day.
 */
export function loadAndCheckDailyLogin(now = new Date()): {
  profile: PageShotProfile;
  loginResult: StreakLoginResult;
} {
  let parsed: Partial<PageShotProfile> | null = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.profile);
    if (raw) {
      parsed = JSON.parse(raw) as Partial<PageShotProfile>;
    }
  } catch {
    parsed = null;
  }

  const profile = sanitizeProfile(parsed, now);
  const today = getTodayKey(now);
  const weekKey = getIsoWeekKey(now);

  // Refill free pass on new ISO week (sanitizeProfile also checks this)
  if (profile.streak.passWeekKey !== weekKey) {
    profile.streak.passWeekKey = weekKey;
    profile.streak.freePassesRemaining = 1;
  }

  let usedFreePass = false;
  let streakDropped = false;
  let claimedNow = false;
  let inkEarned = 0;
  let starsEarned = 0;

  if (profile.streak.lastPlayedDate !== today) {
    if (!profile.streak.lastPlayedDate) {
      // Very first visit: immediate Day 1!
      profile.streak.streakDays = 1;
    } else {
      const gap = daysBetweenDateKeys(profile.streak.lastPlayedDate, today);
      if (gap === 1) {
        profile.streak.streakDays = Math.max(1, profile.streak.streakDays + 1);
      } else if (gap === 2 && profile.streak.freePassesRemaining > 0) {
        // Forgiving: missed 1 day uses the free pass to preserve streak!
        profile.streak.freePassesRemaining = Math.max(
          0,
          profile.streak.freePassesRemaining - 1,
        );
        usedFreePass = true;
        profile.streak.streakDays = Math.max(1, profile.streak.streakDays + 1);
      } else if (gap > 1) {
        // Forgiving fallback: drop by 1 tier (min 1) instead of wiping to zero!
        profile.streak.streakDays = Math.max(1, profile.streak.streakDays - 1);
        streakDropped = true;
      } else {
        // Clock skew backward safety
        profile.streak.streakDays = Math.max(1, profile.streak.streakDays);
      }
    }
    profile.streak.lastPlayedDate = today;
  }

  const daySlot = ((Math.max(1, profile.streak.streakDays) - 1) % 7) + 1;

  if (profile.streak.dailyClaimedDate !== today) {
    const reward = DAILY_STREAK_REWARDS[daySlot - 1] ?? DAILY_STREAK_REWARDS[0];
    profile.inkDrops += reward.ink;
    profile.goldStars += reward.stars;
    profile.streak.dailyClaimedDate = today;
    profile.hasUnseenBadge = true;
    claimedNow = true;
    inkEarned = reward.ink;
    starsEarned = reward.stars;
  }

  saveProfile(profile);

  return {
    profile,
    loginResult: {
      claimedNow,
      daySlot,
      inkEarned,
      starsEarned,
      usedFreePass,
      streakDropped,
      streakDays: profile.streak.streakDays,
    },
  };
}

// ==================== EMOTE SHOP & 6-SLOT LOADOUT ACTIONS ====================

export function buyEmote(
  profile: PageShotProfile,
  emoteId: EmoteId,
): {profile: PageShotProfile; ok: boolean; error?: string} {
  const spec = EMOTE_CATALOG_MAP[emoteId];
  if (!spec) return {profile, ok: false, error: 'Unknown sticker'};
  if (isEmoteUnlocked(profile, emoteId)) {
    return {profile, ok: true};
  }
  if (spec.costType === 'ink') {
    if (profile.inkDrops < spec.cost) {
      return {
        profile,
        ok: false,
        error: `Need ${spec.cost} Ink Drops`,
      };
    }
    const next: PageShotProfile = {
      ...profile,
      inkDrops: profile.inkDrops - spec.cost,
      unlockedIds: [...profile.unlockedIds, `emote_${emoteId}`],
    };
    saveProfile(next);
    return {profile: next, ok: true};
  }
  if (spec.costType === 'stars') {
    if (profile.goldStars < spec.cost) {
      return {
        profile,
        ok: false,
        error: `Need ${spec.cost} Gold Stars`,
      };
    }
    const next: PageShotProfile = {
      ...profile,
      goldStars: profile.goldStars - spec.cost,
      unlockedIds: [...profile.unlockedIds, `emote_${emoteId}`],
    };
    saveProfile(next);
    return {profile: next, ok: true};
  }
  return {profile, ok: false, error: 'Cannot unlock'};
}

/**
 * Places an unlocked sticker into one of the 6 active loadout slots (`0..5`).
 * If the sticker is already equipped in another slot, cleanly swaps the two slots
 * so the match tray ALWAYS holds strictly 6 unique stickers.
 */
export function equipEmoteInSlot(
  profile: PageShotProfile,
  slotIndex: number,
  emoteId: EmoteId,
): PageShotProfile {
  if (!isEmoteUnlocked(profile, emoteId)) return profile;
  const clampedSlot = Math.max(0, Math.min(5, Math.floor(slotIndex)));
  const nextSlots = [...normalizeEquippedEmotes(profile.equippedEmotes, profile)];
  const existingIdx = nextSlots.indexOf(emoteId);
  if (existingIdx === clampedSlot) return profile;

  if (existingIdx !== -1) {
    const displaced = nextSlots[clampedSlot];
    nextSlots[clampedSlot] = emoteId;
    nextSlots[existingIdx] = displaced;
  } else {
    nextSlots[clampedSlot] = emoteId;
  }

  const next: PageShotProfile = {
    ...profile,
    equippedEmotes: nextSlots.slice(0, 6),
  };
  saveProfile(next);
  return next;
}

export function clearUnseenBadge(profile: PageShotProfile): PageShotProfile {
  if (!profile.hasUnseenBadge) return profile;
  const next: PageShotProfile = {...profile, hasUnseenBadge: false};
  saveProfile(next);
  return next;
}

// ==================== DUEL END SCORING, TASKS, PROJECTS & ACHIEVEMENTS ====================

export function computeDuelScoreBreakdown(
  summary: MatchOutcomeSummary,
): DuelScoreBreakdown {
  const base = 25;
  const kills = Math.max(0, summary.humanKills) * 35;
  const result = summary.won
    ? summary.difficulty === 'hard'
      ? 160
      : summary.difficulty === 'normal'
        ? 120
        : 80
    : 0;
  // Fast-win bonus: fewer turns = extra up to +50
  const speed = summary.won
    ? Math.max(0, Math.min(50, Math.round((28 - summary.turnsTaken) * 3)))
    : 0;
  const parts = Math.max(0, summary.partsDrawn) * 4;
  return {
    base,
    kills,
    result,
    speed,
    parts,
    total: base + kills + result + speed + parts,
  };
}

export function recordMatchEnd(
  prevProfile: PageShotProfile,
  summary: MatchOutcomeSummary,
  now = new Date(),
): {profile: PageShotProfile; report: MatchRewardReport} {
  const profile = sanitizeProfile(prevProfile, now);
  const newCompletions: CompletedBadgeNotice[] = [];
  const inkBeforeLocalMatch = prevProfile.inkDrops;

  const prevScore = profile.duelScore;
  const prevRank = getRankForScore(prevScore);

  const scoreBreakdown = computeDuelScoreBreakdown(summary);
  profile.duelScore += scoreBreakdown.total;
  const newRank = getRankForScore(profile.duelScore);
  const rankedUp = newRank.id !== prevRank.id;

  let inkEarned = 0;
  let starsEarned = 0;

  // Small base Ink Drop participation reward so players always progress toward stickers
  const matchInk = summary.won
    ? summary.difficulty === 'hard'
      ? 24
      : summary.difficulty === 'normal'
        ? 18
        : 12
    : 8;
  inkEarned += matchInk;
  profile.inkDrops += matchInk;

  // Unlock every newly reached rank's cosmetic flags (ready for Pass 2 & Emote Deck)
  const unlockedSet = new Set(profile.unlockedIds);
  for (const r of RANKS) {
    if (profile.duelScore >= r.minScore && r.minScore > prevRank.minScore) {
      for (const uid of r.unlockIds) {
        if (!unlockedSet.has(uid)) {
          unlockedSet.add(uid);
        }
      }
      newCompletions.push({
        kind: 'rank_unlock',
        label: `Rank Up: ${r.label}!`,
        rewardText: r.unlockLabel,
      });
    }
  }

  // Totals & streaks
  profile.totals.duelsPlayed += 1;
  profile.totals.killsTotal += Math.max(0, summary.humanKills);
  profile.totals.fightersErased += Math.max(0, summary.humanKills);
  profile.totals.pagesFlipped += Math.max(0, summary.pagesFlipped);
  profile.totals.partsDrawn += Math.max(0, summary.partsDrawn);

  if (summary.won) {
    profile.totals.duelsWon += 1;
    profile.totals.currentWinStreak += 1;
    profile.totals.bestWinStreak = Math.max(
      profile.totals.bestWinStreak,
      profile.totals.currentWinStreak,
    );
    if (summary.difficulty === 'easy') profile.difficultyCleared.easy = true;
    if (summary.difficulty === 'normal') profile.difficultyCleared.normal = true;
    if (summary.difficulty === 'hard') {
      profile.difficultyCleared.hard = true;
      profile.totals.hardWins += 1;
    }

    // Track winning digits (0-9) for Number Whisperer
    const digitSet = new Set(profile.digitsWon);
    for (const d of summary.playerDigits) {
      if (Number.isInteger(d) && d >= 0 && d <= 9) digitSet.add(d);
    }
    profile.digitsWon = Array.from(digitSet).sort((a, b) => a - b);
  } else {
    profile.totals.currentWinStreak = 0;
  }

  // --- DAILY HOMEWORK TASKS ---
  const updatedDaily = profile.dailyTasks.map((task) => {
    if (task.claimed) return task;
    const def = DAILY_TASK_POOL.find((d) => d.id === task.id);
    let nextProgress = task.progress;
    if (task.id === 'play_2') nextProgress += 1;
    else if (task.id === 'draw_10') nextProgress += Math.max(0, summary.partsDrawn);
    else if (task.id === 'kill_3') nextProgress += Math.max(0, summary.humanKills);
    else if (
      task.id === 'clean_win' &&
      summary.won &&
      summary.humanBoxesLost === 0
    ) {
      nextProgress += 1;
    }

    const clamped = Math.min(task.target, nextProgress);
    const completed = clamped >= task.target;
    let claimed: boolean = task.claimed;
    if (completed && !claimed) {
      claimed = true;
      inkEarned += task.rewardInk;
      profile.inkDrops += task.rewardInk;
      newCompletions.push({
        kind: 'daily',
        label: def?.title ?? 'Daily Homework',
        rewardText: `+${task.rewardInk} Ink`,
      });
    }
    return {
      ...task,
      progress: clamped,
      completed,
      claimed,
    };
  });
  profile.dailyTasks = updatedDaily;

  // All-3 Daily Homework Bonus (+1 Gold Star)
  if (
    !profile.dailyBonusClaimed &&
    profile.dailyTasks.length === 3 &&
    profile.dailyTasks.every((t) => t.completed)
  ) {
    profile.dailyBonusClaimed = true;
    starsEarned += 1;
    profile.goldStars += 1;
    newCompletions.push({
      kind: 'daily_bonus',
      label: 'All 3 Homework Done!',
      rewardText: '+1 Gold Star',
    });
  }

  // --- WEEKLY PROJECTS (all 5 active) ---
  const updatedWeekly = profile.weeklyChallenges.map((wk) => {
    if (wk.claimed) return wk;
    const def = WEEKLY_CHALLENGES.find((w) => w.id === wk.id);
    let nextProgress = wk.progress;

    if (
      wk.id === 'wk_win_5' &&
      summary.won &&
      (summary.difficulty === 'normal' || summary.difficulty === 'hard')
    ) {
      nextProgress += 1;
    } else if (wk.id === 'wk_all_4_bullet' && summary.reachedAll4Bullet) {
      nextProgress = wk.target;
    } else if (wk.id === 'wk_erase_armed' && summary.erasedArmedOpponent) {
      nextProgress = wk.target;
    } else if (
      wk.id === 'wk_share_win' &&
      summary.won &&
      summary.sharedRollBonusHit
    ) {
      nextProgress = wk.target;
    } else if (wk.id === 'wk_streak_3') {
      nextProgress = Math.max(nextProgress, profile.totals.currentWinStreak);
    }

    const clamped = Math.min(wk.target, nextProgress);
    const completed = clamped >= wk.target;
    let claimed: boolean = wk.claimed;
    if (completed && !claimed) {
      claimed = true;
      starsEarned += wk.rewardStars;
      profile.goldStars += wk.rewardStars;
      newCompletions.push({
        kind: 'weekly',
        label: def?.title ?? 'Weekly Project',
        rewardText: `+${wk.rewardStars} Gold Star${wk.rewardStars > 1 ? 's' : ''}`,
      });
    }
    return {
      ...wk,
      progress: clamped,
      completed,
      claimed,
    };
  });
  profile.weeklyChallenges = updatedWeekly;

  // --- PERMANENT ACHIEVEMENTS (6 Sticker Badges) ---
  const nowIso = now.toISOString();
  for (const def of ACHIEVEMENTS) {
    const cur = profile.achievements[def.id];
    let progress = cur.progress;
    if (def.id === 'ach_first_blood') {
      progress = Math.min(def.target, profile.totals.killsTotal);
    } else if (def.id === 'ach_page_turner') {
      progress = Math.min(def.target, profile.totals.pagesFlipped);
    } else if (def.id === 'ach_ghost_writer') {
      progress = Math.min(def.target, profile.totals.hardWins);
    } else if (def.id === 'ach_eraser_master') {
      progress = Math.min(def.target, profile.totals.fightersErased);
    } else if (def.id === 'ach_full_squad') {
      progress = cur.unlocked || summary.reachedAll4Bullet ? 1 : 0;
    } else if (def.id === 'ach_number_whisperer') {
      progress = Math.min(def.target, profile.digitsWon.length);
    }

    let unlocked = cur.unlocked;
    let unlockedAt = cur.unlockedAt;
    if (!unlocked && progress >= def.target) {
      unlocked = true;
      unlockedAt = nowIso;
      starsEarned += def.rewardStars;
      profile.goldStars += def.rewardStars;
      if (def.bonusUnlockId) {
        unlockedSet.add(def.bonusUnlockId);
      }
      newCompletions.push({
        kind: 'achievement',
        label: `${def.title}!`,
        rewardText: def.bonusLabel
          ? `+${def.rewardStars} Star ${def.bonusLabel}`
          : `+${def.rewardStars} Gold Star${def.rewardStars > 1 ? 's' : ''}`,
      });
    }

    profile.achievements[def.id] = {
      id: def.id,
      progress,
      target: def.target,
      rewardStars: def.rewardStars,
      unlocked,
      unlockedAt,
    };
  }

  profile.unlockedIds = Array.from(unlockedSet);
  profile.equippedEmotes = normalizeEquippedEmotes(
    profile.equippedEmotes,
    profile,
  );

  if (summary.won && summary.challengeBeaten) {
    inkEarned += 25;
    profile.inkDrops += 25;
    newCompletions.push({
      kind: 'challenge',
      label: 'Challenge Beaten!',
      rewardText: '+25 Ink',
    });
  }

  if (newCompletions.length > 0) {
    profile.hasUnseenBadge = true;
  }

  if (summary.mode === 'local' || summary.mode === 'online') {
    const today = getTodayKey(now);
    const isOnline = summary.mode === 'online';
    const used = isOnline
      ? profile.onlineFriendRewardDate === today
        ? Math.max(0, profile.onlineFriendRewardInk ?? 0)
        : 0
      : profile.localFriendRewardDate === today
        ? Math.max(0, profile.localFriendRewardInk ?? 0)
        : 0;
    const remaining = Math.max(0, 50 - used);
    const proposedInk = Math.max(0, profile.inkDrops - inkBeforeLocalMatch);
    const allowedInk = Math.min(proposedInk, remaining);
    profile.inkDrops = inkBeforeLocalMatch + allowedInk;
    inkEarned = allowedInk;
    if (isOnline) {
      profile.onlineFriendRewardDate = today;
      profile.onlineFriendRewardInk = used + allowedInk;
    } else {
      profile.localFriendRewardDate = today;
      profile.localFriendRewardInk = used + allowedInk;
    }
  }

  saveProfile(profile);

  return {
    profile,
    report: {
      scoreBreakdown,
      prevScore,
      newScore: profile.duelScore,
      prevRankId: prevRank.id,
      newRankId: newRank.id,
      rankedUp,
      inkEarned,
      starsEarned,
      newCompletions,
    },
  };
}

/**
 * Grants +10 Ink Drops for sharing a Score Card, strictly capped once per calendar day.
 */
export function claimDailyShareReward(
  prevProfile: PageShotProfile,
  now = new Date(),
): {profile: PageShotProfile; rewarded: boolean; inkEarned: number} {
  const today = getTodayKey(now);
  if (prevProfile.lastShareRewardDate === today) {
    return {profile: prevProfile, rewarded: false, inkEarned: 0};
  }
  const next: PageShotProfile = {
    ...prevProfile,
    inkDrops: prevProfile.inkDrops + 10,
    lastShareRewardDate: today,
  };
  saveProfile(next);
  return {profile: next, rewarded: true, inkEarned: 10};
}
