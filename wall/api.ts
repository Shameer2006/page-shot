import {createClient, SupabaseClient} from '@supabase/supabase-js';
import {
  WALL_LIMITS,
  WallAgeGroup,
  WallPostStatus,
  WallReportReason,
  WallSticker,
  WallTab,
} from './config';
import {WallCardData} from './card-canvas';

export interface WallPostRecord {
  id: string;
  user_id: string;
  match_id: string | null;
  image_path: string | null;
  signed_url?: string | null;
  caption_preset: number;
  card: WallCardData;
  status: WallPostStatus;
  created_at: string;
  expires_at: string;
  reaction_counts: Partial<Record<WallSticker, number>>;
  is_weekly_topper?: boolean;
  my_reaction?: WallSticker | null;
}

export interface VerifiedMatchRecord {
  id: string;
  kills_for: number;
  kills_against: number;
  pages_flipped: number;
  bullets_fired: number;
  best_streak: number;
  weapon: string;
  mode?: 'cpu' | 'local' | 'online';
  rival_name?: string;
  is_local_only?: boolean;
  created_at: string;
}

const LOCAL_DUEL_HISTORY_KEY = 'pageshot_wall_recent_duels_v1';

export function loadLocalRecentDuels(): VerifiedMatchRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_DUEL_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VerifiedMatchRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalRecentDuel(duel: VerifiedMatchRecord): VerifiedMatchRecord[] {
  const existing = loadLocalRecentDuels().filter((d) => d.id !== duel.id);
  const next = [duel, ...existing].slice(0, 10);
  try {
    window.localStorage.setItem(LOCAL_DUEL_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

/**
 * Records a finished duel (vs CPU, local 2P, or online) locally AND into
 * Supabase `matches` (via the `record_match` Edge Function when configured).
 */
export async function recordFinishedDuel(params: {
  kills_for: number;
  kills_against: number;
  pages_flipped: number;
  bullets_fired: number;
  best_streak: number;
  weapon: string;
  mode: 'cpu' | 'local' | 'online';
  rival_name: string;
  nickname: string;
  ink: string;
  rank: string;
}): Promise<VerifiedMatchRecord> {
  const localRecord: VerifiedMatchRecord = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kills_for: params.kills_for,
    kills_against: params.kills_against,
    pages_flipped: params.pages_flipped,
    bullets_fired: params.bullets_fired,
    best_streak: params.best_streak,
    weapon: params.weapon,
    mode: params.mode,
    rival_name: params.rival_name,
    is_local_only: true,
    created_at: new Date().toISOString(),
  };
  saveLocalRecentDuel(localRecord);

  const sb = getSupabaseClient();
  if (!sb) return localRecord;

  try {
    await ensureGuestAuth();
    const {data, error} = await sb.functions.invoke('record_match', {
      body: {
        kills_for: params.kills_for,
        kills_against: params.kills_against,
        pages_flipped: params.pages_flipped,
        bullets_fired: params.bullets_fired,
        best_streak: params.best_streak,
        weapon: params.weapon,
        nickname: params.nickname,
        ink: params.ink,
        rank: params.rank,
      },
    });
    if (!error && data?.match?.id) {
      const verified: VerifiedMatchRecord = {
        ...data.match,
        mode: params.mode,
        rival_name: params.rival_name,
        is_local_only: false,
      };
      saveLocalRecentDuel(verified);
      return verified;
    }
  } catch {
    // Keep local record so user can still preview/filter/download
  }
  return localRecord;
}

export interface WallProfileRecord {
  id: string;
  nickname: string;
  ink: string;
  rank: string;
  age_group: WallAgeGroup | null;
  board_banned: boolean;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let clientInstance: SupabaseClient | null = null;
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!clientInstance) {
    clientInstance = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      auth: {persistSession: true, autoRefreshToken: true},
    });
  }
  return clientInstance;
}

// 30-second in-memory cache for Today tab page 1
let todayCache: {ts: number; posts: WallPostRecord[]} | null = null;

export function invalidateTodayCache(): void {
  todayCache = null;
}

let guestAuthFailedAt = 0;

export async function ensureGuestAuth(): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const {data: sessionData} = await sb.auth.getSession();
  if (sessionData.session?.user?.id) return sessionData.session.user.id;
  // Avoid hammering /auth/v1/signup if anonymous sign-ins are disabled (422)
  if (Date.now() - guestAuthFailedAt < 15_000) return null;
  const {data, error} = await sb.auth.signInAnonymously();
  if (error) {
    guestAuthFailedAt = Date.now();
    return null;
  }
  guestAuthFailedAt = 0;
  return data.user?.id ?? null;
}

export async function fetchMyProfile(): Promise<WallProfileRecord | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const uid = await ensureGuestAuth();
  if (!uid) return null;
  const {data} = await sb
    .from('profiles')
    .select('id, nickname, ink, rank, age_group, board_banned')
    .eq('id', uid)
    .maybeSingle();
  return (data as WallProfileRecord | null) ?? null;
}

export async function saveAgeGroup(ageGroup: WallAgeGroup): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const uid = await ensureGuestAuth();
  if (!uid) return false;
  const {error} = await sb
    .from('profiles')
    .update({age_group: ageGroup})
    .eq('id', uid);
  return !error;
}

export async function fetchMyVerifiedMatches(): Promise<VerifiedMatchRecord[]> {
  const local = loadLocalRecentDuels();
  const sb = getSupabaseClient();
  if (!sb) return local;
  try {
    const uid = await ensureGuestAuth();
    if (!uid) return local;
    const {data} = await sb
      .from('matches')
      .select('id, kills_for, kills_against, pages_flipped, bullets_fired, best_streak, weapon, created_at')
      .eq('user_id', uid)
      .eq('verified', true)
      .order('created_at', {ascending: false})
      .limit(10);
    const remote = (data as VerifiedMatchRecord[]) ?? [];
    if (remote.length === 0) return local;
    const seen = new Set(remote.map((r) => r.id));
    return [...remote, ...local.filter((l) => !seen.has(l.id))].slice(0, 10);
  } catch {
    return local;
  }
}

export async function fetchWallPosts(
  tab: WallTab,
  page = 0,
): Promise<{posts: WallPostRecord[]; hasMore: boolean}> {
  if (tab === 'today' && page === 0 && todayCache) {
    if (Date.now() - todayCache.ts < WALL_LIMITS.todayCacheTtlMs) {
      return {
        posts: todayCache.posts,
        hasMore: todayCache.posts.length >= WALL_LIMITS.pageSize,
      };
    }
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return {posts: [], hasMore: false};
  }

  const uid = await ensureGuestAuth();
  const from = page * WALL_LIMITS.pageSize;
  const to = from + WALL_LIMITS.pageSize - 1;

  let query = sb
    .from('board_posts')
    .select('*')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', {ascending: false})
    .range(from, to);

  if (tab === 'today') {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    query = query.eq('status', 'approved').gte('created_at', startOfDay.toISOString());
  } else if (tab === 'week') {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    query = query.eq('status', 'approved').gte('created_at', weekAgo.toISOString());
  } else if (tab === 'crew' && uid) {
    // RLS allows users to see their own posts in any status (including pending review)
    query = query.eq('user_id', uid);
  } else {
    // 'all' and default: ALL approved, non-expired posts newest first (no date cutoff)
    query = query.eq('status', 'approved');
  }

  const {data, error} = await query;
  if (error) throw new Error(error.message);

  const rawPosts = (data as WallPostRecord[]) ?? [];

  // Fetch short-lived signed URLs for photos
  const enriched = await Promise.all(
    rawPosts.map(async (p) => {
      if (!p.image_path) return p;
      const {data: signed, error: signErr} = await sb.storage
        .from('board-photos')
        .createSignedUrl(p.image_path, WALL_LIMITS.signedUrlExpirySec);
      if (signErr) {
        console.warn('[LastBenchWall] Could not sign photo URL:', p.image_path, signErr.message);
      }
      return {...p, signed_url: signed?.signedUrl ?? null};
    }),
  );

  if (tab === 'today' && page === 0) {
    todayCache = {ts: Date.now(), posts: enriched};
  }

  return {posts: enriched, hasMore: enriched.length >= WALL_LIMITS.pageSize};
}

export async function createWallPost(params: {
  matchId: string;
  captionPreset: number;
  imageBase64?: string | null;
  consent: boolean;
}): Promise<{post: WallPostRecord; inkRewarded: number; status: WallPostStatus}> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("Couldn't reach the wall. Supabase is not configured.");
  await ensureGuestAuth();
  const {data, error} = await sb.functions.invoke('create_post', {
    body: {
      match_id: params.matchId,
      caption_preset: params.captionPreset,
      image_base64: params.imageBase64 ?? null,
      consent: params.consent,
    },
  });
  if (error) throw new Error(error.message || "Couldn't post your card.");
  invalidateTodayCache();
  return {
    post: data.post,
    inkRewarded: Number(data.ink_rewarded ?? 0),
    status: data.status,
  };
}

export async function reactToPost(
  postId: string,
  sticker: WallSticker,
): Promise<Partial<Record<WallSticker, number>>> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("Couldn't reach the wall.");
  const {data, error} = await sb.functions.invoke('react', {
    body: {post_id: postId, sticker},
  });
  if (error) throw new Error(error.message || 'Reaction failed');
  invalidateTodayCache();
  return data.reaction_counts ?? {};
}

export async function reportPost(
  postId: string,
  reason: WallReportReason,
): Promise<{hiddenForEveryone: boolean}> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("Couldn't reach the wall.");
  const {data, error} = await sb.functions.invoke('report', {
    body: {post_id: postId, reason},
  });
  if (error) throw new Error(error.message || 'Report failed');
  invalidateTodayCache();
  return {hiddenForEveryone: Boolean(data.hidden_for_everyone)};
}

export async function deleteMyPost(postId: string, imagePath?: string | null): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  if (imagePath) {
    await sb.storage.from('board-photos').remove([imagePath]);
  }
  await sb.from('board_posts').delete().eq('id', postId);
  invalidateTodayCache();
}

export async function deleteAllMyWallData(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  const uid = await ensureGuestAuth();
  if (!uid) return;
  const {data: mine} = await sb
    .from('board_posts')
    .select('id, image_path')
    .eq('user_id', uid);
  const paths = (mine ?? [])
    .map((p) => p.image_path)
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    await sb.storage.from('board-photos').remove(paths);
  }
  await sb.from('board_posts').delete().eq('user_id', uid);
  await sb.from('board_reactions').delete().eq('user_id', uid);
  invalidateTodayCache();
}

export async function adminListPosts(): Promise<
  Array<WallPostRecord & {report_count: number; report_reasons: string[]}>
> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase is not configured');
  const {data, error} = await sb.functions.invoke('admin_moderate', {
    body: {action: 'list'},
  });
  if (error) throw new Error(error.message || 'Admin access denied');
  return data.posts ?? [];
}

export async function adminModeratePost(
  postId: string,
  action: 'approve' | 'reject' | 'hide' | 'ban_user',
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase is not configured');
  const {error} = await sb.functions.invoke('admin_moderate', {
    body: {post_id: postId, action},
  });
  if (error) throw new Error(error.message || 'Action failed');
  invalidateTodayCache();
}
