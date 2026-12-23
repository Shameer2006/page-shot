import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  canvasToPngBlob,
  renderScoreCardToCanvas,
  SCORE_CARD_TAUNTS,
} from '../scoreCard';
import {MatchScoreCardData, ScoreCardFormat} from '../types';
import {gameAudio, MenuOverlay} from '../utils/helper';

interface ShareCardModalProps {
  data: MatchScoreCardData;
  paperStyleClass: string;
  onClose: () => void;
  onShareAction: () => {rewarded: boolean; inkEarned: number};
  onPinToWall?: () => void;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  data,
  paperStyleClass,
  onClose,
  onShareAction,
  onPinToWall,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<ScoreCardFormat>('square');
  const [taunt, setTaunt] = useState<string>(SCORE_CARD_TAUNTS[0]);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Re-render live crisp PNG preview immediately on format/taunt/data change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderScoreCardToCanvas(canvas, data, format, taunt);
  }, [data, format, taunt]);

  // Also trigger a crisp redraw once fonts finish loading (if available)
  useEffect(() => {
    let active = true;
    const fonts = (document as Document & {fonts?: FontFaceSet}).fonts;
    if (!fonts?.ready) return;
    fonts.ready
      .then(() => {
        if (!active || !canvasRef.current) return;
        renderScoreCardToCanvas(canvasRef.current, data, format, taunt);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [data, format, taunt]);

  // Close cleanly on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        gameAudio.playCrispClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const buildShareText = useCallback(() => {
    const resultWord = data.won ? 'WON' : 'LOST';
    return `${data.playerName} ${resultWord} ${data.playerKills}–${data.rivalKills} in Page Shot! “${taunt}” Beat my duel on the same book pages: ${data.challengeUrl}`;
  }, [data, taunt]);

  const grantShareReward = useCallback(
    (baseMessage: string) => {
      const reward = onShareAction();
      if (reward.rewarded) {
        gameAudio.playCoinPickup();
        showToast(`Shared! +${reward.inkEarned} Ink Drops`);
      } else {
        showToast(baseMessage);
      }
    },
    [onShareAction, showToast],
  );

  const downloadPng = useCallback(async (): Promise<boolean> => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return false;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'page-shot-scorecard.png';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }, []);

  const copyTextWithFallback = useCallback(async (text: string): Promise<boolean> => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }, []);

  const handleSaveImage = useCallback(async () => {
    gameAudio.playCrispClick();
    const ok = await downloadPng();
    if (ok) {
      grantShareReward('Saved page-shot-scorecard.png!');
    } else {
      gameAudio.playErrorBuzz();
      showToast('Could not save image on this device.');
    }
  }, [downloadPng, grantShareReward, showToast]);

  const handleCopyLink = useCallback(async () => {
    gameAudio.playCrispClick();
    const ok = await copyTextWithFallback(data.challengeUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
      grantShareReward('Challenge link copied!');
    } else {
      gameAudio.playErrorBuzz();
      showToast('Could not copy link — try selecting the URL manually.');
    }
  }, [copyTextWithFallback, data.challengeUrl, grantShareReward, showToast]);

  const handleNativeShare = useCallback(async () => {
    gameAudio.playCrispClick();
    const canvas = canvasRef.current;
    const shareText = buildShareText();

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const blob = canvas ? await canvasToPngBlob(canvas) : null;
        if (blob && typeof File !== 'undefined') {
          const file = new File([blob], 'page-shot-scorecard.png', {
            type: 'image/png',
          });
          let canShareFiles = false;
          try {
            canShareFiles =
              typeof navigator.canShare !== 'function' ||
              navigator.canShare({files: [file]});
          } catch {
            canShareFiles = false;
          }

          if (canShareFiles) {
            await navigator.share({
              files: [file],
              title: 'Page Shot Scorecard',
              text: shareText,
              url: data.challengeUrl,
            });
            grantShareReward('Scorecard shared!');
            return;
          }
        }

        await navigator.share({
          title: 'Page Shot Duel Challenge',
          text: shareText,
          url: data.challengeUrl,
        });
        grantShareReward('Challenge shared!');
        return;
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'AbortError') return;
      }
    }

    const copied = await copyTextWithFallback(buildShareText());
    const saved = await downloadPng();
    if (copied || saved) {
      grantShareReward(
        saved ? 'Image saved & challenge text copied!' : 'Challenge text copied!',
      );
    } else {
      gameAudio.playErrorBuzz();
      showToast('Sharing is unavailable here. Open Share Score Card on a supported browser.');
    }
  }, [buildShareText, copyTextWithFallback, data.challengeUrl, downloadPng, grantShareReward, showToast]);

  const handleWhatsApp = useCallback(() => {
    gameAudio.playCrispClick();
    const url = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    grantShareReward('Opened WhatsApp share!');
  }, [buildShareText, grantShareReward]);

  return (
    <MenuOverlay
      layout="fill"
      tone="neutral"
      zIndex={70}
      backdropClassName="bg-black/65 backdrop-blur-[2px]">
      <div className="min-h-full w-full flex flex-col items-center p-2 sm:p-4">
        <div
          className={`m-auto relative w-full max-w-[660px] max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto ${paperStyleClass} pageshot-notebook-sheet flex flex-col gap-2.5 [@media(max-height:450px)]:gap-1.5 pl-6 sm:pl-10 pr-3.5 sm:pr-5 py-3.5 sm:py-4 [@media(max-height:450px)]:py-2.5 text-[#1E293B]`}>
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#231F20]/25 pb-2">
            <div className="min-w-0">
              <h2 className="font-stamp text-3xl sm:text-[34px] [@media(max-height:450px)]:text-2xl font-bold leading-none text-[#1E293B]">
                Share Score Card
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-[#64748B] mt-0.5">
                Code: <span className="text-[#D85A30]">{data.challengeCode}</span> · Same book pages for your rival!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onClose();
              }}
              aria-label="Close Share Card modal"
              className="shrink-0 min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-[#FBE98A] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] inline-flex items-center justify-center text-[#1E293B] cursor-pointer">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Feedback Toast */}
          {toast && (
            <div
              role="status"
              className="w-full px-3 py-1.5 rounded-xl bg-[#DCFCE7] border-2 border-[#16A34A] text-[#14532D] text-xs sm:text-sm font-bold text-center shadow-[2px_2px_0px_#16A34A]">
              {toast}
            </div>
          )}

          {/* Responsive Body: Live Canvas Preview + Controls */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 items-start">
            {/* Live Canvas Preview */}
            <div className="w-full flex flex-col items-center gap-1.5">
              <div className="w-full flex items-center justify-center rounded-xl bg-[#3B2614]/15 border-2 border-[#231F20]/40 p-2">
                <canvas
                  ref={canvasRef}
                  aria-label="Live Page Shot Score Card preview"
                  className={`rounded-md shadow-md border border-[#231F20]/30 bg-[#FDF8EC] ${
                    format === 'story'
                      ? 'h-[260px] sm:h-[300px] [@media(max-height:450px)]:h-[185px] w-auto max-w-full'
                      : 'w-full max-w-[260px] sm:max-w-[280px] [@media(max-height:450px)]:max-w-[180px] h-auto'
                  }`}
                />
              </div>

              {/* Format Toggle */}
              <div className="w-full grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={format === 'square'}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setFormat('square');
                  }}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    format === 'square'
                      ? 'bg-[#231F20] text-[#FBE98A] border-[#231F20] shadow-[2px_2px_0px_#D85A30]'
                      : 'bg-white text-[#1E293B] border-[#231F20]/50 hover:bg-[#FEF9C3]'
                  }`}>
                  Chat (1:1)
                </button>
                <button
                  type="button"
                  aria-pressed={format === 'story'}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setFormat('story');
                  }}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    format === 'story'
                      ? 'bg-[#231F20] text-[#FBE98A] border-[#231F20] shadow-[2px_2px_0px_#D85A30]'
                      : 'bg-white text-[#1E293B] border-[#231F20]/50 hover:bg-[#FEF9C3]'
                  }`}>
                  Story (9:16)
                </button>
              </div>
            </div>

            {/* Right Column: Taunt Picker + Share Action Buttons */}
            <div className="w-full flex flex-col gap-2.5">
              {/* Sticky-Note Taunt Picker (6 playful chips) */}
              <div className="rounded-xl bg-[#FBE98A]/65 border-2 border-[#B48A1E] p-2.5 flex flex-col gap-1.5">
                <div className="text-[11px] font-bold text-[#78350F] uppercase tracking-wide">
                  Sticky-Note Taunt
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SCORE_CARD_TAUNTS.map((item) => {
                    const active = taunt === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setTaunt(item);
                        }}
                        className={`min-h-[44px] px-2 py-1 rounded-lg border-2 text-[11px] sm:text-xs font-bold leading-tight text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-[#231F20] text-[#FBE98A] border-[#231F20] shadow-[2px_2px_0px_#D85A30]'
                            : 'bg-[#FFFDF5] text-[#1E293B] border-[#B48A1E]/70 hover:bg-white'
                        }`}>
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Pin to Last Bench Wall button */}
              {onPinToWall && (
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onPinToWall();
                  }}
                  className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] active:translate-y-0.5 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 17v5" />
                    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z" />
                  </svg>
                  <span>Pin to Last Bench Wall (with Selfie &amp; Filters)</span>
                </button>
              )}

              {/* 4 Tactile Action Buttons (>= 44px) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[46px] px-3 py-2 rounded-xl bg-[#D85A30] hover:bg-[#C24921] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] active:translate-y-0.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="min-h-[46px] px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] active:translate-y-0.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveImage}
                  className="min-h-[46px] px-3 py-2 rounded-xl bg-white hover:bg-[#FEF9C3] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] active:translate-y-0.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>Save Image</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[46px] px-3 py-2 rounded-xl bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] active:translate-y-0.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  {copiedLink ? (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-[#16A34A]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              {/* Daily Reward Micro-Pill + Privacy Note */}
              <div className="rounded-lg bg-white/85 border border-[#231F20]/30 p-2 text-[10px] sm:text-[11px] text-[#475569] leading-snug">
                <div className="font-bold text-[#1D4ED8] mb-0.5">
                  Daily bonus: +10 Ink Drops on your first share today!
                </div>
                <p>
                  Share link contains only your nickname, 4 digits, difficulty,
                  match rules, and page seed—no personal data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MenuOverlay>
  );
};
