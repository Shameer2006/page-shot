import React from 'react';
import {GAME_TITLE} from './config';
import {PageShell} from './PageShell';

export const AboutPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <article className="space-y-6">
        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8]">
          About {GAME_TITLE}
        </h1>
        <p className="text-lg sm:text-xl leading-relaxed text-[#2B2B2B]/90">
          {GAME_TITLE} (also called <em>Page Shot</em>) was built to keep a classic
          classroom break-time game alive—no heavy apps, no login walls, and no
          textbook needed.
        </p>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-5 space-y-3">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">Design principles</h2>
          <ul className="list-disc list-inside space-y-2 text-lg">
            <li><strong>Instant start:</strong> Open the link and flip your first page in seconds.</li>
            <li><strong>Fair &amp; cosmetic only:</strong> Ink Drops and stickers never alter dice or page odds.</li>
            <li><strong>Privacy first:</strong> Online friend duels travel directly browser-to-browser via WebRTC.</li>
            <li><strong>Phone &amp; desk friendly:</strong> Play solo, pass one phone, or share a 5-character room code.</li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-3">
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[48px] px-7 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_3px_0_#102F7C] font-bold text-lg inline-flex items-center">
            Play Now
          </a>
          <a
            href="/contact"
            onClick={(e) => nav(e, '/contact')}
            className="min-h-[48px] px-6 rounded-[14px] bg-white border-2 border-[#2B2B2B] font-bold text-lg inline-flex items-center">
            Contact Us
          </a>
        </div>
      </article>
    </PageShell>
  );
};
