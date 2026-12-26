import React from 'react';
import {PageShell} from './PageShell';

const COMPARISON = [
  {feature: 'How you roll', cricket: 'Last digit of textbook page', duel: 'Last digit of textbook page'},
  {feature: 'What you build', cricket: 'Runs until you hit 0 (out)', duel: '4 stick-figure fighters (Head → Bullet)'},
  {feature: 'Player choices', cricket: 'Almost pure luck', duel: 'Pick 4 digits, choose weapons & targets'},
  {feature: 'Elimination', cricket: 'Instant out on digit 0', duel: 'Erase rival boxes after loading a bullet'},
  {feature: 'Turn pacing', cricket: 'Long solo batting innings', duel: 'Fast back-and-forth turns'},
  {feature: 'Online play', cricket: 'Usually paper only', duel: 'Direct browser-to-browser room code'},
];

export const BookCricketPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <article className="space-y-6">
        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8] leading-tight">
          Book Cricket vs the Page Number Duel
        </h1>
        <p className="text-lg sm:text-xl text-[#2B2B2B]/90 leading-relaxed">
          If you loved flipping a textbook for runs in book cricket, the page number
          stick-figure duel is its faster, more tactical cousin. Both games use the
          exact same school-desk mechanic—the final digit of a random page—but turn
          it into a head-to-head race.
        </p>

        <div className="overflow-x-auto rounded-2xl border-[3px] border-[#2B2B2B] bg-white shadow-[4px_5px_0_rgba(43,43,43,0.16)]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FBE98A] border-b-2 border-[#2B2B2B]">
                <th className="p-3.5 text-lg font-bold">Feature</th>
                <th className="p-3.5 text-lg font-bold">Book Cricket</th>
                <th className="p-3.5 text-lg font-bold text-[#1D4ED8]">Last Bench Duel</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature} className="border-t border-dashed border-[#2B2B2B]/25">
                  <td className="p-3.5 font-bold">{row.feature}</td>
                  <td className="p-3.5">{row.cricket}</td>
                  <td className="p-3.5 font-bold text-[#1D4ED8]">{row.duel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-5 space-y-2">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">Which one should you play?</h2>
          <p className="text-lg leading-relaxed">
            Play <strong>book cricket</strong> when you want relaxed score chasing.
            Play <strong>Last Bench Duel</strong> when you want quick 2-minute rivalries
            with aiming, target priority, reload tension, and animated erasers.
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[50px] px-7 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_4px_0_#102F7C] font-bold text-xl inline-flex items-center">
            Play Last Bench Duel
          </a>
          <a
            href="/book-page-game"
            onClick={(e) => nav(e, '/book-page-game')}
            className="min-h-[50px] px-6 rounded-[14px] bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold text-xl inline-flex items-center">
            Read the Full Guide
          </a>
        </div>
      </article>
    </PageShell>
  );
};
