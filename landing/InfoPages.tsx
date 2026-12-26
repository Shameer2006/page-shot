import React from 'react';
import {GAME_TITLE} from './config';

type InfoKind = 'rules' | 'blog' | 'contact';

const INFO_CONTENT: Record<InfoKind, {title: string; body: string[]}> = {
  rules: {
    title: 'House Rules',
    body: [
      'Pick 4 unique digits (0–9). On your turn, flip the textbook to roll a page between 10 and 999.',
      'Only the final digit matters. Advance your matching box through Head, Body, Legs, Arms, Gun, and Bullet.',
      'After firing, reload takes shots-fired + 1 matching hits. First player to 3 knockouts wins.',
      'Optional switches inside /play let you toggle Share Roll, Rest After Shot, and Reload Scope.',
    ],
  },
  blog: {
    title: 'Last Bench Notes',
    body: [
      'Dev notes, new doodle weapon packs, and classroom game history articles will be posted here soon.',
      'Try the new Online Friend Duel mode using a 5-character room code or invite link!',
    ],
  },
  contact: {
    title: 'Contact',
    body: [
      'Have feedback, a bug report, or a classroom rule variation you want added?',
      'Reach out through the repository issues page or your community link once live.',
    ],
  },
};

export const InfoPage: React.FC<{
  kind: InfoKind;
  onNavigate: (path: string) => void;
}> = ({kind, onNavigate}) => {
  const data = INFO_CONTENT[kind];
  return (
    <div
      className="min-h-[100dvh] w-full bg-[#FDF8EC] text-[#2B2B2B]"
      style={{fontFamily: "'Patrick Hand', 'Comic Sans MS', cursive"}}>
      <header className="border-b-2 border-[#2B2B2B] bg-[#FDF8EC]">
        <div className="max-w-[760px] mx-auto px-4 py-3 flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-2xl font-bold text-[#1D4ED8]">
            ← {GAME_TITLE}
          </a>
          <a
            href="/play"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/play');
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center">
            Play
          </a>
        </div>
      </header>
      <main className="max-w-[720px] mx-auto px-4 py-10 space-y-4">
        <h1 className="text-4xl font-bold">{data.title}</h1>
        {data.body.map((p, i) => (
          <p
            key={i}
            className="rounded-xl bg-white border-2 border-[#2B2B2B]/40 p-4 text-lg leading-relaxed">
            {p}
          </p>
        ))}
        <div className="pt-2 flex flex-wrap gap-3">
          <a
            href="/book-page-game"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/book-page-game');
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold inline-flex items-center">
            Read the Page Number Game Guide
          </a>
          <a
            href="/play"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/play');
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center">
            Play Now
          </a>
        </div>
      </main>
    </div>
  );
};
