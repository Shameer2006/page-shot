import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse} from '../_shared/moderation.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: CORS_HEADERS});
  if (req.method !== 'POST') return jsonResponse({error: 'Method not allowed'}, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const adminEnvIds = (Deno.env.get('ADMIN_USER_IDS') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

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

  // Check admin allowlist (env var OR wall_admins table)
  let isAdmin = adminEnvIds.includes(user.id);
  if (!isAdmin) {
    const {data: row} = await adminClient
      .from('wall_admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();
    isAdmin = Boolean(row);
  }
  if (!isAdmin) return jsonResponse({error: 'Forbidden: admin only'}, 403);

  const body = (await req.json().catch(() => null)) as {
    post_id?: string;
    action?: 'approve' | 'reject' | 'hide' | 'ban_user' | 'list';
  } | null;
  if (!body?.action) return jsonResponse({error: 'action required'}, 400);

  if (body.action === 'list') {
    const {data: posts} = await adminClient
      .from('board_posts')
      .select('*')
      .in('status', ['pending', 'hidden'])
      .order('created_at', {ascending: false})
      .limit(50);

    const postIds = (posts ?? []).map((p) => p.id);
    const {data: reports} =
      postIds.length > 0
        ? await adminClient
            .from('board_reports')
            .select('post_id, reason')
            .in('post_id', postIds)
        : {data: []};

    const enriched = await Promise.all(
      (posts ?? []).map(async (p) => {
        let signedUrl: string | null = null;
        if (p.image_path) {
          const {data} = await adminClient.storage
            .from('board-photos')
            .createSignedUrl(p.image_path, 300);
          signedUrl = data?.signedUrl ?? null;
        }
        const postReports = (reports ?? []).filter((r) => r.post_id === p.id);
        return {
          ...p,
          signed_url: signedUrl,
          report_count: postReports.length,
          report_reasons: postReports.map((r) => r.reason),
        };
      }),
    );
    return jsonResponse({posts: enriched});
  }

  if (!body.post_id) return jsonResponse({error: 'post_id required'}, 400);

  const {data: target} = await adminClient
    .from('board_posts')
    .select('id, user_id')
    .eq('id', body.post_id)
    .single();
  if (!target) return jsonResponse({error: 'Post not found'}, 404);

  if (body.action === 'approve') {
    await adminClient.from('board_posts').update({status: 'approved'}).eq('id', target.id);
  } else if (body.action === 'reject') {
    await adminClient.from('board_posts').update({status: 'rejected'}).eq('id', target.id);
  } else if (body.action === 'hide') {
    await adminClient.from('board_posts').update({status: 'hidden'}).eq('id', target.id);
  } else if (body.action === 'ban_user') {
    await adminClient.from('profiles').update({board_banned: true}).eq('id', target.user_id);
    await adminClient.from('board_posts').update({status: 'hidden'}).eq('user_id', target.user_id);
  } else {
    return jsonResponse({error: 'Unknown action'}, 400);
  }

  return jsonResponse({ok: true, action: body.action, post_id: target.id});
});
