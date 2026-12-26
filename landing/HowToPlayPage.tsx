import React from 'react';
import {GAME_TITLE, SKETCH_STAGES} from './config';

export const HowToPlayPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div
      className="min-h-[100dvh] w-full bg-[#FDF8EC] text-[#2B2B2B] overflow-x-hidden"
      style={{fontFamily: "'Patrick Hand', 'Comic Sans MS', cursive"}}>
      <header className="sticky top-0 z-20 bg-[#FDF8EC]/95 border-b-2 border-[#2B2B2B]">
        <div className="max-w-[960px] mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => nav(e, '/')}
            className="text-2xl font-bold text-[#1D4ED8]">
            ← {GAME_TITLE}
          </a>
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold inline-flex items-center">
            Play now
          </a>
        </div>
      </header>

      <main className="max-w-[760px] mx-auto px-4 py-10 space-y-6">
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
          How to Play the Page Number Game ({GAME_TITLE})
        </h1>
        <p className="text-lg text-[#2B2B2B]/90">
          The page number game is a classic school-desk duel. Instead of carrying a
          thick textbook and tearing out notebook sheets, {GAME_TITLE} flips a
          virtual book for you and animates every stick-figure fighter stroke by stroke.
        </p>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.18)] p-5 space-y-3">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">1. Setup your 4 fighters</h2>
          <p className="text-base">
            Pick <strong>4 unique digits from 0 to 9</strong>. Each digit becomes one of
            your four sketch boxes on your notebook page.
          </p>
        </section>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.18)] p-5 space-y-3">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">2. Flip the book</h2>
          <p className="text-base">
            On your turn, tap the closed textbook (or press <strong>Space</strong>) to roll
            a random page number between 10 and 999. Only the <strong>last digit</strong> counts.
          </p>
        </section>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.18)] p-5 space-y-3">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">3. Draw in 6 stages</h2>
          <div className="flex flex-wrap gap-2">
            {SKETCH_STAGES.map((s, idx) => (
              <span
                key={s.id}
                className={`px-3 py-1 rounded-full border-2 border-[#2B2B2B] font-bold text-sm ${
                  s.id === 'bullet' ? 'bg-[#D85A30] text-white' : 'bg-[#FDF8EC]'
                }`}>
                {idx + 1}. {s.label}
              </span>
            ))}
          </div>
          <p className="text-base">
            Whenever the rolled last digit matches one of your boxes, that stick figure
            gains its next part in exact order: Head, Body, Legs, Arms, Gun, and Bullet.
          </p>
        </section>

        <section className="rounded-2xl bg-[#FBE98A] border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.2)] p-5 space-y-2">
          <h2 className="text-2xl font-bold">Worked Example</h2>
          <p className="text-lg font-bold">
            Page 247 → last digit <span className="text-[#D85A30]">7</span> → your box 7
            gets its legs. If it had a bullet, you could erase a rival.
          </p>
        </section>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.18)] p-5 space-y-3">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">4. Reload rule &amp; winning</h2>
          <p className="text-base">
            Once a fighter reaches stage 6 (Bullet), tap it and pick any rival box to
            erase. After a shot, that fighter keeps its weapon and drops back to stage 5.
            It needs its matching digit <strong>twice</strong> to reload the next bullet,
            then <strong>three times</strong> for the one after. First to <strong>3 kills</strong> wins!
          </p>
        </section>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[52px] px-8 rounded-xl bg-[#1D4ED8] text-white border-[3px] border-[#2B2B2B] shadow-[4px_4px_0px_#2B2B2B] font-bold text-xl inline-flex items-center">
            Play Last Bench Duel
          </a>
          <a
            href="/rules"
            onClick={(e) => nav(e, '/rules')}
            className="min-h-[52px] px-6 rounded-xl bg-[#FBE98A] text-[#2B2B2B] border-[3px] border-[#2B2B2B] shadow-[4px_4px_0px_#2B2B2B] font-bold text-xl inline-flex items-center">
            Printable Paper Sheet
          </a>
          <a
            href="/book-page-game"
            onClick={(e) => nav(e, '/book-page-game')}
            className="min-h-[52px] px-6 rounded-xl bg-white text-[#1D4ED8] border-[3px] border-[#2B2B2B] font-bold text-xl inline-flex items-center">
            Full Guide
          </a>
        </div>
      </main>
    </div>
  );
};
