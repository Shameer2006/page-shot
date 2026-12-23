import React, {useCallback, useEffect, useState} from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  Pin,
  Share2,
  Swords,
  Trash2,
} from 'lucide-react';
import {
  deleteMyPost,
  fetchMyProfile,
  fetchWallPosts,
  isSupabaseConfigured,
  reactToPost,
  reportPost,
  WallPostRecord,
  WallProfileRecord,
} from '../api';
import {
  exportReportCardPng,
  shareReportCard,
} from '../card-canvas';
import {
  computePushpinColor,
  WALL_REPORT_REASONS,
  WALL_STICKERS,
  WallReportReason,
  WallSticker,
  WallTab,
} from '../config';
import {PinCardModal} from './PinCardModal';
import {PrivacyStub} from './PrivacyStub';
import {ReportCardImage} from './ReportCardImage';
import {StickerIcon} from './StickerIcons';

interface LastBenchWallProps {
  fallbackNickname: string;
  fallbackInkHex: string;
  fallbackRank: string;
  onClose: () => void;
  onChallengeNickname?: (nickname: string) => void;
}

const TABS: ReadonlyArray<{id: WallTab; label: string}> = [
  {id: 'all', label: 'All Recent'},
  {id: 'crew', label: 'My Cards'},
];

export const LastBenchWall: React.FC<LastBenchWallProps> = ({
  fallbackNickname,
  fallbackInkHex,
  fallbackRank,
  onClose,
  onChallengeNickname,
}) => {
  const [tab, setTab] = useState<WallTab>('all');
  const [posts, setPosts] = useState<WallPostRecord[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<WallProfileRecord | null>(null);

  const [showReportMenu, setShowReportMenu] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const loadPosts = useCallback(async (targetTab: WallTab) => {
    setLoading(true);
    setError(null);
    setShowReportMenu(false);
    try {
      const res = await fetchWallPosts(targetTab, 0);
      setPosts(res.posts);
      setCurrentIdx(0);
    } catch {
      setError("Couldn't reach the wall. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyProfile().then(setProfile);
  }, []);

  useEffect(() => {
    loadPosts(tab);
  }, [tab, loadPosts]);

  const safeIdx = posts.length > 0 ? currentIdx % posts.length : 0;
  const activePost = posts[safeIdx] ?? null;

  const handleReact = async (post: WallPostRecord, sticker: WallSticker) => {
    try {
      const nextCounts = await reactToPost(post.id, sticker);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? {...p, reaction_counts: nextCounts, my_reaction: sticker} : p,
        ),
      );
    } catch {
      showToast("Couldn't send sticker. Try again.");
    }
  };

  const handleReport = async (post: WallPostRecord, reason: WallReportReason) => {
    setShowReportMenu(false);
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    setCurrentIdx(0);
    try {
      await reportPost(post.id, reason);
      showToast('Report submitted. This card is now hidden for you.');
    } catch {
      showToast('Report saved locally.');
    }
  };

  const handleDelete = async (post: WallPostRecord) => {
    await deleteMyPost(post.id, post.image_path);
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    setCurrentIdx(0);
    showToast('Card deleted.');
  };

  const handleShare = async (post: WallPostRecord, format: 'square' | 'story') => {
    const blob = await exportReportCardPng(post.card, format, post.signed_url);
    const res = await shareReportCard(
      blob,
      `Page Shot — ${post.card.nickname}`,
      `${post.card.nickname} ${post.card.result} on Page Shot!`,
      window.location.href,
    );
    showToast(
      res === 'shared'
        ? 'Shared!'
        : res === 'copied'
          ? 'Image saved & link copied!'
          : 'Image saved!',
    );
  };

  return (
    <div
      className="fixed inset-0 z-[78] flex flex-col font-notebook text-[#1E293B] overflow-hidden"
      style={{
        backgroundColor: '#C8965A',
        backgroundImage:
          'radial-gradient(rgba(105, 62, 22, 0.22) 1.5px, transparent 1.5px), radial-gradient(rgba(255, 228, 185, 0.18) 1px, transparent 1px)',
        backgroundSize: '26px 26px, 17px 17px',
        backgroundPosition: '0 0, 9px 11px',
      }}>
      {/* CREAM TOP BAR */}
      <header className="w-full shrink-0 bg-[#FDF8EC] border-b-[3px] border-[#2B2B2B] shadow-[0_3px_0_rgba(43,43,43,0.18)] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to menu"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#2B2B2B] flex items-center justify-center cursor-pointer shrink-0">
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-stamp text-3xl sm:text-4xl font-bold leading-none truncate">
            Last Bench Wall
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowPinModal(true)}
          className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0">
          <Pin size={16} />
          <span>Pin yours</span>
        </button>
      </header>

      {/* SIMPLE TABS: All Recent / My Cards */}
      <nav
        className="w-full shrink-0 px-3 sm:px-5 py-2.5 flex items-center justify-center gap-2"
        aria-label="Wall filter tabs">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.id)}
              className={`min-h-[40px] px-5 rounded-full border-2 border-[#2B2B2B] font-bold text-sm cursor-pointer ${
                active
                  ? 'bg-[#2B2B2B] text-[#FDF8EC]'
                  : 'bg-[#FDF8EC] text-[#1E293B] hover:bg-[#FBE98A]'
              }`}>
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* FULL-SIZE SINGLE CARD VIEW */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 pb-24 flex flex-col items-center">
        {!isSupabaseConfigured && (
          <div className="max-w-lg mx-auto mb-3 rounded-xl bg-[#FEF3C7] border-2 border-[#F59E0B] px-3 py-2 text-xs font-bold text-[#92400E] text-center">
            Supabase env vars not set yet — set VITE_SUPABASE_URL &amp; VITE_SUPABASE_ANON_KEY.
          </div>
        )}

        {toast && (
          <div className="max-w-md mx-auto mb-3 rounded-xl bg-[#1E293B] text-[#FDF8EC] px-4 py-2 text-xs sm:text-sm font-bold text-center shadow-lg">
            {toast}
          </div>
        )}

        {error ? (
          <div className="max-w-sm mx-auto mt-10 rounded-2xl bg-[#FDF8EC] border-[3px] border-[#2B2B2B] p-5 text-center shadow-[4px_4px_0px_#2B2B2B] flex flex-col gap-3">
            <p className="font-bold text-[#991B1B]">{error}</p>
            <button
              type="button"
              onClick={() => loadPosts(tab)}
              className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] text-white border-2 border-[#2B2B2B] font-bold cursor-pointer">
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="text-center font-bold text-[#FDF8EC] text-lg py-16 drop-shadow">
            Loading report cards...
          </div>
        ) : !activePost ? (
          <div className="max-w-xs mx-auto mt-12">
            <div
              className="relative bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[5px_6px_0px_rgba(60,30,10,0.3)] rounded-md p-6 text-center flex flex-col items-center gap-3"
              style={{transform: 'rotate(-2deg)'}}>
              <span
                className="w-5 h-5 rounded-full bg-[#DC2626] border-2 border-[#2B2B2B] -mt-8 shadow-sm"
                aria-hidden="true"
              />
              <p className="font-stamp text-2xl font-bold text-[#1E293B]">
                {tab === 'crew'
                  ? 'You have not pinned a card yet.'
                  : 'Nobody pinned anything yet. Be the first.'}
              </p>
              <button
                type="button"
                onClick={() => setShowPinModal(true)}
                className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold cursor-pointer">
                Pin my card
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[420px] flex flex-col items-center gap-3.5 pt-3">
            {/* Status badge for own pending posts */}
            {activePost.status !== 'approved' && (
              <span className="px-3 py-0.5 rounded-full bg-[#FEF3C7] border-2 border-[#F59E0B] text-xs font-bold text-[#92400E] uppercase">
                Status: {activePost.status}
              </span>
            )}

            {/* Full-size pinned report card */}
            <div className="relative w-full">
              <span
                aria-hidden="true"
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-[#2B2B2B] shadow-md z-10"
                style={{backgroundColor: computePushpinColor(activePost.id)}}
              />
              <div className="rounded-xl overflow-hidden shadow-[6px_10px_20px_rgba(30,20,10,0.38)]">
                <ReportCardImage
                  card={activePost.card}
                  photoUrl={activePost.signed_url}
                  captionPreset={activePost.caption_preset}
                  alt={`Report card of ${activePost.card.nickname}: ${activePost.card.result}`}
                />
              </div>
            </div>

            {/* Prev / Counter / Next */}
            {posts.length > 1 && (
              <div className="w-full flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowReportMenu(false);
                    setCurrentIdx((i) => (i - 1 + posts.length) % posts.length);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#FDF8EC] hover:bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold inline-flex items-center gap-1 cursor-pointer">
                  <ChevronLeft size={18} />
                  <span>Prev</span>
                </button>
                <span className="px-3 py-1 rounded-full bg-[#FDF8EC] border-2 border-[#2B2B2B] text-sm font-bold">
                  {safeIdx + 1} / {posts.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowReportMenu(false);
                    setCurrentIdx((i) => (i + 1) % posts.length);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#FDF8EC] hover:bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold inline-flex items-center gap-1 cursor-pointer">
                  <span>Next</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

            {/* SVG Sticker Reaction Bar */}
            <div className="w-full grid grid-cols-4 gap-2">
              {WALL_STICKERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={s.ariaLabel}
                  onClick={() => handleReact(activePost, s.id)}
                  className={`min-h-[48px] px-1 rounded-xl border-2 text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-[2px_2px_0px_#2B2B2B] ${
                    activePost.my_reaction === s.id
                      ? 'bg-[#FBE98A] border-[#2B2B2B]'
                      : 'bg-[#FDF8EC] border-[#2B2B2B] hover:bg-[#FEF3C7]'
                  }`}>
                  <StickerIcon sticker={s.id} size={18} />
                  <span>{activePost.reaction_counts?.[s.id] ?? 0}</span>
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="w-full flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChallengeNickname?.(activePost.card.nickname)}
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#2563EB] text-white border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Swords size={15} />
                <span>Challenge {activePost.card.nickname}</span>
              </button>
              <button
                type="button"
                onClick={() => handleShare(activePost, 'square')}
                aria-label="Share card as PNG"
                className="min-h-[44px] px-3 rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold text-sm inline-flex items-center gap-1 cursor-pointer">
                <Share2 size={15} />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReportMenu((prev) => !prev)}
                className="min-h-[44px] px-3 rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold text-sm inline-flex items-center gap-1 cursor-pointer">
                <Flag size={15} />
                <span>Report</span>
              </button>
            </div>

            {showReportMenu && (
              <div className="w-full rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] p-2.5 flex flex-col gap-1.5">
                <div className="text-xs font-bold text-[#991B1B]">
                  Why are you reporting this card?
                </div>
                {WALL_REPORT_REASONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleReport(activePost, r.id)}
                    className="min-h-[40px] px-3 rounded-lg bg-white border border-[#DC2626]/50 text-left text-xs font-bold hover:bg-[#FECACA] cursor-pointer">
                    {r.label}
                  </button>
                ))}
              </div>
            )}

            {profile && activePost.user_id === profile.id && (
              <button
                type="button"
                onClick={() => handleDelete(activePost)}
                className="w-full min-h-[44px] rounded-xl bg-[#FEE2E2] text-[#991B1B] border-2 border-[#DC2626] font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Trash2 size={15} />
                <span>Delete my card</span>
              </button>
            )}
          </div>
        )}
      </main>

      {/* BOTTOM BAR */}
      <footer className="w-full shrink-0 bg-[#FDF8EC] border-t-[3px] border-[#2B2B2B] px-3 sm:px-5 py-2.5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setShowPinModal(true)}
          className="flex-1 max-w-[220px] min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold cursor-pointer">
          Pin my card
        </button>
        <button
          type="button"
          disabled={!activePost}
          onClick={() => {
            if (activePost && onChallengeNickname) {
              onChallengeNickname(activePost.card.nickname);
            }
          }}
          className="flex-1 max-w-[220px] min-h-[48px] rounded-xl bg-white hover:bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45">
          <Swords size={16} />
          <span>Challenge</span>
        </button>
      </footer>

      {showPinModal && (
        <PinCardModal
          profile={profile}
          fallbackNickname={fallbackNickname}
          fallbackInkHex={fallbackInkHex}
          fallbackRank={fallbackRank}
          onClose={() => setShowPinModal(false)}
          onPosted={(msg) => {
            setShowPinModal(false);
            showToast(msg);
            loadPosts(tab);
          }}
          onOpenPrivacy={() => {
            setShowPinModal(false);
            setShowPrivacy(true);
          }}
        />
      )}

      {showPrivacy && <PrivacyStub onClose={() => setShowPrivacy(false)} />}
    </div>
  );
};
