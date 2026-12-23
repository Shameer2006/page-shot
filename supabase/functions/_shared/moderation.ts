/**
 * Pluggable image moderation adapter for Last Bench Wall Edge Functions.
 * Configure MODERATION_API_URL and MODERATION_API_KEY in Supabase Function secrets.
 * Never hard-code API keys in this file or in the repository.
 */
export interface ModerationResult {
  clean: boolean;
  score: number; // 0 (clean) .. 1 (unsafe)
  reason?: string;
}

export const MODERATION_CONFIG = {
  autoApproveScoreThreshold: 0.25,
  apiUrlEnvName: 'MODERATION_API_URL',
  apiKeyEnvName: 'MODERATION_API_KEY',
} as const;

export async function runImageModeration(
  imageBytes: Uint8Array,
  mimeType: string,
): Promise<ModerationResult> {
  const apiUrl = Deno.env.get(MODERATION_CONFIG.apiUrlEnvName);
  const apiKey = Deno.env.get(MODERATION_CONFIG.apiKeyEnvName);

  // Safe default when no external provider is configured yet:
  // force manual review (clean = false) so unmoderated photos never auto-publish.
  if (!apiUrl || !apiKey) {
    return {
      clean: false,
      score: 1,
      reason: 'Moderation provider not configured; queued for manual review.',
    };
  }

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': mimeType,
      },
      body: imageBytes,
    });
    if (!res.ok) {
      return {clean: false, score: 1, reason: `Moderation HTTP ${res.status}`};
    }
    const data = (await res.json()) as {score?: number; flagged?: boolean; reason?: string};
    const score = typeof data.score === 'number' ? data.score : data.flagged ? 1 : 0;
    return {
      clean: !data.flagged && score < MODERATION_CONFIG.autoApproveScoreThreshold,
      score,
      reason: data.reason,
    };
  } catch {
    return {clean: false, score: 1, reason: 'Moderation check failed; queued for review.'};
  }
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {...CORS_HEADERS, 'Content-Type': 'application/json'},
  });
}
