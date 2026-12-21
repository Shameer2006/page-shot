import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ACHIEVEMENTS,
  DAILY_STREAK_REWARDS,
  DAILY_TASK_POOL,
  INK_PALETTE,
  RANKS,
  WEEKLY_CHALLENGES,
} from '../constants';
import {
  COSMETIC_CATALOG,
  CosmeticItemDef,
  EMOTE_CATALOG,
  getNextRankForScore,
  getRankForScore,
  getRankProgressPct,
  isCosmeticUnlocked,
  isEmoteUnlocked,
} from '../profile';
import {EmoteId, PageShotProfile, ShopCategory, SoundPackId} from '../types';
import {gameAudio, MenuOverlay} from '../utils/helper';
import {
  DeskThemeMiniPreview,
  PaperStyleMiniPreview,
  WinStampGraphic,
} from './CosmeticPreviews';
import {PartPreviewSvg, PenSquigglePreviewSvg} from './StickFigureSvg';
import {StickerEmojiSvg} from './StickerEmojiSvg';

export type NotebookTab = 'homework' | 'badges' | 'emotes' | 'shop';

const PAGE_ORDER: ReadonlyArray<NotebookTab> = [
  'homework',
  'badges',
  'emotes',
  'shop',
];

interface DividerTabMeta {
  id: NotebookTab;
  shortLabel: string;
  fullLabel: string;
  bg: string;
  activeBg: string;
  edgeColor: string;
  inkColor: string;
}

const DIVIDER_TABS: ReadonlyArray<DividerTabMeta> = [
  {
    id: 'homework',
    shortLabel: 'Homework',
    fullLabel: 'Homework',
    bg: '#FBE98A',
    activeBg: '#FDE047',
    edgeColor: '#B48A1E',
    inkColor: '#3B2614',
  },
  {
    id: 'badges',
    shortLabel: 'Badges',
    fullLabel: 'Badges',
    bg: '#BBF7D0',
    activeBg: '#86EFAC',
    edgeColor: '#15803D',
    inkColor: '#14532D',
  },
  {
    id: 'emotes',
    shortLabel: 'Emotes',
    fullLabel: 'Emote Deck',
    bg: '#FECDD3',
    activeBg: '#FDA4AF',
    edgeColor: '#BE123C',
    inkColor: '#881337',
  },
  {
    id: 'shop',
    shortLabel: 'Shop',
    fullLabel: 'Shop',
    bg: '#BAE6FD',
    activeBg: '#7DD3FC',
    edgeColor: '#0369A1',
    inkColor: '#0C4A6E',
  },
];

const HARDCOVER_THEMES: Record<
  string,
  {
    cover: string;
    coverDark: string;
    stitch: string;
    label: string;
  }
> = {
  desk_oak: {
    cover: '#6B4226',
    coverDark: '#472A16',
    stitch: '#C99B6B',
    label: 'Warm Chestnut',
  },
  desk_library: {
    cover: '#4C2A24',
    coverDark: '#2E1814',
    stitch: '#C49A6C',
    label: 'Oxblood Leather',
  },
  desk_art: {
    cover: '#3A5E5B',
    coverDark: '#25403E',
    stitch: '#A6D1CB',
    label: 'Studio Teal',
  },
  desk_night: {
    cover: '#23314F',
    coverDark: '#141D31',
    stitch: '#8FA9D9',
    label: 'Midnight Cloth',
  },
};

const NOTEBOOK_HUB_STYLES = `
/* ==================== PHYSICAL SPIRAL NOTEBOOK SHELL ==================== */
.nb-shell-perspective {
  perspective: 1650px;
  perspective-origin: 48% 50%;
}

.nb-hardcover {
  border-radius: 10px 16px 16px 10px;
  box-shadow:
    0 22px 46px rgba(15, 10, 5, 0.52),
    0 6px 14px rgba(15, 10, 5, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.nb-paper-stack {
  border-radius: 3px 11px 11px 3px;
  box-shadow:
    2px 2px 0 #EFE7D2,
    3px 3px 0 #C8BCA0,
    5px 5px 0 #F5EFE0,
    6px 6px 0 #BEB092,
    8px 8px 0 #EDE3C9,
    9px 9px 0 #A99B7D,
    11px 13px 22px rgba(20, 12, 4, 0.34);
}

/* Active Equipped Paper Surfaces (without redundant fixed margin inside scroll box) */
.nb-surface-ruled {
  background-color: #FDF8EC;
  background-image:
    repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 23px,
      rgba(191, 219, 254, 0.78) 23px,
      rgba(191, 219, 254, 0.78) 24px
    );
}
.nb-surface-graph {
  background-color: #FAF9F0;
  background-image:
    repeating-linear-gradient(
      to right,
      rgba(147, 197, 253, 0.34) 0px,
      rgba(147, 197, 253, 0.34) 1px,
      transparent 1px,
      transparent 20px
    ),
    repeating-linear-gradient(
      to bottom,
      rgba(147, 197, 253, 0.34) 0px,
      rgba(147, 197, 253, 0.34) 1px,
      transparent 1px,
      transparent 20px
    );
}
.nb-surface-dotted {
  background-color: #FDFBF4;
  background-image: radial-gradient(rgba(100, 116, 139, 0.36) 1.25px, transparent 1.25px);
  background-size: 20px 20px;
}
.nb-surface-blank {
  background-color: #FCF7E8;
  background-image: radial-gradient(rgba(160, 130, 90, 0.1) 1px, transparent 1px);
  background-size: 16px 16px;
}

.nb-spine-crease {
  background: linear-gradient(
    90deg,
    rgba(56, 36, 16, 0.24) 0%,
    rgba(56, 36, 16, 0.11) 12px,
    rgba(56, 36, 16, 0.03) 26px,
    transparent 44px
  );
}

/* ==================== 3D PAGE-TURN ANIMATIONS (Left Spiral Hinge) ==================== */
@keyframes nbPageSwingOut {
  0% {
    transform: rotateY(0deg) skewY(0deg) translateZ(2px);
    opacity: 1;
    filter: brightness(1);
  }
  42% {
    transform: rotateY(-56deg) skewY(-1.5deg) translateZ(18px);
    opacity: 0.98;
    filter: brightness(0.95);
  }
  78% {
    transform: rotateY(-96deg) skewY(-0.5deg) translateZ(12px);
    opacity: 0.65;
    filter: brightness(0.84);
  }
  100% {
    transform: rotateY(-112deg) skewY(0deg) translateZ(0px);
    opacity: 0;
    filter: brightness(0.75);
  }
}

.nb-page-swing-out {
  transform-origin: left center;
  transform-style: preserve-3d;
  backface-visibility: hidden;
  animation: nbPageSwingOut var(--nb-flip-ms, 340ms) cubic-bezier(0.32, 0.04, 0.24, 1) forwards;
}

@keyframes nbPageSwingIn {
  0% {
    transform: rotateY(-112deg) skewY(0deg) translateZ(0px);
    opacity: 0;
    filter: brightness(0.75);
  }
  22% {
    opacity: 0.82;
  }
  58% {
    transform: rotateY(-46deg) skewY(-1.4deg) translateZ(16px);
    opacity: 0.98;
    filter: brightness(0.94);
  }
  100% {
    transform: rotateY(0deg) skewY(0deg) translateZ(2px);
    opacity: 1;
    filter: brightness(1);
  }
}

.nb-page-swing-in {
  transform-origin: left center;
  transform-style: preserve-3d;
  backface-visibility: hidden;
  animation: nbPageSwingIn var(--nb-flip-ms, 340ms) cubic-bezier(0.22, 0.68, 0.28, 1) forwards;
}

@keyframes nbPageUnderReveal {
  0% {
    opacity: 0.55;
    transform: scale(0.988) translateX(4px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateX(0px);
  }
}

.nb-page-under-reveal {
  animation: nbPageUnderReveal var(--nb-flip-ms, 340ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes nbLeafShadowSweepOut {
  0% { opacity: 0; }
  45% { opacity: 0.55; }
  100% { opacity: 0; }
}

.nb-shadow-sweep-out {
  background: linear-gradient(90deg, rgba(40, 26, 12, 0.38) 0%, rgba(40, 26, 12, 0.08) 42%, transparent 78%);
  animation: nbLeafShadowSweepOut var(--nb-flip-ms, 340ms) ease-in-out forwards;
}

@keyframes nbLeafShadowSweepIn {
  0% { opacity: 0.52; }
  65% { opacity: 0.16; }
  100% { opacity: 0; }
}

.nb-shadow-sweep-in {
  background: linear-gradient(90deg, rgba(40, 26, 12, 0.35) 0%, rgba(40, 26, 12, 0.1) 36%, transparent 76%);
  animation: nbLeafShadowSweepIn var(--nb-flip-ms, 340ms) ease-out forwards;
}

@keyframes nbFlutterGhostNext {
  0% {
    transform: rotateY(0deg) translateZ(1px);
    opacity: 0;
  }
  15% {
    opacity: 0.85;
  }
  85% {
    opacity: 0.6;
  }
  100% {
    transform: rotateY(-108deg) translateZ(1px);
    opacity: 0;
  }
}

.nb-flutter-ghost-next {
  transform-origin: left center;
  animation: nbFlutterGhostNext 310ms cubic-bezier(0.32, 0.04, 0.24, 1) 60ms both;
}

@keyframes nbFlutterGhostPrev {
  0% {
    transform: rotateY(-108deg) translateZ(1px);
    opacity: 0;
  }
  20% {
    opacity: 0.78;
  }
  85% {
    opacity: 0.7;
  }
  100% {
    transform: rotateY(0deg) translateZ(1px);
    opacity: 0;
  }
}

.nb-flutter-ghost-prev {
  transform-origin: left center;
  animation: nbFlutterGhostPrev 310ms cubic-bezier(0.22, 0.68, 0.28, 1) 55ms both;
}

/* Corner curl button micro-polish */
.nb-corner-curl {
  background: linear-gradient(135deg, #FFFDF5 0%, #FFFDF5 66%, #E8DCC0 100%);
}
.nb-corner-curl-next {
  background: linear-gradient(225deg, #FFFDF5 0%, #FFFDF5 66%, #E8DCC0 100%);
}

/* Masking tape strip helper */
.nb-tape {
  background: rgba(254, 249, 195, 0.74);
  border: 1px solid rgba(180, 138, 30, 0.35);
  box-shadow: 0 1px 2px rgba(43, 43, 43, 0.14);
}
`;

const InkDropSvg: React.FC<{size?: number; className?: string}> = ({
  size = 14,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}>
    <path
      d="M12 2.5 C12 2.5 5 10.6 5 15.2 C5 19.1 8.1 22 12 22 C15.9 22 19 19.1 19 15.2 C19 10.6 12 2.5 12 2.5 Z"
      fill="#2563EB"
      stroke="#1E293B"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <ellipse
      cx="9.6"
      cy="14.5"
      rx="1.6"
      ry="2.8"
      transform="rotate(-14 9.6 14.5)"
      fill="#93C5FD"
    />
  </svg>
);

const CheckSvg: React.FC<{size?: number; className?: string}> = ({
  size = 13,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}>
    <path
      d="M4 10.5 L8 14.5 L16 5.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LockSvg: React.FC<{size?: number; className?: string}> = ({
  size = 12,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}>
    <rect
      x="4"
      y="9"
      width="12"
      height="8"
      rx="2"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M6.5 9 V6.5 C6.5 4.6 8.1 3 10 3 C11.9 3 13.5 4.6 13.5 6.5 V9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/** Decorative metallic paperclip SVG pinning the header slip. */
const PaperClipSvg: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    width="18"
    height="34"
    viewBox="0 0 18 34"
    fill="none"
    aria-hidden="true"
    className={className}>
    <path
      d="M12.5 8.5V24C12.5 27.04 10.04 29.5 7 29.5C3.96 29.5 1.5 27.04 1.5 24V7.5C1.5 4.46 3.96 2 7 2C10.04 2 12.5 4.46 12.5 7.5V21C12.5 22.93 10.93 24.5 9 24.5C7.07 24.5 5.5 22.93 5.5 21V9.5"
      stroke="#334155"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M12.5 8.5V24C12.5 27.04 10.04 29.5 7 29.5C3.96 29.5 1.5 27.04 1.5 24V7.5C1.5 4.46 3.96 2 7 2C10.04 2 12.5 4.46 12.5 7.5V21C12.5 22.93 10.93 24.5 9 24.5C7.07 24.5 5.5 22.93 5.5 21V9.5"
      stroke="#CBD5E1"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

const SHOP_CATEGORIES: ReadonlyArray<{id: ShopCategory; label: string}> = [
  {id: 'all', label: 'All'},
  {id: 'ink', label: 'Ink'},
  {id: 'pen', label: 'Pens'},
  {id: 'head', label: 'Heads'},
  {id: 'desk', label: 'Desks'},
  {id: 'paper', label: 'Paper'},
  {id: 'stamp', label: 'Stamps'},
  {id: 'sound', label: 'Sounds'},
];

const RANK_LABELS: Record<string, string> = RANKS.reduce(
  (acc, r) => {
    acc[r.id] = r.label;
    return acc;
  },
  {} as Record<string, string>,
);

const SPIRAL_RINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

interface FlipAnimState {
  dir: 'next' | 'prev';
  outgoingTab: NotebookTab;
  incomingTab: NotebookTab;
  steps: number;
  durationMs: number;
  nonce: number;
}

export const NotebookHubModal: React.FC<{
  profile: PageShotProfile;
  setupInkId?: string;
  deskThemeId?: string;
  hadUnseenBadge?: boolean;
  hasGoldStarAsset?: boolean;
  goldStarAspect?: number;
  initialTab?: NotebookTab;
  onClose: () => void;
  onBuyEmote: (emoteId: EmoteId) => void;
  onEquipEmote: (slotIndex: number, emoteId: EmoteId) => void;
  onBuyCosmetic: (
    itemId: string,
    payWith?: 'primary' | 'ink',
  ) => {ok: boolean; message: string};
  onEquipCosmetic: (itemId: string) => void;
}> = ({
  profile,
  setupInkId = 'blue',
  deskThemeId,
  hadUnseenBadge = false,
  hasGoldStarAsset = true,
  goldStarAspect = 619 / 598,
  initialTab,
  onClose,
  onBuyEmote,
  onEquipEmote,
  onBuyCosmetic,
  onEquipCosmetic,
}) => {
  const [activeTab, setActiveTab] = useState<NotebookTab>(
    initialTab ?? 'homework',
  );
  const activeTabRef = useRef<NotebookTab>(activeTab);
  activeTabRef.current = activeTab;

  const [flipState, setFlipState] = useState<FlipAnimState | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const flipNonceRef = useRef(1);

  const [visitedTabs, setVisitedTabs] = useState<Set<NotebookTab>>(
    () => new Set([initialTab ?? 'homework']),
  );

  const [shopCategory, setShopCategory] = useState<ShopCategory>('all');
  const [shopToast, setShopToast] = useState<{
    text: string;
    tone: 'ok' | 'err';
  } | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [previewId, setPreviewId] = useState<EmoteId>(
    profile.equippedEmotes[0] ?? 'laugh',
  );
  const [previewNonce, setPreviewNonce] = useState<number>(0);

  // Clean up any pending page-turn timer on unmount / close
  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!shopToast) return;
    const t = window.setTimeout(() => setShopToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [shopToast]);

  const activeIdx = Math.max(0, PAGE_ORDER.indexOf(activeTab));
  const resolvedDeskId = deskThemeId ?? profile.equipped.desk;
  const coverTheme =
    HARDCOVER_THEMES[resolvedDeskId] ?? HARDCOVER_THEMES.desk_oak;

  const paperSurfaceClass = useMemo(() => {
    switch (profile.equipped.paper) {
      case 'paper_graph':
        return 'nb-surface-graph';
      case 'paper_dotted':
        return 'nb-surface-dotted';
      case 'paper_blank':
        return 'nb-surface-blank';
      case 'paper_ruled':
      default:
        return 'nb-surface-ruled';
    }
  }, [profile.equipped.paper]);

  // Real notification dot checks derived strictly from live profile data
  const hasAffordableEmote = useMemo(
    () =>
      EMOTE_CATALOG.some((em) => {
        if (isEmoteUnlocked(profile, em.id)) return false;
        return (
          (em.costType === 'ink' && profile.inkDrops >= em.cost) ||
          (em.costType === 'stars' && profile.goldStars >= em.cost)
        );
      }),
    [profile],
  );

  const hasAffordableCosmetic = useMemo(
    () =>
      COSMETIC_CATALOG.some((item) => {
        if (isCosmeticUnlocked(profile, item.id)) return false;
        const primaryOk =
          (item.costType === 'ink' && profile.inkDrops >= item.cost) ||
          (item.costType === 'stars' && profile.goldStars >= item.cost);
        const altOk =
          item.altInkCost !== undefined && profile.inkDrops >= item.altInkCost;
        return primaryOk || altOk;
      }),
    [profile],
  );

  const tabHasDot = useCallback(
    (tabId: NotebookTab): boolean => {
      if (visitedTabs.has(tabId)) return false;
      if (tabId === 'homework') {
        return hadUnseenBadge || profile.hasUnseenBadge;
      }
      if (tabId === 'badges') {
        return (
          hadUnseenBadge &&
          ACHIEVEMENTS.some((a) => profile.achievements[a.id]?.unlocked)
        );
      }
      if (tabId === 'emotes') return hasAffordableEmote;
      if (tabId === 'shop') return hasAffordableCosmetic;
      return false;
    },
    [
      hadUnseenBadge,
      hasAffordableCosmetic,
      hasAffordableEmote,
      profile.achievements,
      profile.hasUnseenBadge,
      visitedTabs,
    ],
  );

  // Smooth 3D flip turn handler (cancels any active transition cleanly on rapid clicks)
  const turnToTab = useCallback((targetTab: NotebookTab) => {
    const current = activeTabRef.current;
    if (targetTab === current) return;

    const fromIdx = PAGE_ORDER.indexOf(current);
    const toIdx = PAGE_ORDER.indexOf(targetTab);
    if (fromIdx === -1 || toIdx === -1) return;

    const dir: 'next' | 'prev' = toIdx > fromIdx ? 'next' : 'prev';
    const steps = Math.abs(toIdx - fromIdx);
    const durationMs = steps > 1 ? 375 : 335;

    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }

    gameAudio.playPageFlip(steps > 1 ? 'jump' : dir);

    const nonce = flipNonceRef.current++;
    setFlipState({
      dir,
      outgoingTab: current,
      incomingTab: targetTab,
      steps,
      durationMs,
      nonce,
    });
    activeTabRef.current = targetTab;
    setActiveTab(targetTab);
    setVisitedTabs((prev) => {
      if (prev.has(targetTab)) return prev;
      const next = new Set(prev);
      next.add(targetTab);
      return next;
    });

    flipTimerRef.current = window.setTimeout(() => {
      flipTimerRef.current = null;
      setFlipState((curr) => (curr && curr.nonce === nonce ? null : curr));
    }, durationMs + 15);
  }, []);

  const turnPrev = useCallback(() => {
    const idx = PAGE_ORDER.indexOf(activeTabRef.current);
    if (idx > 0) turnToTab(PAGE_ORDER[idx - 1]);
  }, [turnToTab]);

  const turnNext = useCallback(() => {
    const idx = PAGE_ORDER.indexOf(activeTabRef.current);
    if (idx < PAGE_ORDER.length - 1) turnToTab(PAGE_ORDER[idx + 1]);
  }, [turnToTab]);

  // Keyboard ArrowLeft / ArrowRight turn pages cleanly (capture phase prevents MenuOverlay focus stealing)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        turnPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        turnNext();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [turnNext, turnPrev]);

  // Deliberate horizontal swipe detection inside notebook sheet (never hijacks vertical scroll or chip strip)
  const swipeStartRef = useRef<{
    x: number;
    y: number;
    at: number;
    blocked: boolean;
  } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      swipeStartRef.current = null;
      return;
    }
    const target = e.target as HTMLElement | null;
    const blocked = Boolean(
      target?.closest?.(
        '[data-no-page-swipe="true"], input, textarea, select',
      ),
    );
    const t = e.touches[0];
    swipeStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      at: performance.now(),
      blocked,
    };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start || start.blocked || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const elapsed = performance.now() - start.at;
      if (
        elapsed < 680 &&
        Math.abs(dx) >= 48 &&
        Math.abs(dx) > Math.abs(dy) * 1.4
      ) {
        if (dx < 0) turnNext();
        else turnPrev();
      }
    },
    [turnNext, turnPrev],
  );

  const baseInkHex =
    INK_PALETTE.find((i) => i.id === setupInkId)?.hex ?? '#1D4ED8';
  const filteredShopItems =
    shopCategory === 'all'
      ? COSMETIC_CATALOG
      : COSMETIC_CATALOG.filter((it) => it.category === shopCategory);

  const isCosmeticEquipped = (item: CosmeticItemDef): boolean => {
    if (item.category === 'ink') return profile.equipped.ink === item.id;
    if (item.category === 'pen') return profile.equipped.pen === item.id;
    if (item.category === 'desk') return profile.equipped.desk === item.id;
    if (item.category === 'paper') return profile.equipped.paper === item.id;
    if (item.category === 'stamp') return profile.equipped.stamp === item.id;
    if (item.category === 'sound') return profile.equipped.sound === item.id;
    return false;
  };

  const renderShopPreview = (item: CosmeticItemDef) => {
    if (item.category === 'ink') {
      return (
        <div
          className="w-12 h-12 rounded-full border-[2.5px] border-[#2B2B2B] shadow-[2px_2px_0px_rgba(43,43,43,0.28)] relative overflow-hidden"
          style={{background: item.cssGradient ?? item.accentHex}}>
          <span
            className="absolute top-1.5 left-2 w-3.5 h-2 rounded-full bg-white/45 -rotate-12"
            aria-hidden="true"
          />
        </div>
      );
    }
    if (item.category === 'pen') {
      return (
        <div className="w-full h-11 px-1 flex items-center justify-center">
          <PenSquigglePreviewSvg
            penStyleId={item.id}
            inkHex={baseInkHex}
            specialInkId={
              profile.equipped.ink !== 'ink_standard'
                ? profile.equipped.ink
                : undefined
            }
          />
        </div>
      );
    }
    if (item.category === 'head' && item.headVariant) {
      return (
        <div className="w-16 h-12 flex items-center justify-center">
          <PartPreviewSvg
            partKey="head"
            variant={item.headVariant}
            inkHex={baseInkHex}
            specialInkId={
              profile.equipped.ink !== 'ink_standard'
                ? profile.equipped.ink
                : undefined
            }
            penStyleId={profile.equipped.pen}
          />
        </div>
      );
    }
    if (item.category === 'desk') {
      return (
        <div className="w-20 h-11">
          <DeskThemeMiniPreview deskId={item.id} />
        </div>
      );
    }
    if (item.category === 'paper') {
      return (
        <div className="w-20 h-11">
          <PaperStyleMiniPreview paperId={item.id} />
        </div>
      );
    }
    if (item.category === 'stamp') {
      return (
        <div className="h-12 flex items-center justify-center">
          <WinStampGraphic
            stampId={item.id}
            hasGoldStarAsset={hasGoldStarAsset}
            goldStarAspect={goldStarAspect}
            sizePx={44}
          />
        </div>
      );
    }
    if (item.category === 'sound') {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            gameAudio.playSketchSound(item.id as SoundPackId);
            setShopToast({text: `Playing ${item.name}!`, tone: 'ok'});
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#E0E7FF] hover:bg-[#C7D2FE] border-2 border-[#2B2B2B] shadow-[1.5px_1.5px_0px_#2B2B2B] text-[11px] font-bold text-[#1E293B] cursor-pointer">
          <Volume2 size={14} className="shrink-0 text-[#4338CA]" />
          <span>Test Sound</span>
        </button>
      );
    }
    return null;
  };

  const currRank = getRankForScore(profile.duelScore);
  const nextRank = getNextRankForScore(profile.duelScore);
  const rankPct = getRankProgressPct(profile.duelScore);
  const daySlot = ((Math.max(1, profile.streak.streakDays) - 1) % 7) + 1;
  const dailyDoneCount = profile.dailyTasks.filter((t) => t.completed).length;

  const previewSpec =
    EMOTE_CATALOG.find((e) => e.id === previewId) ?? EMOTE_CATALOG[0];

  const handlePreviewEmote = (emoteId: EmoteId) => {
    setPreviewId(emoteId);
    setPreviewNonce((n) => n + 1);
    gameAudio.playEmote(emoteId);
  };

  // ==================== PAGE CONTENT RENDERER (Reused cleanly by both base & 3D flip leaf) ====================
  const renderPageContent = (tab: NotebookTab, isGhostLeaf = false) => {
    if (tab === 'homework') {
      return (
        <div className="flex flex-col gap-3">
          {/* Page Title Stamp */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b-2 border-[#2B2B2B]/15">
            <div className="flex items-center gap-2">
              <span className="font-stamp text-2xl sm:text-[26px] font-bold text-[#1E293B] leading-none px-1.5 -rotate-1 bg-[#FBE98A]/75 rounded-sm border border-[#B48A1E]/40">
                Homework Log
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#64748B]">
              Daily &amp; Weekly Assignments
            </span>
          </div>

          {/* Forgiving Daily Streak Card */}
          <div className="relative rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-2.5 sm:p-3 flex flex-col gap-2">
            <span
              className="nb-tape hidden sm:block absolute -top-2 right-5 w-11 h-3 rounded-[1px] rotate-2 pointer-events-none"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-stamp text-xl font-bold text-[#D85A30] leading-none">
                  Day {Math.max(1, profile.streak.streakDays)} Streak
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-500/60 text-[10px] font-bold inline-flex items-center gap-0.5">
                  <CheckSvg size={10} />
                  Today Claimed
                </span>
              </div>
              <div
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-400 text-[10px] sm:text-[11px] font-bold"
                title="Missing 1 day uses your weekly free pass so your streak stays safe!">
                <Shield size={12} />
                <span>Free Pass: {profile.streak.freePassesRemaining}/1</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {DAILY_STREAK_REWARDS.map((r) => {
                const isCurrent = r.day === daySlot;
                const isDone = r.day < daySlot || isCurrent;
                return (
                  <div
                    key={r.day}
                    className={`rounded-md border-2 p-1 flex flex-col items-center justify-center text-center leading-tight min-h-[48px] ${
                      isCurrent
                        ? 'bg-[#FBE98A] border-[#D85A30] shadow-[1.5px_1.5px_0px_#D85A30]'
                        : isDone
                          ? 'bg-emerald-50 border-emerald-500/70'
                          : 'bg-[#FDF8EC] border-[#2B2B2B]/25 opacity-80'
                    }`}>
                    <span className="text-[9px] font-bold text-[#475569]">
                      D{r.day}
                    </span>
                    {r.stars > 0 ? (
                      <Star
                        size={12}
                        className="text-amber-500 fill-amber-400 my-0.5"
                      />
                    ) : (
                      <InkDropSvg size={11} className="my-0.5" />
                    )}
                    <span className="text-[9px] font-bold text-[#1E293B] truncate max-w-full">
                      {r.stars > 0 ? `${r.stars}★` : `${r.ink}`}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-[#64748B] leading-snug">
              Forgiving streak: miss 1 day and your weekly free pass saves it;
              miss more and it only steps back 1 day instead of zero!
            </p>
          </div>

          {/* Daily Homework Tasks */}
          <div className="rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-2.5 sm:p-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#CBD5E1] pb-1.5">
              <span className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                Daily Homework ({dailyDoneCount}/3)
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border-2 text-[10px] sm:text-[11px] font-bold ${
                  profile.dailyBonusClaimed
                    ? 'bg-amber-100 border-amber-600 text-amber-950 -rotate-1'
                    : 'bg-[#FDF8EC] border-[#2B2B2B]/35 text-[#475569]'
                }`}>
                <Star
                  size={11}
                  className={
                    profile.dailyBonusClaimed
                      ? 'text-amber-500 fill-amber-400'
                      : 'text-slate-400'
                  }
                />
                <span>
                  {profile.dailyBonusClaimed
                    ? 'BONUS! (+1★)'
                    : 'All 3 = +1 Gold Star'}
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {profile.dailyTasks.map((task) => {
                const def = DAILY_TASK_POOL.find((d) => d.id === task.id);
                const pct = Math.min(
                  100,
                  Math.round((task.progress / Math.max(1, task.target)) * 100),
                );
                return (
                  <div
                    key={task.id}
                    className={`rounded-lg border-2 p-2 flex flex-col gap-1 ${
                      task.completed
                        ? 'bg-emerald-50/90 border-emerald-600/80'
                        : 'bg-[#FDF8EC]/90 border-[#2B2B2B]/25'
                    }`}>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="flex items-center gap-1.5 min-w-0">
                        {task.completed ? (
                          <span className="w-[18px] h-[18px] rounded-[4px] bg-emerald-600 border border-emerald-800 text-white inline-flex items-center justify-center shrink-0">
                            <CheckSvg size={11} />
                          </span>
                        ) : (
                          <span className="w-[18px] h-[18px] rounded-[4px] border-2 border-[#2B2B2B]/45 bg-white shrink-0" />
                        )}
                        <span
                          className={`truncate ${
                            task.completed
                              ? 'line-through decoration-emerald-700/60 text-emerald-950'
                              : 'text-[#1E293B]'
                          }`}>
                          {def?.title ?? task.id}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[#1D4ED8] shrink-0">
                        <InkDropSvg size={12} />+{task.rewardInk}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pl-6">
                      <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden border border-[#2B2B2B]/20">
                        <div
                          className={`h-full rounded-full transition-all ${
                            task.completed ? 'bg-emerald-500' : 'bg-[#D85A30]'
                          }`}
                          style={{width: `${pct}%`}}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#475569] shrink-0">
                        {task.progress}/{task.target}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Projects (All 5 Active) */}
          <div className="rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-2.5 sm:p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b-2 border-dashed border-[#CBD5E1] pb-1.5">
              <span className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                Weekly Projects (
                {profile.weeklyChallenges.filter((w) => w.completed).length}/5)
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-[#475569]">
                {profile.weeklyKey}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {profile.weeklyChallenges.map((wk) => {
                const def = WEEKLY_CHALLENGES.find((d) => d.id === wk.id);
                const pct = Math.min(
                  100,
                  Math.round((wk.progress / Math.max(1, wk.target)) * 100),
                );
                return (
                  <div
                    key={wk.id}
                    className={`rounded-lg border-2 p-2 flex flex-col gap-1 ${
                      wk.completed
                        ? 'bg-amber-50/95 border-amber-500'
                        : 'bg-[#FDF8EC]/90 border-[#2B2B2B]/25'
                    }`}>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="flex items-center gap-1.5 min-w-0">
                        {wk.completed ? (
                          <span className="w-[18px] h-[18px] rounded-[4px] bg-amber-500 border border-amber-700 text-white inline-flex items-center justify-center shrink-0">
                            <CheckSvg size={11} />
                          </span>
                        ) : (
                          <span className="w-[18px] h-[18px] rounded-[4px] border-2 border-[#2B2B2B]/45 bg-white shrink-0" />
                        )}
                        <span className="truncate">{def?.title ?? wk.id}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-amber-700 shrink-0">
                        <Star
                          size={11}
                          className="text-amber-500 fill-amber-400"
                        />
                        +{wk.rewardStars}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pl-6">
                      <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden border border-[#2B2B2B]/20">
                        <div
                          className={`h-full rounded-full transition-all ${
                            wk.completed ? 'bg-amber-500' : 'bg-[#2563EB]'
                          }`}
                          style={{width: `${pct}%`}}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#475569] shrink-0">
                        {wk.progress}/{wk.target}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (tab === 'badges') {
      return (
        <div className="flex flex-col gap-3">
          {/* Page Title Stamp */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b-2 border-[#2B2B2B]/15">
            <span className="font-stamp text-2xl sm:text-[26px] font-bold text-[#14532D] leading-none px-1.5 -rotate-1 bg-[#BBF7D0]/85 rounded-sm border border-[#15803D]/40">
              Honor Roll &amp; Badges
            </span>
            <span className="text-[11px] font-bold text-[#64748B]">
              Ranks, Stamps &amp; Stickers
            </span>
          </div>

          {/* School-Grade Rank Progress Ribbon */}
          <div className="relative rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-10 h-10 rounded-full bg-[#2B2B2B] text-[#FBE98A] inline-flex items-center justify-center border-2 border-[#D85A30] shadow-[2px_2px_0px_rgba(43,43,43,0.25)] shrink-0">
                  <Trophy size={18} />
                </span>
                <div>
                  <div className="font-stamp text-2xl font-bold text-[#1E293B] leading-none">
                    {currRank.label}
                  </div>
                  <div className="text-[11px] font-bold text-[#64748B]">
                    {profile.duelScore} Duel Score
                    {nextRank
                      ? ` · Next: ${nextRank.label} (${nextRank.minScore})`
                      : ' · Max Rank!'}
                  </div>
                </div>
              </div>
              {nextRank && (
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FBE98A] border-2 border-[#B48A1E]/70 text-[#1E293B]">
                  Next: {nextRank.unlockLabel}
                </span>
              )}
            </div>

            <div className="h-3 rounded-full bg-slate-200 overflow-hidden border-2 border-[#2B2B2B]/40">
              <div
                className="h-full bg-gradient-to-r from-[#D85A30] to-[#F59E0B] transition-all"
                style={{width: `${rankPct}%`}}
              />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {RANKS.map((r) => {
                const reached = profile.duelScore >= r.minScore;
                const isCurr = r.id === currRank.id;
                return (
                  <div
                    key={r.id}
                    className={`rounded-md border px-1 py-1 text-center leading-tight ${
                      isCurr
                        ? 'bg-[#FBE98A] border-[#D85A30] text-[#1E293B] ring-1 ring-[#D85A30]'
                        : reached
                          ? 'bg-[#DCFCE7] border-[#15803D]/60 text-[#14532D]'
                          : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}>
                    <div className="text-[10px] font-bold truncate">
                      {r.label}
                    </div>
                    <div className="text-[9px]">{r.minScore}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Difficulty Stamp Slots on a Masking-Taped Mini Index Card */}
          <div className="relative rounded-md bg-[#FFFBEB] border-2 border-[#B48A1E]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-3 pt-3.5 flex flex-col gap-2">
            <span
              className="nb-tape absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-3.5 rounded-[1px] -rotate-1 pointer-events-none"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between">
              <div className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                Difficulty Stamp Card
              </div>
              <span className="text-[10px] font-bold text-[#92400E]">
                Beat each CPU tier
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  {key: 'easy', label: 'Easy', color: '#16A34A'},
                  {key: 'normal', label: 'Normal', color: '#2563EB'},
                  {key: 'hard', label: 'Hard', color: '#DC2626'},
                ] as const
              ).map((d) => {
                const stamped = profile.difficultyCleared[d.key];
                return (
                  <div
                    key={d.key}
                    className={`rounded-xl border-2 border-dashed p-2 flex flex-col items-center justify-center min-h-[68px] transition-all ${
                      stamped
                        ? 'bg-white border-solid shadow-[2px_2px_0px_rgba(43,43,43,0.22)]'
                        : 'bg-slate-50/80 border-slate-300 opacity-70'
                    }`}
                    style={{
                      borderColor: stamped ? d.color : undefined,
                    }}>
                    {stamped ? (
                      <>
                        <span
                          className="font-stamp text-lg sm:text-xl font-bold leading-none -rotate-6 px-1 border-2 rounded-sm"
                          style={{
                            color: d.color,
                            borderColor: d.color,
                          }}>
                          CLEARED!
                        </span>
                        <span className="text-[10px] font-bold text-[#475569] mt-1">
                          {d.label} CPU
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] font-bold text-slate-400">
                          {d.label} CPU
                        </span>
                        <span className="text-[9px] text-slate-400">
                          Unstamped
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Permanent Achievement Sticker Badges */}
          <div className="rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b-2 border-dashed border-[#CBD5E1] pb-1">
              <span className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                Sticker Achievements (
                {
                  ACHIEVEMENTS.filter(
                    (a) => profile.achievements[a.id]?.unlocked,
                  ).length
                }
                /6)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ACHIEVEMENTS.map((def, idx) => {
                const prog = profile.achievements[def.id];
                const pct = Math.min(
                  100,
                  Math.round(
                    ((prog?.progress ?? 0) / Math.max(1, def.target)) * 100,
                  ),
                );
                const tilt =
                  idx % 2 === 0 ? 'hover:-rotate-[0.6deg]' : 'hover:rotate-[0.6deg]';
                return (
                  <div
                    key={def.id}
                    className={`rounded-xl border-2 p-2.5 flex flex-col gap-1.5 transition-transform ${tilt} ${
                      prog?.unlocked
                        ? 'bg-amber-50 border-amber-500 shadow-[2px_2px_0px_#D97706]'
                        : 'bg-[#FDF8EC] border-[#2B2B2B]/30'
                    }`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 font-bold text-xs text-[#1E293B]">
                          <Sparkles
                            size={13}
                            className={
                              prog?.unlocked
                                ? 'text-amber-500 shrink-0'
                                : 'text-slate-400 shrink-0'
                            }
                          />
                          <span className="truncate">{def.title}</span>
                        </div>
                        <p className="text-[11px] text-[#475569] leading-tight">
                          {def.description}
                        </p>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-0.5">
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700">
                          <Star
                            size={11}
                            className="text-amber-500 fill-amber-400"
                          />
                          +{def.rewardStars}
                        </span>
                        {def.bonusLabel && (
                          <span className="text-[9px] font-bold text-[#4F46E5] whitespace-nowrap">
                            {def.bonusLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    {def.id === 'ach_number_whisperer' ? (
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                          const won = profile.digitsWon.includes(digit);
                          return (
                            <span
                              key={digit}
                              className={`w-6 h-6 rounded-md border text-[11px] font-bold inline-flex items-center justify-center ${
                                won
                                  ? 'bg-emerald-500 text-white border-emerald-700 shadow-[1px_1px_0px_#065F46]'
                                  : 'bg-white text-slate-400 border-slate-300'
                              }`}>
                              {digit}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden border border-[#2B2B2B]/15">
                          <div
                            className={`h-full rounded-full ${
                              prog?.unlocked ? 'bg-amber-500' : 'bg-[#2563EB]'
                            }`}
                            style={{width: `${pct}%`}}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-[#475569]">
                          {prog?.progress ?? 0}/{def.target}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (tab === 'emotes') {
      return (
        <div className="flex flex-col gap-3">
          {/* Page Title Stamp */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b-2 border-[#2B2B2B]/15">
            <span className="font-stamp text-2xl sm:text-[26px] font-bold text-[#881337] leading-none px-1.5 -rotate-1 bg-[#FECDD3]/90 rounded-sm border border-[#BE123C]/40">
              Sticker Sheet
            </span>
            <span className="text-[11px] font-bold text-[#64748B]">
              Peel &amp; swap into your 6 match slots
            </span>
          </div>

          {/* Top: 6 Active Match Slots Pinned with Translucent Tape Strips */}
          <div className="rounded-lg bg-[#FFFDF5]/95 border-2 border-[#2B2B2B]/80 shadow-[2px_3px_0px_rgba(43,43,43,0.18)] p-2.5 sm:p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                  Active Match Deck (6/6)
                </div>
                <p className="text-[10px] text-[#64748B]">
                  Pick a taped slot below, then tap any owned sticker to swap!
                </p>
              </div>
              <button
                type="button"
                disabled={isGhostLeaf}
                onClick={() => handlePreviewEmote(previewSpec.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] text-xs font-bold min-h-[40px]"
                style={{backgroundColor: previewSpec.accentBg}}>
                <StickerEmojiSvg
                  key={
                    isGhostLeaf
                      ? `ghost-${previewSpec.id}`
                      : `${previewSpec.id}-${previewNonce}`
                  }
                  emoteId={previewSpec.id}
                  size={28}
                  animate={!isGhostLeaf}
                />
                <span>{previewSpec.caption}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
              {profile.equippedEmotes.slice(0, 6).map((eid, idx) => {
                const spec = EMOTE_CATALOG.find((e) => e.id === eid);
                if (!spec) return null;
                const active = selectedSlot === idx;
                const tapeRot = idx % 2 === 0 ? '-rotate-3' : 'rotate-3';
                return (
                  <button
                    key={`slot-${idx}`}
                    type="button"
                    disabled={isGhostLeaf}
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setSelectedSlot(idx);
                      handlePreviewEmote(eid);
                    }}
                    className={`relative min-h-[76px] p-1 pt-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${
                      active
                        ? 'border-[#D85A30] ring-2 ring-[#D85A30]/50 -translate-y-0.5 shadow-[2px_3px_0px_#D85A30]'
                        : 'border-[#2B2B2B]/65 hover:border-[#2B2B2B]'
                    }`}
                    style={{backgroundColor: spec.accentBg}}>
                    {/* Cute translucent masking tape strip holding each active sticker */}
                    <span
                      className={`nb-tape absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-2.5 rounded-[1px] pointer-events-none ${tapeRot}`}
                      aria-hidden="true"
                    />
                    <span className="absolute top-1 left-1 text-[9px] font-bold text-[#475569]">
                      #{idx + 1}
                    </span>
                    <StickerEmojiSvg
                      emoteId={spec.id}
                      size={36}
                      animate={!isGhostLeaf && active}
                    />
                    <span className="text-[10px] font-bold text-[#1E293B] truncate max-w-full leading-none">
                      {spec.caption}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All 16 Collectible Die-Cut Stickers */}
          <div className="rounded-lg bg-[#FFF7F8]/95 border-2 border-dashed border-[#BE123C]/45 shadow-[2px_3px_0px_rgba(43,43,43,0.14)] p-2.5 sm:p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="font-stamp text-xl font-bold text-[#1E293B] leading-none">
                Sticker Collection (
                {
                  EMOTE_CATALOG.filter((e) => isEmoteUnlocked(profile, e.id))
                    .length
                }
                /16 Owned)
              </div>
              <span className="text-[10px] font-bold text-[#9F1239]">
                Tap to preview
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EMOTE_CATALOG.map((em) => {
                const owned = isEmoteUnlocked(profile, em.id);
                const equippedIdx = profile.equippedEmotes.indexOf(em.id);
                const isEquipped = equippedIdx !== -1;
                const canAfford =
                  !owned &&
                  ((em.costType === 'ink' && profile.inkDrops >= em.cost) ||
                    (em.costType === 'stars' && profile.goldStars >= em.cost));

                return (
                  <div
                    key={em.id}
                    className={`relative rounded-xl border-2 p-2 flex flex-col items-center justify-between gap-1.5 min-h-[130px] transition-all ${
                      isEquipped
                        ? 'border-[#16A34A] shadow-[2px_2px_0px_#16A34A]'
                        : owned
                          ? 'border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B]'
                          : 'border-dashed border-[#2B2B2B]/35 bg-white/75'
                    }`}
                    style={{
                      backgroundColor: owned ? em.accentBg : undefined,
                    }}>
                    {isEquipped && (
                      <span className="absolute top-1 right-1 px-1.5 py-[1px] rounded-full bg-emerald-600 text-white text-[9px] font-bold leading-tight">
                        Slot {equippedIdx + 1}
                      </span>
                    )}
                    {!owned && (
                      <span className="absolute top-1 right-1 text-slate-500">
                        <LockSvg size={12} />
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={isGhostLeaf}
                      onClick={() => handlePreviewEmote(em.id)}
                      aria-label={`Preview ${em.caption}`}
                      className={`flex flex-col items-center gap-1 cursor-pointer ${
                        owned ? '' : 'opacity-75'
                      }`}>
                      <StickerEmojiSvg
                        key={
                          !isGhostLeaf && previewId === em.id
                            ? `${em.id}-p-${previewNonce}`
                            : em.id
                        }
                        emoteId={em.id}
                        size={44}
                        animate={
                          !isGhostLeaf && (previewId === em.id || owned)
                        }
                      />
                      <span className="px-1.5 py-[1px] rounded-full bg-white/95 border border-[#2B2B2B]/25 text-[11px] font-bold text-[#1E293B] leading-tight">
                        {em.caption}
                      </span>
                    </button>

                    {owned ? (
                      <button
                        type="button"
                        disabled={isGhostLeaf}
                        onClick={() => {
                          gameAudio.playConfirmSelect();
                          onEquipEmote(selectedSlot, em.id);
                        }}
                        className={`w-full min-h-[34px] px-1.5 py-1 rounded-lg border-[1.5px] border-[#2B2B2B] text-[10px] font-bold transition-colors ${
                          equippedIdx === selectedSlot
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-[#1E293B] hover:bg-[#FBE98A]'
                        }`}>
                        {equippedIdx === selectedSlot
                          ? `In Slot #${selectedSlot + 1}`
                          : isEquipped
                            ? `Swap → #${selectedSlot + 1}`
                            : `Equip #${selectedSlot + 1}`}
                      </button>
                    ) : (
                      <div className="w-full flex flex-col items-center gap-0.5">
                        <button
                          type="button"
                          disabled={isGhostLeaf || !canAfford}
                          onClick={() => onBuyEmote(em.id)}
                          className={`w-full min-h-[34px] px-1.5 py-1 rounded-lg border-[1.5px] text-[10px] font-bold inline-flex items-center justify-center gap-1 ${
                            canAfford
                              ? 'bg-[#D85A30] text-white border-[#2B2B2B] shadow-[1.5px_1.5px_0px_#2B2B2B] hover:bg-[#C24921] cursor-pointer'
                              : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                          }`}>
                          {em.costType === 'ink' ? (
                            <>
                              <InkDropSvg size={11} />
                              <span>{em.cost} Ink</span>
                            </>
                          ) : (
                            <>
                              <Star
                                size={11}
                                className={
                                  canAfford
                                    ? 'text-yellow-200 fill-yellow-200'
                                    : 'text-slate-400'
                                }
                              />
                              <span>{em.cost} Stars</span>
                            </>
                          )}
                        </button>
                        {(em.unlockAchievementId || em.unlockRankId) && (
                          <span className="text-[9px] text-[#64748B] font-bold text-center leading-tight">
                            {em.unlockAchievementId
                              ? 'or Eraser Master'
                              : `or ${em.unlockRankId === 'topper' ? 'Topper' : 'Headmaster'}`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // ==================== PG 4: STATIONERY SHOP (School Supply Catalog) ====================
    return (
      <div className="flex flex-col gap-2.5">
        {/* Catalog Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b-2 border-[#2B2B2B]/15">
          <div className="min-w-0 flex-1">
            <span className="font-stamp text-2xl sm:text-[26px] font-bold text-[#0C4A6E] leading-none px-1.5 -rotate-1 inline-block bg-[#BAE6FD]/90 rounded-sm border border-[#0369A1]/40">
              School Supply Catalog
            </span>
            <p className="text-[10px] sm:text-[11px] text-[#475569] leading-snug mt-1">
              100% free earned Ink Drops &amp; Gold Stars cosmetics — pure
              notebook style!
            </p>
          </div>
          <button
            type="button"
            disabled={isGhostLeaf}
            onClick={() => turnToTab('emotes')}
            className="shrink-0 min-h-[38px] px-2.5 py-1 rounded-xl bg-[#FECDD3] text-[#881337] border-2 border-[#BE123C]/70 shadow-[2px_2px_0px_rgba(136,19,55,0.28)] text-xs font-bold hover:bg-[#FDA4AF]">
            ← Emote Deck
          </button>
        </div>

        {/* Feedback Toast inside Shop */}
        {shopToast && !isGhostLeaf && (
          <div
            role="status"
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold text-center shadow-sm ${
              shopToast.tone === 'ok'
                ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                : 'bg-red-100 border-red-500 text-red-900'
            }`}>
            {shopToast.text}
          </div>
        )}

        {/* Smoothly Scrollable Category Filter Chips (marked so horizontal scroll never triggers page turn) */}
        <div
          data-no-page-swipe="true"
          className="w-full overflow-x-auto touch-auto flex items-center gap-1.5 pb-1 whitespace-nowrap">
          {SHOP_CATEGORIES.map((cat) => {
            const active = shopCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={isGhostLeaf}
                onClick={() => {
                  gameAudio.playCrispClick();
                  setShopCategory(cat.id);
                }}
                className={`shrink-0 min-h-[36px] px-2.5 py-1 rounded-full border-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#0C4A6E] text-[#BAE6FD] border-[#0C4A6E]'
                    : 'bg-white text-[#334155] border-[#2B2B2B]/35 hover:bg-[#BAE6FD]/50'
                }`}>
                {cat.label}
              </button>
            );
          })}
          {profile.equipped.ink !== 'ink_standard' &&
            (shopCategory === 'all' || shopCategory === 'ink') && (
              <button
                type="button"
                disabled={isGhostLeaf}
                onClick={() => {
                  onEquipCosmetic('ink_standard');
                  setShopToast({
                    text: 'Switched back to Standard Setup Ink!',
                    tone: 'ok',
                  });
                }}
                className="shrink-0 min-h-[36px] px-2.5 py-1 rounded-full border-2 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] text-xs font-bold hover:bg-blue-100">
                Use Standard Ink
              </button>
            )}
        </div>

        {/* Catalog Item Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredShopItems.map((item) => {
            const owned = isCosmeticUnlocked(profile, item.id);
            const equipped = isCosmeticEquipped(item);
            const isHead = item.category === 'head';
            const canAffordPrimary =
              !owned &&
              ((item.costType === 'ink' && profile.inkDrops >= item.cost) ||
                (item.costType === 'stars' && profile.goldStars >= item.cost));
            const canAffordAltInk =
              !owned &&
              item.altInkCost !== undefined &&
              profile.inkDrops >= item.altInkCost;

            return (
              <div
                key={item.id}
                className={`relative rounded-xl border-2 p-2 flex flex-col items-center justify-between gap-1.5 min-h-[150px] transition-all ${
                  equipped
                    ? 'bg-emerald-50/95 border-emerald-600 shadow-[2px_2px_0px_#16A34A]'
                    : owned
                      ? 'bg-white border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B]'
                      : 'bg-[#FFFDF5]/95 border-dashed border-[#2B2B2B]/40'
                }`}>
                {/* Corner status stamp */}
                {equipped && (
                  <span className="font-stamp absolute top-0.5 right-1 px-1.5 rounded-sm border border-emerald-700 bg-emerald-100 text-emerald-800 text-[11px] font-bold leading-tight -rotate-6">
                    IN USE
                  </span>
                )}
                {!owned && (
                  <span className="absolute top-1 right-1 text-slate-500">
                    <LockSvg size={12} />
                  </span>
                )}

                {/* Live Mini Inline-SVG Preview */}
                <div className="w-full h-12 flex items-center justify-center mt-0.5">
                  {renderShopPreview(item)}
                </div>

                {/* Title & Tagline */}
                <div className="w-full text-center leading-tight">
                  <div className="text-xs font-bold text-[#1E293B] truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-[#64748B] truncate">
                    {item.tagline}
                  </div>
                </div>

                {/* Rubber-Stamp Buy / Equip / Equipped Seals */}
                <div className="w-full flex flex-col items-center gap-1">
                  {owned ? (
                    isHead ? (
                      <span className="w-full min-h-[32px] px-1.5 py-1 rounded-lg bg-amber-100 border-2 border-amber-500 text-amber-950 text-[10px] font-bold inline-flex items-center justify-center gap-1">
                        <CheckSvg size={10} />
                        <span>In Style Picker</span>
                      </span>
                    ) : equipped ? (
                      <span className="font-stamp w-full min-h-[32px] px-1.5 py-0.5 rounded-lg bg-emerald-100 border-2 border-emerald-700 text-emerald-800 text-base font-bold inline-flex items-center justify-center gap-1 leading-none">
                        <CheckSvg size={11} />
                        <span>EQUIPPED</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isGhostLeaf}
                        onClick={() => {
                          onEquipCosmetic(item.id);
                          setShopToast({
                            text: `Equipped ${item.name}!`,
                            tone: 'ok',
                          });
                        }}
                        className="font-stamp w-full min-h-[32px] px-2 py-0.5 rounded-lg bg-white hover:bg-[#BAE6FD]/60 border-2 border-[#0369A1] text-[#0C4A6E] shadow-[1.5px_1.5px_0px_#0369A1] text-base font-bold leading-none cursor-pointer">
                        EQUIP
                      </button>
                    )
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isGhostLeaf || !canAffordPrimary}
                        onClick={() => {
                          const res = onBuyCosmetic(item.id, 'primary');
                          setShopToast({
                            text: res.message,
                            tone: res.ok ? 'ok' : 'err',
                          });
                        }}
                        className={`w-full min-h-[32px] px-1.5 py-1 rounded-lg border-2 text-[10px] font-bold inline-flex items-center justify-center gap-1 ${
                          canAffordPrimary
                            ? 'bg-[#D85A30] text-white border-[#7C2D12] shadow-[1.5px_1.5px_0px_#7C2D12] hover:bg-[#C24921] cursor-pointer'
                            : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                        }`}>
                        {item.costType === 'ink' ? (
                          <>
                            <InkDropSvg size={10} />
                            <span>BUY · {item.cost} Ink</span>
                          </>
                        ) : (
                          <>
                            <Star
                              size={10}
                              className={
                                canAffordPrimary
                                  ? 'text-yellow-200 fill-yellow-200'
                                  : 'text-slate-400'
                              }
                            />
                            <span>
                              BUY · {item.cost} Star{item.cost > 1 ? 's' : ''}
                            </span>
                          </>
                        )}
                      </button>

                      {item.altInkCost !== undefined && (
                        <button
                          type="button"
                          disabled={isGhostLeaf || !canAffordAltInk}
                          onClick={() => {
                            const res = onBuyCosmetic(item.id, 'ink');
                            setShopToast({
                              text: res.message,
                              tone: res.ok ? 'ok' : 'err',
                            });
                          }}
                          className={`w-full min-h-[26px] px-1.5 py-0.5 rounded-md border text-[9px] font-bold inline-flex items-center justify-center gap-1 ${
                            canAffordAltInk
                              ? 'bg-[#DBEAFE] text-[#1D4ED8] border-[#1D4ED8] hover:bg-[#BFDBFE] cursor-pointer'
                              : 'bg-slate-100 text-slate-400 border-slate-300 cursor-not-allowed'
                          }`}>
                          <InkDropSvg size={9} />
                          <span>Or {item.altInkCost} Ink</span>
                        </button>
                      )}

                      {item.unlockRankId && (
                        <span className="text-[9px] text-[#64748B] font-bold leading-tight text-center">
                          Or unlock at {RANK_LABELS[item.unlockRankId]}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ==================== DETERMINE BASE & ANIMATING 3D SHEET LAYERS ====================
  const isFlipping = flipState !== null;
  const baseLayerTab: NotebookTab = flipState
    ? flipState.dir === 'next'
      ? flipState.incomingTab
      : flipState.outgoingTab
    : activeTab;
  const animSheetTab: NotebookTab | null = flipState
    ? flipState.dir === 'next'
      ? flipState.outgoingTab
      : flipState.incomingTab
    : null;

  return (
    <MenuOverlay
      tone="neutral"
      zIndex={55}
      layout="fill"
      backdropClassName="bg-black/70 backdrop-blur-[2px]">
      <style>{NOTEBOOK_HUB_STYLES}</style>

      <div className="w-full h-[100dvh] flex items-center justify-center p-1.5 sm:p-3 overflow-hidden">
        {/* OUTER PHYSICAL NOTEBOOK ASSEMBLY (Hardcover + Right Tabs on md+) */}
        <div className="relative w-full max-w-[710px] md:max-w-[748px] h-[min(calc(100dvh-14px),650px)] flex flex-col md:flex-row items-stretch">
          {/* HARDCOVER BINDING WRAPPER */}
          <div
            className="nb-hardcover relative flex-1 min-w-0 min-h-0 flex flex-col p-[7px] sm:p-[10px] pl-[16px] sm:pl-[22px] md:pr-[10px] [@media(max-height:450px)]:p-[5px] [@media(max-height:450px)]:pl-[15px]"
            style={{
              background: `linear-gradient(155deg, ${coverTheme.cover} 0%, ${coverTheme.coverDark} 100%)`,
              border: `2px solid ${coverTheme.coverDark}`,
            }}>
            {/* Stitched interior leather/cloth seam peeking around the paper stack */}
            <div
              className="pointer-events-none absolute inset-[3px] rounded-[7px_13px_13px_7px] border border-dashed opacity-45"
              style={{borderColor: coverTheme.stitch}}
              aria-hidden="true"
            />

            {/* NARROW / PHONE (< 768px): Compact Tucked Colored Divider Tabs along top edge (ZERO overflow at 360px!) */}
            <div
              role="tablist"
              aria-label="Notebook Sections"
              className="md:hidden relative z-10 grid grid-cols-4 gap-1 px-1 mb-[-2px] shrink-0">
              {DIVIDER_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const dot = tabHasDot(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => turnToTab(tab.id)}
                    className={`relative min-h-[38px] [@media(max-height:450px)]:min-h-[32px] px-1 rounded-t-lg border-2 border-b-0 font-bold text-[11px] whitespace-nowrap flex items-center justify-center transition-transform ${
                      active
                        ? 'z-20 -translate-y-[2px] shadow-[0_-2px_5px_rgba(0,0,0,0.18)]'
                        : 'z-10 translate-y-[2px] opacity-85 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: active ? tab.activeBg : tab.bg,
                      borderColor: tab.edgeColor,
                      color: tab.inkColor,
                    }}>
                    <span className="truncate">{tab.shortLabel}</span>
                    {dot && (
                      <span
                        className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#EA580C] border border-white shadow-sm"
                        aria-label="New or affordable items"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* LEFT METALLIC TWIN-WIRE SPIRAL BINDING LOOPS (Overlaps hardcover & punched holes) */}
            <div
              className="pointer-events-none select-none absolute left-[2px] sm:left-[4px] top-[46px] md:top-3.5 bottom-3 sm:bottom-4 [@media(max-height:450px)]:top-[38px] md:[@media(max-height:450px)]:top-3 w-[28px] sm:w-[34px] z-40 flex flex-col justify-evenly"
              aria-hidden="true">
              {SPIRAL_RINGS.map((ring) => {
                const hideClass =
                  ring >= 10
                    ? '[@media(max-height:620px)]:hidden'
                    : ring >= 8
                      ? '[@media(max-height:520px)]:hidden'
                      : ring >= 6
                        ? '[@media(max-height:430px)]:hidden'
                        : '';
                return (
                  <div
                    key={ring}
                    className={`relative flex items-center shrink-0 ${hideClass}`}>
                    {/* Punched Hole */}
                    <span
                      className="absolute right-[1px] sm:right-[2px] w-[10px] h-[10px] sm:w-[11px] sm:h-[11px] rounded-full bg-[#3A281A] border border-[#9E8B6E]/60 shadow-[inset_1px_1.5px_2px_rgba(0,0,0,0.55)]"
                    />
                    {/* Twin Metallic Wire Loop (upper & lower strand) */}
                    <span className="relative flex flex-col gap-[2px] w-[26px] sm:w-[31px]">
                      <span
                        className="block h-[4.5px] sm:h-[5px] w-full rounded-full border border-[#1E293B]"
                        style={{
                          background:
                            'linear-gradient(180deg, #94A3B8 0%, #F1F5F9 38%, #64748B 80%, #334155 100%)',
                          boxShadow: '0 1.5px 2px rgba(0,0,0,0.35)',
                        }}
                      />
                      <span
                        className="block h-[4.5px] sm:h-[5px] w-full rounded-full border border-[#1E293B]"
                        style={{
                          background:
                            'linear-gradient(180deg, #94A3B8 0%, #F1F5F9 38%, #64748B 80%, #334155 100%)',
                          boxShadow: '0 1.5px 2px rgba(0,0,0,0.35)',
                        }}
                      />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* STACKED CREAM PAPER SHEET BODY */}
            <div
              className={`nb-paper-stack relative flex-1 min-h-0 flex flex-col overflow-hidden border-[2px] border-[#9E8E70] ${paperSurfaceClass}`}>
              {/* Left Spine Crease Shading */}
              <div
                className="nb-spine-crease pointer-events-none absolute inset-y-0 left-0 w-12 z-20"
                aria-hidden="true"
              />

              {/* Classic Vertical Pink Margin Line (#F2A0A0) */}
              <div
                className="pointer-events-none absolute inset-y-0 left-[28px] sm:left-[36px] w-[2px] bg-[#F2A0A0]/90 z-10"
                aria-hidden="true"
              />

              {/* TOP MASKING-TAPED / PAPER-CLIPPED HEADER SLIP */}
              <div className="relative z-30 shrink-0 pl-[34px] sm:pl-[44px] pr-2.5 sm:pr-3.5 pt-2 [@media(max-height:450px)]:pt-1 pb-1.5 border-b-2 border-[#2B2B2B]/15">
                <div className="relative flex flex-nowrap items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 [@media(max-height:450px)]:py-1 bg-[#FFFBEB]/95 border-2 border-[#C8B27A] rounded-md shadow-[1px_2px_0px_rgba(43,43,43,0.16)]">
                  {/* Cute paperclip pinning left corner (desktop/tablet) */}
                  <PaperClipSvg className="hidden sm:block absolute -top-3.5 left-4 -rotate-6 pointer-events-none" />
                  {/* Translucent masking tape strip pinning right side */}
                  <span
                    className="nb-tape hidden sm:block absolute -top-2 right-14 w-12 h-3 rounded-[1px] rotate-2 pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 min-w-0 flex-1">
                    <h2 className="font-stamp text-xl sm:text-2xl [@media(max-height:450px)]:text-lg font-bold text-[#1E293B] leading-none sm:pl-5 mr-0.5">
                      Notebook
                    </h2>
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white border-2 border-[#2B2B2B]/75 text-[11px] sm:text-xs font-bold whitespace-nowrap shadow-[1px_1px_0px_rgba(43,43,43,0.2)]">
                      <InkDropSvg size={12} />
                      <span>{profile.inkDrops}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white border-2 border-[#2B2B2B]/75 text-[11px] sm:text-xs font-bold whitespace-nowrap shadow-[1px_1px_0px_rgba(43,43,43,0.2)]">
                      <Star
                        size={12}
                        className="text-amber-500 fill-amber-400"
                      />
                      <span>{profile.goldStars}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-[#2B2B2B] text-[#FBE98A] border border-[#2B2B2B] text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
                      <Trophy size={10} />
                      <span>{currRank.label}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onClose();
                    }}
                    aria-label="Close Notebook Hub"
                    className="shrink-0 min-w-[40px] min-h-[40px] [@media(max-height:450px)]:min-w-[36px] [@media(max-height:450px)]:min-h-[36px] inline-flex items-center justify-center rounded-xl bg-white border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] hover:bg-red-50 active:translate-y-0.5 text-[#1E293B]">
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* 3D PERSPECTIVE PAGE-TURN STAGE */}
              <div
                className="nb-shell-perspective relative flex-1 min-h-0 w-full overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={() => {
                  swipeStartRef.current = null;
                }}>
                {/* BASE PAGE LAYER (Scrollable vertical content; keyed by tab so flip end never remounts!) */}
                <div
                  key={baseLayerTab}
                  className={`absolute inset-0 overflow-y-auto touch-auto pl-[36px] sm:pl-[46px] pr-2.5 sm:pr-4 py-2.5 sm:py-3 ${paperSurfaceClass} ${
                    flipState && flipState.dir === 'next'
                      ? 'nb-page-under-reveal'
                      : ''
                  }`}
                  style={
                    flipState
                      ? ({
                          '--nb-flip-ms': `${flipState.durationMs}ms`,
                        } as React.CSSProperties)
                      : undefined
                  }>
                  {renderPageContent(baseLayerTab, false)}
                </div>

                {/* MULTI-PAGE FLUTTER GHOST CREAM LEAF (Brief riffle effect when jumping 2+ tabs) */}
                {isFlipping && flipState && flipState.steps > 1 && (
                  <div
                    key={`ghost-${flipState.nonce}`}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 border-r border-[#C4B28E] bg-[#F7F0DC]/95 shadow-[6px_0_18px_rgba(30,20,10,0.22)] z-[32] ${
                      flipState.dir === 'next'
                        ? 'nb-flutter-ghost-next'
                        : 'nb-flutter-ghost-prev'
                    }`}
                  />
                )}

                {/* ANIMATED 3D SWINGING SHEET LAYER (Hinged at left spiral spine) */}
                {isFlipping && flipState && animSheetTab && (
                  <div
                    key={`turn-${flipState.nonce}`}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 overflow-hidden border-r-2 border-[#BFA982] shadow-[8px_0_24px_rgba(30,20,10,0.28)] pl-[36px] sm:pl-[46px] pr-2.5 sm:pr-4 py-2.5 sm:py-3 z-[35] ${paperSurfaceClass} ${
                      flipState.dir === 'next'
                        ? 'nb-page-swing-out'
                        : 'nb-page-swing-in'
                    }`}
                    style={
                      {
                        '--nb-flip-ms': `${flipState.durationMs}ms`,
                      } as React.CSSProperties
                    }>
                    {renderPageContent(animSheetTab, true)}
                    {/* Soft crease shadow sweeping across the turning leaf */}
                    <div
                      className={`pointer-events-none absolute inset-0 ${
                        flipState.dir === 'next'
                          ? 'nb-shadow-sweep-out'
                          : 'nb-shadow-sweep-in'
                      }`}
                    />
                  </div>
                )}
              </div>

              {/* BOTTOM MARGIN FOOTER: Curled Prev / Page Stamp / Curled Next */}
              <div className="relative z-30 shrink-0 pl-[34px] sm:pl-[44px] pr-2 sm:pr-3 py-1.5 [@media(max-height:450px)]:py-1 border-t-2 border-[#2B2B2B]/15 bg-[#FDF8EC]/85 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={turnPrev}
                  disabled={activeIdx <= 0}
                  aria-label="Previous notebook page"
                  className={`nb-corner-curl min-h-[44px] [@media(max-height:450px)]:min-h-[38px] min-w-[88px] sm:min-w-[104px] px-2.5 sm:px-3 rounded-lg border-2 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1 transition-all ${
                    activeIdx > 0
                      ? 'border-[#2B2B2B] text-[#1E293B] shadow-[-2px_2px_0px_#2B2B2B] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                      : 'border-[#2B2B2B]/20 text-slate-400 opacity-60 cursor-not-allowed'
                  }`}>
                  <ChevronLeft size={16} className="shrink-0" />
                  <span>Prev</span>
                </button>

                {/* Handwritten Page Number Stamp + Tiny Clickable Page Dots */}
                <div className="flex flex-col items-center justify-center leading-none gap-1">
                  <span className="font-stamp text-lg sm:text-xl font-bold text-[#475569] whitespace-nowrap">
                    Pg. {activeIdx + 1} / {PAGE_ORDER.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {PAGE_ORDER.map((tid, idx) => {
                      const isCur = idx === activeIdx;
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => turnToTab(tid)}
                          aria-label={`Jump to page ${idx + 1}: ${tid}`}
                          className={`h-2 rounded-full border border-[#2B2B2B]/50 transition-all ${
                            isCur ? 'w-5 bg-[#D85A30]' : 'w-2 bg-white hover:bg-[#FBE98A]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={turnNext}
                  disabled={activeIdx >= PAGE_ORDER.length - 1}
                  aria-label="Next notebook page"
                  className={`nb-corner-curl-next relative min-h-[44px] [@media(max-height:450px)]:min-h-[38px] min-w-[88px] sm:min-w-[104px] px-2.5 sm:px-3 rounded-lg border-2 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1 transition-all overflow-hidden ${
                    activeIdx < PAGE_ORDER.length - 1
                      ? 'border-[#2B2B2B] text-[#1E293B] shadow-[2px_2px_0px_#2B2B2B] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                      : 'border-[#2B2B2B]/20 text-slate-400 opacity-60 cursor-not-allowed'
                  }`}>
                  <span>Next</span>
                  <ChevronRight size={16} className="shrink-0" />
                  {/* Subtle curled page corner dog-ear cue */}
                  {activeIdx < PAGE_ORDER.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 w-3 h-3"
                      style={{
                        background:
                          'linear-gradient(135deg, transparent 48%, #D4C3A1 50%, #F5ECD4 100%)',
                        borderTopLeftRadius: '3px',
                      }}
                    />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* DESKTOP / WIDE (>= 768px): Protruding Right-Edge Colored Binder Index Divider Tabs */}
          <div
            role="tablist"
            aria-label="Notebook Divider Tabs"
            className="hidden md:flex flex-col justify-center gap-2 -ml-[3px] py-6 [@media(max-height:450px)]:py-3 shrink-0 z-20">
            {DIVIDER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const dot = tabHasDot(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => turnToTab(tab.id)}
                  className={`relative min-h-[54px] [@media(max-height:450px)]:min-h-[44px] w-[48px] px-1 py-2 rounded-r-xl border-2 border-l-0 font-bold text-xs flex flex-col items-center justify-center transition-all cursor-pointer ${
                    active
                      ? 'translate-x-[6px] shadow-[4px_3px_0px_rgba(20,12,4,0.34)] z-30'
                      : 'translate-x-0 opacity-90 hover:translate-x-[3px] hover:opacity-100 shadow-[2px_2px_0px_rgba(20,12,4,0.24)]'
                  }`}
                  style={{
                    backgroundColor: active ? tab.activeBg : tab.bg,
                    borderColor: tab.edgeColor,
                    color: tab.inkColor,
                  }}>
                  <span
                    className="whitespace-nowrap font-bold tracking-wide"
                    style={{
                      writingMode: 'vertical-rl',
                      textOrientation: 'mixed',
                    }}>
                    {tab.shortLabel}
                  </span>
                  {dot && (
                    <span
                      className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#EA580C] border-[1.5px] border-white shadow-sm animate-pulse"
                      aria-label="New or affordable items"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </MenuOverlay>
  );
};
