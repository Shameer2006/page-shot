import React, {useState} from 'react';
import {LANDING_FAQ} from './config';
import {PageShell} from './PageShell';

const EXTRA_FAQ = [
  {
    question: 'How does the Online Friend Duel work without an account?',
    answer:
      'Create a room to get a 5-character code or link. Your friend joins directly browser-to-browser using WebRTC (PeerJS). The host device validates turns and page flips—no database or account is needed.',
  },
  {
    question: 'How does reloading work after firing a shot?',
    answer:
      'After a stage-6 fighter fires, it drops back to stage 5 while keeping its weapon. Reloading its next bullet needs its matching digit twice, then three times for the shot after that.',
  },
  {
    question: 'What is the Last Bench Wall?',
    answer:
      'An optional cork-board notice wall where players pin duel report cards (with a doodle avatar or sketch-filtered selfie) for 7 days and react with stickers. You can play all duel modes without ever posting.',
  },
  {
    question: 'How does the Daily Duel seed work?',
    answer:
      'Every day at midnight IST (UTC+05:30), /daily generates a deterministic seed from the date so everyone flips the exact same textbook page sequence.',
  },
];

export const FaqPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const allFaqs = [...LANDING_FAQ, ...EXTRA_FAQ];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <PageShell onNavigate={onNavigate}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8]">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-[#2B2B2B]/85 mt-2">
            Answers about gameplay, online rooms, reload rules, privacy, and daily seeds.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {allFaqs.map((item, idx) => {
            const expanded = openIdx === idx;
            return (
              <div
                key={item.question}
                className="rounded-xl bg-white border-[2.5px] border-[#2B2B2B] shadow-[3px_3px_0_rgba(43,43,43,0.14)] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenIdx(expanded ? null : idx)}
                  className="w-full min-h-[52px] px-4 py-3 text-left font-bold text-lg flex items-center justify-between gap-3 cursor-pointer">
                  <span>{item.question}</span>
                  <span className="text-xl text-[#1D4ED8] shrink-0">
                    {expanded ? '−' : '+'}
                  </span>
                </button>
                {expanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-dashed border-[#2B2B2B]/20 text-base leading-relaxed text-[#2B2B2B]/90">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
};
