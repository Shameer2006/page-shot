import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse} from '../_shared/moderation.ts';

const VALID_REASONS = new Set(['inappropriate', 'bullying', 'personal_info', 'spam', 'other']);
const MAX_REPORTS_PER_DAY = 10;
const AUTO_HIDE_THRESHOLD = 3;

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
    reason?: string;
  } | null;
  if (!body?.post_id || !body?.reason || !VALID_REASONS.has(body.reason)) {
    return jsonResponse({error: 'Invalid post_id or reason'}, 400);
  }

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const {count: reportCountToday} = await adminClient
    .from('board_reports')
    .select('id', {count: 'exact', head: true})
    .eq('reporter_id', user.id)
    .gte('created_at', since24h);
  if ((reportCountToday ?? 0) >= MAX_REPORTS_PER_DAY) {
    return jsonResponse({error: 'Daily report limit reached'}, 429);
  }

  const {error: insErr} = await adminClient.from('board_reports').insert({
    post_id: body.post_id,
    reporter_id: user.id,
    reason: body.reason,
  });
  if (insErr && !insErr.message.includes('duplicate')) {
    return jsonResponse({error: insErr.message}, 500);
  }

  // Auto-hide post if >= 3 distinct users reported it
  const {data: reports} = await adminClient
    .from('board_reports')
    .select('reporter_id')
    .eq('post_id', body.post_id);
  const distinctReporters = new Set((reports ?? []).map((r) => r.reporter_id));
  let hidden = false;
  if (distinctReporters.size >= AUTO_HIDE_THRESHOLD) {
    hidden = true;
    await adminClient
      .from('board_posts')
      .update({status: 'hidden'})
      .eq('id', body.post_id);
  }

  return jsonResponse({ok: true, hidden_for_everyone: hidden});
});
