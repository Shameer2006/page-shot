import React, {useState} from 'react';
import {
  Check,
  Copy,
  Link2,
  Loader2,
  Share2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {INK_PALETTE} from '../constants';
import {
  buildRoomShareUrl,
  normalizeRoomCode,
  sanitizeDisplayName,
} from '../net';
import {
  HouseRules,
  NetConnectionStatus,
  OnlinePlayerHello,
  OnlineRole,
} from '../types';
import {FourNumberPicker} from './FourNumberPicker';

export type OnlineLobbyView = 'create' | 'join' | 'setup';

interface OnlineLobbyModalProps {
  view: OnlineLobbyView;
  role: OnlineRole | null;
  roomCode: string;
  joinCodeInput: string;
  status: NetConnectionStatus;
  error?: string;
  hint?: string;
  paperStyleClass: string;
  // Local player setup
  myName: string;
  myInkId: string;
  myDigits: number[];
  myReady: boolean;
  // Remote player setup
  oppHello: OnlinePlayerHello | null;
  oppReady: boolean;
  // Host-owned rules (shown read-only to guest)
  hostRules: HouseRules;
  onChangeJoinCode: (code: string) => void;
  onConnectJoin: () => void;
  onCancel: () => void;
  onChangeMyName: (name: string) => void;
  onChangeMyInk: (inkId: string) => void;
  onChangeMyDigits: (digits: number[]) => void;
  onToggleReady: () => void;
  onChangeHostRules: (next: HouseRules) => void;
  onStartDuel: () => void;
}

export const OnlineLobbyModal: React.FC<OnlineLobbyModalProps> = ({
  view,
  role,
  roomCode,
  joinCodeInput,
  status,
  error,
  hint,
  paperStyleClass,
  myName,
  myInkId,
  myDigits,
  myReady,
  oppHello,
  oppReady,
  hostRules,
  onChangeJoinCode,
  onConnectJoin,
  onCancel,
  onChangeMyName,
  onChangeMyInk,
  onChangeMyDigits,
  onToggleReady,
  onChangeHostRules,
  onStartDuel,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const shareUrl = roomCode ? buildRoomShareUrl(roomCode) : '';
  const isHost = role === 'host';
  const myInk = INK_PALETTE.find((i) => i.id === myInkId) ?? INK_PALETTE[0];
  const oppInk = oppHello
    ? INK_PALETTE.find((i) => i.id === oppHello.ink) ?? INK_PALETTE[1]
    : null;
  const inksClash = Boolean(oppHello && oppHello.ink === myInkId);
  const digitsValid =
    myDigits.length === 4 && new Set(myDigits).size === 4;
  const canReady = digitsValid && !inksClash;
  const bothReady = myReady && oppReady && !inksClash;

  const handleCopyCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareNote(`Code: ${roomCode}`);
    }
  };

  const handleShareLink = async () => {
    if (!roomCode || !shareUrl) return;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Page Shot — Online Friend Duel',
          text: `Join my Page Shot duel! Room code: ${roomCode}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote('Invite link copied!');
      window.setTimeout(() => setShareNote(null), 2000);
    } catch {
      setShareNote(shareUrl);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Online Friend Duel Lobby">
      <div className="relative w-full max-w-[600px] my-auto">
        {/* Decorative top spiral rings */}
        <div
          className="pointer-events-none select-none flex justify-evenly px-6 -mb-2 relative z-10"
          aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className="w-4 h-6 rounded-full border-[3px] border-[#33383C] bg-[#F2B766]"
            />
          ))}
        </div>

        <div
          className={`relative w-full ${paperStyleClass} pageshot-notebook-sheet px-4 sm:px-6 pt-6 pb-5 flex flex-col gap-3.5 text-[#1E293B]`}>
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#231F20]/25 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              {status === 'connected' ? (
                <Wifi size={20} className="text-[#16A34A] shrink-0" />
              ) : status === 'lost' ? (
                <WifiOff size={20} className="text-[#DC2626] shrink-0" />
              ) : (
                <Link2 size={20} className="text-[#D85A30] shrink-0" />
              )}
              <h2 className="font-stamp text-3xl sm:text-4xl font-bold leading-none">
                {view === 'create'
                  ? 'Create Room'
                  : view === 'join'
                    ? 'Join Room'
                    : 'Online Setup'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close online lobby"
              className="w-9 h-9 rounded-full border-2 border-[#231F20] bg-white hover:bg-[#FEE2E2] flex items-center justify-center shrink-0 cursor-pointer">
              <X size={18} />
            </button>
          </div>

          {/* ==================== VIEW 1: CREATE ROOM ==================== */}
          {view === 'create' && (
            <div className="flex flex-col items-center gap-3.5 text-center">
              <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
                <div
                  className="px-5 py-2.5 rounded-xl bg-[#FBE98A] border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] font-mono text-3xl sm:text-4xl font-black tracking-[0.22em] text-[#1E293B] select-all"
                  data-testid="online-room-code">
                  {roomCode || '-----'}
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!roomCode}
                  className="min-h-[48px] px-4 rounded-xl bg-[#FBE98A] hover:bg-[#FDE047] border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareLink}
                  disabled={!roomCode}
                  className="min-h-[48px] px-4 rounded-xl bg-[#D85A30] hover:bg-[#C24921] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                  <Share2 size={18} />
                  <span>Share</span>
                </button>
              </div>

              {shareNote && (
                <p className="text-xs font-bold text-[#0369A1] bg-[#E0F2FE] border border-[#0284C7]/40 rounded-lg px-2.5 py-1">
                  {shareNote}
                </p>
              )}

              <div className="flex items-center justify-center gap-2 text-base font-bold text-[#334155]">
                {status === 'lost' ? (
                  <span className="text-[#DC2626]">{error || 'Could not create room'}</span>
                ) : (
                  <>
                    <span className="w-3 h-3 rounded-full bg-[#22C55E] animate-pulse border border-[#15803D]" />
                    <span>Waiting for your friend...</span>
                  </>
                )}
              </div>

              {status === 'lost' && hint && (
                <p className="text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B] rounded-lg px-3 py-1.5">
                  {hint}
                </p>
              )}

              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-6 rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold cursor-pointer">
                Cancel
              </button>

              <p className="text-xs text-[#475569] font-semibold">
                Your game is sent directly to your friend. No account needed.
              </p>
            </div>
          )}

          {/* ==================== VIEW 2: JOIN ROOM ==================== */}
          {view === 'join' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onConnectJoin();
              }}
              className="flex flex-col items-center gap-3 text-center">
              <label
                htmlFor="online-join-code-input"
                className="text-sm font-bold text-[#334155]">
                Enter your friend&apos;s 5-character room code
              </label>

              <input
                id="online-join-code-input"
                type="text"
                autoComplete="off"
                autoFocus
                maxLength={5}
                value={joinCodeInput}
                placeholder="K7M4P"
                onChange={(e) =>
                  onChangeJoinCode(normalizeRoomCode(e.target.value))
                }
                className="w-full max-w-[260px] min-h-[54px] px-4 rounded-xl bg-white border-[3px] border-[#231F20] shadow-[3px_3px_0px_rgba(35,31,32,0.2)] text-center font-mono text-3xl font-black tracking-[0.22em] uppercase focus:outline-none focus:ring-2 focus:ring-[#D85A30]"
              />

              <button
                type="submit"
                disabled={joinCodeInput.length !== 5 || status === 'connecting'}
                className="w-full max-w-[260px] min-h-[48px] px-6 rounded-xl bg-[#D85A30] hover:bg-[#C24921] text-white border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] font-bold text-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                {status === 'connecting' && (
                  <Loader2 size={18} className="animate-spin" />
                )}
                <span>
                  {status === 'connecting' ? 'Connecting...' : 'Connect'}
                </span>
              </button>

              {error && (
                <div className="w-full max-w-[380px] rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] px-3 py-2 text-sm font-bold text-[#991B1B]">
                  <div>{error}</div>
                  {hint && (
                    <div className="mt-1 text-xs font-semibold text-[#7F1D1D]">
                      {hint}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-6 rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold cursor-pointer">
                Back
              </button>
            </form>
          )}

          {/* ==================== VIEW 3: ONLINE SETUP ==================== */}
          {view === 'setup' && (
            <div className="flex flex-col gap-3">
              {/* Two side-by-side status cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Local player card */}
                <div className="rounded-xl bg-white/95 border-2 border-[#231F20] p-2.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full border-2 border-[#231F20] shrink-0"
                        style={{backgroundColor: myInk.hex}}
                      />
                      <span className="font-bold text-sm truncate">
                        {sanitizeDisplayName(myName, 16)} (You)
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        myReady
                          ? 'bg-[#DCFCE7] text-[#166534] border-[#16A34A]'
                          : 'bg-[#F1F5F9] text-[#475569] border-[#94A3B8]'
                      }`}>
                      {myReady ? 'READY' : 'Picking...'}
                    </span>
                  </div>

                  <input
                    type="text"
                    maxLength={16}
                    value={myName}
                    aria-label="Your display name"
                    disabled={myReady}
                    onChange={(e) => onChangeMyName(e.target.value.slice(0, 16))}
                    className="w-full min-h-[38px] px-2.5 rounded-lg border-2 border-[#231F20]/70 bg-[#FDF8EC] font-bold text-sm disabled:opacity-60"
                  />

                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {INK_PALETTE.map((ink) => {
                      const taken = oppHello?.ink === ink.id;
                      const selected = myInkId === ink.id;
                      return (
                        <button
                          key={ink.id}
                          type="button"
                          title={taken ? `${ink.name} (taken)` : ink.name}
                          aria-label={ink.name}
                          disabled={myReady || taken}
                          onClick={() => onChangeMyInk(ink.id)}
                          className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                            selected
                              ? 'ring-2 ring-[#D85A30] scale-110 border-[#231F20]'
                              : taken
                                ? 'opacity-25 border-black/20 cursor-not-allowed'
                                : 'border-black/30'
                          }`}
                          style={{backgroundColor: ink.hex}}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Opponent card */}
                <div className="rounded-xl bg-white/90 border-2 border-[#231F20]/80 p-2.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full border-2 border-[#231F20] shrink-0"
                        style={{backgroundColor: oppInk?.hex ?? '#94A3B8'}}
                      />
                      <span className="font-bold text-sm truncate">
                        {oppHello
                          ? sanitizeDisplayName(oppHello.name, 16)
                          : 'Waiting...'}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        oppReady
                          ? 'bg-[#DCFCE7] text-[#166534] border-[#16A34A]'
                          : 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]'
                      }`}>
                      {oppReady ? 'READY' : 'Waiting...'}
                    </span>
                  </div>

                  <div className="text-center text-xs font-bold text-[#475569]">
                    {oppHello ? 'Numbers locked when duel starts' : 'Syncing player details...'}
                  </div>

                  <div className="flex justify-center gap-2">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="w-9 h-9 rounded-lg border-2 border-[#231F20]/50 bg-[#FDF8EC] flex items-center justify-center font-bold text-base text-[#64748B]">
                        {oppReady && oppHello ? '?' : '·'}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Local player's 4 digits */}
              <div
                className={`rounded-xl bg-white/95 border-2 border-[#231F20]/80 p-2.5 ${
                  myReady ? 'opacity-65 pointer-events-none' : ''
                }`}>
                <FourNumberPicker
                  centered
                  digits={myDigits}
                  inkHex={myInk.hex}
                  inkSoftBg={myInk.softBg}
                  label="Your 4 Numbers (0-9)"
                  onChange={onChangeMyDigits}
                />
              </div>

              {/* House Rules Strip (Editable by Host, Read-Only for Guest) */}
              <div className="rounded-xl bg-[#FDF8EC] border-2 border-[#231F20]/70 px-3 py-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-bold">
                <span>First to {hostRules.killsToWin} KO</span>
                <span>Share Roll: {hostRules.shareRoll ? 'ON' : 'OFF'}</span>
                <span>Rest After Shot: {hostRules.restAfterShot ? 'ON' : 'OFF'}</span>
                {isHost ? (
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(hostRules.turnTimerEnabled)}
                      onChange={(e) =>
                        onChangeHostRules({
                          ...hostRules,
                          turnTimerEnabled: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#D85A30]"
                    />
                    <span>30s Timer</span>
                  </label>
                ) : (
                  <span>
                    30s Timer: {hostRules.turnTimerEnabled ? 'ON' : 'OFF'}
                  </span>
                )}
              </div>

              {inksClash && (
                <p className="text-center text-xs font-bold text-[#DC2626]">
                  Both players must pick different ink colours.
                </p>
              )}

              {/* Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!canReady}
                  onClick={onToggleReady}
                  className={`min-h-[48px] rounded-xl border-[3px] border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold text-base cursor-pointer disabled:opacity-50 ${
                    myReady
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : 'bg-[#FBE98A] text-[#1E293B]'
                  }`}>
                  {myReady ? '✓ Ready (Tap to Edit)' : 'Mark Ready'}
                </button>

                {isHost ? (
                  <button
                    type="button"
                    disabled={!bothReady}
                    onClick={onStartDuel}
                    className="min-h-[48px] rounded-xl bg-[#D85A30] hover:bg-[#C24921] text-white border-[3px] border-[#231F20] shadow-[3px_3px_0px_#231F20] font-bold text-base cursor-pointer disabled:opacity-50">
                    {bothReady ? 'START DUEL' : 'Waiting for Ready...'}
                  </button>
                ) : (
                  <div className="min-h-[48px] rounded-xl bg-[#E2E8F0] border-2 border-[#231F20]/60 font-bold text-sm text-[#334155] flex items-center justify-center px-3 text-center">
                    {bothReady
                      ? 'Host is starting duel...'
                      : 'Host starts when both ready'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
