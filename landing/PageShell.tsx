import React from 'react';
import {GAME_TITLE} from './config';

export const PageShell: React.FC<{
  onNavigate: (path: string) => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({onNavigate, children, maxWidthClass = 'max-w-[820px]'}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div
      className="min-h-[100dvh] w-full bg-[#FDF8EC] text-[#2B2B2B] flex flex-col overflow-x-hidden"
      style={{fontFamily: "'Patrick Hand', 'Comic Sans MS', cursive"}}>
      <header className="sticky top-0 z-20 bg-[#FDF8EC] border-b-2 border-[#2B2B2B] print:hidden">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => nav(e, '/')}
            className="text-2xl font-bold text-[#1D4ED8] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
            ← {GAME_TITLE}
          </a>
          <div className="flex items-center gap-4">
            <nav className="hidden sm:flex items-center gap-4 text-base text-[#2B2B2B]">
              <a
                href="/how-to-play"
                onClick={(e) => nav(e, '/how-to-play')}
                className="hover:text-[#1D4ED8] hover:underline">
                How to play
              </a>
              <a
                href="/rules"
                onClick={(e) => nav(e, '/rules')}
                className="hover:text-[#1D4ED8] hover:underline">
                Rules
              </a>
              <a
                href="/daily"
                onClick={(e) => nav(e, '/daily')}
                className="hover:text-[#1D4ED8] hover:underline">
                Daily
              </a>
              <a
                href="/faq"
                onClick={(e) => nav(e, '/faq')}
                className="hover:text-[#1D4ED8] hover:underline">
                FAQ
              </a>
            </nav>
            <a
              href="/play"
              onClick={(e) => nav(e, '/play')}
              className="min-h-[40px] px-5 rounded-[12px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_3px_0_#102F7C] font-bold inline-flex items-center whitespace-nowrap">
              Play now
            </a>
          </div>
        </div>
      </header>

      <main className={`flex-1 w-full ${maxWidthClass} mx-auto px-4 sm:px-6 py-8 sm:py-12`}>
        {children}
      </main>

      <footer className="border-t-2 border-dashed border-[#2B2B2B]/25 bg-[#FDF8EC] px-4 py-6 text-center print:hidden">
        <nav
          aria-label="Footer navigation"
          className="max-w-[960px] mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-base font-bold text-[#1D4ED8]">
          {[
            {label: 'Home', href: '/'},
            {label: 'Page Number Game', href: '/book-page-game'},
            {label: 'How to play', href: '/how-to-play'},
            {label: 'Rules & PDF', href: '/rules'},
            {label: 'Book Cricket', href: '/book-cricket'},
            {label: 'Daily Duel', href: '/daily'},
            {label: 'About', href: '/about'},
            {label: 'FAQ', href: '/faq'},
            {label: 'Blog', href: '/blog'},
            {label: 'Privacy', href: '/privacy'},
            {label: 'Contact', href: '/contact'},
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => nav(e, link.href)}
              className="hover:underline rounded px-1">
              {link.label}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
};
