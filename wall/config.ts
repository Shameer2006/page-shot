/**
 * Last Bench Wall — single source of truth for all tunable constants.
 * No secrets live here; safe to bundle in the client.
 */

export type WallAgeGroup = 'under13' | '13_17' | '18_plus';
export type WallSticker = 'star' | 'check' | 'rematch' | 'nice_aim';
export type WallReportReason =
  | 'inappropriate'
  | 'bullying'
  | 'personal_info'
  | 'spam'
  | 'other';
export type WallPostStatus = 'pending' | 'approved' | 'rejected' | 'hidden';
export type WallTab = 'all' | 'today' | 'week' | 'friends' | 'crew';
export type WallGrade = 'A+' | 'A' | 'B' | 'C';

export const WALL_LIMITS = {
  maxPostsPerDay: 3,
  maxReactionsPerHour: 60,
  maxReportsPerDay: 10,
  autoHideReportCount: 3,
  pageSize: 20,
  todayCacheTtlMs: 30_000,
  maxPhotoBytes: 300 * 1024, // 300 KB
  maxPhotoSidePx: 600,
  photoJpegQuality: 0.8,
  signedUrlExpirySec: 300, // 5 minutes
  postExpiryDays: 7,
  nicknameMinLen: 3,
  nicknameMaxLen: 16,
} as const;

export const WALL_TRUST_RULE = {
  /** Number of approved posts required before clean-moderated posts auto-approve. */
  manualApprovalFirstNPosts: 3,
} as const;

/**
 * Age policy config — adjust after legal review (e.g. India DPDP Act / children's data rules).
 */
export const WALL_AGE_POLICY: Record<
  WallAgeGroup,
  {
    canPost: boolean;
    canAttachPhoto: boolean;
    requireSketchFilter: boolean;
    label: string;
  }
> = {
  under13: {
    canPost: false,
    canAttachPhoto: false,
    requireSketchFilter: true,
    label: 'Under 13',
  },
  '13_17': {
    canPost: true,
    canAttachPhoto: true,
    requireSketchFilter: true,
    label: '13 to 17',
  },
  '18_plus': {
    canPost: true,
    canAttachPhoto: true,
    requireSketchFilter: true,
    label: '18 or over',
  },
};

export const WALL_REWARDS = {
  dailyFirstPinInkDrops: 15,
  wallStarReactionThreshold: 5,
} as const;

export const WALL_GRADE_THRESHOLDS = {
  aPlus: {minKills: 3, maxKillsAgainst: 0},
  a: {minKills: 3, maxKillsAgainst: 1},
  b: {minKills: 2},
} as const;

export function computeWallGrade(
  killsFor: number,
  killsAgainst: number,
  bestStreak: number,
): WallGrade {
  if (
    killsFor >= WALL_GRADE_THRESHOLDS.aPlus.minKills &&
    (killsAgainst <= WALL_GRADE_THRESHOLDS.aPlus.maxKillsAgainst || bestStreak >= 4)
  ) {
    return 'A+';
  }
  if (
    killsFor >= WALL_GRADE_THRESHOLDS.a.minKills &&
    killsAgainst <= WALL_GRADE_THRESHOLDS.a.maxKillsAgainst
  ) {
    return 'A';
  }
  if (killsFor >= WALL_GRADE_THRESHOLDS.b.minKills) {
    return 'B';
  }
  return 'C';
}

export const WALL_STICKERS: ReadonlyArray<{
  id: WallSticker;
  label: string;
  ariaLabel: string;
  accent: string;
}> = [
  {id: 'star', label: 'Star', ariaLabel: 'Give Star sticker', accent: '#F59E0B'},
  {id: 'check', label: 'Check', ariaLabel: 'Give Check stamp', accent: '#16A34A'},
  {id: 'rematch', label: 'Rematch?', ariaLabel: 'Ask for Rematch', accent: '#2563EB'},
  {id: 'nice_aim', label: 'Nice aim', ariaLabel: 'Praise Nice aim', accent: '#D85A30'},
];

export const WALL_REPORT_REASONS: ReadonlyArray<{
  id: WallReportReason;
  label: string;
}> = [
  {id: 'inappropriate', label: 'Inappropriate photo'},
  {id: 'bullying', label: 'Bullying or harassment'},
  {id: 'personal_info', label: 'Personal information'},
  {id: 'spam', label: 'Spam'},
  {id: 'other', label: 'Other'},
];

/** 12 friendly preset captions (NO free text allowed on the wall). */
export const WALL_CAPTION_PRESETS: ReadonlyArray<{id: number; text: string}> = [
  {id: 0, text: 'Beat me if you can!'},
  {id: 1, text: 'Rematch?'},
  {id: 2, text: 'Last bench legend'},
  {id: 3, text: 'Pure textbook luck!'},
  {id: 4, text: 'Clean eraser sweep'},
  {id: 5, text: 'Ink runs deep here'},
  {id: 6, text: 'GG, well doodled!'},
  {id: 7, text: 'Notebook champion'},
  {id: 8, text: 'Call me the Topper'},
  {id: 9, text: 'Too fast for the bell'},
  {id: 10, text: 'Pencil stays sharp'},
  {id: 11, text: 'See you next period!'},
];

/** 30 friendly preset Teacher's remark lines (auto-picked by result & stats). */
export const WALL_TEACHER_REMARKS: ReadonlyArray<string> = [
  // Won — strong (0..9)
  'Sharp aim from the last bench!',
  'Gold star work! Neat and deadly.',
  'Top of the class in page flipping!',
  'Impressive ink control under pressure.',
  'Textbook victory. Literally!',
  'Fastest eraser in the classroom.',
  'Promote this student to front row!',
  'Outstanding focus on every roll.',
  'Clean sweep — no margin notes needed.',
  'A+ doodle defense all match long.',
  // Won — close / fun (10..19)
  'Close call, but the ink held firm!',
  'Saved by the bell and a lucky page!',
  'Steady hands won the final round.',
  'Well fought! Rival gave a good chase.',
  'Good hustle turning the pages!',
  'Dramatic finish worthy of a comic!',
  'Keep that pencil sharp for next time.',
  'Great comeback spirit in the notebook.',
  'Earned that stamp fair and square.',
  'Nice grit! Not a single wasted shot.',
  // Lost / encourage (20..29)
  'Good effort! Try flipping a little luckier.',
  'Strong sketches — victory is close!',
  'Keep doodling, next duel is yours!',
  'Brave fight against tough ink!',
  'Almost had it! Ask for a rematch.',
  'Great sportsmanship on the last bench.',
  'Practice makes perfect strokes.',
  'Cool weapon choice — run it back!',
  'Tough bounce today, brighter page tomorrow.',
  'Well played! Shake the eraser dust off.',
];

export function pickTeacherRemarkId(
  won: boolean,
  killsAgainst: number,
  seedHint: number,
): number {
  const bucket = won ? (killsAgainst === 0 ? 0 : 10) : 20;
  return bucket + (Math.abs(seedHint) % 10);
}

/** Small configurable offensive-word blocklist for nickname validation. */
export const NICKNAME_BLOCKLIST: ReadonlyArray<string> = [
  'admin',
  'moderator',
  'staff',
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'idiot',
  'slur',
];

export function validateWallNickname(raw: string): {
  ok: boolean;
  clean: string;
  error?: string;
} {
  const clean = raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length < WALL_LIMITS.nicknameMinLen) {
    return {
      ok: false,
      clean,
      error: `Nickname must be at least ${WALL_LIMITS.nicknameMinLen} characters.`,
    };
  }
  if (clean.length > WALL_LIMITS.nicknameMaxLen) {
    return {
      ok: false,
      clean: clean.slice(0, WALL_LIMITS.nicknameMaxLen),
      error: `Nickname must be ${WALL_LIMITS.nicknameMaxLen} characters or fewer.`,
    };
  }
  const lower = clean.toLowerCase();
  if (NICKNAME_BLOCKLIST.some((w) => lower.includes(w))) {
    return {ok: false, clean, error: 'Please pick a friendlier nickname.'};
  }
  return {ok: true, clean};
}

/** Deterministic 4-digit roll number from a user id. */
export function computeRollNumber(userId: string): string {
  let h = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    h ^= userId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const num = ((h >>> 0) % 9000) + 1000;
  return String(num);
}

/** Deterministic rotation between -4 and +4 degrees per card id. */
export function computeCardRotationDeg(cardId: string): number {
  let h = 0;
  for (let i = 0; i < cardId.length; i++) {
    h = (Math.imul(31, h) + cardId.charCodeAt(i)) | 0;
  }
  const normalized = ((h >>> 0) % 81) / 10; // 0.0 .. 8.0
  return Math.round((normalized - 4) * 10) / 10;
}

export const PUSHPIN_COLORS: ReadonlyArray<string> = [
  '#DC2626',
  '#2563EB',
  '#EAB308',
  '#16A34A',
  '#D85A30',
  '#7C3AED',
];

export function computePushpinColor(cardId: string): string {
  let h = 0;
  for (let i = 0; i < cardId.length; i++) {
    h = (Math.imul(17, h) + cardId.charCodeAt(i)) | 0;
  }
  return PUSHPIN_COLORS[(h >>> 0) % PUSHPIN_COLORS.length];
}
