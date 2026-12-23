import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchWallPosts,
  isSupabaseConfigured,
  reactToPost,
  WallPostRecord,
} from '../wall/api';
import { WallCardData } from '../wall/card-canvas';
import { ReportCardImage } from '../wall/ui/ReportCardImage';
import { IS_WALL_LIVE } from './config';

interface DisplayCard {
  id: string;
  isSample: boolean;
  card: WallCardData;
  captionPreset?: number;
  signedUrl?: string | null;
  pin: string;
  stars: number;
  checks: number;
  rawPost?: WallPostRecord;
}

const PUSHPIN_COLORS = ['#DC2626', '#2563EB', '#F59E0B', '#16A34A'];

function getPinColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(17, h) + id.charCodeAt(i)) | 0;
  return PUSHPIN_COLORS[(h >>> 0) % PUSHPIN_COLORS.length];
}

const SAMPLE_CARDS: ReadonlyArray<DisplayCard> = [
  {
    id: 'sample-ava',
    isSample: true,
    pin: '#DC2626',
    stars: 12,
    checks: 4,
    captionPreset: 0,
    card: {
      nickname: 'Ava',
      ink: '#1D4ED8',
      roll_no: '0008',
      result: 'WON 3-1',
      kills_for: 3,
      kills_against: 1,
      pages_flipped: 41,
      bullets_fired: 5,
      best_streak: 4,
      weapon: 'Katana',
      grade: 'A+',
      remark_id: 10,
      rank: 'Prefect · blue ink',
    },
  },
  {
    id: 'sample-ravi',
    isSample: true,
    pin: '#2563EB',
    stars: 9,
    checks: 3,
    captionPreset: 2,
    card: {
      nickname: 'Ravi',
      ink: '#DC2626',
      roll_no: '0012',
      result: 'WON 3-0',
      kills_for: 3,
      kills_against: 0,
      pages_flipped: 29,
      bullets_fired: 3,
      best_streak: 3,
      weapon: 'Pistol',
      grade: 'A+',
      remark_id: 1,
      rank: 'Monitor · red ink',
    },
  },
];

const BOARD_STYLES = `
.lbw-wall-section {
  position: relative;
  overflow: hidden;
  background:
    repeating-linear-gradient(#F6E8D2 0 31px, #EAD7BA 31px 32px),
    #F6E8D2;
  padding: 56px 20px 80px;
  border-bottom: 14px solid #8A5A2B;
  box-shadow: inset 0 -6px 0 #6E4620;
}

.lbw-layout {
  position: relative;
  z-index: 2;
  max-width: 1080px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 500px);
  gap: 44px;
  align-items: center;
}

@media (max-width: 900px) {
  .lbw-layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .lbw-board-col {
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
  }
}

.lbw-frame {
  position: relative;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(60, 30, 8, 0.06) 0px,
      rgba(60, 30, 8, 0.06) 2px,
      transparent 2px,
      transparent 22px
    ),
    linear-gradient(#A8713C 0%, #8E5B2D 55%, #7A4A22 100%);
  border: 2.5px solid #593518;
  border-radius: 20px;
  padding: 20px 16px 16px;
  box-shadow:
    0 18px 30px rgba(60, 35, 10, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.25),
    inset 0 -3px 0 rgba(50, 26, 8, 0.45);
}

.lbw-cork {
  position: relative;
  border-radius: 10px;
  background-color: #C8965A;
  background-image:
    radial-gradient(rgba(0, 0, 0, 0.09) 1px, transparent 1.5px),
    radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1.5px),
    radial-gradient(rgba(70, 38, 12, 0.26) 2px, transparent 2.5px);
  background-size: 14px 14px, 23px 23px, 113px 89px;
  background-position: 0 0, 7px 9px, 18px 24px;
  box-shadow: inset 0 6px 14px rgba(0, 0, 0, 0.35);
  border: 1.5px solid #593518;
}

.lbw-nameplate {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%) rotate(-1deg);
  background: linear-gradient(#F3D99F, #E4BE78);
  border: 2px solid #6E4620;
  border-radius: 6px;
  padding: 4px 18px;
  box-shadow: 0 4px 8px rgba(45, 24, 6, 0.3), inset 0 1px 0 rgba(255,255,255,0.45);
  white-space: nowrap;
  z-index: 5;
}

.lbw-pin-tag {
  position: absolute;
  top: -16px;
  right: 16px;
  transform: rotate(3deg);
  background: #FBE98A;
  border: 2px solid #6E4620;
  border-radius: 6px;
  padding: 3px 12px;
  box-shadow: 0 3px 6px rgba(45, 24, 6, 0.25);
  z-index: 5;
}

.lbw-screw {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 35%, #E7D2AE, #8B7355);
  border: 1px solid #4A2E14;
}

@media (max-width: 440px) {
  .lbw-nameplate {
    left: 14px;
    transform: rotate(-1deg);
    padding: 3px 12px;
  }
  .lbw-pin-tag {
    right: 10px;
    padding: 3px 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lbw-nameplate,
  .lbw-pin-tag {
    transform: none !important;
  }
}
`;

const StarSvg: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
      fill="#F5B400"
      stroke="#C98F00"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckSvg: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none">
    <circle cx="12" cy="12" r="9.5" stroke="#16A34A" strokeWidth="2" />
    <path
      d="M7.5 12.5l3 3 6-6.5"
      stroke="#16A34A"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MarginDoodles: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[1]">
    <svg
      width="92"
      height="92"
      viewBox="0 0 64 64"
      className="hidden md:block absolute top-8 left-6 opacity-[0.15] -rotate-12"
      fill="none"
      stroke="#5C3D1E"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M12 52l4-14L44 10l10 10L26 48l-14 4z" />
      <path d="M38 16l10 10M16 38l10 10" />
    </svg>
    <svg
      width="86"
      height="86"
      viewBox="0 0 64 64"
      className="hidden md:block absolute bottom-12 left-10 opacity-[0.15] rotate-6"
      fill="none"
      stroke="#1D4ED8"
      strokeWidth="2.4"
      strokeLinejoin="round">
      <path d="M6 30L58 10L38 56L26 36L6 30z" />
      <path d="M26 36L58 10" />
    </svg>
    <svg
      width="74"
      height="74"
      viewBox="0 0 64 64"
      className="hidden md:block absolute top-10 right-8 opacity-[0.15] rotate-12"
      fill="none"
      stroke="#DC2626"
      strokeWidth="2.5"
      strokeLinejoin="round">
      <rect x="10" y="22" width="44" height="22" rx="4" />
      <line x1="28" y1="22" x2="28" y2="44" />
    </svg>
  </div>
);

interface LastBenchWallBoardProps {
  onNavigate: (path: string) => void;
}

export const LastBenchWallBoard: React.FC<LastBenchWallBoardProps> = ({
  onNavigate,
}) => {
  const [realPosts, setRealPosts] = useState<WallPostRecord[]>([]);
  const [index, setIndex] = useState(0);
  const [sampleReactions, setSampleReactions] = useState<
    Record<string, { star?: boolean; check?: boolean }>
  >({});
  const [notice, setNotice] = useState<string | null>(null);

  // Load ALL approved, non-expired posts newest first (no Today / Week filter!)
  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setRealPosts([]);
      return;
    }
    try {
      const res = await fetchWallPosts('all', 0);
      setRealPosts(res.posts);
      setIndex(0);
    } catch {
      setRealPosts([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const displayCards: DisplayCard[] = useMemo(() => {
    if (realPosts.length > 0) {
      return realPosts.map((p) => ({
        id: p.id,
        isSample: false,
        card: p.card,
        captionPreset: p.caption_preset,
        signedUrl: p.signed_url,
        pin: getPinColor(p.id),
        stars: p.reaction_counts?.star ?? 0,
        checks: p.reaction_counts?.check ?? 0,
        rawPost: p,
      }));
    }
    return [...SAMPLE_CARDS];
  }, [realPosts]);

  const safeIdx = displayCards.length > 0 ? index % displayCards.length : 0;
  const active = displayCards[safeIdx];

  const handleReact = async (card: DisplayCard, sticker: 'star' | 'check') => {
    if (card.isSample || !card.rawPost) {
      setSampleReactions((prev) => ({
        ...prev,
        [card.id]: {
          ...prev[card.id],
          [sticker]: !prev[card.id]?.[sticker],
        },
      }));
      return;
    }
    try {
      const nextCounts = await reactToPost(card.rawPost.id, sticker);
      setRealPosts((prev) =>
        prev.map((p) =>
          p.id === card.id
            ? { ...p, reaction_counts: nextCounts, my_reaction: sticker }
            : p,
        ),
      );
    } catch {
      setNotice("Couldn't send sticker right now. Try again.");
    }
  };

  const handlePin = () => {
    if (IS_WALL_LIVE) {
      onNavigate('/play');
      return;
    }
    setNotice('Finish a duel in /play to create your report card and pin it to the wall!');
  };

  const localStar = Boolean(active && sampleReactions[active.id]?.star);
  const localCheck = Boolean(active && sampleReactions[active.id]?.check);

  return (
    <section
      className="lbw-wall-section w-full"
      aria-label="Last Bench Wall notice board">
      <style>{BOARD_STYLES}</style>
      <MarginDoodles />

      <div className="lbw-layout">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-start text-left gap-4">
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#FBE98A] border-2 border-[#2B2B2B] text-xs font-bold shadow-[2px_2px_0px_rgba(43,43,43,0.18)]">
            {realPosts.length > 0 ? 'Recent approved cards' : 'Class notice board'}
          </span>

          <h2 className="text-4xl sm:text-5xl font-bold leading-[1.06] text-[#2B2B2B]">
            Pin your result
          </h2>

          <p className="text-lg sm:text-xl text-[#2B2B2B]/85 leading-snug max-w-[400px]">
            Friends react with stickers and challenge you.
          </p>

          <ol className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-bold">
            <li className="px-3 py-1 rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_rgba(43,43,43,0.16)]">
              1. Win a duel
            </li>
            <li aria-hidden="true" className="text-[#8A5A2B]">→</li>
            <li className="px-3 py-1 rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_rgba(43,43,43,0.16)]">
              2. Snap or doodle
            </li>
            <li aria-hidden="true" className="text-[#8A5A2B]">→</li>
            <li className="px-3 py-1 rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_rgba(43,43,43,0.16)]">
              3. Pin your card
            </li>
          </ol>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handlePin}
              className="min-h-[48px] px-6 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white border-[2.5px] border-[#2B2B2B] shadow-[4px_4px_0px_#2B2B2B] font-bold text-lg cursor-pointer">
              Pin my card
            </button>


          </div>
        </div>

        {/* RIGHT COLUMN: Custom SVG Cork Notice Board with ONE FULL-SIZE Report Card */}
        <div className="lbw-board-col">
          <div className="relative w-full aspect-[1176/1402] rounded-[24px] overflow-hidden shadow-[0_18px_30px_rgba(60,35,10,0.35)]">
            {/* Custom SVG cork-board artwork background */}
            <img
              src="/notice-board-bg.svg"
              alt="Last Bench Wall wooden cork notice board"
              className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
            />

            {/* Clickable hit-target over the top-right "+ Pin yours" sticky note */}
            <button
              type="button"
              onClick={handlePin}
              aria-label="Pin your report card"
              className="absolute top-[2%] right-[3%] w-[18%] h-[8%] z-20 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            />

            {/* Center Full-Size Report Card Slot (scales proportionally so it NEVER overlaps nameplate or bottom pill) */}
            <div className="absolute inset-x-[12%] top-[12.5%] bottom-[19%] flex flex-col items-center justify-center gap-1.5 z-10">
              {active && (
                <div className="relative h-[86%] max-h-[86%] aspect-[600/840] max-w-full flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-[#2B2B2B] shadow-md z-10"
                    style={{ backgroundColor: active.pin }}
                  />
                  {active.isSample && (
                    <span className="absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded bg-[#E2E8F0] border border-[#64748B] text-[9px] sm:text-[10px] font-bold text-[#334155] uppercase">
                      Sample
                    </span>
                  )}
                  <div className="w-full h-full shadow-[5px_8px_16px_rgba(0,0,0,0.36)] rounded-lg overflow-hidden -rotate-[0.8deg]">
                    <ReportCardImage
                      card={active.card}
                      photoUrl={active.signedUrl}
                      captionPreset={active.captionPreset}
                      className="w-full h-full object-contain"
                      alt={`Report card of ${active.card.nickname}: ${active.card.result}`}
                    />
                  </div>
                </div>
              )}

              {/* Prev / Counter / Next */}
              {displayCards.length > 1 && (
                <div className="shrink-0 w-full max-w-[240px] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setIndex((i) => (i - 1 + displayCards.length) % displayCards.length)
                    }
                    className="min-h-[26px] sm:min-h-[30px] px-2.5 sm:px-3 rounded-lg bg-[#FDF8EC]/95 hover:bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold text-[10px] sm:text-xs cursor-pointer shadow-sm">
                    ← Prev
                  </button>
                  <span className="px-2 py-0.5 rounded-full bg-[#FDF8EC]/95 border border-[#2B2B2B] text-[10px] sm:text-xs font-bold">
                    {safeIdx + 1} / {displayCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIndex((i) => (i + 1) % displayCards.length)}
                    className="min-h-[26px] sm:min-h-[30px] px-2.5 sm:px-3 rounded-lg bg-[#FDF8EC]/95 hover:bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold text-[10px] sm:text-xs cursor-pointer shadow-sm">
                    Next →
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Interactive Reaction & Challenge Pill (sits cleanly below the card) */}
            {active && (
              <div className="absolute inset-x-[12%] sm:inset-x-[16%] bottom-[6.5%] z-20 flex items-center justify-between gap-1.5 sm:gap-2 bg-[#fbf1da] border-2 sm:border-[2.5px] border-[#2c241f] rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-[2px_4px_10px_rgba(40,20,5,0.3)]">
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    aria-label={`Star ${active.card.nickname}'s card`}
                    onClick={() => handleReact(active, 'star')}
                    className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer ${localStar || active.rawPost?.my_reaction === 'star'
                        ? 'bg-[#fbdc7c]'
                        : ''
                      }`}>
                    <StarSvg />
                    <span>
                      {active.isSample ? active.stars + (localStar ? 1 : 0) : active.stars}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Check ${active.card.nickname}'s card`}
                    onClick={() => handleReact(active, 'check')}
                    className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer ${localCheck || active.rawPost?.my_reaction === 'check'
                        ? 'bg-[#fbdc7c]'
                        : ''
                      }`}>
                    <CheckSvg />
                    <span>
                      {active.isSample ? active.checks + (localCheck ? 1 : 0) : active.checks}
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  disabled={active.isSample}
                  onClick={() => onNavigate('/play?mode=online')}
                  className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-[#fcdb6b] hover:bg-[#fde047] border-2 border-[#2c241f] text-[10px] sm:text-xs font-bold text-[#1b2547] cursor-pointer whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed">
                  {active.isSample ? 'Pin to challenge' : 'Challenge'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true">
          <div className="w-full max-w-xs rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[5px_5px_0px_#2B2B2B] p-5 text-center space-y-3">
            <p className="text-lg leading-snug">{notice}</p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="min-h-[44px] px-5 rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold cursor-pointer">
              OK
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
