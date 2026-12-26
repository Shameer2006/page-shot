import React, {useMemo, useState} from 'react';
import {
  dateStringToSeed,
  getDailySeedCode,
  getIstDateString,
  previewDailyPages,
} from './daily';
import {PageShell} from './PageShell';

export const DailyPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const istDate = useMemo(() => getIstDateString(), []);
  const seed = useMemo(() => dateStringToSeed(istDate), [istDate]);
  const seedCode = useMemo(() => getDailySeedCode(istDate), [istDate]);
  const preview = useMemo(() => previewDailyPages(istDate, 6), [istDate]);
  const [copied, setCopied] = useState(false);

  const dailyHref = `/play?daily=${istDate}`;

  const handleCopy = async () => {
    const shareUrl = `${window.location.origin}/daily`;
    const text = `Last Bench Duel Daily (${istDate} IST) · Seed ${seedCode} — ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <article className="space-y-6">
        <p className="inline-block text-sm font-bold text-[#1D4ED8] bg-[#FBE98A] border-2 border-[#2B2B2B] rounded-full px-3 py-0.5">
          Resets every midnight IST (UTC+05:30)
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8]">
          Daily Duel — {istDate}
        </h1>
        <p className="text-lg sm:text-xl text-[#2B2B2B]/90 leading-relaxed">
          Everyone gets the exact same textbook page flip sequence today, seeded directly
          from the Indian Standard Time (IST) date. Play solo or compare results with friends!
        </p>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.16)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-[#2B2B2B]/65">Today&apos;s Seed Code</div>
              <div className="text-3xl font-bold text-[#1D4ED8] tracking-wide">
                {seedCode}
              </div>
              <div className="text-xs text-[#2B2B2B]/60">Numeric seed: {seed}</div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-5 rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold cursor-pointer hover:brightness-105">
              {copied ? 'Copied!' : 'Copy Daily Link'}
            </button>
          </div>

          <div className="border-t-2 border-dashed border-[#2B2B2B]/20 pt-4">
            <div className="text-sm font-bold text-[#2B2B2B]/75 mb-2">
              Opening pages preview (last digit highlighted):
            </div>
            <div className="flex flex-wrap gap-2">
              {preview.map((page, i) => {
                const str = String(page);
                return (
                  <span
                    key={`${page}-${i}`}
                    className="px-3 py-1.5 rounded-lg bg-[#FDF8EC] border-2 border-[#2B2B2B] text-lg font-bold">
                    {str.slice(0, -1)}
                    <span className="text-[#D85A30] underline decoration-2">
                      {str.slice(-1)}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <a
            href={dailyHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(dailyHref);
            }}
            className="min-h-[52px] px-8 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_4px_0_#102F7C] font-bold text-xl inline-flex items-center">
            Play Today&apos;s Duel
          </a>
          <a
            href="/rules"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/rules');
            }}
            className="min-h-[52px] px-6 rounded-[14px] bg-white border-2 border-[#2B2B2B] font-bold text-xl inline-flex items-center">
            View Rules
          </a>
        </div>
      </article>
    </PageShell>
  );
};
