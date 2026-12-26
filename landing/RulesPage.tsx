import React from 'react';
import {SKETCH_STAGES} from './config';
import {PageShell} from './PageShell';

export const RulesPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8] leading-tight">
              Official Rules &amp; Printable Paper Version
            </h1>
            <p className="text-lg text-[#2B2B2B]/85 mt-2">
              Standard duel rules, optional house-rule toggles, and a print-ready notebook sheet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-6 rounded-[14px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] shadow-[0_3px_0_#C9A626] font-bold text-lg cursor-pointer hover:brightness-105">
            Print / Save PDF
          </button>
        </div>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-5 space-y-3 print:hidden">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">Core Rules</h2>
          <ul className="list-disc list-inside space-y-2 text-lg">
            <li>Pick <strong>4 unique digits</strong> (0–9) for your four sketch boxes.</li>
            <li>Flip a random textbook page (10–999) on your turn. Only the <strong>last digit</strong> matters.</li>
            <li>
              Matching digit advances that box by 1 stage:{' '}
              {SKETCH_STAGES.map((s) => s.label).join(' → ')}.
            </li>
            <li>Stage 6 (Bullet) lets you fire at any rival box to erase it (+1 knockout).</li>
            <li>
              <strong>Reload rule:</strong> After firing, that fighter drops back to stage 5
              (keeping its weapon) and needs <em>shots fired + 1</em> matching hits to reload.
            </li>
            <li>First player to <strong>3 knockouts</strong> wins the duel.</li>
          </ul>
        </section>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-5 space-y-3 print:hidden">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">House-Rule Switches</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                name: 'Share Roll',
                desc: 'When enabled, a rolled last digit can advance matching boxes on both sides.',
              },
              {
                name: 'Rest After Shot',
                desc: 'After firing a bullet, a player waits one turn before flipping again.',
              },
              {
                name: 'Reload Scope',
                desc: 'Decide whether reload count applies per fighter box or across your whole pad.',
              },
            ].map((r) => (
              <div key={r.name} className="rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] p-3.5">
                <h3 className="font-bold text-lg">{r.name}</h3>
                <p className="text-sm text-[#2B2B2B]/85 mt-1">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Print-friendly blank paper duel sheet */}
        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-6 space-y-5 print:border-2 print:rounded-none print:shadow-none">
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#2B2B2B] pb-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">
                Last Bench Duel — Printable Sheet
              </h2>
              <p className="text-sm text-[#2B2B2B]/75">
                Cut or fold in half. Use any textbook (pages 10–999). Stages: 1 Head · 2 Body · 3 Legs · 4 Arms · 5 Gun · 6 Bullet
              </p>
            </div>
            <div className="text-right text-sm font-bold">
              First to 3 KOs wins
            </div>
          </div>

          {['Player 1', 'Player 2'].map((player) => (
            <div key={player} className="space-y-2">
              <div className="flex items-center justify-between text-base font-bold">
                <span>{player}: _____________________</span>
                <span>KOs: [ ] [ ] [ ]</span>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((slot) => (
                  <div
                    key={slot}
                    className="border-2 border-[#2B2B2B] rounded-lg p-2.5 h-36 flex flex-col justify-between bg-[#FDF8EC]/40 print:bg-white">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="border border-[#2B2B2B] rounded px-1.5 py-0.5 bg-white">
                        #___
                      </span>
                      <span>___ / 6</span>
                    </div>
                    <div className="text-[11px] text-center text-[#2B2B2B]/60">
                      Draw fighter here
                    </div>
                    <div className="text-[10px] flex justify-center gap-1 font-bold">
                      <span>○</span>
                      <span>○</span>
                      <span>○</span>
                      <span>○</span>
                      <span>○</span>
                      <span>●</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-3 justify-center print:hidden">
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[48px] px-7 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_3px_0_#102F7C] font-bold text-lg inline-flex items-center">
            Play the Digital Version
          </a>
          <a
            href="/book-page-game"
            onClick={(e) => nav(e, '/book-page-game')}
            className="min-h-[48px] px-6 rounded-[14px] bg-white border-2 border-[#2B2B2B] font-bold text-lg inline-flex items-center">
            Full Guide
          </a>
        </div>
      </div>
    </PageShell>
  );
};
