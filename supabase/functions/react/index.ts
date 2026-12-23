import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse} from '../_shared/moderation.ts';

const VALID_STICKERS = new Set(['star', 'check', 'rematch', 'nice_aim']);
const MAX_REACTIONS_PER_HOUR = 60;
const WALL_STAR_THRESHOLD = 5;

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
    post_id?: string;
    sticker?: string;
  } | null;
  if (!body?.post_id || !body?.sticker || !VALID_STICKERS.has(body.sticker)) {
    return jsonResponse({error: 'Invalid post_id or sticker'}, 400);
  }

  // Rate limit: 60 reactions per hour
  const since1h = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const {count: recentCount} = await adminClient
    .from('board_reactions')
    .select('post_id', {count: 'exact', head: true})
    .eq('user_id', user.id)
    .gte('created_at', since1h);
  if ((recentCount ?? 0) >= MAX_REACTIONS_PER_HOUR) {
    return jsonResponse({error: 'Reaction limit reached. Slow down a bit!'}, 429);
  }

  // Ensure post is approved and non-expired
  const {data: post} = await adminClient
    .from('board_posts')
    .select('id, user_id, status, expires_at')
    .eq('id', body.post_id)
    .single();
  if (!post || post.status !== 'approved' || new Date(post.expires_at).getTime() <= Date.now()) {
    return jsonResponse({error: 'Post not available'}, 404);
  }

  const {error: upErr} = await adminClient.from('board_reactions').upsert(
    {
      post_id: body.post_id,
      user_id: user.id,
      sticker: body.sticker,
      created_at: new Date().toISOString(),
    },
    {onConflict: 'post_id,user_id'},
  );
  if (upErr) return jsonResponse({error: upErr.message}, 500);

  // Recompute reaction_counts authoritatively
  const {data: allReactions} = await adminClient
    .from('board_reactions')
    .select('sticker, user_id')
    .eq('post_id', body.post_id);

  const counts: Record<string, number> = {star: 0, check: 0, rematch: 0, nice_aim: 0};
  const distinctUsers = new Set<string>();
  for (const r of allReactions ?? []) {
    if (r.sticker in counts) counts[r.sticker] += 1;
    distinctUsers.add(r.user_id);
  }

  await adminClient
    .from('board_posts')
    .update({reaction_counts: counts})
    .eq('id', body.post_id);

  // Award "Wall star" sticker once per card when reaching 5 distinct reactors
  if (distinctUsers.size >= WALL_STAR_THRESHOLD) {
    const {count: already} = await adminClient
      .from('wall_reward_events')
      .select('id', {count: 'exact', head: true})
      .eq('post_id', body.post_id)
      .eq('reward_type', 'wall_star');

    if ((already ?? 0) === 0) {
      await adminClient.from('wall_reward_events').insert({
        user_id: post.user_id,
        post_id: post.id,
        reward_type: 'wall_star',
      });
      const {data: owner} = await adminClient
        .from('profiles')
        .select('wall_stickers')
        .eq('id', post.user_id)
        .single();
      const nextStickers = Array.from(
        new Set([...(owner?.wall_stickers ?? []), 'wall_star']),
      );
      await adminClient
        .from('profiles')
        .update({wall_stickers: nextStickers})
        .eq('id', post.user_id);
    }
  }

  return jsonResponse({reaction_counts: counts, total: distinctUsers.size});
});
