import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse} from '../_shared/moderation.ts';

/**
 * Scheduled daily cleanup & weekly "Topper of the week" reward job.
 * Invoke via pg_cron or Supabase Scheduled Edge Functions using the service role key.
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: CORS_HEADERS});

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const adminClient = createClient(supabaseUrl, serviceKey);

  // 1. Delete expired posts and their storage files
  const nowIso = new Date().toISOString();
  const {data: expired} = await adminClient
    .from('board_posts')
    .select('id, image_path')
    .lte('expires_at', nowIso);

  const pathsToRemove = (expired ?? [])
    .map((p) => p.image_path)
    .filter((p): p is string => Boolean(p));

  if (pathsToRemove.length > 0) {
    await adminClient.storage.from('board-photos').remove(pathsToRemove);
  }
  const expiredIds = (expired ?? []).map((p) => p.id);
  if (expiredIds.length > 0) {
    await adminClient.from('board_posts').delete().in('id', expiredIds);
  }

  // 2. Compute weekly "Topper of the week" (most reactions among approved posts in last 7 days)
  let topperPostId: string | null = null;
  const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const {data: weekPosts} = await adminClient
    .from('board_posts')
    .select('id, user_id, reaction_counts')
    .eq('status', 'approved')
    .gte('created_at', weekAgoIso);

  let bestTotal = 0;
  let bestOwner: string | null = null;
  for (const p of weekPosts ?? []) {
    const counts = (p.reaction_counts ?? {}) as Record<string, number>;
    const total = Object.values(counts).reduce((a, b) => a + Number(b || 0), 0);
    if (total > bestTotal) {
      bestTotal = total;
      topperPostId = p.id;
      bestOwner = p.user_id;
    }
  }

  if (topperPostId && bestOwner) {
    await adminClient.from('board_posts').update({is_weekly_topper: false}).neq('id', topperPostId);
    await adminClient.from('board_posts').update({is_weekly_topper: true}).eq('id', topperPostId);
    await adminClient.from('wall_reward_events').insert({
      user_id: bestOwner,
      post_id: topperPostId,
      reward_type: 'weekly_topper',
    });
  }

  return jsonResponse({
    deleted_posts: expiredIds.length,
    deleted_photos: pathsToRemove.length,
    topper_post_id: topperPostId,
  });
});
