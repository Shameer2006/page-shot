import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse, runImageModeration} from '../_shared/moderation.ts';

const MAX_POSTS_PER_DAY = 3;
const MAX_PHOTO_BYTES = 300 * 1024;
const MANUAL_APPROVAL_FIRST_N = 3;
const DAILY_PIN_INK_REWARD = 15;

function computeRollNumber(userId: string): string {
  let h = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    h ^= userId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return String(((h >>> 0) % 9000) + 1000);
}

function computeGrade(killsFor: number, killsAgainst: number, bestStreak: number): string {
  if (killsFor >= 3 && (killsAgainst === 0 || bestStreak >= 4)) return 'A+';
  if (killsFor >= 3 && killsAgainst <= 1) return 'A';
  if (killsFor >= 2) return 'B';
  return 'C';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: CORS_HEADERS});
  if (req.method !== 'POST') return jsonResponse({error: 'Method not allowed'}, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(supabaseUrl, anonKey, {
    global: {headers: {Authorization: authHeader}},
  });
  const adminClient = createClient(supabaseUrl, serviceKey);

  const {
    data: {user},
    error: authError,
  } = await userClient.auth.getUser();
  if (authError || !user) return jsonResponse({error: 'Unauthorized'}, 401);

  const body = (await req.json().catch(() => null)) as {
    match_id?: string;
    caption_preset?: number;
    image_base64?: string | null;
    consent?: boolean;
  } | null;

  if (!body || !body.match_id) return jsonResponse({error: 'match_id required'}, 400);
  const captionPreset = Number(body.caption_preset ?? 0);
  if (!Number.isInteger(captionPreset) || captionPreset < 0 || captionPreset > 11) {
    return jsonResponse({error: 'Invalid caption_preset'}, 400);
  }

  // Load profile, check ban & age rules
  const {data: profile, error: profErr} = await adminClient
    .from('profiles')
    .select('id, nickname, ink, rank, age_group, board_banned, wall_ink_drops')
    .eq('id', user.id)
    .single();
  if (profErr || !profile) return jsonResponse({error: 'Profile not found'}, 404);
  if (profile.board_banned) return jsonResponse({error: 'You are banned from Last Bench Wall'}, 403);
  if (!profile.age_group || profile.age_group === 'under13') {
    return jsonResponse({error: 'Posting is not available for your age group'}, 403);
  }

  // Rate limit: max 3 posts per day
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const {count: todayCount} = await adminClient
    .from('board_posts')
    .select('id', {count: 'exact', head: true})
    .eq('user_id', user.id)
    .gte('created_at', since24h);
  if ((todayCount ?? 0) >= MAX_POSTS_PER_DAY) {
    return jsonResponse({error: 'Daily limit reached (max 3 cards per day)'}, 429);
  }

  // Verify match ownership & verified flag (never trust client stats!)
  const {data: match, error: matchErr} = await adminClient
    .from('matches')
    .select('*')
    .eq('id', body.match_id)
    .eq('user_id', user.id)
    .eq('verified', true)
    .single();
  if (matchErr || !match) {
    return jsonResponse({error: 'Verified match not found'}, 404);
  }

  const postId = crypto.randomUUID();
  let imagePath: string | null = null;
  let modClean = true;

  if (body.image_base64) {
    if (!body.consent) {
      return jsonResponse({error: 'Photo consent checkbox is required'}, 400);
    }
    const raw = body.image_base64.replace(/^data:image\/jpeg;base64,/, '');
    const binaryStr = atob(raw);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_PHOTO_BYTES) {
      return jsonResponse({error: 'Photo must be a JPEG under 300 KB'}, 400);
    }

    const mod = await runImageModeration(bytes, 'image/jpeg');
    modClean = mod.clean;
    imagePath = `${user.id}/${postId}.jpg`;

    const {error: upErr} = await adminClient.storage
      .from('board-photos')
      .upload(imagePath, bytes, {contentType: 'image/jpeg', upsert: false});
    if (upErr) return jsonResponse({error: 'Photo upload failed'}, 500);
  }

  // Trust rule: first 3 approved posts require manual approval
  const {count: approvedCount} = await adminClient
    .from('board_posts')
    .select('id', {count: 'exact', head: true})
    .eq('user_id', user.id)
    .eq('status', 'approved');
  const isTrusted = (approvedCount ?? 0) >= MANUAL_APPROVAL_FIRST_N;
  const finalStatus = isTrusted && modClean ? 'approved' : 'pending';

  const killsFor = Number(match.kills_for ?? 0);
  const killsAgainst = Number(match.kills_against ?? 0);
  const bestStreak = Number(match.best_streak ?? 0);
  const won = killsFor >= killsAgainst;
  const remarkBucket = won ? (killsAgainst === 0 ? 0 : 10) : 20;
  const remarkId = remarkBucket + ((match.pages_flipped ?? 0) % 10);

  const card = {
    nickname: profile.nickname,
    ink: profile.ink,
    roll_no: computeRollNumber(user.id),
    result: `${won ? 'WON' : 'LOST'} ${killsFor}-${killsAgainst}`,
    kills_for: killsFor,
    kills_against: killsAgainst,
    pages_flipped: Number(match.pages_flipped ?? 0),
    bullets_fired: Number(match.bullets_fired ?? 0),
    best_streak: bestStreak,
    weapon: String(match.weapon ?? 'Pistol'),
    grade: computeGrade(killsFor, killsAgainst, bestStreak),
    remark_id: remarkId,
    rank: profile.rank,
  };

  const {data: inserted, error: insErr} = await adminClient
    .from('board_posts')
    .insert({
      id: postId,
      user_id: user.id,
      match_id: match.id,
      image_path: imagePath,
      caption_preset: captionPreset,
      card,
      status: finalStatus,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .select()
    .single();
  if (insErr) return jsonResponse({error: insErr.message}, 500);

  // Daily first-pin ink drop reward (capped 1 per calendar day)
  const today = new Date().toISOString().slice(0, 10);
  const {count: rewardCount} = await adminClient
    .from('wall_reward_events')
    .select('id', {count: 'exact', head: true})
    .eq('user_id', user.id)
    .eq('reward_type', 'daily_pin_ink')
    .eq('reward_date', today);

  let inkRewarded = 0;
  if ((rewardCount ?? 0) === 0) {
    inkRewarded = DAILY_PIN_INK_REWARD;
    await adminClient.from('wall_reward_events').insert({
      user_id: user.id,
      post_id: postId,
      reward_type: 'daily_pin_ink',
      reward_date: today,
    });
    await adminClient
      .from('profiles')
      .update({wall_ink_drops: (profile.wall_ink_drops ?? 0) + DAILY_PIN_INK_REWARD})
      .eq('id', user.id);
  }

  return jsonResponse({post: inserted, ink_rewarded: inkRewarded, status: finalStatus});
});
