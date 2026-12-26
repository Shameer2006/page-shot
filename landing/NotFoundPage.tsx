import React from 'react';
import {PageShell} from './PageShell';

export const NotFoundPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <div className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[5px_6px_0_rgba(43,43,43,0.18)] p-8 text-center space-y-4">
        <p className="inline-block text-sm font-bold text-[#DC2626] bg-[#FEE2E2] border-2 border-[#DC2626] rounded-full px-3 py-0.5">
          404 · Page missing
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8]">
          Looks like this page was torn out!
        </h1>
        <p className="text-lg text-[#2B2B2B]/85 max-w-[460px] mx-auto">
          We couldn&apos;t find the notebook page you asked for. Head back home or jump straight into a duel.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href="/"
            onClick={(e) => nav(e, '/')}
            className="min-h-[48px] px-6 rounded-[14px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] font-bold text-lg inline-flex items-center">
            Back to Home
          </a>
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[48px] px-7 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_3px_0_#102F7C] font-bold text-lg inline-flex items-center">
            Play Now
          </a>
        </div>
      </div>
    </PageShell>
  );
};
