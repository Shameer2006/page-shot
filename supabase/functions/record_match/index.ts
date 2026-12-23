import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {CORS_HEADERS, jsonResponse} from '../_shared/moderation.ts';

const VALID_WEAPONS = new Set(['Pistol', 'Katana', 'AK-47', 'Gatling Gun', 'Gatling']);

/**
 * Records a completed duel (vs CPU, local 2P, or online friend) into public.matches
 * with verified = true so players can pin its report card to Last Bench Wall.
 */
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
    kills_for?: number;
    kills_against?: number;
    pages_flipped?: number;
    bullets_fired?: number;
    best_streak?: number;
    weapon?: string;
    nickname?: string;
    ink?: string;
    rank?: string;
  } | null;

  if (!body) return jsonResponse({error: 'Invalid body'}, 400);

  const killsFor = Math.max(0, Math.min(10, Math.round(Number(body.kills_for ?? 0))));
  const killsAgainst = Math.max(0, Math.min(10, Math.round(Number(body.kills_against ?? 0))));
  const pagesFlipped = Math.max(0, Math.min(9999, Math.round(Number(body.pages_flipped ?? 0))));
  const bulletsFired = Math.max(0, Math.min(99, Math.round(Number(body.bullets_fired ?? 0))));
  const bestStreak = Math.max(0, Math.min(99, Math.round(Number(body.best_streak ?? 0))));
  const weapon =
    typeof body.weapon === 'string' && VALID_WEAPONS.has(body.weapon)
      ? body.weapon
      : 'Pistol';

  // Ensure caller has a minimal profiles row (for fresh anonymous guests)
  const cleanNick = String(body.nickname ?? 'Player')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, 16);
  const nickname = cleanNick.length >= 3 ? cleanNick : `${cleanNick || 'P'}12`.slice(0, 16);
  const ink = typeof body.ink === 'string' && /^#[0-9A-Fa-f]{3,6}$/.test(body.ink)
    ? body.ink
    : '#2563EB';
  const rank = typeof body.rank === 'string' ? body.rank.slice(0, 24) : 'Cadet';

  await adminClient.from('profiles').upsert(
    {id: user.id, nickname, ink, rank},
    {onConflict: 'id', ignoreDuplicates: true},
  );

  const {data: inserted, error: insErr} = await adminClient
    .from('matches')
    .insert({
      user_id: user.id,
      verified: true,
      kills_for: killsFor,
      kills_against: killsAgainst,
      pages_flipped: pagesFlipped,
      bullets_fired: bulletsFired,
      best_streak: bestStreak,
      weapon,
    })
    .select()
    .single();

  if (insErr) return jsonResponse({error: insErr.message}, 500);
  return jsonResponse({match: inserted});
});
