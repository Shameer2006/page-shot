import React, {useEffect, useRef, useState} from 'react';
import {
  Camera,
  Download,
  FlipHorizontal2,
  Image as ImageIcon,
  RotateCcw,
  Smile,
  Timer,
  X,
} from 'lucide-react';
import {
  createWallPost,
  fetchMyVerifiedMatches,
  saveAgeGroup,
  VerifiedMatchRecord,
  WallProfileRecord,
} from '../api';
import {
  downloadBlob,
  exportReportCardPng,
  renderReportCardCanvas,
  WallCardData,
} from '../card-canvas';
import {
  computeRollNumber,
  computeWallGrade,
  pickTeacherRemarkId,
  WALL_AGE_POLICY,
  WALL_CAPTION_PRESETS,
  WallAgeGroup,
} from '../config';
import {
  applyWallFilter,
  captureVideoFrameToCanvas,
  encodeCanvasToJpegBase64,
  loadFileToCanvas,
  openFrontCamera,
  stopMediaStream,
  WALL_FILTERS,
  WallFilterId,
} from '../selfie';

interface PinCardModalProps {
  profile: WallProfileRecord | null;
  fallbackNickname: string;
  fallbackInkHex: string;
  fallbackRank: string;
  initialStep?: 1 | 2 | 3 | 4;
  preselectedMatch?: VerifiedMatchRecord | null;
  onClose: () => void;
  onPosted: (message: string) => void;
  onOpenPrivacy: () => void;
}

export const PinCardModal: React.FC<PinCardModalProps> = ({
  profile,
  fallbackNickname,
  fallbackInkHex,
  fallbackRank,
  initialStep = 1,
  preselectedMatch = null,
  onClose,
  onPosted,
  onOpenPrivacy,
}) => {
  const [ageGroup, setAgeGroup] = useState<WallAgeGroup | null>(
    profile?.age_group ?? null,
  );
  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialStep);
  const [matches, setMatches] = useState<VerifiedMatchRecord[]>(
    preselectedMatch ? [preselectedMatch] : [],
  );
  const [selectedMatchId, setSelectedMatchId] = useState<string>(
    preselectedMatch?.id ?? '',
  );
  const [photoMode, setPhotoMode] = useState<'avatar' | 'camera' | 'file'>('avatar');
  const [filterId, setFilterId] = useState<WallFilterId>('sketch');
  const [captionPreset, setCaptionPreset] = useState(0);
  const [consent, setConsent] = useState(false);

  // Camera studio state
  const [mirrored, setMirrored] = useState(true);
  const [timerOn, setTimerOn] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashOn, setFlashOn] = useState(false);

  const [rawCanvas, setRawCanvas] = useState<HTMLCanvasElement | null>(null);
  const [processedDataUrl, setProcessedDataUrl] = useState<string | null>(null);
  const [processedBase64, setProcessedBase64] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  const ink = profile?.ink || fallbackInkHex || '#2563EB';
  const nickname = (profile?.nickname || fallbackNickname || 'Player').slice(0, 16);
  const rank = profile?.rank || fallbackRank || 'Cadet';

  // Load last 10 verified / recent local duels
  useEffect(() => {
    fetchMyVerifiedMatches().then((rows) => {
      const merged = preselectedMatch
        ? [preselectedMatch, ...rows.filter((r) => r.id !== preselectedMatch.id)]
        : rows;
      setMatches(merged);
      if (!selectedMatchId && merged[0]) setSelectedMatchId(merged[0].id);
    });
  }, [preselectedMatch, selectedMatchId]);

  // Always stop camera tracks & timers when closing
  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  // Re-run chosen art filter whenever rawCanvas or filterId changes
  useEffect(() => {
    if (!rawCanvas) {
      setProcessedDataUrl(null);
      setProcessedBase64(null);
      return;
    }
    const filtered = applyWallFilter(rawCanvas, filterId, ink);
    const encoded = encodeCanvasToJpegBase64(filtered);
    setProcessedDataUrl(encoded.dataUrl);
    setProcessedBase64(encoded.base64);
  }, [rawCanvas, filterId, ink]);

  const selectedMatch = matches.find((m) => m.id === selectedMatchId) ?? matches[0] ?? null;

  const previewCard: WallCardData = {
    nickname,
    ink,
    roll_no: computeRollNumber(profile?.id ?? nickname),
    result: selectedMatch
      ? `${selectedMatch.kills_for >= selectedMatch.kills_against ? 'WON' : 'LOST'} ${selectedMatch.kills_for}-${selectedMatch.kills_against}`
      : 'WON 3-1',
    kills_for: selectedMatch?.kills_for ?? 3,
    kills_against: selectedMatch?.kills_against ?? 1,
    pages_flipped: selectedMatch?.pages_flipped ?? 12,
    bullets_fired: selectedMatch?.bullets_fired ?? 3,
    best_streak: selectedMatch?.best_streak ?? 3,
    weapon: selectedMatch?.weapon ?? 'Katana',
    grade: computeWallGrade(
      selectedMatch?.kills_for ?? 3,
      selectedMatch?.kills_against ?? 1,
      selectedMatch?.best_streak ?? 3,
    ),
    remark_id: pickTeacherRemarkId(
      (selectedMatch?.kills_for ?? 3) >= (selectedMatch?.kills_against ?? 1),
      selectedMatch?.kills_against ?? 1,
      selectedMatch?.pages_flipped ?? 12,
    ),
    rank,
    caption_preset: captionPreset,
  };

  // Render preview canvas on step 4
  useEffect(() => {
    if (step !== 4) return;
    let alive = true;
    renderReportCardCanvas(previewCard, processedDataUrl).then((canvas) => {
      if (alive) setPreviewDataUrl(canvas.toDataURL('image/png'));
    });
    return () => {
      alive = false;
    };
  }, [step, processedDataUrl, captionPreset, selectedMatchId, nickname, ink]);

  const handleSelectAge = async (group: WallAgeGroup) => {
    setAgeGroup(group);
    await saveAgeGroup(group);
  };

  const handleStartCamera = async () => {
    setCameraError(null);
    setRawCanvas(null);
    setPhotoMode('camera');
    try {
      const stream = await openFrontCamera();
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setCameraError('Camera permission denied. Pick a photo or use the doodle avatar!');
      setPhotoMode('avatar');
      setCameraActive(false);
    }
  };

  const executeSnap = () => {
    if (!videoRef.current) return;
    setFlashOn(true);
    window.setTimeout(() => setFlashOn(false), 180);
    const snapped = captureVideoFrameToCanvas(videoRef.current, mirrored);
    setRawCanvas(snapped);
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setCameraActive(false);
    setCountdown(null);
  };

  const handleShutterClick = () => {
    if (countdown !== null) return;
    if (!timerOn) {
      executeSnap();
      return;
    }
    let left = 3;
    setCountdown(left);
    countdownTimerRef.current = window.setInterval(() => {
      left -= 1;
      if (left <= 0) {
        if (countdownTimerRef.current) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        executeSnap();
      } else {
        setCountdown(left);
      }
    }, 800);
  };

  const handlePickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      stopMediaStream(streamRef.current);
      setCameraActive(false);
      const c = await loadFileToCanvas(file);
      setRawCanvas(c);
      setPhotoMode('file');
      setCameraError(null);
    } catch {
      setCameraError('Could not read that image. Try another photo or doodle avatar.');
    }
  };

  const handleSaveToPhone = async () => {
    const blob = await exportReportCardPng(previewCard, 'square', processedDataUrl);
    downloadBlob(blob, 'page-shot-report-card.png');
  };

  const handlePost = async () => {
    if (!selectedMatch || selectedMatch.is_local_only) {
      setError(
        'This duel is saved locally only. Deploy Supabase Edge Functions (record_match & create_post) to publish live, or tap "Save to my phone only".',
      );
      return;
    }
    const attachingPhoto = Boolean(processedBase64 && photoMode !== 'avatar');
    if (attachingPhoto && !consent) {
      setError('Please check the consent box before posting a photo.');
      return;
    }
    setPosting(true);
    setError(null);
    try {
      const res = await createWallPost({
        matchId: selectedMatch.id,
        captionPreset,
        imageBase64: attachingPhoto ? processedBase64 : null,
        consent,
      });
      onPosted(
        res.status === 'approved'
          ? `Card pinned!${res.inkRewarded > 0 ? ` +${res.inkRewarded} Ink Drops` : ''}`
          : 'Card submitted for quick review! It will appear once approved.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reach the wall. Try again.");
    } finally {
      setPosting(false);
    }
  };

  // Age gate before first post
  if (!ageGroup) {
    return (
      <div
        className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 font-notebook text-[#1E293B]"
        role="dialog"
        aria-modal="true"
        aria-label="Age check">
        <div className="w-full max-w-sm rounded-2xl bg-[#FDF8EC] border-[3px] border-[#2B2B2B] shadow-[6px_6px_0px_#2B2B2B] p-5 flex flex-col gap-3 text-center">
          <h2 className="font-stamp text-3xl font-bold">How old are you?</h2>
          <p className="text-xs font-semibold text-[#475569]">
            We ask this once to keep Last Bench Wall safe for everyone.
          </p>
          {(['under13', '13_17', '18_plus'] as WallAgeGroup[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleSelectAge(g)}
              className="min-h-[48px] rounded-xl bg-white hover:bg-[#FBE98A] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] font-bold text-base cursor-pointer">
              {WALL_AGE_POLICY[g].label}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl text-sm font-bold text-[#64748B] cursor-pointer">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Under-13: view-only
  if (!WALL_AGE_POLICY[ageGroup].canPost) {
    return (
      <div
        className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 font-notebook text-[#1E293B]"
        role="dialog"
        aria-modal="true">
        <div className="w-full max-w-sm rounded-2xl bg-[#FDF8EC] border-[3px] border-[#2B2B2B] shadow-[6px_6px_0px_#2B2B2B] p-5 flex flex-col gap-3 text-center">
          <h2 className="font-stamp text-3xl font-bold">View-Only Mode</h2>
          <p className="text-sm font-semibold text-[#334155]">
            Players under 13 can browse Last Bench Wall, but posting cards and photos is turned off to protect your privacy.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-xl bg-[#2563EB] text-white border-2 border-[#2B2B2B] font-bold cursor-pointer">
            Got it
          </button>
        </div>
      </div>
    );
  }

  const attachingPhoto = Boolean(processedBase64 && photoMode !== 'avatar');

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-3 sm:p-4 overflow-y-auto font-notebook text-[#1E293B]"
      role="dialog"
      aria-modal="true"
      aria-label="Pin my report card">
      <div className="w-full max-w-lg rounded-2xl bg-[#FDF8EC] border-[3px] border-[#2B2B2B] shadow-[6px_6px_0px_#2B2B2B] p-4 sm:p-5 flex flex-col gap-3.5 my-auto">
        {/* Header + progress indicator */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#2B2B2B]/25 pb-2">
          <div>
            <h2 className="font-stamp text-3xl font-bold leading-none">
              Pin My Card
            </h2>
            <p className="text-xs font-bold text-[#64748B]">Step {step} of 4</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopMediaStream(streamRef.current);
              onClose();
            }}
            aria-label="Close posting wizard"
            className="min-w-[44px] min-h-[44px] rounded-full border-2 border-[#2B2B2B] bg-white flex items-center justify-center cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`h-2 rounded-full border border-[#2B2B2B] ${
                n <= step ? 'bg-[#2563EB]' : 'bg-white'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: Choose a duel (server-verified + recent local duels) */}
        {step === 1 && (
          <div className="flex flex-col gap-2.5">
            <h3 className="font-bold text-base">1. Choose a finished duel</h3>
            {matches.length === 0 ? (
              <div className="rounded-xl bg-[#FEF3C7] border-2 border-[#F59E0B] p-3 text-sm font-semibold text-[#92400E]">
                Finish a duel vs CPU, a friend on one phone, or online — it will show up here automatically!
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto flex flex-col gap-1.5">
                {matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMatchId(m.id)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-left font-bold flex items-center justify-between gap-2 cursor-pointer ${
                      selectedMatchId === m.id
                        ? 'bg-[#DBEAFE] border-[#2563EB]'
                        : 'bg-white border-[#2B2B2B]/40'
                    }`}>
                    <span className="truncate">
                      {m.kills_for >= m.kills_against ? 'WON' : 'LOST'}{' '}
                      {m.kills_for}-{m.kills_against} · {m.weapon}
                      {m.mode ? ` · ${m.mode === 'cpu' ? 'vs AI' : m.mode}` : ''}
                    </span>
                    <span className="text-[11px] text-[#64748B] shrink-0">
                      {m.is_local_only ? 'Local' : 'Verified'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Upgraded Polaroid Camera Studio + Live Filter Picker */}
        {step === 2 && (
          <div className="flex flex-col gap-3">
            <h3 className="font-bold text-base">2. Take a selfie or pick a portrait</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleStartCamera}
                className={`min-h-[54px] rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  photoMode === 'camera'
                    ? 'bg-[#DBEAFE] border-[#2563EB]'
                    : 'bg-white border-[#2B2B2B]'
                }`}>
                <Camera size={17} />
                <span>Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`min-h-[54px] rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  photoMode === 'file'
                    ? 'bg-[#DBEAFE] border-[#2563EB]'
                    : 'bg-white border-[#2B2B2B]'
                }`}>
                <ImageIcon size={17} />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMediaStream(streamRef.current);
                  setCameraActive(false);
                  setRawCanvas(null);
                  setPhotoMode('avatar');
                }}
                className={`min-h-[54px] rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  photoMode === 'avatar'
                    ? 'bg-[#DBEAFE] border-[#2563EB]'
                    : 'bg-white border-[#2B2B2B]'
                }`}>
                <Smile size={17} />
                <span>Doodle</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePickFile}
            />

            {cameraError && (
              <p className="text-xs font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#DC2626] rounded-lg px-3 py-2">
                {cameraError}
              </p>
            )}

            {/* Polaroid Camera Viewfinder */}
            {cameraActive && (
              <div className="mx-auto w-[250px] bg-white border-[3px] border-[#2B2B2B] shadow-[5px_6px_0px_rgba(43,43,43,0.28)] rounded-lg p-2.5 pb-3 flex flex-col items-center gap-2.5">
                <div className="relative w-full aspect-[4/5] rounded overflow-hidden bg-black border-2 border-[#2B2B2B]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
                  />
                  {/* Rule-of-thirds corner brackets */}
                  <div className="pointer-events-none absolute inset-2.5 border border-white/40 rounded-sm" />
                  <span className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-[3px] border-l-[3px] border-[#FBE98A]" />
                  <span className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-[3px] border-r-[3px] border-[#FBE98A]" />
                  <span className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-[3px] border-l-[3px] border-[#FBE98A]" />
                  <span className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-[3px] border-r-[3px] border-[#FBE98A]" />

                  {countdown !== null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 text-white font-stamp text-7xl font-bold">
                      {countdown}
                    </div>
                  )}
                  {flashOn && (
                    <div className="absolute inset-0 bg-white pointer-events-none" />
                  )}
                </div>

                {/* Camera Controls Bar */}
                <div className="w-full flex items-center justify-between px-2">
                  <button
                    type="button"
                    aria-label="Toggle 3-second timer"
                    onClick={() => setTimerOn((v) => !v)}
                    className={`min-w-[40px] min-h-[40px] rounded-full border-2 border-[#2B2B2B] flex items-center justify-center cursor-pointer ${
                      timerOn ? 'bg-[#FBE98A]' : 'bg-[#F1F5F9]'
                    }`}>
                    <Timer size={18} />
                  </button>

                  {/* Big Round Shutter Button */}
                  <button
                    type="button"
                    aria-label="Take selfie"
                    onClick={handleShutterClick}
                    className="w-14 h-14 rounded-full bg-[#D85A30] hover:bg-[#C24921] border-[4px] border-[#2B2B2B] shadow-[0_3px_0_#2B2B2B] active:translate-y-0.5 flex items-center justify-center cursor-pointer">
                    <span className="w-9 h-9 rounded-full border-2 border-white/80" />
                  </button>

                  <button
                    type="button"
                    aria-label="Mirror camera"
                    onClick={() => setMirrored((v) => !v)}
                    className={`min-w-[40px] min-h-[40px] rounded-full border-2 border-[#2B2B2B] flex items-center justify-center cursor-pointer ${
                      mirrored ? 'bg-[#DBEAFE]' : 'bg-[#F1F5F9]'
                    }`}>
                    <FlipHorizontal2 size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* Captured Portrait Preview + Instant Filter Switcher */}
            {!cameraActive && processedDataUrl && (
              <div className="flex flex-col items-center gap-2.5">
                <div className="relative bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0px_rgba(43,43,43,0.24)] p-2 pb-4 rounded">
                  <img
                    src={processedDataUrl}
                    alt="Filtered portrait preview"
                    className="w-44 h-52 object-cover border border-[#2B2B2B]/40"
                  />
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#FBE98A] border-2 border-[#2B2B2B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm">
                    <RotateCcw size={12} />
                    <span>Retake</span>
                  </button>
                </div>

                {/* 6-Filter Live Picker */}
                <div className="w-full pt-2">
                  <div className="text-[11px] font-bold text-[#64748B] text-center mb-1.5">
                    Tap a filter
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {WALL_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilterId(f.id)}
                        className={`min-h-[42px] px-1.5 py-1 rounded-lg border-2 text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                          filterId === f.id
                            ? 'bg-[#DBEAFE] border-[#2563EB] scale-[1.03]'
                            : 'bg-white border-[#2B2B2B]/40'
                        }`}>
                        <span
                          className="w-5 h-5 rounded-full border border-[#2B2B2B]"
                          style={{backgroundColor: f.swatch}}
                        />
                        <span>{f.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Style & preset caption */}
        {step === 3 && (
          <div className="flex flex-col gap-3">
            <h3 className="font-bold text-base">3. Pick filter &amp; caption</h3>
            {rawCanvas && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {WALL_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterId(f.id)}
                    className={`min-h-[44px] px-1.5 py-1 rounded-lg border-2 text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      filterId === f.id
                        ? 'bg-[#FBE98A] border-[#2B2B2B]'
                        : 'bg-white border-[#2B2B2B]/40'
                    }`}>
                    <span
                      className="w-5 h-5 rounded-full border border-[#2B2B2B]"
                      style={{backgroundColor: f.swatch}}
                    />
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            )}
            <p className="text-xs font-semibold text-[#475569]">
              Only your filtered portrait (max 300 KB JPEG, EXIF stripped) is ever uploaded.
            </p>
            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
              {WALL_CAPTION_PRESETS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCaptionPreset(c.id)}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                    captionPreset === c.id
                      ? 'bg-[#FBE98A] border-[#2B2B2B]'
                      : 'bg-white border-[#2B2B2B]/40'
                  }`}>
                  {c.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Preview & Post */}
        {step === 4 && (
          <div className="flex flex-col items-center gap-2.5">
            {previewDataUrl && (
              <img
                src={previewDataUrl}
                alt={`Report card preview of ${nickname}`}
                className="w-56 sm:w-64 rounded-lg border-2 border-[#2B2B2B] shadow-md"
              />
            )}
            <p className="text-xs font-bold text-[#475569] text-center">
              This will be visible to other players for 7 days.{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="underline text-[#2563EB] cursor-pointer">
                Privacy
              </button>
            </p>

            {attachingPhoto && (
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer bg-[#FFFBEB] border border-[#F59E0B] rounded-lg px-3 py-2 w-full">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
                <span>I&apos;m okay with this photo being shown on the wall</span>
              </label>
            )}

            {error && (
              <p className="w-full text-xs font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#DC2626] rounded-lg px-3 py-2 text-center">
                {error}
              </p>
            )}

            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveToPhone}
                className="min-h-[48px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#2B2B2B] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1 cursor-pointer">
                <Download size={16} />
                <span>Save PNG</span>
              </button>
              <button
                type="button"
                disabled={posting || (attachingPhoto && !consent)}
                onClick={handlePost}
                className="min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] font-bold text-sm cursor-pointer disabled:opacity-50">
                {posting ? 'Posting...' : 'Post to Wall'}
              </button>
            </div>
          </div>
        )}

        {/* Nav buttons */}
        {step < 4 && (
          <div className="flex justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
              className="min-h-[44px] px-4 rounded-xl bg-white border-2 border-[#2B2B2B] font-bold disabled:opacity-40 cursor-pointer">
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                stopMediaStream(streamRef.current);
                setCameraActive(false);
                setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : 4));
              }}
              className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] text-white border-2 border-[#2B2B2B] font-bold cursor-pointer">
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
