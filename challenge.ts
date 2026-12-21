import {ChallengePayload, Difficulty} from './types';

export const CHALLENGE_QUERY_PARAM = 'ch';

/**
 * Rock-solid 32-bit unsigned mulberry32 PRNG.
 * Produces deterministic floats in [0, 1) for identical seeded book page sequences.
 */
export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a fresh 32-bit unsigned duel seed.
 */
export function generateChallengeSeed(): number {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  ) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] >>> 0;
  }
  return (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
}

/**
 * Strips control chars, angle brackets, and trims nickname cleanly to max 14 chars.
 * Guarantees plain-text safety against XSS when rendered from a shared URL.
 */
export function sanitizeNickname(raw: unknown): string {
  if (typeof raw !== 'string') return 'Rival';
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
  return cleaned || 'Rival';
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str: string): Uint8Array | null {
  if (!str || str.length > 512) return null;
  if (!/^[A-Za-z0-9\-_]+$/.test(str)) return null;
  try {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function validateChallengePayload(raw: unknown): ChallengePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (obj.v !== 1) return null;

  const s = Number(obj.s);
  if (!Number.isFinite(s) || s < 0 || s > 0xffffffff) return null;

  if (!Array.isArray(obj.d) || obj.d.length !== 4) return null;
  const digits = obj.d.map((x) => Number(x));
  if (
    !digits.every((d) => Number.isInteger(d) && d >= 0 && d <= 9) ||
    new Set(digits).size !== 4
  ) {
    return null;
  }

  const k = Number(obj.k);
  if (!Number.isInteger(k) || k < 2 || k > 5) return null;

  const r = Number(obj.r);
  if (r !== 1 && r !== 2 && r !== 3) return null;

  const diffRaw = obj.diff;
  if (diffRaw !== 'easy' && diffRaw !== 'normal' && diffRaw !== 'hard') {
    return null;
  }
  const diff: Difficulty = diffRaw;

  const sr = Number(obj.sr);
  if (sr !== 0 && sr !== 1) return null;

  const my = Number(obj.my);
  const opp = Number(obj.opp);
  const t = Number(obj.t);
  if (
    !Number.isInteger(my) ||
    my < 0 ||
    my > 9 ||
    !Number.isInteger(opp) ||
    opp < 0 ||
    opp > 9 ||
    !Number.isInteger(t) ||
    t < 0 ||
    t > 9999
  ) {
    return null;
  }

  const won = Number(obj.won);
  if (won !== 0 && won !== 1) return null;

  return {
    v: 1,
    s: s >>> 0,
    n: sanitizeNickname(obj.n),
    d: [digits[0], digits[1], digits[2], digits[3]],
    k,
    r: r as 1 | 2 | 3,
    diff,
    sr: sr as 0 | 1,
    my,
    opp,
    t,
    won: won as 0 | 1,
  };
}

/**
 * Encodes a validated ChallengePayload into a compact URL-safe base64url string.
 */
export function encodeChallengePayload(payload: ChallengePayload): string {
  const safe = validateChallengePayload(payload);
  if (!safe) return '';
  try {
    const json = JSON.stringify(safe);
    const bytes = new TextEncoder().encode(json);
    return bytesToBase64Url(bytes);
  } catch {
    return '';
  }
}

/**
 * Decodes a `?ch=` token safely. Returns null for any malformed or corrupted token.
 */
export function decodeChallengePayload(token: string | null | undefined): ChallengePayload | null {
  if (!token || typeof token !== 'string') return null;
  const bytes = base64UrlToBytes(token.trim());
  if (!bytes) return null;
  try {
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;
    return validateChallengePayload(parsed);
  } catch {
    return null;
  }
}

/**
 * Reads and validates `?ch=...` from the current URL query string.
 */
export function parseChallengeFromSearch(
  search?: string,
): ChallengePayload | null {
  try {
    const rawSearch =
      search !== undefined
        ? search
        : typeof window !== 'undefined'
          ? window.location.search
          : '';
    if (!rawSearch) return null;
    const params = new URLSearchParams(rawSearch);
    const token = params.get(CHALLENGE_QUERY_PARAM);
    if (!token) return null;
    return decodeChallengePayload(token);
  } catch {
    return null;
  }
}

/**
 * Builds the full shareable solo challenge URL using the current origin + path.
 */
export function buildChallengeUrl(payload: ChallengePayload): string {
  const encoded = encodeChallengePayload(payload);
  if (typeof window === 'undefined') {
    return `?${CHALLENGE_QUERY_PARAM}=${encoded}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return encoded ? `${base}?${CHALLENGE_QUERY_PARAM}=${encoded}` : base;
}

/**
 * Generates a crisp, deterministic short Challenge Code stamped on the Score Card footer
 * (e.g., "PS-8F3K2A") from the 32-bit match seed.
 */
export function formatChallengeCode(seed: number): string {
  const code = (seed >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6);
  return `PS-${code}`;
}

/**
 * Removes `?ch=` cleanly from the browser address bar without reloading.
 */
export function clearChallengeParamFromUrl(): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(CHALLENGE_QUERY_PARAM)) return;
    url.searchParams.delete(CHALLENGE_QUERY_PARAM);
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, '', nextUrl);
  } catch {
    // ignore history API errors in sandboxed iframes
  }
}
