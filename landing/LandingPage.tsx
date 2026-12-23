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
import {HERO_BANNER_SVG} from './heroBannerSvg';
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

.lbd-hero-wrap {
  width: 100%;
  background: #f3ab58;
  line-height: 0;
  overflow: hidden;
  border-bottom: 3px solid #2B2B2B;
}

.lbd-hero-svg {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
}

.lbd-hero-svg text {
  font-family: 'Patrick Hand', 'Comic Sans MS', cursive;
  stroke-linejoin: round;
}

.lbd-hero-svg a {
  cursor: pointer;
  transition: filter 140ms ease;
}

.lbd-hero-svg a:hover {
  filter: brightness(1.08);
}

.lbd-hero-svg a:focus-visible {
  outline: 3px solid #1D4ED8;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .lbd-btn-link,
  .lbd-tilt,
  .lbd-highlight-chip,
  .lbd-highlight-digit,
  .lbd-hero-svg a {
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

  const handleHeroClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element | null;
    const anchor = target?.closest?.('a');
    if (!anchor) return;
    const dest =
      anchor.getAttribute('data-lbd-nav') || anchor.getAttribute('href') || '';
    if (dest === '/play' || dest === '#play') {
      e.preventDefault();
      onNavigate('/play');
    } else if (dest === '#how-it-works' || dest === '#how') {
      e.preventDefault();
      document
        .getElementById('how-it-works')
        ?.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <div className="lbd-root min-h-[100dvh] w-full flex flex-col">
      <style>{LANDING_STYLES}</style>

      {/* 1 & 2. TOP BAR + WOOD-DESK HERO (user-supplied full-width SVG) */}
      <header className="lbd-hero-wrap">
        <h1 className="sr-only">
          Flip a page. Draw a fighter. Erase your rival.
        </h1>
        <div
          onClick={handleHeroClick}
          dangerouslySetInnerHTML={{__html: HERO_BANNER_SVG}}
        />
      </header>

      <main className="flex-1 w-full">

        {/* 3. LAST BENCH WALL — INTERACTIVE WOODEN-FRAMED NOTICE BOARD */}
        <LastBenchWallBoard onNavigate={onNavigate} />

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
        <section className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC] border-b-2 border-dashed border-[#2B2B2B]/25">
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
        <section className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC] border-b-2 border-dashed border-[#2B2B2B]/25">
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
        <section className="w-full px-4 py-10 sm:py-14 bg-[#FDF8EC]">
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
            {label: 'How to play', href: '/how-to-play'},
            {label: 'Rules', href: '/rules'},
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
