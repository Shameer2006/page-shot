/**
 * IST (Asia/Kolkata, UTC+05:30) daily challenge date & deterministic PRNG seed helpers.
 */

export function getIstDateString(date: Date = new Date()): string {
  // Format explicitly in Asia/Kolkata so daily seeds flip at midnight IST everywhere.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/** FNV-1a 32-bit hash of the IST date string (namespaced for Last Bench Duel). */
export function dateStringToSeed(dateStr: string): number {
  const input = `last-bench-duel-ist:${dateStr}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Deterministic mulberry32 PRNG returning floats in [0, 1). */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Human-friendly short seed code (e.g. "IST-8F2C19") derived from the date seed. */
export function getDailySeedCode(dateStr: string = getIstDateString()): string {
  const hex = dateStringToSeed(dateStr).toString(16).toUpperCase().padStart(8, '0');
  return `IST-${hex.slice(0, 6)}`;
}

/** Preview the first N textbook page flips for a given IST date string. */
export function previewDailyPages(
  dateStr: string = getIstDateString(),
  count = 6,
): number[] {
  const rng = createSeededRng(dateStringToSeed(dateStr));
  const pages: number[] = [];
  for (let i = 0; i < count; i++) {
    pages.push(10 + Math.floor(rng() * 990));
  }
  return pages;
}
