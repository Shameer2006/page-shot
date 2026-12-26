import React, {useEffect, useRef, useState} from 'react';
import {
  GAME_TITLE,
  LANDING_FAQ,
  PLAY_MODES,
  SKETCH_STAGES,
  VIDEO_DURATION_LABEL,
  VIDEO_SRC,
  VIDEO_TRANSCRIPT,
} from './config';
import {DuelPosterSvg, ModeIconSvg} from './DoodleArt';
import {LastBenchWallBoard} from './LastBenchWallBoard';

const LANDING_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap');

.lbd-root {
  font-family: 'Patrick Hand', 'Comic Sans MS', cursive;
  color: #2B2B2B;
  background-color: #FDF8EC;
  overflow-x: hidden;
}

.lbd-wood {
  background: linear-gradient(180deg, #F2B766 0%, #D9A86C 100%);
  background-image:
    repeating-linear-gradient(
      90deg,
      rgba(120, 70, 20, 0.04) 0px,
      rgba(120, 70, 20, 0.04) 2px,
      transparent 2px,
      transparent 48px
    ),
    linear-gradient(180deg, #F2B766 0%, #D9A86C 100%);
}

.lbd-paper {
  background-color: #FDF8EC;
  background-image:
    linear-gradient(90deg, transparent 0, transparent 28px, #F0A0A0 28px, #F0A0A0 30px, transparent 30px),
    repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 27px,
      #CFE0F2 27px,
      #CFE0F2 28px
    );
}

.lbd-cork {
  background-color: #C8965A;
  background-image:
    radial-gradient(rgba(105, 62, 22, 0.24) 1.5px, transparent 1.5px),
    radial-gradient(rgba(255, 228, 185, 0.16) 1px, transparent 1px);
  background-size: 24px 24px, 17px 17px;
  background-position: 0 0, 9px 11px;
}

.lbd-btn-link {
  position: relative;
  transition: transform 140ms ease;
}
.lbd-btn-link:hover {
  text-decoration: underline;
  text-decoration-thickness: 2.5px;
  text-underline-offset: 4px;
}
.lbd-btn-link:active {
  transform: translateY(2px);
}

.lbd-hero-bg {
  background: linear-gradient(180deg, #F4B865 0%, #F0AD58 100%);
}

.lbd-nav-link {
  transition: color 140ms ease;
}
.lbd-nav-link:hover {
  color: #1D4ED8;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

.lbd-pill-btn {
  transition: transform 120ms ease, filter 120ms ease, box-shadow 120ms ease;
}
.lbd-pill-btn:hover {
  filter: brightness(1.05);
}
.lbd-pill-btn:active {
  transform: translateY(2px);
}

@media (prefers-reduced-motion: reduce) {
  .lbd-btn-link,
  .lbd-tilt,
  .lbd-highlight-chip,
  .lbd-highlight-digit,
  .lbd-nav-link,
  .lbd-pill-btn {
    transition: none !important;
    animation: none !important;
  }
}

@keyframes lbdPulseOnce {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}
.lbd-animate-once {
  animation: lbdPulseOnce 0.6s ease-out 1;
}
`;

export const LandingPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const [videoActivated, setVideoActivated] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [exampleActive, setExampleActive] = useState(false);
  const howSectionRef = useRef<HTMLElement | null>(null);

  // One-shot animation when section 4 scrolls into view
  useEffect(() => {
    const el = howSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setExampleActive(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setExampleActive(true);
          obs.disconnect();
        }
      },
      {threshold: 0.25},
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isYouTube =
    VIDEO_SRC.includes('youtube.com') || VIDEO_SRC.includes('youtu.be');

  const navClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) return;
    e.preventDefault();
    onNavigate(href);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
  };

  const handleHeroPlayClick = () => {
    if (VIDEO_SRC) {
      setVideoActivated(true);
    }
    scrollToSection('video-preview');
  };

  return (
    <div className="lbd-root min-h-[100dvh] w-full flex flex-col">
      <style>{LANDING_STYLES}</style>

      {/* 1. TOP BAR */}
      <header className="sticky top-0 z-30 w-full bg-[#FDF8EC] border-b-2 border-[#2B2B2B]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => navClick(e, '/')}
            className="text-[26px] sm:text-[30px] font-bold text-[#1D4ED8] tracking-tight leading-none whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
            {GAME_TITLE}
          </a>

          <div className="flex items-center gap-5 sm:gap-7">
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 text-[18px] text-[#2B2B2B]">
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('how-it-works');
                }}
                className="lbd-nav-link whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
                How to play
              </a>
              <a
                href="#modes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('modes');
                }}
                className="lbd-nav-link whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
                Modes
              </a>
              <a
                href="#wall"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('wall');
                }}
                className="lbd-nav-link whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
                Wall
              </a>
              <a
                href="#faq"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('faq');
                }}
                className="lbd-nav-link whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
                FAQ
              </a>
            </nav>

            <a
              href="/play"
              onClick={(e) => navClick(e, '/play')}
              className="lbd-pill-btn min-h-[42px] px-6 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_3px_0_#102F7C] font-bold text-[19px] leading-none inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D4ED8]">
              Play
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* 2. HERO SECTION */}
        <section className="lbd-hero-bg w-full">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 sm:py-14 lg:py-16 grid grid-cols-1 md:grid-cols-[1.02fr_1fr] items-center gap-8 md:gap-10 lg:gap-12">
            {/* Left column */}
            <div className="flex flex-col items-start">
              <p className="text-[15px] sm:text-[16px] text-[#5B3A14] mb-2.5">
                The school game, on your phone
              </p>

              <h1 className="text-[42px] sm:text-[50px] lg:text-[58px] font-bold leading-[1.03] text-[#1D4ED8] mb-4 max-w-[460px]">
                Flip a page. Draw a fighter. Erase your rival.
              </h1>

              <p className="text-[18px] sm:text-[20px] leading-[1.3] text-[#2B2B2B] mb-6 max-w-[440px]">
                Flip a book, use the last digit of the page number, and build a
                stick-figure duelist from head to bullet.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-5">
                <a
                  href="/play"
                  onClick={(e) => navClick(e, '/play')}
                  className="lbd-pill-btn min-h-[54px] px-8 rounded-[16px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_4px_0_#102F7C] font-bold text-[22px] leading-none inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D4ED8]">
                  Play now
                </a>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('how-it-works');
                  }}
                  className="lbd-pill-btn min-h-[54px] px-7 rounded-[16px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] shadow-[0_4px_0_#C9A626] font-bold text-[22px] leading-none inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2B2B2B]">
                  How it works
                </a>
              </div>

              <p className="text-[15px] sm:text-[16px] text-[#5B3A14]">
                Free · No download · No sign-up · 1 or 2 players
              </p>
            </div>

            {/* Right column: duel video preview card */}
            <div className="w-full max-w-[540px] md:max-w-none mx-auto">
              <button
                type="button"
                onClick={handleHeroPlayClick}
                aria-label="Watch a duel in 30 seconds"
                className="group relative block w-full aspect-[16/9.6] rounded-[14px] border-2 border-[#2B2B2B] bg-[#CEA06B] p-4 sm:p-5 overflow-hidden cursor-pointer shadow-[0_2px_0_rgba(43,43,43,0.12)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]">
                <div className="w-full h-full bg-[#FAF6ED] -rotate-[1.2deg] relative flex items-center justify-center shadow-[0_1px_4px_rgba(43,43,43,0.12)]">
                  <svg
                    viewBox="0 0 420 210"
                    className="w-full h-full select-none"
                    aria-hidden="true">
                    {/* Blue stick figure (left) */}
                    <g stroke="#1D4ED8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                      <circle cx="98" cy="60" r="14" />
                      <line x1="98" y1="74" x2="98" y2="120" />
                      <line x1="98" y1="90" x2="80" y2="108" />
                      <line x1="98" y1="90" x2="115" y2="104" />
                      <line x1="98" y1="120" x2="84" y2="152" />
                      <line x1="98" y1="120" x2="112" y2="152" />
                    </g>
                    {/* Gun barrel */}
                    <line x1="115" y1="103" x2="145" y2="99" stroke="#2B2B2B" strokeWidth="4.2" strokeLinecap="round" />
                    {/* Fired bullet */}
                    <circle cx="158" cy="97" r="3.6" fill="#D85A30" />

                    {/* Red dashed stick figure (right) */}
                    <g
                      stroke="#DC2626"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="6 5"
                      fill="none">
                      <circle cx="294" cy="60" r="14" />
                      <line x1="294" y1="74" x2="294" y2="120" />
                      <line x1="294" y1="90" x2="279" y2="114" />
                      <line x1="294" y1="90" x2="309" y2="114" />
                      <line x1="294" y1="120" x2="280" y2="152" />
                      <line x1="294" y1="120" x2="308" y2="152" />
                    </g>
                  </svg>

                  {/* Center blue play button */}
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-full bg-[#1D4ED8] border-2 border-[#152047] shadow-[0_3px_0_#102F7C] flex items-center justify-center transition-transform duration-150 group-hover:scale-105 group-active:translate-y-[2px]">
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="ml-1">
                        <polygon points="6,4 20,12 6,20" />
                      </svg>
                    </span>
                  </span>
                </div>

                {/* Duration badge */}
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-[6px] bg-[#232323] text-white text-[13px] font-bold tracking-wide leading-tight">
                  {VIDEO_DURATION_LABEL}
                </span>
              </button>

              <p className="mt-2.5 text-center text-[15px] sm:text-[16px] text-[#5B3A14]">
                Watch a duel in 30 seconds
              </p>
            </div>
          </div>
        </section>

        {/* 3. LAST BENCH WALL — INTERACTIVE WOODEN-FRAMED NOTICE BOARD */}
        <div id="wall">
          <LastBenchWallBoard onNavigate={onNavigate} />
        </div>

        {/* 4. HOW IT WORKS */}
        <section
          id="how-it-works"
          ref={howSectionRef}
          className="w-full px-4 py-10 sm:py-14 bg-[#FFFBF2] border-b-2 border-dashed border-[#2B2B2B]/25">
          <div className="max-w-[960px] mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">
              How it works
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-6">
              {[
                {
                  num: '1',
                  title: 'Pick 4 numbers',
                  body: 'Each number from 0 to 9 is one of your fighters.',
                  rot: '-1.5deg',
                },
                {
                  num: '2',
                  title: 'Flip the book',
                  body: 'The last digit of the page number decides who grows.',
                  rot: '1.2deg',
                },
                {
                  num: '3',
                  title: 'Draw your fighter',
                  body: 'Matching digit, next part: head, body, legs, arms, gun, bullet.',
                  rot: '-1deg',
                },
                {
                  num: '4',
                  title: 'Shoot and erase',
                  body: 'A fighter with a bullet erases a rival box. First to 3 kills wins.',
                  rot: '1.5deg',
                },
              ].map((step) => (
                <article
                  key={step.num}
                  style={{transform: `rotate(${step.rot})`}}
                  className="lbd-paper lbd-tilt rounded-xl border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.2)] pl-10 pr-4 py-5 motion-reduce:transform-none">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white font-bold text-lg border-2 border-[#2B2B2B] shrink-0">
                      {step.num}
                    </span>
                    <h3 className="text-2xl font-bold">{step.title}</h3>
                  </div>
                  <p className="text-base sm:text-lg text-[#2B2B2B]/90">
                    {step.body}
                  </p>
                </article>
              ))}
            </div>

            {/* 6-chip stage strip */}
            <div className="flex flex-wrap justify-center gap-2 mb-6" aria-label="Six sketch stages">
              {SKETCH_STAGES.map((stage) => {
                const isLegsHighlighted = exampleActive && stage.id === 'legs';
                return (
                  <span
                    key={stage.id}
                    className={`lbd-highlight-chip px-3.5 py-1.5 rounded-full border-2 border-[#2B2B2B] font-bold text-sm sm:text-base transition-colors duration-500 ${
                      stage.id === 'bullet'
                        ? 'bg-[#D85A30] text-white'
                        : isLegsHighlighted
                          ? 'bg-[#1D4ED8] text-white lbd-animate-once'
                          : 'bg-white text-[#2B2B2B]'
                    }`}>
                    {stage.label}
                  </span>
                );
              })}
            </div>

            {/* Worked example sticky note */}
            <div
              style={{transform: 'rotate(-1.5deg)'}}
              className="max-w-[680px] mx-auto bg-[#FBE98A] border-[3px] border-[#2B2B2B] shadow-[5px_6px_0px_rgba(43,43,43,0.24)] rounded-lg px-5 py-4 text-center mb-4 motion-reduce:transform-none">
              <p className="text-lg sm:text-xl font-bold leading-snug">
                Page 247 → last digit{' '}
                <span
                  className={`lbd-highlight-digit inline-flex items-center justify-center px-2 rounded-full border-2 transition-colors duration-500 ${
                    exampleActive
                      ? 'bg-[#D85A30] text-white border-[#2B2B2B] lbd-animate-once'
                      : 'border-transparent'
                  }`}>
                  7
                </span>{' '}
                → your box 7 gets its legs. If it had a bullet, you could erase a rival.
              </p>
            </div>

            <p className="max-w-[640px] mx-auto text-center text-sm sm:text-base font-bold text-[#2B2B2B]/85 bg-white border-2 border-[#2B2B2B]/30 rounded-xl px-4 py-2.5">
              Reload rule: After a shot, that fighter needs its number twice for the next bullet, then three times for the one after.
            </p>
          </div>
        </section>

        {/* 5. PLAY YOUR WAY */}
        <section id="modes" className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC] border-b-2 border-dashed border-[#2B2B2B]/25">
          <div className="max-w-[960px] mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">
              Play your way
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PLAY_MODES.map((m) => (
                <a
                  key={m.id}
                  href={m.href}
                  onClick={(e) => navClick(e, m.href)}
                  className="lbd-btn-link rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.22)] p-5 flex flex-col items-center text-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]">
                  <ModeIconSvg mode={m.id} />
                  <h3 className="text-xl font-bold leading-tight">{m.title}</h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FBE98A] border border-[#2B2B2B]">
                    {m.comingSoon ? 'Coming soon' : m.subtitle}
                  </span>
                  <p className="text-sm text-[#2B2B2B]/85">{m.description}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 6. VIDEO BLOCK */}
        <section id="video-preview" className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC] border-b-2 border-dashed border-[#2B2B2B]/25">
          <div className="max-w-[780px] mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-5">
              See a duel in 30 seconds
            </h2>

            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-[3px] border-[#2B2B2B] shadow-[6px_7px_0px_rgba(43,43,43,0.22)] bg-[#FDF8EC]">
              {!videoActivated || !VIDEO_SRC ? (
                <>
                  <DuelPosterSvg />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#2B2B2B] text-[#FDF8EC] text-xs font-bold">
                    {VIDEO_DURATION_LABEL}
                  </span>
                  {VIDEO_SRC ? (
                    <button
                      type="button"
                      aria-label="Play video"
                      onClick={() => setVideoActivated(true)}
                      className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]">
                      <span className="w-20 h-20 rounded-full bg-[#1D4ED8] border-[3px] border-white shadow-xl flex items-center justify-center">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </button>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#2B2B2B]/15 p-4">
                      <span className="w-16 h-16 rounded-full bg-[#1D4ED8]/85 border-[3px] border-white shadow-lg flex items-center justify-center mb-2">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                      <span className="px-4 py-1.5 rounded-full bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold text-sm sm:text-base shadow-[2px_2px_0px_#2B2B2B]">
                        Video coming soon
                      </span>
                    </div>
                  )}
                </>
              ) : isYouTube ? (
                <iframe
                  src={`${VIDEO_SRC}${VIDEO_SRC.includes('?') ? '&' : '?'}autoplay=1`}
                  title="Last Bench Duel — 30 second gameplay preview"
                  className="w-full h-full border-0"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={VIDEO_SRC}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <p className="mt-3 text-lg font-bold text-[#2B2B2B]">
              Flip, draw, shoot, erase.
            </p>

            <details className="mt-2 max-w-[640px] mx-auto text-left rounded-xl bg-white border-2 border-[#2B2B2B]/30 px-4 py-2.5">
              <summary className="cursor-pointer font-bold text-sm text-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded">
                Read video transcript
              </summary>
              <p className="mt-2 text-sm text-[#2B2B2B]/90 leading-relaxed">
                {VIDEO_TRANSCRIPT}
              </p>
            </details>
          </div>
        </section>

        {/* 7. FAQ ACCORDION */}
        <section id="faq" className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC]">
          <div className="max-w-[720px] mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">
              Frequently Asked Questions
            </h2>
            <div className="flex flex-col gap-3">
              {LANDING_FAQ.map((item, idx) => {
                const expanded = openFaqIdx === idx;
                return (
                  <div
                    key={item.question}
                    className="rounded-xl bg-white border-[2.5px] border-[#2B2B2B] shadow-[3px_3px_0px_rgba(43,43,43,0.16)] overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenFaqIdx(expanded ? null : idx)}
                      className="w-full min-h-[52px] px-4 py-3 text-left font-bold text-lg flex items-center justify-between gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]">
                      <span>{item.question}</span>
                      <span className="text-xl text-[#1D4ED8] shrink-0" aria-hidden="true">
                        {expanded ? '−' : '+'}
                      </span>
                    </button>
                    {expanded && (
                      <div className="px-4 pb-4 text-base text-[#2B2B2B]/90 leading-relaxed border-t border-dashed border-[#2B2B2B]/20 pt-2.5">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. CTA BAND */}
        <section className="w-full bg-[#1D4ED8] text-white px-4 py-10 sm:py-12 border-y-[3px] border-[#2B2B2B]">
          <div className="max-w-[960px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Ready for the last bench?
            </h2>
            <a
              href="/play"
              onClick={(e) => navClick(e, '/play')}
              className="lbd-btn-link min-h-[52px] px-8 rounded-xl bg-[#FBE98A] text-[#2B2B2B] border-[3px] border-[#2B2B2B] shadow-[4px_4px_0px_#2B2B2B] font-bold text-xl inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              Play now
            </a>
          </div>
        </section>
      </main>

      {/* 9. FOOTER */}
      <footer className="w-full bg-[#FDF8EC] px-4 py-6 text-center">
        <nav
          aria-label="Footer navigation"
          className="max-w-[960px] mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-base font-bold text-[#1D4ED8]">
          {[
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
              onClick={(e) => navClick(e, link.href)}
              className="hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded px-1">
              {link.label}
            </a>
          ))}
        </nav>
        <p className="mt-2 text-xs font-bold text-[#2B2B2B]/65">
          © {new Date().getFullYear()} {GAME_TITLE}. Free browser game.
        </p>
      </footer>
    </div>
  );
};
