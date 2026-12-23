// tslint:disable
/* eslint-disable */
import {
  Activity,
  ArrowLeft,
  HelpCircle,
  Home,
  Menu,
  Play,
  RotateCw,
  Settings,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  buildChallengeUrl,
  clearChallengeParamFromUrl,
  createMulberry32,
  formatChallengeCode,
  generateChallengeSeed,
  parseChallengeFromSearch,
  sanitizeNickname,
} from './challenge';
import {BookOpeningIntro} from './components/BookOpeningIntro';
import {WinStampGraphic} from './components/CosmeticPreviews';
import {CpuStylePickStrip} from './components/CpuStylePickStrip';
import {DeskBackdrop} from './components/DeskBackdrop';
import {DoodleBoxCard} from './components/DoodleBoxCard';
import {FourNumberPicker} from './components/FourNumberPicker';
import {ShareCardModal} from './components/ShareCardModal';
import {
  EmoteSpeechBubble,
  EmoteTriggerButton,
  loadRivalEmotesMuted,
  pickCpuEmoteReply,
  QuickEmoteTray,
  saveRivalEmotesMuted,
} from './components/EmoteSystem';
import {
  DuelCutsceneOverlay,
  getDuelTimings,
} from './components/DuelCutsceneOverlay';
import {
  BookVisualState,
  InteractiveTextbook,
} from './components/InteractiveTextbook';
import {KillAnimationOverlay} from './components/KillAnimationOverlay';
import {
  NotebookHubModal,
  NotebookTab,
} from './components/NotebookHubModal';
import {OnlineDuelHost} from './components/OnlineDuelHost';
import {OnlineLobbyView} from './components/OnlineLobbyModal';
import {StylePickerModal} from './components/StylePickerModal';
import {parseRoomHashFromUrl} from './net';
import {AdminWallPage} from './wall/admin/AdminWallPage';
import {recordFinishedDuel, VerifiedMatchRecord} from './wall/api';
import {LastBenchWall} from './wall/ui/LastBenchWall';
import {PinCardModal} from './wall/ui/PinCardModal';
import {PrivacyStub} from './wall/ui/PrivacyStub';
import {
  ASSETS_MANIFEST,
  BACKGROUND_MUSIC_URL,
  CPU_STYLE_PICK_TIMING,
  EMOTE_TIMING,
  getConfig,
  INK_PALETTE,
  PART_STYLE_CATALOG,
  STAGE_NAMES,
  STORAGE_KEYS,
} from './constants';
import {
  applyCpuStylePicks,
  applyHumanStylePick,
  applyRolledDigit,
  buildCpuSweepSequence,
  chooseCpuShotTarget,
  createCompetitors,
  createEmptyPartStyles,
  loadRules,
  loadSetup,
  loadStats,
  randomPartVariant,
  rollTextbookPage,
  saveRules,
  saveSetup,
  saveStats,
} from './gameLogic';
import {
  buyCosmetic,
  buyEmote,
  claimDailyShareReward,
  clearUnseenBadge,
  COSMETIC_CATALOG,
  equipCosmetic,
  equipEmoteInSlot,
  getRankForScore,
  getRankProgressPct,
  getSpecialInkDef,
  getUnlockedHeadVariants,
  isCosmeticUnlocked,
  loadAndCheckDailyLogin,
  recordMatchEnd,
} from './profile';
import {createTouchState, useTouchMode} from './TouchControls';
import {
  ActiveEmoteBubble,
  BoxKillFx,
  BoxRectSnapshot,
  BulletVfx,
  ChallengePayload,
  Competitor,
  CpuStyleShowcaseState,
  Difficulty,
  DuelCutsceneState,
  EmoteId,
  EraserVfx,
  EraserWipeMode,
  HeadVariant,
  HouseRules,
  KillAnimState,
  MatchRewardReport,
  MatchScoreCardData,
  MatchSetup,
  PageShotProfile,
  ParticleVfx,
  PartVariant,
  PendingCpuStylePick,
  PendingStylePick,
  PlayerStats,
  RollLogEntry,
  ScoreCardFighterSnapshot,
  SoundPackId,
  StreakLoginResult,
  TurnPhase,
} from './types';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  createFixedStepper,
  drawAsset,
  gameAudio,
  GameState,
  MenuOverlay,
  prepareCanvas,
  useAssets,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

const PAGE_SHOT_FAQ: ReadonlyArray<{question: string; answer: string}> = [
  {
    question: 'What is Page Shot?',
    answer:
      'Page Shot (also known as Notebook Showdown) is a free, single-player hand-sketched notebook paper duel game where you flip random textbook pages to draw four stick-figure defenders stroke by stroke, load ink bullets, and erase CPU rival doodles first to 3 knockouts.',
  },
  {
    question: 'How do you play Page Shot?',
    answer:
      "Pick 4 unique digits (0-9), then flip the interactive hardcover textbook on your turn to roll a random page (10-999). When the page's last digit matches one of your boxes, sketch the next part in order—Head, Body, Legs, Hands, Weapon, and Bullet—choosing from 4 hand-sketched styles for stages 1-5. Once a box reaches stage 6 (Bullet), aim and fire at a rival box to trigger a comic-panel duel cutscene and score +1 knockout.",
  },
  {
    question: 'Is Page Shot free and does it work on mobile?',
    answer:
      'Yes. Page Shot is completely free to play with no real money, ads, or wagering, and it runs directly in desktop and mobile web browsers in both portrait and landscape orientations. All controls use 44px minimum tap targets alongside desktop keyboard shortcuts.',
  },
  {
    question: 'What weapons are in Page Shot?',
    answer:
      'Stage 5 lets you choose from 4 hand-sketched weapons for every fighter: Pistol (Quick-Draw Showdown), Katana (Blade Clash & Dash), AK-47 (Push & Burst Duel), and Gatling Gun (Spin-Up Overpower). Each weapon triggers its own animated comic-panel duel cutscene and eraser wipe.',
  },
  {
    question: 'How does reloading work after shooting?',
    answer:
      'After a stage-6 fighter fires, it drops back to stage 5 while keeping its chosen weapon and increments its shot counter. Reloading the next ink bullet requires matching hits equal to shots fired plus one, tracked visually with reload pips on the box.',
  },
  {
    question: 'Can you customize your stick-figure fighters and notebook?',
    answer:
      'Yes. Every fighter mixes 4 starter styles per part (Head, Body, Legs, Hands, and Weapon), plus 4 unlockable bonus Heads (Cat, Robot, Ninja, and Ghost). In the spiral-bound Notebook Hub, you can also equip 16 collectible sticker emotes in a 6-slot match deck, 3 special metallic/rainbow inks, 5 pen styles, 4 desk themes, 4 notebook paper styles, 3 win stamps, and 3 sketch sound packs.',
  },
  {
    question: 'Do Ink Drops, Gold Stars, or Shop items change duel odds?',
    answer:
      'No. Ink Drops, Gold Stars, Daily Homework, Weekly Projects, Achievements, Ranks (Cadet to Headmaster), and Stationery Shop items are 100% free and purely cosmetic. They never affect page-flip randomness, damage, or duel odds.',
  },
];

const NOTEBOOK_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Patrick+Hand&display=swap');

.font-notebook {
  font-family: 'Patrick Hand', 'Comic Sans MS', cursive, sans-serif;
}
.font-stamp {
  font-family: 'Caveat', 'Patrick Hand', cursive, sans-serif;
}

details > summary::-webkit-details-marker {
  display: none;
}

.notebook-paper {
  background-color: #FDF8EC;
  background-image:
    linear-gradient(90deg, transparent 0, transparent 38px, #F2A0A0 38px, #F2A0A0 40px, transparent 40px),
    repeating-linear-gradient(to bottom, transparent 0px, transparent 23px, rgba(207, 224, 242, 0.85) 23px, rgba(207, 224, 242, 0.85) 24px);
}

.notebook-paper-graph {
  background-color: #FAF9F0;
  background-image:
    linear-gradient(90deg, transparent 0, transparent 38px, #F2A0A0 38px, #F2A0A0 40px, transparent 40px),
    repeating-linear-gradient(to right, rgba(147, 197, 253, 0.36) 0px, rgba(147, 197, 253, 0.36) 1px, transparent 1px, transparent 20px),
    repeating-linear-gradient(to bottom, rgba(147, 197, 253, 0.36) 0px, rgba(147, 197, 253, 0.36) 1px, transparent 1px, transparent 20px);
}

.notebook-paper-dotted {
  background-color: #FDFBF4;
  background-image:
    linear-gradient(90deg, transparent 0, transparent 38px, #F2A0A0 38px, #F2A0A0 40px, transparent 40px),
    radial-gradient(rgba(100, 116, 139, 0.34) 1.25px, transparent 1.25px);
  background-size: 100% 100%, 20px 20px;
}

.notebook-paper-blank {
  background-color: #FCF7E8;
  background-image:
    linear-gradient(90deg, transparent 0, transparent 38px, #F2A0A0 38px, #F2A0A0 40px, transparent 40px),
    radial-gradient(rgba(160, 130, 90, 0.08) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
}

@media (max-width: 639px) {
  .pageshot-setup-sheet.notebook-paper {
    background-image:
      linear-gradient(90deg, transparent 0, transparent 10px, #F2A0A0 10px, #F2A0A0 12px, transparent 12px),
      repeating-linear-gradient(to bottom, transparent 0px, transparent 23px, rgba(207, 224, 242, 0.85) 23px, rgba(207, 224, 242, 0.85) 24px);
  }
  .pageshot-setup-sheet.notebook-paper-graph {
    background-image:
      linear-gradient(90deg, transparent 0, transparent 10px, #F2A0A0 10px, #F2A0A0 12px, transparent 12px),
      repeating-linear-gradient(to right, rgba(147, 197, 253, 0.36) 0px, rgba(147, 197, 253, 0.36) 1px, transparent 1px, transparent 20px),
      repeating-linear-gradient(to bottom, rgba(147, 197, 253, 0.36) 0px, rgba(147, 197, 253, 0.36) 1px, transparent 1px, transparent 20px);
  }
  .pageshot-setup-sheet.notebook-paper-dotted {
    background-image:
      linear-gradient(90deg, transparent 0, transparent 10px, #F2A0A0 10px, #F2A0A0 12px, transparent 12px),
      radial-gradient(rgba(100, 116, 139, 0.34) 1.25px, transparent 1.25px);
    background-size: 100% 100%, 20px 20px;
  }
  .pageshot-setup-sheet.notebook-paper-blank {
    background-image:
      linear-gradient(90deg, transparent 0, transparent 10px, #F2A0A0 10px, #F2A0A0 12px, transparent 12px),
      radial-gradient(rgba(160, 130, 90, 0.08) 1px, transparent 1px);
    background-size: 100% 100%, 16px 16px;
  }
}

.pageshot-playfield-main {
  padding-top: max(8px, env(safe-area-inset-top, 0px));
  padding-bottom: max(8px, env(safe-area-inset-bottom, 0px));
  padding-left: max(12px, env(safe-area-inset-left, 0px));
  padding-right: max(12px, env(safe-area-inset-right, 0px));
}

@media (min-width: 769px) {
  .pageshot-playfield-main {
    padding-top: max(14px, env(safe-area-inset-top, 0px));
    padding-bottom: max(14px, env(safe-area-inset-bottom, 0px));
    padding-left: max(32px, env(safe-area-inset-left, 0px));
    padding-right: max(32px, env(safe-area-inset-right, 0px));
  }
}

@media (max-height: 450px) {
  .pageshot-playfield-main {
    padding-top: max(4px, env(safe-area-inset-top, 0px));
    padding-bottom: max(4px, env(safe-area-inset-bottom, 0px));
    padding-left: max(12px, env(safe-area-inset-left, 0px));
    padding-right: max(12px, env(safe-area-inset-right, 0px));
  }
}

.pageshot-notebook-sheet {
  border: 3px solid #5F7480;
  border-radius: 6px;
  box-shadow: 6px 9px 0 rgba(120, 70, 20, 0.22), 0 14px 26px rgba(60, 35, 10, 0.22);
}

@keyframes pageshotDrawStroke {
  0% {
    stroke-dashoffset: 100;
    opacity: 0.4;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

.pageshot-draw-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 0;
  animation: pageshotDrawStroke 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.pageshot-draw-scribble path {
  stroke-dasharray: 100;
  stroke-dashoffset: 0;
  animation: pageshotDrawStroke 0.24s ease-out forwards;
}

@keyframes pageshotArmedPulse {
  0%, 100% {
    box-shadow: 0 0 0 2px rgba(216, 90, 48, 0.28);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(216, 90, 48, 0.52);
  }
}

.pageshot-armed-pulse {
  animation: pageshotArmedPulse 1.35s ease-in-out infinite;
}

/* ==================== SILKY 3D BOOK OPEN & CLOSE CHOREOGRAPHY ==================== */

@keyframes pageshotReadyHalo {
  0%, 100% {
    opacity: 0.42;
    transform: scale(0.96);
  }
  50% {
    opacity: 0.85;
    transform: scale(1.05);
  }
}

.pageshot-ready-halo {
  animation: pageshotReadyHalo 2.1s ease-in-out infinite;
}

/* 1. Book Carriage: glides cleanly between centered closed (-25.2%) and spine-aligned open (0%) */
.pageshot-book-carriage-closed {
  transform: translate3d(-25.2%, 0px, 0px) scale(1);
}

.pageshot-book-carriage-open {
  transform: translate3d(0%, 0px, 0px) scale(1);
}

@keyframes pageshotBookCarriageOpen {
  0% {
    transform: translate3d(-25.2%, 0px, 0px) scale(1);
  }
  38% {
    transform: translate3d(-10.5%, -4.5px, 0px) scale(1.018);
  }
  100% {
    transform: translate3d(0%, 0px, 0px) scale(1);
  }
}

.pageshot-book-carriage-opening {
  animation: pageshotBookCarriageOpen 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotBookCarriageClose {
  0% {
    transform: translate3d(0%, 0px, 0px) scale(1);
  }
  44% {
    transform: translate3d(-12.5%, -3.5px, 0px) scale(1.015);
  }
  100% {
    transform: translate3d(-25.2%, 0px, 0px) scale(1);
  }
}

.pageshot-book-carriage-closing {
  animation: pageshotBookCarriageClose 0.36s cubic-bezier(0.4, 0, 0.2, 1) 0.12s both;
}

/* 2. Dynamic Desk Drop Shadow (GPU-composited scale + opacity only) */
.pageshot-book-shadow-closed {
  transform: translate3d(0px, 0px, 0px) scaleX(0.56) scaleY(0.92);
  opacity: 0.78;
}

.pageshot-book-shadow-open {
  transform: translate3d(0px, 0px, 0px) scaleX(1) scaleY(1);
  opacity: 0.86;
}

@keyframes pageshotBookShadowOpen {
  0% {
    transform: translate3d(0px, 0px, 0px) scaleX(0.56) scaleY(0.92);
    opacity: 0.78;
  }
  42% {
    transform: translate3d(0px, 2px, 0px) scaleX(0.84) scaleY(1.06);
    opacity: 0.56;
  }
  100% {
    transform: translate3d(0px, 0px, 0px) scaleX(1) scaleY(1);
    opacity: 0.86;
  }
}

.pageshot-book-shadow-opening {
  animation: pageshotBookShadowOpen 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotBookShadowClose {
  0% {
    transform: translate3d(0px, 0px, 0px) scaleX(1) scaleY(1);
    opacity: 0.86;
  }
  48% {
    transform: translate3d(0px, 2px, 0px) scaleX(0.8) scaleY(1.05);
    opacity: 0.58;
  }
  100% {
    transform: translate3d(0px, 0px, 0px) scaleX(0.56) scaleY(0.92);
    opacity: 0.78;
  }
}

.pageshot-book-shadow-closing {
  animation: pageshotBookShadowClose 0.36s cubic-bezier(0.4, 0, 0.2, 1) 0.12s both;
}

/* 3. Split Open Spread Halves (zero premature flash on left side before cover crosses -90deg) */
.pageshot-spread-hidden {
  opacity: 0;
}

.pageshot-spread-visible {
  opacity: 1;
}

@keyframes pageshotSpreadRightOpen {
  0% { opacity: 0; }
  18% { opacity: 1; }
  100% { opacity: 1; }
}

.pageshot-spread-right-opening {
  animation: pageshotSpreadRightOpen 0.43s linear forwards;
}

@keyframes pageshotSpreadLeftOpen {
  0% { opacity: 0; }
  45% { opacity: 0; }
  72% { opacity: 1; }
  100% { opacity: 1; }
}

.pageshot-spread-left-opening {
  animation: pageshotSpreadLeftOpen 0.43s linear forwards;
}

@keyframes pageshotSpreadRightClose {
  0% { opacity: 1; }
  84% { opacity: 1; }
  100% { opacity: 0; }
}

.pageshot-spread-right-closing {
  animation: pageshotSpreadRightClose 0.34s linear 0.14s both;
}

@keyframes pageshotSpreadLeftClose {
  0% { opacity: 1; }
  30% { opacity: 1; }
  54% { opacity: 0; }
  100% { opacity: 0; }
}

.pageshot-spread-left-closing {
  animation: pageshotSpreadLeftClose 0.34s linear 0.14s both;
}

/* 4. Dynamic Spine Crease Shadow */
.pageshot-spine-shadow-closed {
  opacity: 0;
}

.pageshot-spine-shadow-open {
  opacity: 0.55;
}

@keyframes pageshotSpineShadowOpen {
  0% { opacity: 0; }
  48% { opacity: 0.95; }
  100% { opacity: 0.55; }
}

.pageshot-spine-shadow-opening {
  animation: pageshotSpineShadowOpen 0.56s ease-out forwards;
}

@keyframes pageshotSpineShadowClose {
  0% { opacity: 0.55; }
  45% { opacity: 0.9; }
  100% { opacity: 0; }
}

.pageshot-spine-shadow-closing {
  animation: pageshotSpineShadowClose 0.36s ease-in 0.12s both;
}

/* 5. Persistent 3D Hinged Navy Hardcover (rotates cleanly 0deg <-> -180deg around left spine) */
.pageshot-cover-closed {
  transform: rotateY(0deg) translateZ(2px);
  opacity: 1;
}

.pageshot-cover-open-rest {
  transform: rotateY(-180deg) translateZ(2px);
  opacity: 0;
}

@keyframes pageshotCoverOpen {
  0% {
    transform: rotateY(0deg) translateZ(2px);
    opacity: 1;
  }
  78% {
    transform: rotateY(-164deg) translateZ(2px);
    opacity: 1;
  }
  92% {
    transform: rotateY(-177deg) translateZ(2px);
    opacity: 0.52;
  }
  100% {
    transform: rotateY(-180deg) translateZ(2px);
    opacity: 0;
  }
}

.pageshot-cover-opening {
  animation: pageshotCoverOpen 0.43s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotCoverClose {
  0% {
    transform: rotateY(-180deg) translateZ(2px);
    opacity: 0;
  }
  12% {
    transform: rotateY(-165deg) translateZ(2px);
    opacity: 0.94;
  }
  56% {
    transform: rotateY(-82deg) translateZ(2px);
    opacity: 1;
  }
  100% {
    transform: rotateY(0deg) translateZ(2px);
    opacity: 1;
  }
}

.pageshot-cover-closing {
  animation: pageshotCoverClose 0.34s cubic-bezier(0.4, 0, 0.2, 1) 0.14s both;
}

/* 6. Staggered Opening & Trailing Closing Cream Paper Leaves with Fold Shading */
@keyframes pageshotLeafOpen {
  0% {
    transform: rotateY(0deg) translateZ(1px);
    opacity: 0;
  }
  10% {
    transform: rotateY(-12deg) translateZ(1px);
    opacity: 0.98;
  }
  50% {
    transform: rotateY(-90deg) translateZ(1px);
    opacity: 1;
  }
  90% {
    transform: rotateY(-168deg) translateZ(1px);
    opacity: 0.96;
  }
  100% {
    transform: rotateY(-180deg) translateZ(1px);
    opacity: 0;
  }
}

.pageshot-leaf-open {
  animation: pageshotLeafOpen 0.31s cubic-bezier(0.38, 0.04, 0.22, 1) both;
}

@keyframes pageshotLeafShadeOpenFront {
  0% { background: rgba(30, 20, 10, 0); }
  50% { background: rgba(30, 20, 10, 0.18); }
  100% { background: rgba(30, 20, 10, 0.24); }
}

.pageshot-leaf-shade-open-front {
  animation: pageshotLeafShadeOpenFront 0.31s linear both;
}

@keyframes pageshotLeafShadeOpenBack {
  0% { background: rgba(30, 20, 10, 0.22); }
  50% { background: rgba(30, 20, 10, 0.14); }
  100% { background: rgba(30, 20, 10, 0); }
}

.pageshot-leaf-shade-open-back {
  animation: pageshotLeafShadeOpenBack 0.31s linear both;
}

@keyframes pageshotLeafClose {
  0% {
    transform: rotateY(-180deg) translateZ(1px);
    opacity: 0;
  }
  12% {
    transform: rotateY(-166deg) translateZ(1px);
    opacity: 0.96;
  }
  50% {
    transform: rotateY(-90deg) translateZ(1px);
    opacity: 1;
  }
  88% {
    transform: rotateY(-14deg) translateZ(1px);
    opacity: 0.94;
  }
  100% {
    transform: rotateY(0deg) translateZ(1px);
    opacity: 0;
  }
}

.pageshot-leaf-close {
  animation: pageshotLeafClose 0.26s cubic-bezier(0.4, 0, 0.2, 1) 0.09s both;
}

@keyframes pageshotLeafShadeCloseBack {
  0% { background: rgba(30, 20, 10, 0); }
  50% { background: rgba(30, 20, 10, 0.16); }
  100% { background: rgba(30, 20, 10, 0.22); }
}

.pageshot-leaf-shade-close-back {
  animation: pageshotLeafShadeCloseBack 0.26s linear 0.09s both;
}

@keyframes pageshotLeafShadeCloseFront {
  0% { background: rgba(30, 20, 10, 0.22); }
  50% { background: rgba(30, 20, 10, 0.14); }
  100% { background: rgba(30, 20, 10, 0); }
}

.pageshot-leaf-shade-close-front {
  animation: pageshotLeafShadeCloseFront 0.26s linear 0.09s both;
}

/* 7. Open Page Content Reveal & Smooth Closing Fade-Out */
@keyframes pageshotLeftPageIn {
  0% {
    opacity: 0;
    transform: translate3d(-3px, 0px, 0px);
  }
  100% {
    opacity: 1;
    transform: translate3d(0px, 0px, 0px);
  }
}

.pageshot-left-page-in {
  animation: pageshotLeftPageIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotPageNumSettle {
  0% {
    opacity: 0;
    transform: translate3d(0px, 3px, 0px) scale(0.94);
  }
  100% {
    opacity: 1;
    transform: translate3d(0px, 0px, 0px) scale(1);
  }
}

.pageshot-page-num-settle {
  animation: pageshotPageNumSettle 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotOverlayFadeOut {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(0.96);
  }
}

.pageshot-overlay-fade-out {
  animation: pageshotOverlayFadeOut 0.14s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes pageshotInkCircleDraw {
  0% {
    stroke-dashoffset: 220;
    opacity: 0.2;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

.pageshot-ink-circle-draw {
  stroke-dasharray: 220;
  stroke-dashoffset: 220;
  animation: pageshotInkCircleDraw 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.08s forwards;
}

@keyframes pageshotStickyPop {
  0% { transform: scale(0.86) rotate(-5deg); }
  60% { transform: scale(1.08) rotate(2deg); }
  100% { transform: scale(1) rotate(-1.5deg); }
}

.pageshot-sticky-pop {
  animation: pageshotStickyPop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pageshotPageShake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20% { transform: translate3d(-5px, 3px, 0); }
  40% { transform: translate3d(5px, -3px, 0); }
  60% { transform: translate3d(-4px, -2px, 0); }
  80% { transform: translate3d(3px, 2px, 0); }
}

.pageshot-page-shake {
  animation: pageshotPageShake 0.24s ease-in-out;
}

@keyframes pageshotStampSlam {
  0% { transform: scale(2.1) rotate(-22deg); opacity: 0; }
  65% { transform: scale(0.92) rotate(5deg); opacity: 1; }
  100% { transform: scale(1) rotate(-6deg); opacity: 1; }
}

.pageshot-stamp-slam {
  animation: pageshotStampSlam 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* ==================== NOTEBOOK STICKER-EMOTE ANIMATIONS ==================== */

@keyframes pageshotTrayPop {
  0% {
    opacity: 0;
    transform: translate3d(0, 10px, 0) scale(0.88);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

.pageshot-tray-pop {
  animation: pageshotTrayPop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes pageshotBubbleLifecycle {
  0% {
    opacity: 0;
    transform: translate3d(0, 12px, 0) scale(0.52) rotate(-4deg);
  }
  11% {
    opacity: 1;
    transform: translate3d(0, -3px, 0) scale(1.07) rotate(1.5deg);
  }
  17% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
  84% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate3d(0, -12px, 0) scale(0.86) rotate(-1.5deg);
  }
}

.pageshot-bubble-lifecycle {
  animation-name: pageshotBubbleLifecycle;
  animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
  animation-fill-mode: forwards;
}

@keyframes pageshotBubbleAgitated {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  15% { transform: translate3d(-4px, -1px, 0) rotate(-3deg); }
  30% { transform: translate3d(4px, 1px, 0) rotate(3deg); }
  45% { transform: translate3d(-3px, 1px, 0) rotate(-2.5deg); }
  60% { transform: translate3d(3px, -1px, 0) rotate(2.5deg); }
  75% { transform: translate3d(-2px, 0, 0) rotate(-1.5deg); }
}

.pageshot-bubble-agitated {
  animation: pageshotBubbleAgitated 0.42s ease-in-out 3;
}

@keyframes pageshotEmoteBounce {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-2.5deg) scale(1); }
  50% { transform: translate3d(0, -3.5px, 0) rotate(3deg) scale(1.04); }
}

.pageshot-emote-bounce {
  animation: pageshotEmoteBounce 0.44s ease-in-out infinite;
}

@keyframes pageshotEmoteTilt {
  0%, 100% { transform: rotate(-4deg); }
  50% { transform: rotate(5deg); }
}

.pageshot-emote-tilt {
  animation: pageshotEmoteTilt 1.15s ease-in-out infinite;
}

@keyframes pageshotEmoteSway {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
  50% { transform: translate3d(1.5px, -1px, 0) rotate(2deg); }
}

.pageshot-emote-sway {
  animation: pageshotEmoteSway 1.25s ease-in-out infinite;
}

@keyframes pageshotEmoteTremble {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25% { transform: translate3d(-1.4px, 0.8px, 0); }
  50% { transform: translate3d(1.4px, -0.8px, 0); }
  75% { transform: translate3d(-1px, -0.6px, 0); }
}

.pageshot-emote-tremble {
  animation: pageshotEmoteTremble 0.28s linear infinite;
}

@keyframes pageshotEmoteShake {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  25% { transform: translate3d(-2.2px, -1px, 0) rotate(-3.2deg); }
  50% { transform: translate3d(2.2px, 1px, 0) rotate(3.2deg); }
  75% { transform: translate3d(-1.6px, 0.5px, 0) rotate(-1.8deg); }
}

.pageshot-emote-shake {
  animation: pageshotEmoteShake 0.28s ease-in-out infinite;
}

@keyframes pageshotEmotePop {
  0%, 100% { transform: scale(1) rotate(-2deg); }
  50% { transform: scale(1.07) rotate(2.5deg); }
}

.pageshot-emote-pop {
  animation: pageshotEmotePop 0.72s ease-in-out infinite;
}

@keyframes pageshotTearFlyLeft {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
  50% { transform: translate3d(-2.8px, 2.2px, 0) scale(1.1); opacity: 0.82; }
}

.pageshot-tear-fly-left {
  transform-box: fill-box;
  transform-origin: right center;
  animation: pageshotTearFlyLeft 0.48s ease-in-out infinite;
}

@keyframes pageshotTearFlyRight {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
  50% { transform: translate3d(2.8px, 2.2px, 0) scale(1.1); opacity: 0.82; }
}

.pageshot-tear-fly-right {
  transform-box: fill-box;
  transform-origin: left center;
  animation: pageshotTearFlyRight 0.48s ease-in-out infinite;
}

@keyframes pageshotSparkleTwinkle {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
  50% { transform: scale(0.65) rotate(18deg); opacity: 0.55; }
}

.pageshot-sparkle-twinkle {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSparkleTwinkle 0.82s ease-in-out infinite;
}

.pageshot-sparkle-twinkle-delay {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSparkleTwinkle 0.82s ease-in-out 0.38s infinite;
}

@keyframes pageshotShushFinger {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -1.8px, 0); }
}

.pageshot-shush-finger {
  animation: pageshotShushFinger 0.92s ease-in-out infinite;
}

@keyframes pageshotHushRipple {
  0%, 100% { transform: scale(0.92); opacity: 0.45; }
  50% { transform: scale(1.12); opacity: 1; }
}

.pageshot-hush-ripple {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotHushRipple 1.1s ease-in-out infinite;
}

.pageshot-hush-ripple-delay {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotHushRipple 1.1s ease-in-out 0.35s infinite;
}

@keyframes pageshotWaterfall {
  0%, 100% { transform: translate3d(0, 0, 0) scaleY(1); opacity: 0.95; }
  50% { transform: translate3d(0, 1.8px, 0) scaleY(1.06); opacity: 0.82; }
}

.pageshot-waterfall {
  transform-box: fill-box;
  transform-origin: top center;
  animation: pageshotWaterfall 0.4s ease-in-out infinite;
}

@keyframes pageshotSplashDrop {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.85); opacity: 0.45; }
  45% { transform: translate3d(0, -3px, 0) scale(1.15); opacity: 1; }
  85% { transform: translate3d(0, 1.5px, 0) scale(0.9); opacity: 0.75; }
}

.pageshot-splash-drop {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSplashDrop 0.62s ease-out infinite;
}

.pageshot-splash-drop-delay {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSplashDrop 0.62s ease-out 0.28s infinite;
}

@keyframes pageshotVeinPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.22); }
}

.pageshot-vein-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotVeinPulse 0.45s ease-in-out infinite;
}

@keyframes pageshotSteamPuff {
  0% { transform: translate3d(0, 1.5px, 0) scale(0.84); opacity: 0.55; }
  50% { transform: translate3d(0, -2.5px, 0) scale(1.1); opacity: 1; }
  100% { transform: translate3d(0, -4.5px, 0) scale(0.95); opacity: 0.4; }
}

.pageshot-steam-puff {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSteamPuff 0.7s ease-out infinite;
}

.pageshot-steam-puff-delay {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSteamPuff 0.7s ease-out 0.32s infinite;
}

/* ==================== 10 NEW COLLECTIBLE STICKER MICRO-ANIMATIONS ==================== */

@keyframes pageshotEmoteYawn {
  0%, 100% { transform: scaleY(1) translate3d(0, 0, 0); }
  50% { transform: scaleY(1.04) scaleX(0.97) translate3d(0, 1.2px, 0); }
}
.pageshot-emote-yawn { animation: pageshotEmoteYawn 1.9s ease-in-out infinite; }

@keyframes pageshotZzzFloat {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.72; }
  50% { transform: translate3d(2.5px, -3.5px, 0); opacity: 1; }
}
.pageshot-zzz-float { animation: pageshotZzzFloat 1.5s ease-in-out infinite; }

@keyframes pageshotEmoteOops {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(2.5deg) translate3d(0, -1px, 0); }
}
.pageshot-emote-oops { animation: pageshotEmoteOops 0.95s ease-in-out infinite; }

@keyframes pageshotSweatDrop {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(0, 2px, 0) scale(1.1); }
}
.pageshot-sweat-drop {
  transform-box: fill-box;
  transform-origin: center top;
  animation: pageshotSweatDrop 0.88s ease-in-out infinite;
}

@keyframes pageshotEmoteClap {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -1.6px, 0); }
}
.pageshot-emote-clap { animation: pageshotEmoteClap 0.9s ease-in-out infinite; }

@keyframes pageshotClapLeft {
  0%, 100% { transform: rotate(0deg) translateX(0px); }
  45% { transform: rotate(10deg) translateX(2.4px); }
}
.pageshot-clap-left {
  transform-box: fill-box;
  transform-origin: left bottom;
  animation: pageshotClapLeft 0.65s ease-in-out infinite;
}

@keyframes pageshotClapRight {
  0%, 100% { transform: rotate(0deg) translateX(0px); }
  45% { transform: rotate(-10deg) translateX(-2.4px); }
}
.pageshot-clap-right {
  transform-box: fill-box;
  transform-origin: right bottom;
  animation: pageshotClapRight 0.65s ease-in-out infinite;
}

@keyframes pageshotEmoteSweat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.03) translate3d(0, 1px, 0); }
}
.pageshot-emote-sweat { animation: pageshotEmoteSweat 1.1s ease-in-out infinite; }

@keyframes pageshotEmoteWave {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(3deg); }
}
.pageshot-emote-wave { animation: pageshotEmoteWave 1.05s ease-in-out infinite; }

@keyframes pageshotWaveHand {
  0%, 100% { transform: rotate(-10deg); }
  50% { transform: rotate(16deg); }
}
.pageshot-wave-hand { animation: pageshotWaveHand 0.56s ease-in-out infinite; }

@keyframes pageshotEmoteShrug {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
  50% { transform: translate3d(0, -2.5px, 0) rotate(3deg); }
}
.pageshot-emote-shrug { animation: pageshotEmoteShrug 0.95s ease-in-out infinite; }

@keyframes pageshotShrugPalms {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}
.pageshot-shrug-palms { animation: pageshotShrugPalms 0.95s ease-in-out infinite; }

@keyframes pageshotEmoteHonk {
  0%, 100% { transform: rotate(-3deg) scale(1); }
  50% { transform: rotate(4deg) scale(1.05); }
}
.pageshot-emote-honk { animation: pageshotEmoteHonk 0.58s ease-in-out infinite; }

@keyframes pageshotHonkNose {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.24); }
}
.pageshot-honk-nose { animation: pageshotHonkNose 0.58s ease-in-out infinite; }

@keyframes pageshotEmoteViolin {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(2.5deg); }
}
.pageshot-emote-violin { animation: pageshotEmoteViolin 0.72s ease-in-out infinite; }

@keyframes pageshotViolinSaw {
  0%, 100% { transform: translate3d(-1.5px, 0.8px, 0) rotate(-3deg); }
  50% { transform: translate3d(1.8px, -1px, 0) rotate(3deg); }
}
.pageshot-violin-saw { animation: pageshotViolinSaw 0.48s ease-in-out infinite; }

@keyframes pageshotEmoteCool {
  0%, 100% { transform: rotate(-3deg) scale(1); }
  50% { transform: rotate(3.5deg) scale(1.05); }
}
.pageshot-emote-cool { animation: pageshotEmoteCool 0.85s ease-in-out infinite; }

@keyframes pageshotEmoteRoyal {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(0, -3px, 0) scale(1.06); }
}
.pageshot-emote-royal { animation: pageshotEmoteRoyal 0.76s ease-in-out infinite; }

/* ==================== 4 WEAPON-SPECIFIC KILL ANIMATIONS ==================== */

@keyframes pageshotFxRecoilKick {
  0% { transform: translate3d(0, 0, 0); }
  28% { transform: translate3d(var(--ps-rx, -6px), var(--ps-ry, 5px), 0) scale(0.97); }
  100% { transform: translate3d(0, 0, 0) scale(1); }
}
.pageshot-fx-recoil-kick {
  animation: pageshotFxRecoilKick 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotFxKatanaLean {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); }
  55% { transform: translate3d(var(--ps-rx, 6px), var(--ps-ry, -5px), 0) rotate(2deg); }
  100% { transform: translate3d(0, 0, 0) rotate(0deg); }
}
.pageshot-fx-katana-lean {
  animation: pageshotFxKatanaLean 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotFxAkBrace {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20% { transform: translate3d(calc(var(--ps-rx, -4px) * 0.8), calc(var(--ps-ry, 3px) * 0.8), 0); }
  45% { transform: translate3d(calc(var(--ps-rx, -4px) * -0.35), calc(var(--ps-ry, 3px) * -0.35), 0); }
  70% { transform: translate3d(calc(var(--ps-rx, -4px) * 0.75), calc(var(--ps-ry, 3px) * 0.75), 0); }
}
.pageshot-fx-ak-brace {
  animation: pageshotFxAkBrace 0.14s linear infinite;
}

@keyframes pageshotFxGatlingJitter {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25% { transform: translate3d(-2px, 1.5px, 0); }
  50% { transform: translate3d(2px, -1.5px, 0); }
  75% { transform: translate3d(-1.5px, -1.5px, 0); }
}
.pageshot-fx-gatling-jitter {
  animation: pageshotFxGatlingJitter 0.085s linear infinite;
}

@keyframes pageshotFxHitRattle {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  20% { transform: translate3d(-4px, 2px, 0) rotate(-1.6deg); }
  45% { transform: translate3d(4px, -2px, 0) rotate(1.6deg); }
  70% { transform: translate3d(-3px, -1px, 0) rotate(-1deg); }
  88% { transform: translate3d(2px, 1px, 0) rotate(0.8deg); }
}
.pageshot-fx-hit-rattle {
  animation: pageshotFxHitRattle 0.14s ease-in-out infinite;
}

@keyframes pageshotPageBumpA {
  0%, 100% { transform: translate3d(0, 0, 0); }
  35% { transform: translate3d(-2.5px, 2px, 0); }
  70% { transform: translate3d(2px, -1.5px, 0); }
}
@keyframes pageshotPageBumpB {
  0%, 100% { transform: translate3d(0, 0, 0); }
  35% { transform: translate3d(2.5px, -1.8px, 0); }
  70% { transform: translate3d(-2px, 1.8px, 0); }
}
.pageshot-page-bump-a {
  animation: pageshotPageBumpA 0.1s ease-out;
}
.pageshot-page-bump-b {
  animation: pageshotPageBumpB 0.1s ease-out;
}

@keyframes pageshotMuzzlePop {
  0% { transform: scale(0.35); opacity: 0.4; }
  45% { transform: scale(1.22); opacity: 1; }
  100% { transform: scale(0.88); opacity: 0.85; }
}
.pageshot-muzzle-pop {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotMuzzlePop 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotXStrokeDraw {
  0% { stroke-dashoffset: 100; opacity: 0.5; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-x-stroke-1 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotXStrokeDraw 0.14s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.pageshot-x-stroke-2 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotXStrokeDraw 0.14s cubic-bezier(0.22, 1, 0.36, 1) 0.11s forwards;
}

@keyframes pageshotBladeGlint {
  0% { stroke-dashoffset: 100; opacity: 0.2; }
  55% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: 0.85; }
}
.pageshot-blade-glint {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotBladeGlint 0.22s ease-out forwards;
}

@keyframes pageshotSlashTrail {
  0% { stroke-dashoffset: 100; opacity: 0.9; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-slash-trail {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotSlashTrail 0.22s cubic-bezier(0.2, 0.9, 0.2, 1) forwards;
}

@keyframes pageshotSlashCut {
  0% { stroke-dashoffset: 100; opacity: 0.3; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-slash-cut {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotSlashCut 0.12s ease-out forwards;
}

@keyframes pageshotFadeOut {
  0% { opacity: 0.8; }
  100% { opacity: 0; }
}
.pageshot-fade-out {
  animation: pageshotFadeOut 0.24s ease-out forwards;
}

/* Katana top paper half: holds for a dramatic beat, then tilts & slides off like snipped paper */
@keyframes pageshotPaperSlideOff {
  0%, 34% {
    transform: translate3d(0px, 0px, 0px) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translate3d(18px, -11px, 0px) rotate(12deg);
    opacity: 0.92;
  }
}
.pageshot-paper-slide-off {
  animation: pageshotPaperSlideOff 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotWipeClear {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(0.92); }
}
.pageshot-wipe-clear {
  animation: pageshotWipeClear 0.3s ease-in forwards;
}

@keyframes pageshotSmokeWisp {
  0% { transform: translate3d(0, 0, 0) scale(0.6); opacity: 0.85; }
  100% { transform: translate3d(8px, -10px, 0) scale(1.3); opacity: 0; }
}
.pageshot-smoke-wisp {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSmokeWisp 0.22s ease-out forwards;
}

@keyframes pageshotImpactRing {
  0% { transform: scale(0.35); opacity: 1; }
  65% { transform: scale(1.12); opacity: 0.95; }
  100% { transform: scale(1.0); opacity: 0.82; }
}
.pageshot-impact-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotImpactRing 0.18s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotZigzagScribble {
  0% { stroke-dashoffset: 100; opacity: 0.7; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-zigzag-scribble {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotZigzagScribble 0.22s ease-out 0.12s forwards;
}

@keyframes pageshotRotarySpin {
  0% { stroke-dashoffset: 0; opacity: 0.9; }
  100% { stroke-dashoffset: -48; opacity: 0.9; }
}
.pageshot-rotary-spin {
  animation: pageshotRotarySpin 0.22s linear infinite;
}
.pageshot-rotary-spin-fast {
  animation: pageshotRotarySpin 0.12s linear infinite;
}

@keyframes pageshotSmokeBillow {
  0% { transform: scale(0.55); opacity: 0.3; }
  60% { transform: scale(1.08); opacity: 0.95; }
  100% { transform: scale(1.0); opacity: 0.92; }
}
.pageshot-smoke-billow {
  transform-box: fill-box;
  transform-origin: center;
  animation: pageshotSmokeBillow 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pageshotTangledScribble {
  0% { stroke-dashoffset: 100; opacity: 0.5; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-tangled-scribble {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: pageshotTangledScribble 0.24s ease-out forwards;
}

@keyframes pageshotComicPop {
  0% { transform: translate(-50%, -50%) scale(0.25) rotate(-20deg); opacity: 0; }
  52% { transform: translate(-50%, -50%) scale(1.16) rotate(-8deg); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1) rotate(-11deg); opacity: 1; }
}
.pageshot-comic-pop {
  animation: pageshotComicPop 0.22s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes pageshotComicPopTight {
  0% { transform: translate(-50%, -50%) scale(0.45) rotate(-10deg); opacity: 0; }
  40% { transform: translate(-50%, -50%) scale(1.12) rotate(-5deg); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1) rotate(-6deg); opacity: 1; }
}
.pageshot-comic-pop-tight {
  animation: pageshotComicPopTight 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes pageshotBrrrJitter {
  0%, 100% { transform: translate(-50%, -50%) rotate(-7deg); }
  25% { transform: translate(calc(-50% - 2px), calc(-50% + 1.5px)) rotate(-5deg); }
  50% { transform: translate(calc(-50% + 2px), calc(-50% - 1.5px)) rotate(-9deg); }
  75% { transform: translate(calc(-50% - 1px), calc(-50% - 1px)) rotate(-6deg); }
}
.pageshot-brrr-jitter {
  animation: pageshotBrrrJitter 0.08s linear infinite;
}

/* ==================== COMIC PANEL DUEL CUTSCENE ==================== */

@keyframes pageshotDuelPopIn {
  0% { transform: scale(0.72) rotate(-2.5deg); opacity: 0; }
  62% { transform: scale(1.035) rotate(0.8deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}
.pageshot-duel-popin {
  animation: pageshotDuelPopIn 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes pageshotDuelPanelWipe {
  0% { clip-path: inset(0 0 0 0); opacity: 1; }
  88% { clip-path: inset(0 0 0 96%); opacity: 0.92; }
  100% { clip-path: inset(0 0 0 100%); opacity: 0; }
}

@keyframes pageshotDuelEraserSweep {
  0% { left: -18%; transform: translateY(-50%) rotate(-12deg) scale(1); }
  25% { left: 16%; transform: translateY(-56%) rotate(-6deg) scale(1.06); }
  55% { left: 48%; transform: translateY(-44%) rotate(-15deg) scale(1.02); }
  100% { left: 102%; transform: translateY(-50%) rotate(-8deg) scale(0.98); }
}

@keyframes pageshotDuelCrumbPop {
  0% { transform: translate(0, 0) scale(0.4) rotate(0deg); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translate(18px, 34px) scale(1.1) rotate(140deg); opacity: 0; }
}
.pageshot-duel-crumb-pop {
  animation: pageshotDuelCrumbPop 0.36s ease-out forwards;
}

@keyframes pageshotDuelMicroShake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20% { transform: translate3d(-4px, 2.5px, 0); }
  45% { transform: translate3d(4px, -2.5px, 0); }
  70% { transform: translate3d(-2.5px, -1.5px, 0); }
}
.pageshot-duel-micro-shake {
  animation: pageshotDuelMicroShake 0.14s linear infinite;
}

@keyframes pageshotDuelSpeedDrift {
  0%, 100% { transform: translateX(0px); }
  50% { transform: translateX(-18px); }
}
.pageshot-duel-speed-drift {
  animation: pageshotDuelSpeedDrift 0.9s linear infinite;
}

@keyframes pageshotDuelDustDrift {
  0% { transform: translateX(0px); opacity: 0.75; }
  100% { transform: translateX(-38px); opacity: 0.25; }
}
.pageshot-duel-dust-drift {
  animation: pageshotDuelDustDrift 0.65s ease-out forwards;
}

@keyframes pageshotDuelEyeFlash {
  0% { opacity: 0; transform: scaleY(0.15); transform-origin: center 157px; }
  28% { opacity: 1; transform: scaleY(1); transform-origin: center 157px; }
  100% { opacity: 0.92; transform: scaleY(1); transform-origin: center 157px; }
}
.pageshot-duel-eye-flash {
  animation: pageshotDuelEyeFlash 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* Attacker stances & weapon beats */
@keyframes pageshotDuelAtkIdle {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -3px, 0); }
}
.pageshot-duel-atk-idle {
  animation: pageshotDuelAtkIdle 0.8s ease-in-out infinite;
}
.pageshot-duel-stance-tight {
  transform: translate3d(8px, 3px, 0) scale(1.03);
  transition: transform 0.18s ease-out;
}
@keyframes pageshotDuelPistolRecoil {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); }
  22% { transform: translate3d(-16px, -2px, 0) rotate(-6deg); }
  100% { transform: translate3d(-6px, 0, 0) rotate(-1.5deg); }
}
.pageshot-duel-pistol-recoil {
  animation: pageshotDuelPistolRecoil 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.pageshot-duel-katana-focus {
  transform: translate3d(-8px, 4px, 0) rotate(-4deg);
  transition: transform 0.22s ease-out;
}
@keyframes pageshotDuelKatanaDash {
  0% { transform: translate3d(-4%, 4px, 0) scaleX(1); }
  45% { transform: translate3d(52%, -4px, 0) scaleX(1.08); }
  100% { transform: translate3d(88%, 2px, 0) scaleX(1); }
}
.pageshot-duel-katana-dash {
  animation: pageshotDuelKatanaDash 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.pageshot-duel-katana-land {
  transform: translate3d(84%, 2px, 0) rotate(2deg);
  transition: transform 0.2s ease-out;
}
.pageshot-duel-ak-step {
  transform: translate3d(8%, 0, 0);
  transition: transform 0.25s ease-out;
}
@keyframes pageshotDuelAkBurst {
  0%, 100% { transform: translate3d(7%, 0, 0); }
  30% { transform: translate3d(0%, 2px, 0) rotate(-2deg); }
  65% { transform: translate3d(9%, -1px, 0) rotate(1deg); }
}
.pageshot-duel-ak-burst {
  animation: pageshotDuelAkBurst 0.14s linear infinite;
}
@keyframes pageshotDuelGatlingSpin {
  0%, 100% { transform: translate3d(0, 2px, 0) scale(1.02); }
  50% { transform: translate3d(-2%, 0, 0) scale(1.04); }
}
.pageshot-duel-gatling-spin {
  animation: pageshotDuelGatlingSpin 0.12s linear infinite;
}
@keyframes pageshotDuelGatlingFire {
  0%, 100% { transform: translate3d(-4%, 2px, 0) rotate(-2deg); }
  50% { transform: translate3d(-7%, 0, 0) rotate(-3.5deg); }
}
.pageshot-duel-gatling-fire {
  animation: pageshotDuelGatlingFire 0.085s linear infinite;
}

/* Defender reactions & slapstick knockouts */
.pageshot-duel-def-idle {
  animation: pageshotDuelAtkIdle 0.9s ease-in-out infinite;
}
.pageshot-duel-def-ready {
  transform: translate3d(-4%, 0, 0);
  transition: transform 0.2s ease-out;
}
@keyframes pageshotDuelDefCounter {
  0% { transform: translate3d(-4%, 0, 0); }
  35% { transform: translate3d(-12%, -3px, 0) rotate(-3deg); }
  100% { transform: translate3d(-6%, 0, 0) rotate(0deg); }
}
.pageshot-duel-def-counter {
  animation: pageshotDuelDefCounter 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes pageshotDuelDefPanic {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25% { transform: translate3d(-2%, -2px, 0) rotate(-2deg); }
  75% { transform: translate3d(2%, 1px, 0) rotate(2deg); }
}
.pageshot-duel-def-panic {
  animation: pageshotDuelDefPanic 0.22s linear infinite;
}
.pageshot-duel-def-duck {
  transform: translate3d(6%, 12%, 0) scaleY(0.86) rotate(4deg);
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes pageshotDuelDefTumble {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 1; }
  45% { transform: translate3d(22%, -22%, 0) rotate(110deg); opacity: 1; }
  100% { transform: translate3d(62%, 10%, 0) rotate(225deg); opacity: 0.72; }
}
.pageshot-duel-def-tumble {
  animation: pageshotDuelDefTumble 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes pageshotDuelDefSlideKo {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); }
  40% { transform: translate3d(16%, -6%, 0) rotate(18deg); }
  100% { transform: translate3d(52%, 5%, 0) rotate(46deg); opacity: 0.78; }
}
.pageshot-duel-def-slide-ko {
  animation: pageshotDuelDefSlideKo 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes pageshotDuelDefBlastKo {
  0% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
  55% { transform: translate3d(14%, -8%, 0) scale(0.88) rotate(26deg); opacity: 0.9; }
  100% { transform: translate3d(42%, 5%, 0) scale(0.7) rotate(68deg); opacity: 0; }
}
.pageshot-duel-def-blast-ko {
  animation: pageshotDuelDefBlastKo 0.42s ease-out forwards;
}
@keyframes pageshotDuelPaperDrift {
  0%, 30% { transform: translate3d(0, 0, 0) rotate(0deg); }
  100% { transform: translate3d(30px, -18px, 0) rotate(14deg); }
}
.pageshot-duel-paper-drift {
  animation: pageshotDuelPaperDrift 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes pageshotDuelGhostWobble {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-3deg); }
  50% { transform: translate3d(0, -6px, 0) rotate(3deg); }
}
.pageshot-duel-ghost-wobble {
  animation: pageshotDuelGhostWobble 0.55s ease-in-out infinite;
}
@keyframes pageshotDuelGhostPuff {
  0% { transform: scale(1) rotate(0deg); opacity: 1; }
  55% { transform: scale(1.18) rotate(8deg); opacity: 0.85; }
  100% { transform: scale(0.3) rotate(-12deg); opacity: 0; }
}
.pageshot-duel-ghost-puff {
  animation: pageshotDuelGhostPuff 0.42s ease-in forwards;
}
@keyframes pageshotDuelSweat {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 1; }
  50% { transform: translate3d(6px, -6px, 0); opacity: 0.65; }
}
.pageshot-duel-sweat {
  animation: pageshotDuelSweat 0.42s ease-out infinite;
}
.pageshot-duel-sweat-delay {
  animation: pageshotDuelSweat 0.42s ease-out 0.18s infinite;
}
@keyframes pageshotDuelShieldTremble {
  0%, 100% { transform: translateX(0px); }
  25% { transform: translateX(-2px); }
  75% { transform: translateX(2px); }
}
.pageshot-duel-shield-tremble {
  animation: pageshotDuelShieldTremble 0.12s linear infinite;
}
@keyframes pageshotDuelStarsSpin {
  0%, 100% { transform: translateX(-50%) rotate(-6deg) scale(1); }
  50% { transform: translateX(-50%) rotate(6deg) scale(1.06); }
}
.pageshot-duel-stars-spin {
  animation: pageshotDuelStarsSpin 0.5s ease-in-out infinite;
}
@keyframes pageshotDuelKoSlam {
  0% { transform: translate(-50%, -50%) scale(2.1) rotate(-22deg); opacity: 0; }
  58% { transform: translate(-50%, -50%) scale(0.92) rotate(-8deg); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1) rotate(-11deg); opacity: 1; }
}
.pageshot-duel-ko-slam {
  animation: pageshotDuelKoSlam 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes pageshotDuelBulletStreak {
  0% { stroke-dashoffset: 60; opacity: 0.4; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}
.pageshot-duel-bullet-streak {
  animation: pageshotDuelBulletStreak 0.18s ease-out forwards;
}
`;

export default function App() {
  const vfxCanvasRef = useRef<HTMLCanvasElement>(null);
  const playfieldRef = useRef<HTMLDivElement>(null);
  const boxElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();
  const timersRef = useRef<number[]>([]);
  const closeBookTimerRef = useRef<number | null>(null);
  const nonceRef = useRef(1);
  const logIdRef = useRef(1);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();

  // --- TOUCH MODE DETECTION (Direct Tap, No Virtual Pad) ---
  const touchRef = useRef(createTouchState());
  const showTouchControls = useTouchMode(touchRef);

  // --- PERSISTED RULES, SETUP, STATS, PROFILE & AUDIO ---
  const [rules, setRules] = useState<HouseRules>(() => loadRules());
  const [setup, setSetup] = useState<MatchSetup>(() => loadSetup());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [initialLoginBundle] = useState(() => loadAndCheckDailyLogin());
  const [profile, setProfile] = useState<PageShotProfile>(
    initialLoginBundle.profile,
  );
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [streakToast, setStreakToast] = useState<StreakLoginResult | null>(() =>
    initialLoginBundle.loginResult.claimedNow
      ? initialLoginBundle.loginResult
      : null,
  );
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [notebookInitialTab, setNotebookInitialTab] =
    useState<NotebookTab>('homework');
  const [notebookHadUnseen, setNotebookHadUnseen] = useState(false);
  const [lastRewardReport, setLastRewardReport] =
    useState<MatchRewardReport | null>(null);
  const [incomingChallenge, setIncomingChallenge] =
    useState<ChallengePayload | null>(() => parseChallengeFromSearch());
  const [activeChallenge, setActiveChallenge] =
    useState<ChallengePayload | null>(null);
  const activeChallengeRef = useRef<ChallengePayload | null>(null);
  activeChallengeRef.current = activeChallenge;
  const [challengeBeaten, setChallengeBeaten] = useState(false);
  const challengeBeatenRef = useRef(false);
  challengeBeatenRef.current = challengeBeaten;
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);
  const [initialRoomHash] = useState<string | null>(() =>
    parseRoomHashFromUrl(),
  );
  const [onlineModeView, setOnlineModeView] = useState<OnlineLobbyView | null>(
    () => (parseRoomHashFromUrl() ? 'join' : null),
  );
  const [onlineNotice, setOnlineNotice] = useState<string | null>(null);
  const [isWallOpen, setIsWallOpen] = useState<boolean>(false);
  const [quickPinMatch, setQuickPinMatch] = useState<VerifiedMatchRecord | null>(null);
  const [isQuickPinOpen, setIsQuickPinOpen] = useState<boolean>(false);
  const [isAdminWallOpen, setIsAdminWallOpen] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/admin/wall'),
  );
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/privacy'),
  );
  // Book-opening intro plays ONCE on initial app launch (skipped for ?autoplay / saved Continue)
  const [introDone, setIntroDone] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('autoplay'),
  );
  const introDoneRef = useRef(introDone);
  introDoneRef.current = introDone;
  // Dirty draft state for the in-match Menu drawer's My Numbers editor
  const [menuDraftDigits, setMenuDraftDigits] = useState<number[]>(() => [
    ...setup.digits,
  ]);

  // Auto-fade daily streak toast after 5 seconds
  useEffect(() => {
    if (!streakToast) return;
    const t = window.setTimeout(() => setStreakToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [streakToast]);

  const openNotebookHub = useCallback((tab: NotebookTab = 'homework') => {
    gameAudio.playCrispClick();
    setNotebookHadUnseen(profileRef.current.hasUnseenBadge);
    setNotebookInitialTab(tab);
    setIsNotebookOpen(true);
    setIsEmoteTrayOpen(false);
    setProfile((curr) => {
      const next = clearUnseenBadge(curr);
      profileRef.current = next;
      return next;
    });
  }, []);

  const handleBuyEmote = useCallback((emoteId: EmoteId) => {
    const res = buyEmote(profileRef.current, emoteId);
    if (res.ok) {
      gameAudio.playCoinPickup();
      profileRef.current = res.profile;
      setProfile(res.profile);
    } else {
      gameAudio.playErrorBuzz();
    }
  }, []);

  const handleEquipEmote = useCallback((slotIndex: number, emoteId: EmoteId) => {
    const next = equipEmoteInSlot(profileRef.current, slotIndex, emoteId);
    profileRef.current = next;
    setProfile(next);
  }, []);

  const handleShareAction = useCallback(() => {
    const res = claimDailyShareReward(profileRef.current);
    if (res.rewarded) {
      profileRef.current = res.profile;
      setProfile(res.profile);
    }
    return {rewarded: res.rewarded, inkEarned: res.inkEarned};
  }, []);

  // Sync active Stationery Shop sound pack with Web Audio singleton (honors global mute)
  useEffect(() => {
    const pack = profile.equipped.sound;
    if (
      pack === 'sound_pencil' ||
      pack === 'sound_chalk' ||
      pack === 'sound_marker'
    ) {
      gameAudio.setSoundPack(pack);
    }
  }, [profile.equipped.sound]);

  // Keep human competitor's live specialInkId & penStyleId synced instantly when changed in Shop/Setup
  useEffect(() => {
    const specialInkId =
      profile.equipped.ink !== 'ink_standard'
        ? profile.equipped.ink
        : undefined;
    const penStyleId = profile.equipped.pen;
    setCompetitors((prev) => {
      const first = prev[0];
      if (!first) return prev;
      if (
        first.specialInkId === specialInkId &&
        first.penStyleId === penStyleId
      ) {
        return prev;
      }
      const next = [
        {...first, specialInkId, penStyleId},
        ...prev.slice(1),
      ];
      competitorsRef.current = next;
      return next;
    });
  }, [profile.equipped.ink, profile.equipped.pen]);

  const handleBuyCosmetic = useCallback(
    (
      itemId: string,
      payWith: 'primary' | 'ink' = 'primary',
    ): {ok: boolean; message: string} => {
      const res = buyCosmetic(profileRef.current, itemId, payWith);
      if (!res.ok) {
        gameAudio.playErrorBuzz();
        return {ok: false, message: res.error ?? 'Not enough currency'};
      }
      profileRef.current = res.profile;
      setProfile(res.profile);
      gameAudio.playCoinPickup();
      if (res.item?.category === 'sound') {
        gameAudio.setSoundPack(res.item.id as SoundPackId);
        window.setTimeout(
          () => gameAudio.playSketchSound(res.item!.id as SoundPackId),
          140,
        );
      }
      return {
        ok: true,
        message:
          res.item?.category === 'head'
            ? `Unlocked ${res.item.name}! Now in Head Style Picker.`
            : `Bought & equipped ${res.item?.name ?? 'item'}!`,
      };
    },
    [],
  );

  const handleEquipCosmetic = useCallback((itemId: string) => {
    const next = equipCosmetic(profileRef.current, itemId);
    profileRef.current = next;
    setProfile(next);
    if (
      itemId === 'sound_pencil' ||
      itemId === 'sound_chalk' ||
      itemId === 'sound_marker'
    ) {
      gameAudio.setSoundPack(itemId);
      gameAudio.playSketchSound(itemId);
    } else {
      gameAudio.playConfirmSelect();
    }
  }, []);

  const paperStyleClass = useMemo(() => {
    switch (profile.equipped.paper) {
      case 'paper_graph':
        return 'notebook-paper-graph';
      case 'paper_dotted':
        return 'notebook-paper-dotted';
      case 'paper_blank':
        return 'notebook-paper-blank';
      case 'paper_ruled':
      default:
        return 'notebook-paper';
    }
  }, [profile.equipped.paper]);

  const unlockedHeadVariants = useMemo(
    () => getUnlockedHeadVariants(profile),
    [profile],
  );
  const unlockedHeadVariantsRef = useRef(unlockedHeadVariants);
  unlockedHeadVariantsRef.current = unlockedHeadVariants;

  const activeSpecialInkDef = useMemo(
    () => getSpecialInkDef(profile.equipped.ink),
    [profile.equipped.ink],
  );

  const ownedSpecialInks = useMemo(
    () =>
      COSMETIC_CATALOG.filter(
        (item) =>
          item.category === 'ink' && isCosmeticUnlocked(profile, item.id),
      ),
    [profile],
  );

  const [sfxMuted, setSfxMuted] = useState<boolean>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.audio);
      if (raw) {
        const parsed = JSON.parse(raw) as {sfxMuted?: boolean};
        return Boolean(parsed.sfxMuted);
      }
    } catch {
      // ignore
    }
    return false;
  });

  const [musicMuted, setMusicMuted] = useState<boolean>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.audio);
      if (raw) {
        const parsed = JSON.parse(raw) as {musicMuted?: boolean};
        return Boolean(parsed.musicMuted);
      }
    } catch {
      // ignore
    }
    return false;
  });

  // Single-player Assist toggle (OFF by default, shown on every device in Game Menu)
  const [assistOn, setAssistOn] = useState<boolean>(false);
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;

  // Sync audio volume & mute state
  useEffect(() => {
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
    gameAudio.setMuted(sfxMuted);
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.audio,
        JSON.stringify({sfxMuted, musicMuted}),
      );
    } catch {
      // ignore
    }
  }, [sfxMuted, musicMuted]);

  // Persist rules & setup
  useEffect(() => {
    saveRules(rules);
  }, [rules]);

  useEffect(() => {
    saveSetup(setup);
  }, [setup]);

  // --- OVERLAY UI STATES ---
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isRollLogOpen, setIsRollLogOpen] = useState(false);

  // --- INTERACTIVE NOTEBOOK QUICK-EMOTE STATE ---
  const [isEmoteTrayOpen, setIsEmoteTrayOpen] = useState(false);
  const [rivalEmotesMuted, setRivalEmotesMuted] = useState<boolean>(() =>
    loadRivalEmotesMuted(),
  );
  const rivalEmotesMutedRef = useRef(rivalEmotesMuted);
  rivalEmotesMutedRef.current = rivalEmotesMuted;
  const [playerEmoteCooldown, setPlayerEmoteCooldown] = useState(0);
  const playerEmoteReadyAtRef = useRef<number>(0);
  const cooldownRafRef = useRef<number | null>(null);
  const [playerBubble, setPlayerBubble] = useState<ActiveEmoteBubble | null>(
    null,
  );
  const [rivalBubble, setRivalBubble] = useState<ActiveEmoteBubble | null>(
    null,
  );
  const emoteTimersRef = useRef<number[]>([]);
  const rivalEmoteCooldownMapRef = useRef<Map<string, number>>(new Map());
  const lastWipedRivalRef = useRef<{compId: string; at: number} | null>(null);
  const winnerCompIdRef = useRef<string | null>(null);
  const emoteNonceRef = useRef(1);

  // --- PLAYGROUND SAVE/RESUME (Do not remove) ---
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = Math.min(initialLevel, 1);
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    mode: 'cpu',
    status: 'START',
    score: startScore,
    level: startLevel,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  // Back key handshake with host
  useEffect(() => {
    const canHandleBackKey =
      gameState.status !== 'START' || isGameMenuOpen || isHowToPlayOpen;
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status, isGameMenuOpen, isHowToPlayOpen]);

  // --- MATCH STATE ---
  const [competitors, setCompetitors] = useState<Competitor[]>(() =>
    createCompetitors(setup, rules, {
      specialInkId: profile.equipped.ink,
      penStyleId: profile.equipped.pen,
    }),
  );
  const [activeTurnIdx, setActiveTurnIdx] = useState<number>(0);
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('PLAYER_FLIP');
  const [viewedRivalIdx, setViewedRivalIdx] = useState<number>(1);
  const [selectedShooterBox, setSelectedShooterBox] = useState<number | null>(
    null,
  );
  const [pendingShot, setPendingShot] = useState<{rivalCompIdx: number; boxIdx: number} | null>(null);
  const [pendingStylePick, setPendingStylePick] =
    useState<PendingStylePick | null>(null);
  const pendingStylePickRef = useRef<PendingStylePick | null>(null);
  pendingStylePickRef.current = pendingStylePick;
  const [cpuStyleShowcase, setCpuStyleShowcase] =
    useState<CpuStyleShowcaseState | null>(null);
  const [lastRoll, setLastRoll] = useState<{
    page: number;
    digit: number;
    actorId: string;
    actorName: string;
    actorInk: string;
    matchedCompIds: string[];
    anyMatched: boolean;
    nonce: number;
  } | null>(null);
  const [statusBanner, setStatusBanner] = useState<string>(
    'Tap the book to roll a page!',
  );
  const [rollLog, setRollLog] = useState<RollLogEntry[]>([]);
  const [bookVisualState, setBookVisualState] =
    useState<BookVisualState>('closed');
  const bookVisualStateRef = useRef<BookVisualState>('closed');
  bookVisualStateRef.current = bookVisualState;
  const [bookFlipNonce, setBookFlipNonce] = useState<number>(0);
  const [bookCloseNonce, setBookCloseNonce] = useState<number>(0);
  const [flipPreviewPage, setFlipPreviewPage] = useState<number>(128);
  const [pageShake, setPageShake] = useState<boolean>(false);
  const [pageBumpNonce, setPageBumpNonce] = useState<number>(0);
  const [activeKillAnim, setActiveKillAnim] = useState<KillAnimState | null>(
    null,
  );
  const activeKillAnimRef = useRef<KillAnimState | null>(null);
  activeKillAnimRef.current = activeKillAnim;
  const [activeDuel, setActiveDuel] = useState<DuelCutsceneState | null>(null);
  const activeDuelRef = useRef<DuelCutsceneState | null>(null);
  activeDuelRef.current = activeDuel;
  const duelTimersRef = useRef<number[]>([]);
  const resolvedDuelIdsRef = useRef<Set<number>>(new Set());
  const duelResolutionRef = useRef<{
    duelId: number;
    shooterCompIdx: number;
    shooterBoxIdx: number;
    targetCompIdx: number;
    targetBoxIdx: number;
    victimPrevStage: number;
    weaponName: string;
    shooterName: string;
    shooterInk: string;
    victimName: string;
    victimDigit: number;
    victimIsCpu: boolean;
    shooterIsCpu: boolean;
    eraserMode: EraserWipeMode;
  } | null>(null);
  const [winnerName, setWinnerName] = useState<string>('');
  const [matchStats, setMatchStats] = useState({
    humanKills: 0,
    turnsTaken: 0,
  });

  // Per-match refs for accurate Homework / Weekly / Achievement / Rank accounting & Score Card stats
  const matchPartsSketchedRef = useRef(0);
  const matchPagesFlippedRef = useRef(0);
  const matchBulletsFiredRef = useRef(0);
  const matchTurnsTakenRef = useRef(0);
  const matchHumanBoxesLostRef = useRef(0);
  const matchReachedAll4BulletRef = useRef(false);
  const matchArmedErasedRef = useRef(false);
  const matchSharedRollHitRef = useRef(false);
  const matchRecordedRef = useRef(false);
  const matchDigitRollCountsRef = useRef<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const matchSeedRef = useRef<number>(generateChallengeSeed());
  const pageRngRef = useRef<(() => number) | null>(null);
  const lastFeaturedHumanBoxRef = useRef<ScoreCardFighterSnapshot | null>(null);
  const lastFeaturedRivalBoxRef = useRef<ScoreCardFighterSnapshot | null>(null);

  // Refs synced with latest state for async turn sequencing without stale closures
  const competitorsRef = useRef(competitors);
  competitorsRef.current = competitors;
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const setupRef = useRef(setup);
  setupRef.current = setup;
  const activeTurnIdxRef = useRef(activeTurnIdx);
  activeTurnIdxRef.current = activeTurnIdx;
  const turnPhaseRef = useRef(turnPhase);
  turnPhaseRef.current = turnPhase;
  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isNotebookOpenRef = useRef(isNotebookOpen);
  isNotebookOpenRef.current = isNotebookOpen;
  const viewedRivalIdxRef = useRef(viewedRivalIdx);
  viewedRivalIdxRef.current = viewedRivalIdx;

  // --- HIGH-FREQUENCY VFX STATE IN REFS (60fps Canvas Overlay) ---
  const bulletsVfxRef = useRef<BulletVfx[]>([]);
  const erasersVfxRef = useRef<EraserVfx[]>([]);
  const particlesVfxRef = useRef<ParticleVfx[]>([]);
  const vfxSizeRef = useRef({width: 800, height: 600});

  const clearAllEmoteTimers = useCallback((clearBubbles = false) => {
    emoteTimersRef.current.forEach((id) => window.clearTimeout(id));
    emoteTimersRef.current = [];
    if (cooldownRafRef.current !== null) {
      cancelAnimationFrame(cooldownRafRef.current);
      cooldownRafRef.current = null;
    }
    if (clearBubbles) {
      setPlayerBubble(null);
      setRivalBubble(null);
      setIsEmoteTrayOpen(false);
      playerEmoteReadyAtRef.current = 0;
      setPlayerEmoteCooldown(0);
      rivalEmoteCooldownMapRef.current.clear();
      lastWipedRivalRef.current = null;
      winnerCompIdRef.current = null;
    }
  }, []);

  const scheduleEmoteTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      emoteTimersRef.current = emoteTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    emoteTimersRef.current.push(id);
    return id;
  }, []);

  const clearDuelTimers = useCallback(() => {
    duelTimersRef.current.forEach((id) => window.clearTimeout(id));
    duelTimersRef.current = [];
  }, []);

  const scheduleDuelTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      duelTimersRef.current = duelTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    duelTimersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    clearDuelTimers();
    if (closeBookTimerRef.current !== null) {
      window.clearTimeout(closeBookTimerRef.current);
      closeBookTimerRef.current = null;
    }
    clearAllEmoteTimers(false);
  }, [clearAllEmoteTimers, clearDuelTimers]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  const startCooldownTicker = useCallback(() => {
    if (cooldownRafRef.current !== null) {
      cancelAnimationFrame(cooldownRafRef.current);
      cooldownRafRef.current = null;
    }
    const tick = () => {
      const remaining = playerEmoteReadyAtRef.current - performance.now();
      if (remaining <= 0) {
        setPlayerEmoteCooldown(0);
        cooldownRafRef.current = null;
        return;
      }
      setPlayerEmoteCooldown(
        Math.min(1, remaining / EMOTE_TIMING.playerCooldownMs),
      );
      cooldownRafRef.current = requestAnimationFrame(tick);
    };
    cooldownRafRef.current = requestAnimationFrame(tick);
  }, []);

  const triggerRivalEmote = useCallback(
    (
      rival: Competitor,
      emoteId: EmoteId,
      agitated = false,
      bypassCooldown = false,
    ) => {
      if (rivalEmotesMutedRef.current) return;
      if (gameStateRef.current.status === 'START') return;
      const now = performance.now();
      const readyAt = rivalEmoteCooldownMapRef.current.get(rival.id) ?? 0;
      if (!bypassCooldown && now < readyAt) return;

      rivalEmoteCooldownMapRef.current.set(
        rival.id,
        now + EMOTE_TIMING.cpuCooldownMs,
      );

      const bubbleId = emoteNonceRef.current++;
      const durationMs = EMOTE_TIMING.bubbleDurationMs;
      setRivalBubble({
        id: bubbleId,
        senderId: rival.id,
        senderName: rival.name,
        senderInk: rival.inkHex,
        isCpu: true,
        emoteId,
        agitated,
        createdAt: now,
        durationMs,
      });
      gameAudio.playEmote(emoteId);

      scheduleEmoteTimer(() => {
        setRivalBubble((curr) => (curr && curr.id === bubbleId ? null : curr));
      }, durationMs);
    },
    [scheduleEmoteTimer],
  );

  const handleToggleMuteRivals = useCallback(() => {
    gameAudio.playCrispClick();
    setRivalEmotesMuted((prev) => {
      const next = !prev;
      rivalEmotesMutedRef.current = next;
      saveRivalEmotesMuted(next);
      if (next) {
        setRivalBubble(null);
      }
      return next;
    });
  }, []);

  // Sync draft digits cleanly whenever the in-match Game Menu drawer opens
  useEffect(() => {
    if (isGameMenuOpen) {
      const currentDigits =
        competitorsRef.current[0]?.boxes.map((b) => b.digit) ??
        setupRef.current.digits;
      setMenuDraftDigits([...currentDigits]);
    }
  }, [isGameMenuOpen]);

  const handleSendPlayerEmote = useCallback(
    (emoteId: EmoteId) => {
      const status = gameStateRef.current.status;
      if (status !== 'PLAYING' && status !== 'VICTORY' && status !== 'GAME_OVER') {
        return;
      }
      const now = performance.now();
      if (now < playerEmoteReadyAtRef.current) return;

      const humanComp = competitorsRef.current[0];
      if (!humanComp) return;

      playerEmoteReadyAtRef.current = now + EMOTE_TIMING.playerCooldownMs;
      setPlayerEmoteCooldown(1);
      startCooldownTicker();
      setIsEmoteTrayOpen(false);

      const bubbleId = emoteNonceRef.current++;
      const durationMs = EMOTE_TIMING.bubbleDurationMs;
      setPlayerBubble({
        id: bubbleId,
        senderId: humanComp.id,
        senderName: humanComp.name,
        senderInk: humanComp.inkHex,
        isCpu: false,
        emoteId,
        createdAt: now,
        durationMs,
      });
      gameAudio.playEmote(emoteId);

      scheduleEmoteTimer(() => {
        setPlayerBubble((curr) => (curr && curr.id === bubbleId ? null : curr));
      }, durationMs);

      // Schedule context-aware CPU AI reply (mid-game & post-match)
      if (!rivalEmotesMutedRef.current) {
        const list = competitorsRef.current;
        const cpuRivals = list.slice(1);
        if (cpuRivals.length === 0) return;

        let targetRival: Competitor | undefined;
        if (status === 'GAME_OVER' && winnerCompIdRef.current) {
          targetRival = cpuRivals.find((c) => c.id === winnerCompIdRef.current);
        } else if (status === 'VICTORY') {
          if (lastWipedRivalRef.current) {
            targetRival = cpuRivals.find(
              (c) => c.id === lastWipedRivalRef.current?.compId,
            );
          }
          if (!targetRival) {
            targetRival = [...cpuRivals].sort((a, b) => b.kills - a.kills)[0];
          }
        } else {
          // Mid-game: prefer active turn CPU, or recently wiped rival, or currently viewed rival
          if (activeTurnIdxRef.current > 0) {
            targetRival = list[activeTurnIdxRef.current];
          } else if (
            lastWipedRivalRef.current &&
            now - lastWipedRivalRef.current.at < 5500
          ) {
            targetRival = cpuRivals.find(
              (c) => c.id === lastWipedRivalRef.current?.compId,
            );
          }
          if (!targetRival) {
            targetRival = list[viewedRivalIdxRef.current] ?? cpuRivals[0];
          }
        }
        const chosenRival = targetRival ?? cpuRivals[0];
        if (!chosenRival) return;

        const delayMs =
          EMOTE_TIMING.replyDelayMinMs +
          Math.floor(
            Math.random() *
              (EMOTE_TIMING.replyDelayMaxMs - EMOTE_TIMING.replyDelayMinMs),
          );

        scheduleEmoteTimer(() => {
          if (rivalEmotesMutedRef.current) return;
          const liveStatus = gameStateRef.current.status;
          if (
            liveStatus !== 'PLAYING' &&
            liveStatus !== 'VICTORY' &&
            liveStatus !== 'GAME_OVER'
          ) {
            return;
          }
          const liveHuman = competitorsRef.current[0];
          const liveRival =
            competitorsRef.current.find((c) => c.id === chosenRival.id) ??
            chosenRival;
          const recentlyWiped =
            lastWipedRivalRef.current !== null &&
            lastWipedRivalRef.current.compId === liveRival.id &&
            performance.now() - lastWipedRivalRef.current.at < 9000;

          const reply = pickCpuEmoteReply({
            playerEmote: emoteId,
            matchStatus: liveStatus,
            humanKills: liveHuman?.kills ?? 0,
            rivalKills: liveRival.kills,
            recentlyWipedRivalBox: recentlyWiped,
            difficulty: setupRef.current.difficulty,
          });
          triggerRivalEmote(liveRival, reply.emoteId, reply.agitated, false);
        }, delayMs);
      }
    },
    [scheduleEmoteTimer, startCooldownTicker, triggerRivalEmote],
  );

  const closeBookSmoothly = useCallback(() => {
    if (
      bookVisualStateRef.current === 'closed' ||
      bookVisualStateRef.current === 'closing'
    ) {
      return false;
    }
    if (closeBookTimerRef.current !== null) {
      window.clearTimeout(closeBookTimerRef.current);
      closeBookTimerRef.current = null;
    }
    setBookCloseNonce((n) => n + 1);
    setBookVisualState('closing');
    bookVisualStateRef.current = 'closing';
    const closeMs = getConfig('bookCloseDurationMs');
    closeBookTimerRef.current = window.setTimeout(() => {
      closeBookTimerRef.current = null;
      if (bookVisualStateRef.current === 'closing') {
        setBookVisualState('closed');
        bookVisualStateRef.current = 'closed';
      }
    }, closeMs);
    return true;
  }, []);

  const registerBoxEl = useCallback(
    (key: string, el: HTMLButtonElement | null) => {
      if (el) {
        boxElMapRef.current.set(key, el);
      } else {
        boxElMapRef.current.delete(key);
      }
    },
    [],
  );

  const getBoxRectRelativeToPlayfield = useCallback(
    (compId: string, boxIdx: number): BoxRectSnapshot => {
      const container = playfieldRef.current;
      const el = boxElMapRef.current.get(`${compId}:${boxIdx}`);
      if (!container) {
        return {
          x: 400,
          y: 300,
          left: 340,
          top: 250,
          w: 120,
          h: 100,
          figLeft: 350,
          figTop: 266,
          figW: 100,
          figH: 68,
        };
      }
      const cRect = container.getBoundingClientRect();
      if (!el) {
        const w = 110;
        const h = 96;
        const x = cRect.width * 0.5;
        const y = compId === 'human' ? cRect.height * 0.78 : cRect.height * 0.22;
        return {
          x,
          y,
          left: x - w / 2,
          top: y - h / 2,
          w,
          h,
          figLeft: x - w * 0.42,
          figTop: y - h * 0.32,
          figW: w * 0.84,
          figH: h * 0.64,
        };
      }
      const bRect = el.getBoundingClientRect();
      const figEl = el.querySelector<HTMLElement>('[data-figure-slot="true"]');
      const fRect = figEl ? figEl.getBoundingClientRect() : bRect;
      return {
        x: bRect.left - cRect.left + bRect.width / 2,
        y: bRect.top - cRect.top + bRect.height / 2,
        left: bRect.left - cRect.left,
        top: bRect.top - cRect.top,
        w: bRect.width,
        h: bRect.height,
        figLeft: fRect.left - cRect.left,
        figTop: fRect.top - cRect.top,
        figW: fRect.width,
        figH: fRect.height,
      };
    },
    [],
  );

  const pushLog = useCallback(
    (entry: Omit<RollLogEntry, 'id'>) => {
      const id = logIdRef.current++;
      setRollLog((prev) => [{...entry, id}, ...prev].slice(0, 12));
    },
    [],
  );

  const spawnParticles = useCallback(
    (
      x: number,
      y: number,
      count: number,
      shape: ParticleVfx['shape'],
      colors: string[],
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed =
          shape === 'sparkle'
            ? 80 + Math.random() * 190
            : 45 + Math.random() * 130;
        const maxLife =
          shape === 'sparkle'
            ? 0.6 + Math.random() * 0.55
            : 0.4 + Math.random() * 0.45;
        particlesVfxRef.current.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (shape === 'crumb' ? 35 : 55),
          size:
            shape === 'crumb'
              ? 3 + Math.random() * 4.5
              : shape === 'sparkle'
                ? 4 + Math.random() * 5
                : 2.5 + Math.random() * 3.5,
          color: colors[i % colors.length],
          alpha: 1,
          life: 0,
          maxLife,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          shape,
        });
      }
    },
    [],
  );

  // --- START / RESET / LIFECYCLE ---
  const startRun = useCallback(
    (
      level: number,
      score: number,
      challengeOverride?: ChallengePayload | null,
    ) => {
      clearAllTimers();
      clearAllEmoteTimers(true);
      bulletsVfxRef.current = [];
      erasersVfxRef.current = [];
      particlesVfxRef.current = [];
      activeKillAnimRef.current = null;
      setActiveKillAnim(null);
      activeDuelRef.current = null;
      setActiveDuel(null);
      duelResolutionRef.current = null;
      setPageBumpNonce(0);

      // Deterministic seed setup for every duel (and exact replay for accepted Challenge links)
      const ch = challengeOverride ?? null;
      const runSeed = ch ? ch.s : generateChallengeSeed();
      matchSeedRef.current = runSeed;
      pageRngRef.current = createMulberry32(runSeed);
      activeChallengeRef.current = ch;
      setActiveChallenge(ch);
      challengeBeatenRef.current = false;
      setChallengeBeaten(false);
      setIsShareCardOpen(false);

      const effectiveSetup: MatchSetup = ch
        ? {
            ...setupRef.current,
            digits: [...ch.d],
            rivalCount: ch.r,
            difficulty: ch.diff,
          }
        : setupRef.current;

      const effectiveRules: HouseRules = ch
        ? {
            ...rulesRef.current,
            killsToWin: ch.k,
            shareRoll: ch.sr === 1,
          }
        : rulesRef.current;

      if (ch) {
        setupRef.current = effectiveSetup;
        rulesRef.current = effectiveRules;
        setSetup(effectiveSetup);
        setRules(effectiveRules);
      }

      const freshCompetitors = createCompetitors(
        effectiveSetup,
        effectiveRules,
        {
          specialInkId: profileRef.current.equipped.ink,
          penStyleId: profileRef.current.equipped.pen,
        },
      );
      competitorsRef.current = freshCompetitors;

      levelStartScoreRef.current = score;
      prevLevelRef.current = level;
      runWonRef.current = false;

      setCompetitors(freshCompetitors);
      setActiveTurnIdx(0);
      activeTurnIdxRef.current = 0;
      setTurnPhase('PLAYER_FLIP');
      turnPhaseRef.current = 'PLAYER_FLIP';
      setViewedRivalIdx(1);
      setSelectedShooterBox(null);
      pendingStylePickRef.current = null;
      setPendingStylePick(null);
      setCpuStyleShowcase(null);
      setLastRoll(null);
      setStatusBanner(
        ch
          ? `Challenge from ${ch.n}! Flip the book to start!`
          : 'Your turn! Flip the book to sketch.',
      );
      setRollLog([
        {
          id: logIdRef.current++,
          actorName: ch ? 'Challenge' : 'Match',
          actorInk: ch ? '#16A34A' : '#D85A30',
          summary: ch
            ? `Seed ${formatChallengeCode(ch.s)} · Beat ${ch.my}–${ch.opp} in ${ch.t} flips!`
            : `First to ${effectiveRules.killsToWin} knockouts wins!`,
          kind: 'system',
        },
      ]);
      setBookVisualState('closed');
      bookVisualStateRef.current = 'closed';
      setBookFlipNonce(0);
      setBookCloseNonce(0);
      setPageShake(false);
      setWinnerName('');
      setMatchStats({humanKills: 0, turnsTaken: 0});
      setLastRewardReport(null);
      matchPartsSketchedRef.current = 0;
      matchPagesFlippedRef.current = 0;
      matchBulletsFiredRef.current = 0;
      matchTurnsTakenRef.current = 0;
      matchHumanBoxesLostRef.current = 0;
      matchReachedAll4BulletRef.current = false;
      matchArmedErasedRef.current = false;
      matchSharedRollHitRef.current = false;
      matchRecordedRef.current = false;
      matchDigitRollCountsRef.current = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      lastFeaturedHumanBoxRef.current = null;
      lastFeaturedRivalBoxRef.current = null;
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsNotebookOpen(false);
      setIsRollLogOpen(false);
      introDoneRef.current = true;
      setIntroDone(true);

      setGameState((prev) => ({
        ...prev,
        mode: effectiveSetup.mode,
        status: 'PLAYING',
        level,
        score,
      }));

      if (sdk) {
        sdk.startGame();
      }
    },
    [clearAllEmoteTimers, clearAllTimers, sdk],
  );

  const handleDismissChallenge = useCallback(() => {
    gameAudio.playCrispClick();
    setIncomingChallenge(null);
    clearChallengeParamFromUrl();
  }, []);

  const handleAcceptChallenge = useCallback(() => {
    if (!incomingChallenge) return;
    gameAudio.playConfirmSelect();
    const accepted = incomingChallenge;
    setIncomingChallenge(null);
    startRun(1, 0, accepted);
  }, [incomingChallenge, startRun]);

  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      startRun(1, 0);
    }
  }, [startRun, persistenceEnabled]);

  const resetGame = useCallback(() => {
    if (setupRef.current.mode === 'local') {
      const swapped: MatchSetup = {
        ...setupRef.current,
        playerName: setupRef.current.friendName,
        inkId: setupRef.current.friendInkId,
        digits: [...setupRef.current.friendDigits],
        friendName: setupRef.current.playerName,
        friendInkId: setupRef.current.inkId,
        friendDigits: [...setupRef.current.digits],
      };
      setupRef.current = swapped;
      setSetup(swapped);
      saveSetup(swapped);
    }
    startRun(1, 0);
  }, [startRun]);

  const handleApplyMenuDigitsAndRestart = useCallback(() => {
    if (
      menuDraftDigits.length !== 4 ||
      new Set(menuDraftDigits).size !== 4
    ) {
      return;
    }
    const nextDigits = [...menuDraftDigits];
    const nextSetup: MatchSetup = {...setupRef.current, digits: nextDigits};
    setupRef.current = nextSetup;
    setSetup(nextSetup);
    saveSetup(nextSetup);
    gameAudio.playConfirmSelect();
    setIsGameMenuOpen(false);
    startRun(gameStateRef.current.level, levelStartScoreRef.current);
  }, [menuDraftDigits, startRun]);

  const returnToSetup = useCallback(() => {
    clearAllTimers();
    clearAllEmoteTimers(true);
    bulletsVfxRef.current = [];
    erasersVfxRef.current = [];
    particlesVfxRef.current = [];
    activeKillAnimRef.current = null;
    setActiveKillAnim(null);
    activeDuelRef.current = null;
    setActiveDuel(null);
    duelResolutionRef.current = null;
    setPageShake(false);
    setPageBumpNonce(0);
    setBookVisualState('closed');
    bookVisualStateRef.current = 'closed';
    pendingStylePickRef.current = null;
    setPendingStylePick(null);
    setCpuStyleShowcase(null);
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setIsNotebookOpen(false);
    setIsRollLogOpen(false);
    setIsShareCardOpen(false);
    setActiveChallenge(null);
    activeChallengeRef.current = null;
    setGameState((prev) => ({...prev, status: 'START'}));
  }, [clearAllEmoteTimers, clearAllTimers]);

  // --- PLAYGROUND SDK LIFECYCLE REPORTING ---
  usePlaygroundGameLifecycle(gameState, sdk);

  // Win / Defeat audio stingers
  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      gameAudio.playVictoryFanfare();
    } else if (gameState.status === 'GAME_OVER') {
      gameAudio.playDefeatMotif();
    }
  }, [gameState.status]);

  // Auto-start when ?autoplay is in URL
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      assetsReady &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame, assetsReady]);

  // --- TURN PROGRESSION & COMBAT RESOLUTION ---
  const advanceTurn = useCallback(
    (fromIndex: number, latestCompetitors: Competitor[]) => {
      if (gameStateRef.current.status !== 'PLAYING') return;
      const didClose = closeBookSmoothly();
      const nextIdx = (fromIndex + 1) % latestCompetitors.length;
      const nextComp = latestCompetitors[nextIdx];
      setActiveTurnIdx(nextIdx);
      activeTurnIdxRef.current = nextIdx;
      setSelectedShooterBox(null);

      // Check Rest After Shot house rule
      if (nextComp && nextComp.restTurns > 0) {
        const updated = latestCompetitors.map((c, idx) =>
          idx === nextIdx ? {...c, restTurns: Math.max(0, c.restTurns - 1)} : c,
        );
        competitorsRef.current = updated;
        setCompetitors(updated);
        setStatusBanner(`${nextComp.name} rests after firing!`);
        gameAudio.playErrorBuzz();
        pushLog({
          actorName: nextComp.name,
          actorInk: nextComp.inkHex,
          summary: 'Resting (skipped turn after shot)',
          kind: 'rest',
        });
        if (setupRef.current.mode === 'local') {
          const swapped = [latestCompetitors[1], latestCompetitors[0]].filter(Boolean) as Competitor[];
          competitorsRef.current = swapped;
          setCompetitors(swapped);
          setActiveTurnIdx(0);
          activeTurnIdxRef.current = 0;
          setTurnPhase('PLAYER_FLIP');
          turnPhaseRef.current = 'PLAYER_FLIP';
          setStatusBanner(`${swapped[0]?.name ?? 'Friend'}'s turn! Flip the book to roll a page.`);
          return;
        }
        setTurnPhase('CPU_THINKING');
        turnPhaseRef.current = 'CPU_THINKING';
        const restDelayMs = Math.max(
          760,
          didClose ? getConfig('bookCloseDurationMs') + 300 : 720,
        );
        scheduleTimer(() => {
          advanceTurn(nextIdx, updated);
        }, restDelayMs);
        return;
      }

      if (setupRef.current.mode === 'local') {
        const swapped = [latestCompetitors[1], latestCompetitors[0]].filter(Boolean) as Competitor[];
        competitorsRef.current = swapped;
        setCompetitors(swapped);
        const nextLocal = swapped[0];
        setViewedRivalIdx(1);
        setTurnPhase('PLAYER_FLIP');
        turnPhaseRef.current = 'PLAYER_FLIP';
        setActiveTurnIdx(0);
        activeTurnIdxRef.current = 0;
        setSelectedShooterBox(null);
        setStatusBanner(`${nextLocal?.name ?? 'Friend'}'s turn! Flip the book to roll a page.`);
        return;
      }

      if (nextIdx === 0) {
        const humanArmed = nextComp?.boxes.some((b) => b.stage >= 6);
        setTurnPhase('PLAYER_FLIP');
        turnPhaseRef.current = 'PLAYER_FLIP';
        setStatusBanner(
          humanArmed
            ? 'Your turn! Flip the book or tap an armed box to shoot!'
            : 'Your turn! Flip the book to roll a page.',
        );
      } else {
        setViewedRivalIdx(nextIdx);
        setTurnPhase('CPU_THINKING');
        turnPhaseRef.current = 'CPU_THINKING';
        setStatusBanner(`${nextComp.name} is reaching for the textbook...`);
      }
    },
    [closeBookSmoothly, pushLog, scheduleTimer],
  );

  const resolveDuelKnockout = useCallback(
    (duelId: number) => {
      if (resolvedDuelIdsRef.current.has(duelId)) return;
      const ctx = duelResolutionRef.current;
      if (!ctx || ctx.duelId !== duelId) return;

      resolvedDuelIdsRef.current.add(duelId);
      clearDuelTimers();
      duelResolutionRef.current = null;
      if (activeDuelRef.current?.id === duelId) {
        activeDuelRef.current = null;
        setActiveDuel(null);
      }

      if (gameStateRef.current.status !== 'PLAYING') return;

      const {
        shooterCompIdx,
        targetCompIdx,
        targetBoxIdx,
        victimPrevStage,
        weaponName,
        shooterName,
        shooterInk,
        victimName,
        victimDigit,
        victimIsCpu,
        shooterIsCpu,
      } = ctx;

      const resolved = competitorsRef.current.map((c, cIdx) => {
        if (cIdx === targetCompIdx) {
          return {
            ...c,
            boxes: c.boxes.map((b, bIdx) =>
              bIdx === targetBoxIdx
                ? {
                    ...b,
                    stage: 0,
                    partStyles: createEmptyPartStyles(),
                    shotsFired: 0,
                    rebuildHits: 0,
                    lastSketchedStage: 0,
                    crossOutActive: false,
                    erasing: false,
                  }
                : b,
            ),
          };
        }
        if (cIdx === shooterCompIdx) {
          return {...c, kills: c.kills + 1};
        }
        return c;
      });

      competitorsRef.current = resolved;
      setCompetitors(resolved);

      // Subtle board-sync crumb pop directly on the freshly cleared box
      const victimComp = resolved[targetCompIdx];
      if (victimComp) {
        const wipeRect = getBoxRectRelativeToPlayfield(
          victimComp.id,
          targetBoxIdx,
        );
        spawnParticles(
          wipeRect.figLeft + wipeRect.figW * 0.5,
          wipeRect.figTop + wipeRect.figH * 0.5,
          14,
          'crumb',
          ['#F29B9B', '#FDF8EC', '#7AA6D6'],
        );
      }

      const updatedShooter = resolved[shooterCompIdx];
      const killsGoal = rulesRef.current.killsToWin;

      pushLog({
        actorName: shooterName,
        actorInk: shooterInk,
        summary: `Erased ${victimName} #${victimDigit} with ${weaponName} (${updatedShooter.kills}/${killsGoal} KO)`,
        kind: 'shot',
      });

      let newScore = gameStateRef.current.score;
      if (!shooterIsCpu) {
        const koPts =
          getConfig('scorePerKnockout') +
          victimPrevStage * getConfig('scorePerVictimStageBonus');
        newScore += koPts;
        setGameState((prev) => ({...prev, score: newScore}));
        setMatchStats((prev) => ({...prev, humanKills: updatedShooter.kills}));
        gameAudio.playCoinPickup();
      }

      if (!shooterIsCpu && victimIsCpu && victimComp) {
        lastWipedRivalRef.current = {
          compId: victimComp.id,
          at: performance.now(),
        };
        if (victimPrevStage >= 6) {
          matchArmedErasedRef.current = true;
        }
      }
      if (shooterIsCpu && !victimIsCpu) {
        matchHumanBoxesLostRef.current += 1;
      }

      if (updatedShooter.kills >= killsGoal) {
        setTurnPhase('MATCH_OVER');
        turnPhaseRef.current = 'MATCH_OVER';
        setWinnerName(updatedShooter.name);
        winnerCompIdRef.current = updatedShooter.id;
        setIsEmoteTrayOpen(false);

        const humanWon = !updatedShooter.isCpu;
        const beatChallenge = humanWon && Boolean(activeChallengeRef.current);
        challengeBeatenRef.current = beatChallenge;
        setChallengeBeaten(beatChallenge);
        if (!matchRecordedRef.current) {
          matchRecordedRef.current = true;
          const humanComp = resolved[0];
          const {profile: nextProfile, report} = recordMatchEnd(
            profileRef.current,
            {
              mode: setupRef.current.mode,
              won: humanWon,
              difficulty: setupRef.current.difficulty,
              humanKills: humanComp?.kills ?? 0,
              partsDrawn: matchPartsSketchedRef.current,
              pagesFlipped: matchPagesFlippedRef.current,
              turnsTaken: matchTurnsTakenRef.current,
              humanBoxesLost: matchHumanBoxesLostRef.current,
              reachedAll4Bullet: matchReachedAll4BulletRef.current,
              erasedArmedOpponent: matchArmedErasedRef.current,
              sharedRollBonusHit: matchSharedRollHitRef.current,
              playerDigits: humanComp?.boxes.map((b) => b.digit) ?? [],
              challengeBeaten: beatChallenge,
            },
          );
          profileRef.current = nextProfile;
          setProfile(nextProfile);
          setLastRewardReport(report);

          // Record finished vs CPU / local duel for Last Bench Wall pinning
          const equippedGun =
            humanComp?.boxes.find((b) => b.partStyles.gun !== null)?.partStyles.gun ?? 0;
          const weaponName =
            PART_STYLE_CATALOG.gun.variants[equippedGun]?.name ?? 'Pistol';
          recordFinishedDuel({
            kills_for: humanComp?.kills ?? 0,
            kills_against: matchHumanBoxesLostRef.current,
            pages_flipped: matchPagesFlippedRef.current,
            bullets_fired: humanComp?.shotsFiredTotal ?? 0,
            best_streak: nextProfile.totals.currentWinStreak,
            weapon: weaponName,
            mode: setupRef.current.mode,
            rival_name: resolved[1]?.name ?? 'CPU',
            nickname: humanComp?.name ?? setupRef.current.playerName,
            ink: humanComp?.inkHex ?? '#2563EB',
            rank: getRankForScore(nextProfile.duelScore).label,
          }).then((saved) => setQuickPinMatch(saved));
        }

        if (humanWon) {
          const finalScore = newScore + getConfig('victoryBonus');
          setGameState((prev) => ({
            ...prev,
            score: finalScore,
            status: 'VICTORY',
          }));
          setStats((prev) => {
            const nextStats: PlayerStats = {
              bestScore: Math.max(prev.bestScore, finalScore),
              winStreak: prev.winStreak + 1,
              bestStreak: Math.max(prev.bestStreak, prev.winStreak + 1),
              wins: prev.wins + 1,
            };
            saveStats(nextStats);
            return nextStats;
          });

          const centerW = vfxSizeRef.current.width * 0.5;
          const centerH = vfxSizeRef.current.height * 0.45;
          spawnParticles(centerW, centerH, 34, 'sparkle', [
            '#FACC15',
            '#F59E0B',
            '#FEF08A',
            '#D85A30',
          ]);

          const defeatedCpu = victimIsCpu
            ? resolved[targetCompIdx]
            : resolved.find((c) => c.isCpu);
          if (defeatedCpu) {
            scheduleEmoteTimer(() => {
              if (gameStateRef.current.status !== 'VICTORY') return;
              const reactId: EmoteId = Math.random() < 0.55 ? 'cry' : 'angry';
              triggerRivalEmote(defeatedCpu, reactId, true, true);
            }, 480);
          }
        } else {
          setStats((prev) => {
            const nextStats: PlayerStats = {
              ...prev,
              bestScore: Math.max(prev.bestScore, newScore),
              winStreak: 0,
            };
            saveStats(nextStats);
            return nextStats;
          });
          setGameState((prev) => ({
            ...prev,
            score: newScore,
            status: 'GAME_OVER',
          }));

          scheduleEmoteTimer(() => {
            if (gameStateRef.current.status !== 'GAME_OVER') return;
            const reactId: EmoteId = Math.random() < 0.55 ? 'smug' : 'laugh';
            triggerRivalEmote(updatedShooter, reactId, false, true);
          }, 480);
        }
        return;
      }

      if (shooterIsCpu && !victimIsCpu) {
        scheduleEmoteTimer(() => {
          if (gameStateRef.current.status !== 'PLAYING') return;
          const reactId: EmoteId = Math.random() < 0.5 ? 'laugh' : 'smug';
          triggerRivalEmote(updatedShooter, reactId, false, false);
        }, 360);
      } else if (!shooterIsCpu && victimIsCpu && victimPrevStage >= 3) {
        const hurtCpu = resolved[targetCompIdx];
        if (hurtCpu) {
          scheduleEmoteTimer(() => {
            if (gameStateRef.current.status !== 'PLAYING') return;
            const reactId: EmoteId = Math.random() < 0.55 ? 'angry' : 'cry';
            triggerRivalEmote(hurtCpu, reactId, true, false);
          }, 360);
        }
      }

      advanceTurn(shooterCompIdx, resolved);
    },
    [
      advanceTurn,
      clearDuelTimers,
      getBoxRectRelativeToPlayfield,
      pushLog,
      scheduleEmoteTimer,
      spawnParticles,
      triggerRivalEmote,
    ],
  );

  const handleSkipDuel = useCallback(() => {
    const curr = activeDuelRef.current;
    const ctx = duelResolutionRef.current;
    if (!curr || !ctx || curr.id !== ctx.duelId) return;
    if (curr.beat === 'wipe') return;

    clearDuelTimers();
    const skipWipeMs = 280;
    const next: DuelCutsceneState = {
      ...curr,
      beat: 'wipe',
      wipeDurationMs: skipWipeMs,
      skipGraceActive: false,
      beatNonce: nonceRef.current++,
    };
    activeDuelRef.current = next;
    setActiveDuel(next);
    gameAudio.playEraserScrub(ctx.eraserMode);

    // Visually mark victim box erasing on the main notebook board behind the sweeping panel
    const withErasing = competitorsRef.current.map((c, cIdx) =>
      cIdx !== ctx.targetCompIdx
        ? c
        : {
            ...c,
            boxes: c.boxes.map((b, bIdx) =>
              bIdx === ctx.targetBoxIdx
                ? {...b, crossOutActive: false, erasing: true}
                : b,
            ),
          },
    );
    competitorsRef.current = withErasing;
    setCompetitors(withErasing);

    scheduleDuelTimer(() => {
      resolveDuelKnockout(curr.id);
    }, skipWipeMs);
  }, [clearDuelTimers, resolveDuelKnockout, scheduleDuelTimer]);

  const executeShot = useCallback(
    (
      shooterCompIdx: number,
      shooterBoxIdx: number,
      targetCompIdx: number,
      targetBoxIdx: number,
    ) => {
      const currentList = competitorsRef.current;
      const shooter = currentList[shooterCompIdx];
      const victim = currentList[targetCompIdx];
      if (!shooter || !victim) return;

      const shooterBox = shooter.boxes[shooterBoxIdx];
      const victimBox = victim.boxes[targetBoxIdx];
      if (!shooterBox || !victimBox || shooterBox.stage < 6) return;

      // Track real shots fired & snapshot customized fighters for the Share Score Card
      if (!shooter.isCpu) {
        matchBulletsFiredRef.current += 1;
        lastFeaturedHumanBoxRef.current = {
          name: shooter.name,
          inkHex: shooter.inkHex,
          specialInkId: shooter.specialInkId,
          penStyleId: shooter.penStyleId,
          isCpu: false,
          stage: shooterBox.stage,
          partStyles: {...shooterBox.partStyles},
          kills: shooter.kills + 1,
          digit: shooterBox.digit,
        };
      } else {
        lastFeaturedRivalBoxRef.current = {
          name: shooter.name,
          inkHex: shooter.inkHex,
          isCpu: true,
          stage: shooterBox.stage,
          partStyles: {...shooterBox.partStyles},
          kills: shooter.kills + 1,
          digit: shooterBox.digit,
        };
      }
      if (!victim.isCpu && victimBox.stage > 0 && !lastFeaturedHumanBoxRef.current) {
        lastFeaturedHumanBoxRef.current = {
          name: victim.name,
          inkHex: victim.inkHex,
          specialInkId: victim.specialInkId,
          penStyleId: victim.penStyleId,
          isCpu: false,
          stage: victimBox.stage,
          partStyles: {...victimBox.partStyles},
          kills: victim.kills,
          digit: victimBox.digit,
        };
      } else if (victim.isCpu && victimBox.stage > 0 && !lastFeaturedRivalBoxRef.current) {
        lastFeaturedRivalBoxRef.current = {
          name: victim.name,
          inkHex: victim.inkHex,
          isCpu: true,
          stage: victimBox.stage,
          partStyles: {...victimBox.partStyles},
          kills: victim.kills,
          digit: victimBox.digit,
        };
      }

      // Ensure the involved rival is visible on the upper notebook row
      if (targetCompIdx > 0) {
        setViewedRivalIdx(targetCompIdx);
      } else if (shooterCompIdx > 0) {
        setViewedRivalIdx(shooterCompIdx);
      }

      clearDuelTimers();
      setTurnPhase('SHOT_ANIM');
      turnPhaseRef.current = 'SHOT_ANIM';
      setSelectedShooterBox(null);
      setIsEmoteTrayOpen(false);
      setIsRollLogOpen(false);

      const victimPrevStage = victimBox.stage;
      const victimPartStylesSnapshot = {...victimBox.partStyles};
      const attackerPartStylesSnapshot = {...shooterBox.partStyles};
      const restRule = rulesRef.current.restAfterShot;
      const weaponVariant: PartVariant = shooterBox.partStyles.gun ?? 0;
      const weaponName = PART_STYLE_CATALOG.gun.variants[weaponVariant].name;
      const defenderArmed = victimPrevStage >= 5;
      const defenderGhost = victimPrevStage === 0;
      const defenderWeaponVariant: PartVariant | null = defenderArmed
        ? victimBox.partStyles.gun ?? 0
        : null;
      const mode = rulesRef.current.cutsceneMode ?? 'full';
      const timings = getDuelTimings(weaponVariant, mode);
      const eraserMode: EraserWipeMode =
        weaponVariant === 1
          ? 'diagonal'
          : weaponVariant === 2
            ? 'scrub'
            : weaponVariant === 3
              ? 'fast-sweep'
              : 'sweep';

      const duelId = nonceRef.current++;

      // 1. Spend shooter's bullet & increment reload counters (preserving partStyles.gun intact!)
      const afterFire = currentList.map((c, cIdx) => {
        if (cIdx !== shooterCompIdx) return c;
        return {
          ...c,
          shotsFiredTotal: c.shotsFiredTotal + 1,
          restTurns: restRule ? 1 : c.restTurns,
          boxes: c.boxes.map((b, bIdx) =>
            bIdx === shooterBoxIdx
              ? {
                  ...b,
                  stage: 5,
                  shotsFired: b.shotsFired + 1,
                  rebuildHits: 0,
                }
              : b,
          ),
        };
      });
      competitorsRef.current = afterFire;
      setCompetitors(afterFire);

      setStatusBanner(
        weaponVariant === 1
          ? `${shooter.name} (#${shooterBox.digit}) slices ${victim.name} (#${victimBox.digit}) with Katana!`
          : `${shooter.name} (#${shooterBox.digit}) duels ${victim.name} (#${victimBox.digit}) with ${weaponName}!`,
      );

      duelResolutionRef.current = {
        duelId,
        shooterCompIdx,
        shooterBoxIdx,
        targetCompIdx,
        targetBoxIdx,
        victimPrevStage,
        weaponName,
        shooterName: shooter.name,
        shooterInk: shooter.inkHex,
        victimName: victim.name,
        victimDigit: victimBox.digit,
        victimIsCpu: victim.isCpu,
        shooterIsCpu: shooter.isCpu,
        eraserMode,
      };

      const patchDuel = (patch: Partial<DuelCutsceneState>) => {
        if (activeDuelRef.current?.id !== duelId) return;
        const next: DuelCutsceneState = {...activeDuelRef.current, ...patch};
        activeDuelRef.current = next;
        setActiveDuel(next);
      };

      const initialDuel: DuelCutsceneState = {
        id: duelId,
        mode,
        weaponVariant,
        defenderWeaponVariant,
        beat: 'intro',
        attackerCompIdx: shooterCompIdx,
        attackerId: shooter.id,
        attackerName: shooter.name,
        attackerInk: shooter.inkHex,
        attackerSpecialInk: shooter.specialInkId,
        attackerPenStyle: shooter.penStyleId,
        attackerDigit: shooterBox.digit,
        attackerBoxIdx: shooterBoxIdx,
        attackerStage: 6,
        attackerPartStyles: attackerPartStylesSnapshot,
        defenderCompIdx: targetCompIdx,
        defenderId: victim.id,
        defenderName: victim.name,
        defenderInk: victim.inkHex,
        defenderSpecialInk: victim.specialInkId,
        defenderPenStyle: victim.penStyleId,
        defenderDigit: victimBox.digit,
        defenderBoxIdx: targetBoxIdx,
        defenderStage: victimPrevStage,
        defenderPartStyles: victimPartStylesSnapshot,
        defenderArmed,
        defenderGhost,
        totalDurationMs: timings.doneAt,
        wipeDurationMs: timings.wipeDurationMs,
        skipGraceActive: true,
        beatNonce: nonceRef.current++,
        burstIndex: 0,
      };
      activeDuelRef.current = initialDuel;
      setActiveDuel(initialDuel);

      // Intro foley
      gameAudio.playDuelWhoosh();
      if (weaponVariant === 1) {
        gameAudio.playHoverMicroTone();
      } else if (weaponVariant === 3) {
        gameAudio.playGatlingSpinUp();
      }

      // Release ~180ms tap-to-skip grace delay
      scheduleDuelTimer(() => {
        patchDuel({skipGraceActive: false});
      }, 180);

      // --- BEAT 2: EXCHANGE (Armed counter-shot/spark clash or unarmed panic/duck) ---
      scheduleDuelTimer(() => {
        if (activeDuelRef.current?.id !== duelId) return;
        patchDuel({beat: 'exchange', beatNonce: nonceRef.current++, burstIndex: 0});

        const isBladeClash =
          weaponVariant === 1 || defenderWeaponVariant === 1;
        if (defenderArmed) {
          gameAudio.playDuelSparkClang(isBladeClash);
        }

        if (weaponVariant === 1) {
          gameAudio.playKatanaShing();
        } else if (weaponVariant === 2) {
          const stepMs = mode === 'fast' ? 85 : 165;
          [0, 1, 2].forEach((idx) => {
            scheduleDuelTimer(() => {
              if (activeDuelRef.current?.id !== duelId) return;
              patchDuel({burstIndex: idx});
              gameAudio.playAkBurstShot(idx);
            }, idx * stepMs);
          });
        } else if (weaponVariant === 3) {
          const count = mode === 'fast' ? 5 : 8;
          const stepMs = Math.max(
            42,
            Math.floor((timings.finishAt - timings.exchangeAt) / count),
          );
          for (let i = 0; i < count; i++) {
            scheduleDuelTimer(() => {
              if (activeDuelRef.current?.id !== duelId) return;
              patchDuel({burstIndex: i});
              gameAudio.playGatlingRattlePop(i);
            }, i * stepMs);
          }
        }
      }, timings.exchangeAt);

      // --- BEAT 3: FINISH (Attacker breaks through!) ---
      scheduleDuelTimer(() => {
        if (activeDuelRef.current?.id !== duelId) return;
        patchDuel({beat: 'finish', beatNonce: nonceRef.current++});

        if (weaponVariant === 0) {
          gameAudio.playPistolPop();
        } else if (weaponVariant === 1) {
          gameAudio.playPaperSnip();
        } else if (weaponVariant === 2) {
          gameAudio.playDuelShieldCrack();
        } else if (weaponVariant === 3) {
          gameAudio.playGatlingKoImpact();
        }
      }, timings.finishAt);

      // --- BEAT 4: STAMP (KO! / POOF! + dizzy tumble foley) ---
      scheduleDuelTimer(() => {
        if (activeDuelRef.current?.id !== duelId) return;
        patchDuel({beat: 'stamp', beatNonce: nonceRef.current++});
        gameAudio.playDuelTumble(defenderGhost);
      }, timings.stampAt);

      // --- BEAT 5: ERASER WIPE ---
      scheduleDuelTimer(() => {
        if (activeDuelRef.current?.id !== duelId) return;
        patchDuel({beat: 'wipe', beatNonce: nonceRef.current++});
        gameAudio.playEraserScrub(eraserMode);

        // Visually sync target box erasing beneath the comic panel
        const withErasing = competitorsRef.current.map((c, cIdx) =>
          cIdx !== targetCompIdx
            ? c
            : {
                ...c,
                boxes: c.boxes.map((b, bIdx) =>
                  bIdx === targetBoxIdx
                    ? {...b, crossOutActive: false, erasing: true}
                    : b,
                ),
              },
        );
        competitorsRef.current = withErasing;
        setCompetitors(withErasing);
      }, timings.wipeAt);

      // --- RESOLUTION ---
      scheduleDuelTimer(() => {
        resolveDuelKnockout(duelId);
      }, timings.doneAt);
    },
    [clearDuelTimers, resolveDuelKnockout, scheduleDuelTimer],
  );

  // --- SHARED POST-ROLL RESOLUTION (runs directly or right after human/CPU Style Pick) ---
  const finishRollResolution = useCallback(
    (
      actorIdx: number,
      latestCompetitors: Competitor[],
      page: number,
      digit: number,
      anyMatched: boolean,
      matchedSummaries: string[],
      customBanner?: string,
    ) => {
      const actor = latestCompetitors[actorIdx];
      if (!actor || gameStateRef.current.status !== 'PLAYING') return;

      const summaryText =
        matchedSummaries.length > 0
          ? matchedSummaries.join(' · ')
          : rulesRef.current.shareRoll
            ? `Miss — no box has #${digit}`
            : `Miss — ${actor.name} has no #${digit}`;

      pushLog({
        actorName: actor.name,
        actorInk: actor.inkHex,
        page,
        digit,
        summary: summaryText,
        kind: 'roll',
      });

      const actorArmedBox = actor.boxes.find((b) => b.stage >= 6);

      if (actorIdx === 0) {
        if (actorArmedBox) {
          setSelectedShooterBox(actorArmedBox.index);
          setTurnPhase('PLAYER_SHOOT');
          turnPhaseRef.current = 'PLAYER_SHOOT';
          setStatusBanner(
            `Box #${actorArmedBox.digit} is ARMED! Tap any rival box to erase it!`,
          );
        } else {
          setStatusBanner(
            customBanner ??
              (anyMatched
                ? matchedSummaries[0] ?? `Digit ${digit} — sketched!`
                : `No #${digit} box — miss!`),
          );
          scheduleTimer(() => {
            advanceTurn(0, latestCompetitors);
          }, 820);
        }
      } else {
        if (actorArmedBox) {
          setStatusBanner(`${actor.name} loaded an ink bullet! Aiming...`);
          const choice = chooseCpuShotTarget(
            latestCompetitors,
            actorIdx,
            setupRef.current.difficulty,
            assistOnRef.current,
          );
          scheduleTimer(() => {
            if (choice) {
              executeShot(
                actorIdx,
                choice.shooterBoxIndex,
                choice.targetCompIndex,
                choice.targetBoxIndex,
              );
            } else {
              advanceTurn(actorIdx, latestCompetitors);
            }
          }, assistOnRef.current ? 860 : 660);
        } else {
          setStatusBanner(
            customBanner ??
              (anyMatched
                ? matchedSummaries[0] ?? `${actor.name} sketched #${digit}!`
                : `${actor.name} missed on #${digit}!`),
          );
          scheduleTimer(() => {
            advanceTurn(actorIdx, latestCompetitors);
          }, 800);
        }
      }
    },
    [advanceTurn, executeShot, pushLog, scheduleTimer],
  );

  // --- NON-BLOCKING CPU STYLE-PICK SHOWCASE (~0.89s sweep -> lock -> commit + pen draw) ---
  const startCpuStyleShowcase = useCallback(
    (
      actorIdx: number,
      page: number,
      digit: number,
      cpuPicks: PendingCpuStylePick[],
      otherMatchedSummaries: string[],
      hasNewlyArmed: boolean,
    ) => {
      if (cpuPicks.length === 0 || gameStateRef.current.status !== 'PLAYING') {
        return;
      }
      const primaryPick =
        cpuPicks.find((p) => p.compIndex === actorIdx) ?? cpuPicks[0];
      const partMeta = PART_STYLE_CATALOG[primaryPick.partKey];
      const chosenName = partMeta.variants[primaryPick.chosenVariant].name;
      const sweepSeq = buildCpuSweepSequence(primaryPick.chosenVariant);

      // Make sure the featured CPU's boxes are visible on the upper notebook half
      setViewedRivalIdx(primaryPick.compIndex);
      setTurnPhase('CPU_PICK_STYLE');
      turnPhaseRef.current = 'CPU_PICK_STYLE';
      setStatusBanner(
        `${primaryPick.compName} — Box #${primaryPick.digit}: Picking ${partMeta.label}...`,
      );
      setCpuStyleShowcase({
        primaryPick,
        extraCount: cpuPicks.length - 1,
        highlightedVariant: sweepSeq[0],
        isLocked: false,
      });
      gameAudio.playHoverMicroTone();

      scheduleTimer(() => {
        if (gameStateRef.current.status !== 'PLAYING') return;
        setCpuStyleShowcase((curr) =>
          curr ? {...curr, highlightedVariant: sweepSeq[1]} : null,
        );
        gameAudio.playHoverMicroTone();
      }, CPU_STYLE_PICK_TIMING.stepMs);

      scheduleTimer(() => {
        if (gameStateRef.current.status !== 'PLAYING') return;
        setCpuStyleShowcase((curr) =>
          curr ? {...curr, highlightedVariant: sweepSeq[2]} : null,
        );
        gameAudio.playHoverMicroTone();
      }, CPU_STYLE_PICK_TIMING.stepMs * 2);

      scheduleTimer(() => {
        if (gameStateRef.current.status !== 'PLAYING') return;
        setCpuStyleShowcase((curr) =>
          curr
            ? {
                ...curr,
                highlightedVariant: primaryPick.chosenVariant,
                isLocked: true,
              }
            : null,
        );
        setStatusBanner(
          primaryPick.partKey === 'gun'
            ? `${primaryPick.compName} picked ${chosenName}!`
            : `${primaryPick.compName} picked ${chosenName} ${partMeta.label}!`,
        );
        gameAudio.playCrispClick();
      }, CPU_STYLE_PICK_TIMING.lockAtMs);

      scheduleTimer(() => {
        if (gameStateRef.current.status !== 'PLAYING') return;
        setCpuStyleShowcase(null);

        const {competitors: updated, summaries, bannerText} =
          applyCpuStylePicks(competitorsRef.current, cpuPicks, primaryPick);
        competitorsRef.current = updated;
        setCompetitors(updated);

        // Equipped sound-pack sketch foley + confirm synced with CPU SVG draw-in
        gameAudio.playSketchSound();
        if (hasNewlyArmed) {
          gameAudio.playPowerupChime();
        } else {
          gameAudio.playConfirmSelect();
        }

        finishRollResolution(
          actorIdx,
          updated,
          page,
          digit,
          true,
          [...summaries, ...otherMatchedSummaries],
          bannerText,
        );
      }, CPU_STYLE_PICK_TIMING.commitAtMs);
    },
    [finishRollResolution, scheduleTimer],
  );

  // --- LIVE MODULAR STYLE PICKER CONFIRMATION ---
  const handlePickPartStyle = useCallback(
    (variant: HeadVariant) => {
      const pending = pendingStylePickRef.current;
      if (!pending || gameStateRef.current.status !== 'PLAYING') return;

      pendingStylePickRef.current = null;
      setPendingStylePick(null);

      const {
        competitors: updated,
        summary,
        styleName,
      } = applyHumanStylePick(competitorsRef.current, pending, variant);
      competitorsRef.current = updated;
      setCompetitors(updated);

      setGameState((prev) => ({
        ...prev,
        score: prev.score + getConfig('scorePerPart'),
      }));
      matchPartsSketchedRef.current += 1;
      if (rulesRef.current.shareRoll && pending.actorIdx !== 0) {
        matchSharedRollHitRef.current = true;
      }

      // Tactile equipped sound-pack sketch foley + confirm as the chosen part draws in
      gameAudio.playSketchSound();
      gameAudio.playConfirmSelect();

      const combinedSummaries = [summary, ...pending.otherMatchedSummaries];
      const humanBanner =
        pending.partKey === 'gun'
          ? `${updated[0]?.name ?? 'You'} equipped ${styleName} on #${pending.digit}!`
          : `${updated[0]?.name ?? 'You'} sketched ${styleName} ${PART_STYLE_CATALOG[pending.partKey].label} on #${pending.digit}!`;

      // Under Share Roll, if one or more CPU boxes also earned Stage 1..4 on this roll,
      // run the non-blocking CPU Style Showcase cleanly after the human modal closes.
      if (pending.deferredCpuStylePicks.length > 0) {
        setTurnPhase('CPU_PICK_STYLE');
        turnPhaseRef.current = 'CPU_PICK_STYLE';
        setStatusBanner(humanBanner);
        scheduleTimer(() => {
          startCpuStyleShowcase(
            pending.actorIdx,
            pending.page,
            pending.digit,
            pending.deferredCpuStylePicks,
            combinedSummaries,
            pending.otherNewlyArmedIds.length > 0,
          );
        }, 220);
        return;
      }

      finishRollResolution(
        pending.actorIdx,
        updated,
        pending.page,
        pending.digit,
        true,
        combinedSummaries,
        humanBanner,
      );
    },
    [finishRollResolution, scheduleTimer, startCpuStyleShowcase],
  );

  const handleRandomPartStyle = useCallback(() => {
    const pending = pendingStylePickRef.current;
    if (pending && pending.partKey === 'head') {
      const pool = unlockedHeadVariantsRef.current;
      const pick = pool[Math.floor(Math.random() * pool.length)] ?? 0;
      handlePickPartStyle(pick);
      return;
    }
    handlePickPartStyle(randomPartVariant());
  }, [handlePickPartStyle]);

  // --- BOOK FLIP ACTION ---
  const performBookFlip = useCallback(
    (actorIdx: number) => {
      const currentList = competitorsRef.current;
      const actor = currentList[actorIdx];
      if (!actor || gameStateRef.current.status !== 'PLAYING') return;

      if (closeBookTimerRef.current !== null) {
        window.clearTimeout(closeBookTimerRef.current);
        closeBookTimerRef.current = null;
      }

      setTurnPhase('FLIPPING');
      turnPhaseRef.current = 'FLIPPING';
      setBookVisualState('opening');
      bookVisualStateRef.current = 'opening';
      setBookFlipNonce((n) => n + 1);
      setSelectedShooterBox(null);

      // Synchronized Web Audio hardcover lift + 3 staggered paper-leaf turn sounds
      gameAudio.playFootstepWood();
      scheduleTimer(() => {
        gameAudio.playCrispClick();
      }, 125);
      scheduleTimer(() => {
        gameAudio.playHoverMicroTone();
        gameAudio.playCrispClick();
      }, 225);
      scheduleTimer(() => {
        gameAudio.playCrispClick();
      }, 325);

      const flipMs = getConfig('flipDurationMs');

      // Rapid fluttering page numbers during animation
      const flutterSteps = 4;
      for (let i = 0; i < flutterSteps; i++) {
        scheduleTimer(() => {
          setFlipPreviewPage(Math.floor(Math.random() * 900) + 10);
        }, Math.floor((flipMs / (flutterSteps + 1)) * i));
      }

      scheduleTimer(() => {
        setBookVisualState('open');
        bookVisualStateRef.current = 'open';
        const humanDigits = currentList[0]?.boxes.map((b) => b.digit) ?? [];
        const {page, digit} = rollTextbookPage(
          humanDigits,
          actorIdx === 0,
          assistOnRef.current && !activeChallengeRef.current,
          pageRngRef.current ?? undefined,
        );
        if (digit >= 0 && digit <= 9) {
          matchDigitRollCountsRef.current[digit] =
            (matchDigitRollCountsRef.current[digit] ?? 0) + 1;
        }
        const rollNonce = nonceRef.current++;

        const result = applyRolledDigit(
          competitorsRef.current,
          actorIdx,
          digit,
          rulesRef.current,
          rollNonce,
          page,
          setupRef.current.difficulty,
        );

        competitorsRef.current = result.competitors;
        setCompetitors(result.competitors);
        setLastRoll({
          page,
          digit,
          actorId: actor.id,
          actorName: actor.name,
          actorInk: actor.inkHex,
          matchedCompIds: result.matchedCompIds,
          anyMatched: result.anyMatched,
          nonce: rollNonce,
        });
        matchTurnsTakenRef.current += 1;
        if (actorIdx === 0) {
          matchPagesFlippedRef.current += 1;
        }
        setMatchStats((prev) => ({...prev, turnsTaken: prev.turnsTaken + 1}));

        const humanAfterRoll = result.competitors[0];
        if (
          humanAfterRoll &&
          humanAfterRoll.boxes.every((b) => b.stage >= 6)
        ) {
          matchReachedAll4BulletRef.current = true;
        }

        if (result.humanPartsGained > 0) {
          matchPartsSketchedRef.current += result.humanPartsGained;
          if (rulesRef.current.shareRoll && actorIdx !== 0) {
            matchSharedRollHitRef.current = true;
          }
          const pts = result.humanPartsGained * getConfig('scorePerPart');
          setGameState((prev) => ({...prev, score: prev.score + pts}));
        }

        // Pause turn advancement when a human box earns Head/Body/Legs/Hands/Weapon (stages 1..5)
        // so the player can choose 1 of 4 modular hand-sketched variations live!
        if (result.pendingHumanStylePick) {
          if (result.newlyArmedIds.length > 0) {
            gameAudio.playPowerupChime();
          } else {
            gameAudio.playConfirmSelect();
          }
          const partKey = result.pendingHumanStylePick.partKey;
          const partLabel = PART_STYLE_CATALOG[partKey].label;
          setIsEmoteTrayOpen(false);
          setIsRollLogOpen(false);
          pendingStylePickRef.current = result.pendingHumanStylePick;
          setPendingStylePick(result.pendingHumanStylePick);
          setTurnPhase('PLAYER_PICK_STYLE');
          turnPhaseRef.current = 'PLAYER_PICK_STYLE';
          setStatusBanner(
            partKey === 'gun'
              ? `Box #${result.pendingHumanStylePick.digit} matched! Pick a Weapon!`
              : `Box #${result.pendingHumanStylePick.digit} matched! Pick a ${partLabel} style!`,
          );
          return;
        }

        // Showcase CPU rival's live 4-variation style pick before sketching onto its box
        if (result.pendingCpuStylePicks.length > 0) {
          startCpuStyleShowcase(
            actorIdx,
            page,
            digit,
            result.pendingCpuStylePicks,
            result.matchedSummaries,
            result.newlyArmedIds.length > 0,
          );
          return;
        }

        if (result.newlyArmedIds.length > 0) {
          gameAudio.playPowerupChime();
        } else if (result.anyMatched) {
          gameAudio.playSketchSound();
          gameAudio.playConfirmSelect();
        } else {
          gameAudio.playErrorBuzz();
        }

        finishRollResolution(
          actorIdx,
          result.competitors,
          page,
          digit,
          result.anyMatched,
          result.matchedSummaries,
        );
      }, flipMs);
    },
    [finishRollResolution, scheduleTimer, startCpuStyleShowcase],
  );

  // --- CPU TURN SCHEDULER (Waits for smooth book close & cleanly pauses in Menu / Notebook Hub) ---
  useEffect(() => {
    if (
      gameState.status !== 'PLAYING' ||
      isGameMenuOpen ||
      isHowToPlayOpen ||
      isNotebookOpen ||
      turnPhase !== 'CPU_THINKING' ||
      activeTurnIdx === 0 ||
      bookVisualState !== 'closed'
    ) {
      return;
    }

    const activeComp = competitorsRef.current[activeTurnIdx];
    if (!activeComp || !activeComp.isCpu) return;

    const closeMs = getConfig('bookCloseDurationMs');
    const configuredPace =
      getConfig('cpuTurnDelayMs') + (assistOnRef.current ? 260 : 0);
    // Preserve natural resting beat after closing finishes without inflating total turn cadence
    const postCloseBeatMs = Math.max(240, configuredPace - closeMs);

    const timerId = window.setTimeout(() => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isNotebookOpenRef.current ||
        turnPhaseRef.current !== 'CPU_THINKING' ||
        bookVisualStateRef.current !== 'closed'
      ) {
        return;
      }
      // If CPU already started turn armed (via Share Roll), it still flips first then fires
      performBookFlip(activeTurnIdx);
    }, postCloseBeatMs);

    return () => window.clearTimeout(timerId);
  }, [
    activeTurnIdx,
    bookVisualState,
    gameState.status,
    isGameMenuOpen,
    isHowToPlayOpen,
    isNotebookOpen,
    performBookFlip,
    turnPhase,
  ]);

  // --- HUMAN INTERACTION HANDLERS ---
  const human = competitors[0];
  const rivals = useMemo(() => competitors.slice(1), [competitors]);
  const safeRivalIdx =
    viewedRivalIdx >= 1 && viewedRivalIdx < competitors.length
      ? viewedRivalIdx
      : 1;
  const activeRival = competitors[safeRivalIdx] ?? competitors[1];

  const humanArmedBoxes = useMemo(
    () => (human ? human.boxes.filter((b) => b.stage >= 6) : []),
    [human],
  );

  const canHumanFlip =
    gameState.status === 'PLAYING' &&
    !isGameMenuOpen &&
    !isHowToPlayOpen &&
    !isNotebookOpen &&
    activeTurnIdx === 0 &&
    turnPhase === 'PLAYER_FLIP' &&
    bookVisualState === 'closed';

  const isHumanAiming =
    gameState.status === 'PLAYING' &&
    !isGameMenuOpen &&
    !isHowToPlayOpen &&
    !isNotebookOpen &&
    activeTurnIdx === 0 &&
    turnPhase === 'PLAYER_SHOOT' &&
    selectedShooterBox !== null;

  const handleFlipClick = useCallback(() => {
    if (!canHumanFlip) return;
    performBookFlip(0);
  }, [canHumanFlip, performBookFlip]);

  const handleEnterShootMode = useCallback(() => {
    if (
      gameState.status !== 'PLAYING' ||
      isGameMenuOpen ||
      isHowToPlayOpen ||
      activeTurnIdx !== 0
    ) {
      return;
    }
    if (humanArmedBoxes.length === 0) {
      gameAudio.playErrorBuzz();
      setStatusBanner('Build any stick figure to 6/6 (Bullet) to shoot!');
      return;
    }

    if (turnPhase === 'PLAYER_FLIP') {
      // Allow immediate shot if already armed from Share Roll!
      setSelectedShooterBox(humanArmedBoxes[0].index);
      setTurnPhase('PLAYER_SHOOT');
      turnPhaseRef.current = 'PLAYER_SHOOT';
      setStatusBanner(
        `Aiming Box #${humanArmedBoxes[0].digit} — tap any rival box to fire!`,
      );
      gameAudio.playCrispClick();
    } else if (turnPhase === 'PLAYER_SHOOT') {
      // Cycle between armed boxes if multiple are armed
      if (humanArmedBoxes.length > 1) {
        const curPos = humanArmedBoxes.findIndex(
          (b) => b.index === selectedShooterBox,
        );
        const nextBox =
          humanArmedBoxes[(curPos + 1) % humanArmedBoxes.length];
        setSelectedShooterBox(nextBox.index);
        setStatusBanner(
          `Switched to Box #${nextBox.digit} — tap any rival box to fire!`,
        );
        gameAudio.playCrispClick();
      }
    }
  }, [
    activeTurnIdx,
    gameState.status,
    humanArmedBoxes,
    isGameMenuOpen,
    isHowToPlayOpen,
    selectedShooterBox,
    turnPhase,
  ]);

  const handlePassShot = useCallback(() => {
    if (
      gameState.status !== 'PLAYING' ||
      activeTurnIdx !== 0 ||
      turnPhase !== 'PLAYER_SHOOT'
    ) {
      return;
    }
    gameAudio.playCrispClick();
    setSelectedShooterBox(null);
    advanceTurn(0, competitorsRef.current);
  }, [activeTurnIdx, advanceTurn, gameState.status, turnPhase]);

  const handleSelectOwnBox = useCallback(
    (boxIdx: number) => {
      if (
        gameState.status !== 'PLAYING' ||
        isGameMenuOpen ||
        isHowToPlayOpen ||
        activeTurnIdx !== 0
      ) {
        return;
      }
      if (turnPhase !== 'PLAYER_FLIP' && turnPhase !== 'PLAYER_SHOOT') return;
      const box = competitorsRef.current[0]?.boxes[boxIdx];
      if (!box || box.stage < 6) return;

      gameAudio.playCrispClick();
      setSelectedShooterBox(boxIdx);
      setTurnPhase('PLAYER_SHOOT');
      turnPhaseRef.current = 'PLAYER_SHOOT';
      setStatusBanner(
        `Box #${box.digit} selected! Tap any rival box to fire & erase it!`,
      );
    },
    [activeTurnIdx, gameState.status, isGameMenuOpen, isHowToPlayOpen, turnPhase],
  );

  const handleTargetRivalBox = useCallback(
    (rivalCompIdx: number, boxIdx: number) => {
      if (!isHumanAiming || selectedShooterBox === null) return;
      setPendingShot({rivalCompIdx, boxIdx});
    },
    [isHumanAiming, selectedShooterBox],
  );

  // --- KEYBOARD SHORTCUTS (Space/Enter, 1-4, S, E, M/Esc) ---
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isTextInput) return;

      // Ignore global shortcuts while the opening book cutscene is active
      if (!introDoneRef.current) return;

      const key = e.key;

      // While a Comic Duel Cutscene is playing, Space/Enter/Esc skips straight to the eraser wipe!
      if (
        activeDuelRef.current &&
        (key === ' ' || key === 'Enter' || key === 'Escape')
      ) {
        e.preventDefault();
        handleSkipDuel();
        return;
      }

      // E toggles Quick Emote Tray both mid-game AND on Victory/Defeat overlays
      if (
        (key === 'e' || key === 'E') &&
        !isGameMenuOpen &&
        !isHowToPlayOpen &&
        !isShareCardOpen &&
        !pendingStylePickRef.current &&
        !activeDuelRef.current
      ) {
        const st = gameStateRef.current.status;
        if (st === 'PLAYING' || st === 'VICTORY' || st === 'GAME_OVER') {
          e.preventDefault();
          setIsEmoteTrayOpen((prev) => !prev);
          gameAudio.playCrispClick();
          return;
        }
      }

      // Escape closes Notebook Hub or Emote Tray first before menu/back actions
      if (key === 'Escape' && isNotebookOpen) {
        e.preventDefault();
        setIsNotebookOpen(false);
        return;
      }
      if (key === 'Escape' && isEmoteTrayOpen) {
        e.preventDefault();
        setIsEmoteTrayOpen(false);
        return;
      }

      // Escape or M toggles menu / closes overlays
      if (key === 'Escape' || key === 'm' || key === 'M') {
        if (isHowToPlayOpen) {
          e.preventDefault();
          setIsHowToPlayOpen(false);
          return;
        }
        if (gameStateRef.current.status === 'PLAYING') {
          e.preventDefault();
          setIsEmoteTrayOpen(false);
          setIsGameMenuOpen((prev) => !prev);
          gameAudio.playCrispClick();
          return;
        }
        if (
          key === 'Escape' &&
          gameStateRef.current.status === 'START' &&
          !isGameMenuOpen
        ) {
          exitChat({}).catch(() => {});
          return;
        }
        if (
          key === 'Escape' &&
          (gameStateRef.current.status === 'GAME_OVER' ||
            gameStateRef.current.status === 'VICTORY')
        ) {
          e.preventDefault();
          returnToSetup();
          return;
        }
      }

      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpen ||
        isHowToPlayOpen ||
        isNotebookOpen
      ) {
        return;
      }

      // Prioritize Style Picker shortcuts (1-4 for all parts, 5-8 for owned bonus heads, R for Random) while open
      if (pendingStylePickRef.current) {
        const pending = pendingStylePickRef.current;
        if (key >= '1' && key <= '8') {
          const idx = parseInt(key, 10) - 1;
          if (pending.partKey === 'head') {
            const headOptions = unlockedHeadVariantsRef.current;
            if (idx < headOptions.length) {
              e.preventDefault();
              handlePickPartStyle(headOptions[idx]);
              return;
            }
          } else if (idx < 4) {
            e.preventDefault();
            handlePickPartStyle(idx as HeadVariant);
            return;
          }
        }
        if (key === 'r' || key === 'R') {
          e.preventDefault();
          handleRandomPartStyle();
          return;
        }
        return;
      }

      if (key === ' ' || key === 'Enter') {
        if (canHumanFlip) {
          e.preventDefault();
          handleFlipClick();
        }
        return;
      }

      if (key === 's' || key === 'S') {
        e.preventDefault();
        handleEnterShootMode();
        return;
      }

      if (key >= '1' && key <= '4') {
        const idx = parseInt(key, 10) - 1;
        e.preventDefault();
        if (isHumanAiming) {
          handleTargetRivalBox(safeRivalIdx, idx);
        } else {
          handleSelectOwnBox(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    canHumanFlip,
    exitChat,
    handleEnterShootMode,
    handleFlipClick,
    handlePickPartStyle,
    handleRandomPartStyle,
    handleSelectOwnBox,
    handleSkipDuel,
    handleTargetRivalBox,
    isEmoteTrayOpen,
    isGameMenuOpen,
    isHowToPlayOpen,
    isHumanAiming,
    isNotebookOpen,
    isShareCardOpen,
    returnToSetup,
    safeRivalIdx,
  ]);

  // --- 60FPS CANVAS VFX OVERLAY LOOP (Ballistic Ink Bullets, Sweeping Eraser, Particles) ---
  useEffect(() => {
    const syncSize = () => {
      const el = playfieldRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      vfxSizeRef.current = {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
      };
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    const ro =
      typeof ResizeObserver !== 'undefined' && playfieldRef.current
        ? new ResizeObserver(syncSize)
        : null;
    if (ro && playfieldRef.current) {
      ro.observe(playfieldRef.current);
    }
    return () => {
      window.removeEventListener('resize', syncSize);
      ro?.disconnect();
    };
  }, [assetsReady, gameState.status]);

  const updateVfx = (dt: number) => {
    if (isGameMenuOpenRef.current || isNotebookOpenRef.current) return;

    // Update bullets / weapon projectiles
    const nextBullets: BulletVfx[] = [];
    for (const b of bulletsVfxRef.current) {
      b.elapsed += dt;
      if (b.elapsed >= 0) {
        const t = Math.min(1, b.elapsed / Math.max(0.05, b.duration));
        const ease = 1 - Math.pow(1 - t, 2);
        const x = b.fromX + (b.toX - b.fromX) * ease;
        const arcHeight =
          b.arcHeight ??
          (b.weaponVariant === 1 ? -38 : b.weaponVariant === 3 ? -18 : -28);
        const arc = Math.sin(t * Math.PI) * arcHeight;
        const y = b.fromY + (b.toY - b.fromY) * ease + arc;
        b.trail.push({x, y});
        if (b.trail.length > 26) b.trail.shift();
      }
      if (b.elapsed < b.duration + 0.14) {
        nextBullets.push(b);
      }
    }
    bulletsVfxRef.current = nextBullets;

    // Update sweeping erasers
    const nextErasers: EraserVfx[] = [];
    for (const er of erasersVfxRef.current) {
      er.elapsed += dt;
      if (er.elapsed < er.duration) {
        nextErasers.push(er);
      }
    }
    erasersVfxRef.current = nextErasers;

    // Update particles
    const nextParticles: ParticleVfx[] = [];
    for (const p of particlesVfxRef.current) {
      p.life += dt;
      if (p.life >= p.maxLife) continue;
      if (p.shape === 'smoke') {
        p.vy -= 40 * dt;
        p.vx *= 0.94;
        p.size += 12 * dt;
      } else {
        p.vy += p.shape === 'sparkle' ? 140 * dt : 280 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      nextParticles.push(p);
    }
    particlesVfxRef.current = nextParticles;
  };

  const drawVfx = (ctx: CanvasRenderingContext2D) => {
    const {width, height} = vfxSizeRef.current;
    prepareCanvas(ctx, width, height);
    ctx.clearRect(0, 0, width, height);

    // 1. Draw weapon-matched ink projectile trails & heads
    for (const b of bulletsVfxRef.current) {
      if (b.elapsed < 0) continue;
      const t = Math.min(1, b.elapsed / Math.max(0.05, b.duration));
      if (b.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = b.weaponVariant === 1 ? '#D85A30' : b.color;
        ctx.lineWidth = b.weaponVariant === 1 ? 3.6 : b.weaponVariant === 3 ? 2.4 : 3;
        ctx.lineCap = 'round';
        ctx.setLineDash(b.weaponVariant === 1 ? [10, 5] : [4, 7]);
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 0.85) * 6);
        ctx.beginPath();
        ctx.moveTo(b.trail[0].x, b.trail[0].y);
        for (let i = 1; i < b.trail.length; i++) {
          ctx.lineTo(b.trail[i].x, b.trail[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (t < 1 && b.trail.length > 0) {
        const head = b.trail[b.trail.length - 1];
        const prev = b.trail.length > 1 ? b.trail[b.trail.length - 2] : {x: b.fromX, y: b.fromY};
        const angle = Math.atan2(head.y - prev.y, head.x - prev.x);
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(angle);

        if (b.weaponVariant === 1) {
          // Katana: swift curved crescent ink-slash wave
          ctx.fillStyle = '#D85A30';
          ctx.strokeStyle = '#2B2B2B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.quadraticCurveTo(2, -16, -9, -15);
          ctx.quadraticCurveTo(1, -5, 1, 0);
          ctx.quadraticCurveTo(1, 5, -9, 15);
          ctx.quadraticCurveTo(2, 16, 10, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Pistol (0), AK-47 (2), Gatling Gun (3): crisp ink-dot bullet
          const radius =
            b.radius ??
            (b.weaponVariant === 3 ? 4.5 : b.weaponVariant === 2 ? 5.5 : 6.5);
          ctx.fillStyle = '#D85A30';
          ctx.strokeStyle = '#2B2B2B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0, radius), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 2. Draw weapon-matched sweeping pink-and-blue rubber eraser prop using exact aspect ratio
    const eraserRatio = getConfig('assetEraserAspectRatio');
    const eraserImg = assets['eraser_prop'];
    for (const er of erasersVfxRef.current) {
      const p = Math.min(1, er.elapsed / Math.max(0.05, er.duration));
      let sweepX = 0;
      let sweepY = 0;
      let angle = -0.28;
      if (er.mode === 'diagonal') {
        // Katana: smooth diagonal glide along the cut line
        sweepX = (p - 0.5) * (er.boxW * 0.92);
        sweepY = (0.5 - p) * (er.boxH * 0.42);
        angle = -0.44;
      } else if (er.mode === 'scrub') {
        // AK-47: fast lively back-and-forth scrub across the box
        sweepX = Math.sin(p * Math.PI * 7) * (er.boxW * 0.36);
        sweepY = (p - 0.5) * (er.boxH * 0.56);
        angle = -0.22 + Math.sin(p * Math.PI * 7) * 0.2;
      } else if (er.mode === 'fast-sweep') {
        // Gatling: extra-fast wide sweeping pass clearing smoke, scribble & figure spotless
        sweepX = Math.sin(p * Math.PI * 3) * (er.boxW * 0.44);
        sweepY = (p - 0.5) * (er.boxH * 0.46);
        angle = -0.34 + Math.cos(p * Math.PI * 3) * 0.16;
      } else {
        // Pistol: clean left-to-right sweep across the target box
        sweepX = (p - 0.5) * (er.boxW * 0.92);
        sweepY = Math.sin(p * Math.PI * 2) * (er.boxH * 0.12);
        angle = -0.24 + Math.sin(p * Math.PI) * 0.08;
      }
      const targetH = Math.max(32, Math.min(54, er.boxH * 0.46));
      const targetW = targetH * eraserRatio;

      ctx.save();
      ctx.translate(er.centerX + sweepX, er.centerY + sweepY);
      ctx.rotate(angle);
      drawAsset(
        ctx,
        eraserImg,
        -targetW / 2,
        -targetH / 2,
        targetW,
        targetH,
        (fallbackCtx) => {
          fallbackCtx.fillStyle = '#F28B82';
          fallbackCtx.fillRect(-targetW / 2, -targetH / 2, targetW * 0.65, targetH);
          fallbackCtx.fillStyle = '#6B93C5';
          fallbackCtx.fillRect(
            -targetW / 2 + targetW * 0.65,
            -targetH / 2,
            targetW * 0.35,
            targetH,
          );
          fallbackCtx.strokeStyle = '#2B2B2B';
          fallbackCtx.lineWidth = 2;
          fallbackCtx.strokeRect(-targetW / 2, -targetH / 2, targetW, targetH);
        },
      );
      ctx.restore();
    }

    // 3. Draw eraser crumbs, smoke puffs, ink droplets, and gold star sparkles
    for (const p of particlesVfxRef.current) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'crumb') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
      } else if (p.shape === 'smoke') {
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, p.size), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.shape === 'sparkle') {
        ctx.beginPath();
        const r = Math.max(0, p.size);
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.32, -r * 0.32);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.32, r * 0.32);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.32, r * 0.32);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.32, -r * 0.32);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, p.size), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  const updateVfxRef = useRef(updateVfx);
  const drawVfxRef = useRef(drawVfx);
  updateVfxRef.current = updateVfx;
  drawVfxRef.current = drawVfx;

  useEffect(() => {
    if (!isPageVisible || !assetsReady) return;
    stepperRef.current = createFixedStepper(
      getConfig('stepMs'),
      getConfig('maxSubSteps'),
    );
    let raf = 0;
    const loop = (time: number) => {
      stepperRef.current?.(time, (dt) => updateVfxRef.current(dt));
      const ctx = vfxCanvasRef.current?.getContext('2d');
      if (ctx) drawVfxRef.current(ctx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assetsReady, isPageVisible]);

  const canStartFromSetup =
    setup.digits.length === 4 &&
    new Set(setup.digits).size === 4 &&
    (setup.mode === 'cpu' ||
      (setup.friendDigits.length === 4 &&
        new Set(setup.friendDigits).size === 4 &&
        setup.inkId !== setup.friendInkId));

  const activeSetupInk =
    INK_PALETTE.find((i) => i.id === setup.inkId) ?? INK_PALETTE[0];
  const activePickerInkHex =
    activeSpecialInkDef?.accentHex ?? activeSetupInk.hex;
  const activePickerSoftBg =
    activeSpecialInkDef?.softBg ?? activeSetupInk.softBg;

  const liveMatchDigits = useMemo(
    () => competitors[0]?.boxes.map((b) => b.digit) ?? setup.digits,
    [competitors, setup.digits],
  );

  const menuDigitsDirty = useMemo(
    () =>
      menuDraftDigits.length === 4 &&
      (menuDraftDigits.length !== liveMatchDigits.length ||
        menuDraftDigits.some((d, i) => d !== liveMatchDigits[i])),
    [liveMatchDigits, menuDraftDigits],
  );

  const isMusicPlaying =
    assetsReady &&
    !['GAME_OVER', 'VICTORY'].includes(gameState.status) &&
    !isGameMenuOpen;

  // Build crisp Share Score Card data + deterministic seeded challenge URL when match ends
  const scoreCardData = useMemo<MatchScoreCardData | null>(() => {
    if (gameState.status !== 'VICTORY' && gameState.status !== 'GAME_OVER') {
      return null;
    }
    const humanComp = competitors[0];
    if (!humanComp) return null;
    const cpuList = competitors.slice(1);
    const topRival =
      [...cpuList].sort((a, b) => b.kills - a.kills)[0] ?? cpuList[0];
    const rivalKills = topRival?.kills ?? 0;
    const playerKills = humanComp.kills;
    const won = gameState.status === 'VICTORY';

    const bestHumanBox =
      [...humanComp.boxes].sort(
        (a, b) => b.stage - a.stage || b.shotsFired - a.shotsFired,
      )[0] ?? humanComp.boxes[0];
    const bestRivalBox = topRival
      ? [...topRival.boxes].sort(
          (a, b) => b.stage - a.stage || b.shotsFired - a.shotsFired,
        )[0] ?? topRival.boxes[0]
      : undefined;

    const playerFighter: ScoreCardFighterSnapshot =
      lastFeaturedHumanBoxRef.current &&
      lastFeaturedHumanBoxRef.current.stage >= (bestHumanBox?.stage ?? 0)
        ? {
            ...lastFeaturedHumanBoxRef.current,
            name: humanComp.name,
            inkHex: humanComp.inkHex,
            specialInkId: humanComp.specialInkId,
            penStyleId: humanComp.penStyleId,
            kills: playerKills,
          }
        : {
            name: humanComp.name,
            inkHex: humanComp.inkHex,
            specialInkId: humanComp.specialInkId,
            penStyleId: humanComp.penStyleId,
            isCpu: false,
            stage: bestHumanBox?.stage ?? 1,
            partStyles: bestHumanBox
              ? {...bestHumanBox.partStyles}
              : createEmptyPartStyles(),
            kills: playerKills,
            digit: bestHumanBox?.digit ?? setup.digits[0] ?? 2,
          };

    const rivalFighter: ScoreCardFighterSnapshot =
      lastFeaturedRivalBoxRef.current &&
      lastFeaturedRivalBoxRef.current.stage >= (bestRivalBox?.stage ?? 0)
        ? {
            ...lastFeaturedRivalBoxRef.current,
            name: topRival?.name ?? 'CPU',
            inkHex: topRival?.inkHex ?? '#DC2626',
            kills: rivalKills,
          }
        : {
            name: topRival?.name ?? 'CPU',
            inkHex: topRival?.inkHex ?? '#DC2626',
            isCpu: true,
            stage: bestRivalBox?.stage ?? 1,
            partStyles: bestRivalBox
              ? {...bestRivalBox.partStyles}
              : createEmptyPartStyles(),
            kills: rivalKills,
            digit: bestRivalBox?.digit ?? 0,
          };

    // Most-rolled digit (fallback: highest-stage human box digit)
    const counts = matchDigitRollCountsRef.current;
    let bestDigit = bestHumanBox?.digit ?? setup.digits[0] ?? 0;
    let maxRollCount = 0;
    for (let d = 0; d < 10; d++) {
      if ((counts[d] ?? 0) > maxRollCount) {
        maxRollCount = counts[d];
        bestDigit = d;
      }
    }

    const safeDigits = humanComp.boxes.map((b) => b.digit);
    const payloadDigits: [number, number, number, number] = [
      safeDigits[0] ?? 2,
      safeDigits[1] ?? 5,
      safeDigits[2] ?? 7,
      safeDigits[3] ?? 9,
    ];
    const seed = matchSeedRef.current >>> 0;
    const challengePayload: ChallengePayload = {
      v: 1,
      s: seed,
      n: sanitizeNickname(humanComp.name),
      d: payloadDigits,
      k: Math.max(2, Math.min(5, rules.killsToWin)),
      r: setup.rivalCount,
      diff: setup.difficulty,
      sr: rules.shareRoll ? 1 : 0,
      my: Math.min(9, playerKills),
      opp: Math.min(9, rivalKills),
      t: Math.min(9999, matchTurnsTakenRef.current),
      won: won ? 1 : 0,
    };

    const challengeUrl = buildChallengeUrl(challengePayload);
    const challengeCode = formatChallengeCode(seed);

    return {
      won,
      challengeBeaten,
      playerName: humanComp.name,
      rivalName: topRival?.name ?? 'CPU',
      playerKills,
      rivalKills,
      killsToWin: rules.killsToWin,
      pagesFlipped: matchPagesFlippedRef.current,
      bulletsFired: matchBulletsFiredRef.current,
      turnsTaken: matchTurnsTakenRef.current,
      favoriteDigit: bestDigit,
      difficulty: setup.difficulty,
      rankLabel: getRankForScore(profile.duelScore).label,
      score: gameState.score,
      winnerInkHex: won
        ? humanComp.inkHex
        : topRival?.inkHex ?? '#DC2626',
      winnerSpecialInkId: won ? humanComp.specialInkId : undefined,
      paperStyleId: profile.equipped.paper,
      deskThemeId: profile.equipped.desk,
      playerFighter,
      rivalFighter,
      challengeCode,
      challengeUrl,
    };
  }, [
    challengeBeaten,
    competitors,
    gameState.score,
    gameState.status,
    profile.duelScore,
    profile.equipped.desk,
    profile.equipped.paper,
    rules.killsToWin,
    rules.shareRoll,
    setup.difficulty,
    setup.digits,
    setup.rivalCount,
  ]);

  // Prop aspect ratios from CONFIG (exact from read_assets_metadata)
  const closedBookAspect = getConfig('assetClosedBookAspectRatio');
  const openBookAspect = getConfig('assetOpenBookAspectRatio');
  const eraserAspect = getConfig('assetEraserAspectRatio');
  const goldStarAspect = getConfig('assetGoldStarAspectRatio');

  // Helper computing transient shooter/victim animation class & recoil vector per box
  const getBoxKillAnimProps = (
    compId: string,
    boxIdx: number,
  ): {killFx: BoxKillFx; recoilVec?: {x: number; y: number}} => {
    const ka = activeKillAnim;
    if (!ka) return {killFx: null};
    const isShooter = ka.shooterId === compId && ka.shooterBoxIdx === boxIdx;
    const isVictim = ka.victimId === compId && ka.victimBoxIdx === boxIdx;
    if (!isShooter && !isVictim) return {killFx: null};

    if (isShooter) {
      const dx = ka.victimRect.x - ka.shooterRect.x;
      const dy = ka.victimRect.y - ka.shooterRect.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / dist;
      const uy = dy / dist;

      if (ka.weaponVariant === 0 && ka.phase === 'anticipation') {
        return {
          killFx: 'recoil-pistol',
          recoilVec: {x: -ux * 7, y: -uy * 6},
        };
      }
      if (ka.weaponVariant === 1 && ka.phase === 'anticipation') {
        return {
          killFx: 'lean-katana',
          recoilVec: {x: ux * 7, y: uy * 5},
        };
      }
      if (
        ka.weaponVariant === 2 &&
        (ka.phase === 'anticipation' || ka.phase === 'travel')
      ) {
        return {
          killFx: 'shake-ak',
          recoilVec: {x: -ux * 5, y: -uy * 4},
        };
      }
      if (
        ka.weaponVariant === 3 &&
        (ka.phase === 'anticipation' || ka.phase === 'travel')
      ) {
        return {killFx: 'spin-gatling'};
      }
    }

    if (isVictim) {
      if (
        ka.weaponVariant === 1 &&
        (ka.phase === 'impact' || ka.phase === 'wipe')
      ) {
        return {killFx: 'katana-hide'};
      }
      if (
        ka.weaponVariant === 3 &&
        (ka.phase === 'impact' || ka.phase === 'wipe')
      ) {
        return {killFx: ka.phase === 'wipe' ? 'wipe-hide' : 'hit-rattle'};
      }
      if (ka.phase === 'wipe') {
        return {killFx: 'wipe-hide'};
      }
    }

    return {killFx: null};
  };

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden touch-none flex flex-col select-none font-notebook text-[#1E293B]"
      style={{backgroundColor: getConfig('backgroundColor')}}>
      <style>{NOTEBOOK_STYLES}</style>

      {/* L0-L2 Static Cartoon School Desk (Themed), Prop Shadows & Six Inline-SVG Stationery Props */}
      <DeskBackdrop deskThemeId={profile.equipped.desk} />

      {/* Loading State (only visible after intro finishes if assets are still streaming) */}
      {!assetsReady && introDone && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none">
          <div className="bg-[#FDF8EC]/95 border-2 border-[#2B2B2B] rounded-xl px-6 py-4 shadow-[4px_4px_0px_#2B2B2B] text-xl font-bold text-[#2B2B2B]">
            Opening Notebook...
          </div>
        </div>
      )}

      {/* Background Music */}
      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={musicMuted}
        volume={getConfig('defaultMusicVolume')}
      />

      {/* COMPACT TOP HUD BAR (Fits 360px portrait & short landscape, Menu strictly top-right) */}
      <header className="relative z-20 w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 px-2 sm:px-3 py-1.5 shrink-0 bg-[#3B2614]/80 backdrop-blur-[2px] border-b-2 border-[#2B2B2B]/60 text-[#FDF8EC]">
        {/* Left/Center Group: Player & Rival Knockout Score Pills */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
          {competitors.map((comp, idx) => {
            const isTurn =
              gameState.status === 'PLAYING' && activeTurnIdx === idx;
            return (
              <div
                key={comp.id}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap border transition-colors ${
                  isTurn
                    ? 'bg-[#FBE98A] text-[#1E293B] border-[#2B2B2B] shadow-sm'
                    : 'bg-[#FDF8EC]/90 text-[#1E293B] border-[#2B2B2B]/40'
                }`}>
                <span
                  className="w-2 h-2 rounded-full shrink-0 border border-black/30"
                  style={{
                    background:
                      getSpecialInkDef(comp.specialInkId)?.cssGradient ??
                      comp.inkHex,
                  }}
                />
                <span className="truncate max-w-[54px] sm:max-w-[80px]">
                  {comp.name}
                </span>
                <span className="text-[#D85A30]">
                  {comp.kills}/{rules.killsToWin}
                </span>
              </div>
            );
          })}

          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap bg-[#2B2B2B]/70 text-[#FBE98A] border border-[#FBE98A]/40">
            <Trophy size={11} className="shrink-0" />
            <span className="max-[400px]:hidden">Pts:</span>
            <span>{gameState.score}</span>
          </div>

          {gameState.status === 'PLAYING' && activeChallenge && (
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap bg-[#DCFCE7] text-[#14532D] border border-[#16A34A]">
              <span>Challenge</span>
            </div>
          )}
        </div>

        {/* Strictly Top-Right: Persistent Game Menu Button */}
        <button
          type="button"
          onClick={() => {
            gameAudio.playCrispClick();
            if (gameState.status === 'PLAYING') {
              setIsGameMenuOpen((prev) => !prev);
            } else {
              setIsHowToPlayOpen(true);
            }
          }}
          aria-label="Open Game Menu"
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-[#FDF8EC] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] hover:bg-[#FBE98A] active:translate-y-0.5 text-xs font-bold transition-colors">
          <Menu size={14} />
          <span>Menu</span>
        </button>
      </header>

      {/* MAIN PLAYFIELD: RULED NOTEBOOK PAGE + 60FPS VFX CANVAS */}
      <main
        ref={playfieldRef}
        className="relative z-10 flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden pageshot-playfield-main">
        {/* L3 Notebook Container Wrapper (allows left binding rings to overlap page edge cleanly) */}
        <div
          className={`relative w-full max-w-[820px] h-full max-h-[680px] ${
            pageShake
              ? 'pageshot-page-shake'
              : pageBumpNonce > 0 && activeKillAnim
                ? pageBumpNonce % 2 === 0
                  ? 'pageshot-page-bump-a'
                  : 'pageshot-page-bump-b'
                : ''
          }`}>
          {/* L3 Left Binding Rings: #33383C rounded rings (22px x 12px) with 2px #6D767C top highlight, spaced every ~62px, overlapping left page edge by ~8px */}
          <div
            className="absolute -left-[11px] inset-y-4 w-[22px] flex flex-col justify-evenly pointer-events-none select-none z-[2]"
            style={{willChange: 'auto'}}
            aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((ring) => {
              const hideClass =
                ring >= 9
                  ? '[@media(max-height:640px)]:hidden'
                  : ring >= 7
                    ? '[@media(max-height:550px)]:hidden'
                    : ring >= 5
                      ? '[@media(max-height:460px)]:hidden'
                      : '';
              return (
                <div
                  key={ring}
                  className={`relative w-[22px] h-[12px] rounded-full bg-[#33383C] shadow-[0_2px_3px_rgba(30,20,10,0.28)] shrink-0 ${hideClass}`}>
                  <span className="absolute top-[1.5px] left-[3px] right-[3px] h-[2px] rounded-full bg-[#6D767C]" />
                </div>
              );
            })}
          </div>

          {/* L3 Themed Spiral Notebook Sheet */}
          <div
            className={`relative w-full h-full ${paperStyleClass} pageshot-notebook-sheet flex flex-col justify-between pl-7 sm:pl-11 pr-2 sm:pr-4 py-1.5 sm:py-2.5 [@media(max-height:450px)]:py-0.5 overflow-hidden`}>
            {/* L3 Hole-Punch Dots: three 11px #F29A4B circles in the left margin at 18%, 50%, 82% */}
            <div
              className="absolute inset-y-0 left-0 w-[38px] pointer-events-none select-none z-0"
              style={{willChange: 'auto'}}
              aria-hidden="true">
              {(['18%', '50%', '82%'] as const).map((posY) => (
                <span
                  key={posY}
                  style={{
                    position: 'absolute',
                    top: posY,
                    left: '17px',
                    width: '11px',
                    height: '11px',
                    transform: 'translateY(-50%)',
                    borderRadius: '9999px',
                    backgroundColor: '#F29A4B',
                    boxShadow:
                      'inset 1px 1.5px 2px rgba(120, 62, 16, 0.34), 0 0 0 1px rgba(186, 118, 56, 0.35)',
                  }}
                />
              ))}
            </div>

          {/* UPPER NOTEBOOK HALF: RIVAL FRONT + MULTI-RIVAL TABS */}
          <section className="relative z-[1] flex flex-col gap-1 [@media(max-height:450px)]:gap-0 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                {rivals.length > 1 ? (
                  rivals.map((rv, idx) => {
                    const compIdx = idx + 1;
                    const isSelected = compIdx === safeRivalIdx;
                    const hasArmed = rv.boxes.some((b) => b.stage >= 6);
                    return (
                      <button
                        key={rv.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setViewedRivalIdx(compIdx);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 [@media(max-height:450px)]:py-0 rounded-md text-xs [@media(max-height:450px)]:text-[11px] font-bold border-2 transition-colors min-h-[28px] [@media(max-height:450px)]:min-h-[22px] ${
                          isSelected
                            ? 'bg-[#2B2B2B] text-[#FDF8EC] border-[#2B2B2B]'
                            : 'bg-[#FDF8EC] text-[#1E293B] border-[#2B2B2B]/40 hover:border-[#2B2B2B]'
                        }`}>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{backgroundColor: rv.inkHex}}
                        />
                        <span>{rv.name}</span>
                        <span className="opacity-80">
                          ({rv.kills}/{rules.killsToWin})
                        </span>
                        {hasArmed && (
                          <Zap size={11} className="text-[#F97316]" />
                        )}
                      </button>
                    );
                  })
                ) : activeRival ? (
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/40"
                      style={{backgroundColor: activeRival.inkHex}}
                    />
                    <span style={{color: activeRival.inkHex}}>
                      {activeRival.name}
                    </span>
                    <span className="text-[#64748B] text-[11px]">
                      ({setup.difficulty.toUpperCase()} CPU)
                    </span>
                  </div>
                ) : null}
              </div>

              {isHumanAiming && (
                <span className="text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-[#D85A30] text-white animate-pulse whitespace-nowrap">
                  Tap a rival box to erase!
                </span>
              )}
            </div>

            {/* 4 Rival Sketch Boxes */}
            {activeRival && (
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {activeRival.boxes.map((box) => {
                  const kProps = getBoxKillAnimProps(activeRival.id, box.index);
                  return (
                    <DoodleBoxCard
                      key={`${activeRival.id}-${box.index}`}
                      competitor={activeRival}
                      box={box}
                      rules={rules}
                      isSelectedShooter={false}
                      isValidTarget={isHumanAiming}
                      canSelectAsShooter={false}
                      isRolledMatch={
                        lastRoll !== null &&
                        lastRoll.digit === box.digit &&
                        lastRoll.matchedCompIds.includes(activeRival.id)
                      }
                      showKeyHint={!showTouchControls && isHumanAiming}
                      keyLabel={isHumanAiming ? `${box.index + 1}` : undefined}
                      killFx={kProps.killFx}
                      recoilVec={kProps.recoilVec}
                      onClick={() =>
                        handleTargetRivalBox(safeRivalIdx, box.index)
                      }
                      registerBoxEl={registerBoxEl}
                    />
                  );
                })}
              </div>
            )}
          </section>

          {/* CENTER BATTLE LINE: ENLARGED INTERACTIVE TEXTBOOK + SYNCED STICKY NOTE + ACTIONS */}
          <section className="relative z-[1] flex flex-col min-[540px]:flex-row items-center justify-between gap-1.5 sm:gap-2.5 md:gap-3 py-0.5 [@media(max-height:450px)]:py-0 min-h-0">
            {/* CENTERPIECE PAIR: Prominent Click-to-Open Hardcover Textbook + Compact Yellow Sticky Note */}
            <div className="flex items-center justify-center min-[540px]:justify-start gap-1.5 min-[410px]:gap-2.5 sm:gap-3 md:gap-4 w-full min-[540px]:w-auto min-[540px]:flex-1 min-w-0">
              <InteractiveTextbook
                bookState={bookVisualState}
                canHumanFlip={canHumanFlip}
                showTouchControls={showTouchControls}
                hasClosedAsset={Boolean(assets['closed_book_prop'])}
                hasOpenAsset={Boolean(assets['open_book_prop'])}
                flipPreviewPage={flipPreviewPage}
                rollDisplay={
                  lastRoll
                    ? {
                        page: lastRoll.page,
                        digit: lastRoll.digit,
                        actorName: lastRoll.actorName,
                        actorInk: lastRoll.actorInk,
                        anyMatched: lastRoll.anyMatched,
                        nonce: lastRoll.nonce,
                      }
                    : null
                }
                flipNonce={bookFlipNonce}
                closeNonce={bookCloseNonce}
                onFlip={handleFlipClick}
              />

              {/* Compact Synced Yellow Sticky Note (Roll Summary + Turn Cue, zero duplicate clutter) */}
              <div className="flex-1 flex items-center justify-center min-w-0">
                <div
                  key={lastRoll ? lastRoll.nonce : 0}
                  className={`relative px-1.5 min-[410px]:px-2.5 sm:px-3.5 md:px-4 py-1.5 sm:py-2.5 [@media(max-height:450px)]:py-1 rounded-sm border-2 border-[#B48A1E] shadow-[3px_4px_0px_rgba(43,43,43,0.26)] flex flex-col items-center text-center w-full max-w-[164px] sm:max-w-[216px] md:max-w-[228px] ${
                    lastRoll ? 'pageshot-sticky-pop' : ''
                  }`}
                  style={{
                    backgroundColor: getConfig('stickyNoteColor'),
                    transform: 'rotate(-1.5deg)',
                  }}>
                  {/* Translucent Tape Strip */}
                  <span
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 sm:w-9 h-2.5 bg-white/60 border border-[#2B2B2B]/15 rotate-1 pointer-events-none"
                    aria-hidden="true"
                  />

                  {lastRoll ? (
                    <div className="flex items-center justify-center gap-x-1 gap-y-0.5 flex-wrap text-[10px] sm:text-xs [@media(max-height:450px)]:text-[10px] font-bold text-[#334155] leading-tight">
                      <span
                        className="w-2 h-2 rounded-full shrink-0 border border-black/25"
                        style={{backgroundColor: lastRoll.actorInk}}
                      />
                      <span className="truncate max-w-[66px] min-[410px]:max-w-[78px] sm:max-w-[100px]">
                        {lastRoll.actorName}
                      </span>
                      <span className="text-[#64748B] max-[409px]:hidden">·</span>
                      <span className="text-[#1E293B]">p.{lastRoll.page}</span>
                      <span className="px-1 rounded bg-[#FDF8EC]/85 border border-[#D85A30]/70 text-[#D85A30]">
                        #{lastRoll.digit}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[10px] min-[410px]:text-[11px] sm:text-xs font-bold text-[#475569] leading-tight">
                      Duel Ready!
                    </div>
                  )}

                  <p className="mt-1 [@media(max-height:450px)]:mt-0.5 text-[10px] min-[410px]:text-[11px] sm:text-xs [@media(max-height:450px)]:text-[10px] font-bold text-[#1E293B] leading-tight line-clamp-3 [@media(max-height:450px)]:line-clamp-2">
                    {statusBanner}
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT / BOTTOM-OF-CENTER ACTION CONTROLS: Flip Book + Shoot + Emote + Roll Log */}
            <div className="w-full min-[540px]:w-auto flex flex-row min-[540px]:flex-col [@media(max-height:450px)]:grid [@media(max-height:450px)]:grid-cols-2 items-stretch justify-center gap-1 min-[540px]:gap-1.5 shrink-0 min-[540px]:min-w-[144px] [@media(max-height:450px)]:min-w-[196px]">
              {/* Upgraded Flip Book Button with Miniature Hardcover Textbook Asset */}
              <button
                type="button"
                onClick={handleFlipClick}
                disabled={!canHumanFlip}
                aria-label="Flip Book"
                className={`flex-1 min-[540px]:flex-none min-w-0 min-h-[44px] px-1.5 sm:px-3 py-1 rounded-xl border-2 font-bold text-[11px] sm:text-sm [@media(max-height:450px)]:text-[11px] flex items-center justify-center gap-1 transition-all ${
                  canHumanFlip
                    ? 'bg-[#FFFDF5] text-[#1E293B] border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#FEF9C3] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                    : 'bg-[#E2E8F0]/75 text-[#64748B] border-[#2B2B2B]/30 cursor-not-allowed'
                }`}>
                {bookVisualState === 'open' && assets['open_book_prop'] ? (
                  <img
                    src={ASSETS_MANIFEST.open_book_prop}
                    alt=""
                    aria-hidden="true"
                    style={{
                      width: '22px',
                      aspectRatio: `${openBookAspect}`,
                    }}
                    className="object-contain shrink-0 drop-shadow-sm max-[380px]:hidden"
                  />
                ) : assets['closed_book_prop'] ? (
                  <img
                    src={ASSETS_MANIFEST.closed_book_prop}
                    alt=""
                    aria-hidden="true"
                    style={{
                      height: '22px',
                      aspectRatio: `${closedBookAspect}`,
                    }}
                    className="object-contain shrink-0 drop-shadow-sm max-[380px]:hidden"
                  />
                ) : null}
                <span className="leading-tight whitespace-nowrap truncate">
                  {canHumanFlip
                    ? 'FLIP BOOK'
                    : bookVisualState === 'opening'
                      ? 'OPENING...'
                      : bookVisualState === 'closing'
                        ? 'CLOSING...'
                        : 'WAIT...'}
                </span>
              </button>

              {/* Shoot / Aiming + Hold Fire */}
              {isHumanAiming ? (
                <div className="flex-1 min-[540px]:flex-none min-w-0 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={handleEnterShootMode}
                    className="w-full min-h-[44px] px-1.5 sm:px-3 py-1 rounded-xl bg-[#D85A30] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#C24921] active:translate-y-0.5 font-bold text-[11px] sm:text-sm [@media(max-height:450px)]:text-[11px] flex items-center justify-center gap-1">
                    <Zap size={14} className="shrink-0" />
                    <span className="whitespace-nowrap">
                      {humanArmedBoxes.length > 1 ? 'NEXT GUN' : 'AIMING'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePassShot}
                    className="w-full min-h-[28px] px-2 py-0.5 rounded-lg bg-[#FDF8EC] text-[#475569] border border-[#2B2B2B]/50 hover:bg-slate-200 text-[10px] sm:text-[11px] font-bold">
                    Hold Fire
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEnterShootMode}
                  disabled={
                    humanArmedBoxes.length === 0 ||
                    activeTurnIdx !== 0 ||
                    turnPhase !== 'PLAYER_FLIP'
                  }
                  className={`flex-1 min-[540px]:flex-none min-w-0 min-h-[44px] px-1.5 sm:px-3 py-1 rounded-xl border-2 font-bold text-[11px] sm:text-sm [@media(max-height:450px)]:text-[11px] flex items-center justify-center gap-1 leading-tight transition-all ${
                    humanArmedBoxes.length > 0 &&
                    activeTurnIdx === 0 &&
                    turnPhase === 'PLAYER_FLIP'
                      ? 'bg-[#D85A30] text-white border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#C24921] active:translate-y-0.5 cursor-pointer pageshot-armed-pulse'
                      : 'bg-[#E2E8F0]/80 text-[#64748B] border-[#2B2B2B]/30 cursor-not-allowed'
                  }`}>
                  <Zap size={14} className="shrink-0" />
                  <span className="whitespace-nowrap">SHOOT</span>
                  {!showTouchControls && (
                    <span className="hidden sm:inline [@media(max-height:450px)]:hidden text-[10px] opacity-85">
                      (S)
                    </span>
                  )}
                </button>
              )}

              {/* Quick Emote Trigger Button (always active mid-game, >= 44px tap target) */}
              <div className="shrink-0 min-[540px]:contents flex items-stretch gap-1">
                <div className="min-[540px]:flex min-[540px]:items-stretch min-[540px]:gap-1.5 [@media(max-height:450px)]:contents flex items-stretch gap-1">
                  <EmoteTriggerButton
                    isOpen={isEmoteTrayOpen}
                    cooldownProgress={playerEmoteCooldown}
                    showKeyHint={!showTouchControls}
                    compact={false}
                    hideLabelOnNarrow
                    label="Emotes"
                    className="max-[539px]:px-1.5 min-[540px]:flex-1 [@media(max-height:450px)]:w-full"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsRollLogOpen(false);
                      setIsEmoteTrayOpen((prev) => !prev);
                    }}
                  />

                  {/* Compact Roll Log Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsEmoteTrayOpen(false);
                      setIsRollLogOpen((prev) => !prev);
                    }}
                    aria-label="Toggle Roll Log"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-xl bg-[#FDF8EC]/95 border-2 border-[#2B2B2B]/45 text-[11px] sm:text-xs font-bold text-[#334155] hover:bg-[#FBE98A] transition-colors shrink-0">
                    <Activity size={13} className="shrink-0" />
                    <span className="max-[410px]:hidden">Log</span>
                    <span>({rollLog.length})</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* LOWER NOTEBOOK HALF: YOUR 4 SKETCH BOXES */}
          <section className="relative z-[1] flex flex-col gap-1 [@media(max-height:450px)]:gap-0 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/40"
                  style={{
                    background:
                      activeSpecialInkDef?.cssGradient ?? human?.inkHex,
                  }}
                />
                <span
                  style={{
                    color: activeSpecialInkDef?.accentHex ?? human?.inkHex,
                  }}>
                  {human?.name}
                </span>
                <span className="text-[11px] text-[#64748B]">
                  (Your Sketch Pad)
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-[#475569]">
                {rules.shareRoll && (
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300 max-[420px]:hidden">
                    Share Roll ON
                  </span>
                )}
                {rules.restAfterShot && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 max-[420px]:hidden">
                    Rest Rule
                  </span>
                )}
              </div>
            </div>

            {human && (
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {human.boxes.map((box) => {
                  const canSelect =
                    activeTurnIdx === 0 &&
                    (turnPhase === 'PLAYER_FLIP' ||
                      turnPhase === 'PLAYER_SHOOT') &&
                    box.stage >= 6 &&
                    !isGameMenuOpen &&
                    !isHowToPlayOpen;
                  const kProps = getBoxKillAnimProps(human.id, box.index);
                  return (
                    <DoodleBoxCard
                      key={`human-${box.index}`}
                      competitor={human}
                      box={box}
                      rules={rules}
                      isSelectedShooter={
                        isHumanAiming && selectedShooterBox === box.index
                      }
                      isValidTarget={false}
                      canSelectAsShooter={canSelect}
                      isRolledMatch={
                        lastRoll !== null &&
                        lastRoll.digit === box.digit &&
                        lastRoll.matchedCompIds.includes(human.id)
                      }
                      showKeyHint={!showTouchControls}
                      keyLabel={`${box.index + 1}`}
                      killFx={kProps.killFx}
                      recoilVec={kProps.recoilVec}
                      onClick={() => handleSelectOwnBox(box.index)}
                      registerBoxEl={registerBoxEl}
                    />
                  );
                })}
              </div>
            )}
          </section>

          {/* NON-BLOCKING CPU 4-VARIATION STYLE-PICK SHOWCASE STRIP */}
          {cpuStyleShowcase &&
            !pendingStylePick &&
            gameState.status === 'PLAYING' &&
            !isGameMenuOpen &&
            !isHowToPlayOpen && (
              <CpuStylePickStrip showcase={cpuStyleShowcase} />
            )}

          {/* FLOATING HAND-DRAWN COMIC SPEECH BUBBLES (Mid-Game, pointer-events-none, high z-index) */}
          {gameState.status === 'PLAYING' && rivalBubble && (
            <EmoteSpeechBubble
              bubble={rivalBubble}
              tailPosition="top-left"
              className="absolute top-9 sm:top-10 left-7 sm:left-11 z-[35]"
            />
          )}

          {gameState.status === 'PLAYING' && playerBubble && (
            <EmoteSpeechBubble
              bubble={playerBubble}
              tailPosition="bottom-left"
              className="absolute bottom-[108px] sm:bottom-[140px] [@media(max-height:450px)]:bottom-[84px] left-7 sm:left-11 z-[35]"
            />
          )}

          {/* QUICK EMOTE TRAY (Mid-Game, closes on pick, outside tap, or Esc) */}
          {gameState.status === 'PLAYING' && (
            <QuickEmoteTray
              isOpen={isEmoteTrayOpen}
              equippedEmotes={profile.equippedEmotes}
              cooldownProgress={playerEmoteCooldown}
              rivalEmotesMuted={rivalEmotesMuted}
              onSelectEmote={handleSendPlayerEmote}
              onToggleMuteRivals={handleToggleMuteRivals}
              onClose={() => setIsEmoteTrayOpen(false)}
              positionClassName="bottom-16 sm:bottom-20 right-2 sm:right-4 [@media(max-height:450px)]:bottom-12"
            />
          )}

          {/* Compact Collapsible Roll History Popover (inside notebook, non-intrusive) */}
          {isRollLogOpen && (
            <div className="absolute right-2 bottom-2 z-30 w-60 max-w-[calc(100%-16px)] max-h-48 overflow-y-auto touch-auto bg-[#FFFDF5] border-2 border-[#2B2B2B] rounded-lg shadow-[4px_4px_0px_#2B2B2B] p-2">
              <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-1 mb-1">
                <span className="text-xs font-bold text-[#1E293B]">
                  Notebook Roll Log
                </span>
                <button
                  type="button"
                  onClick={() => setIsRollLogOpen(false)}
                  aria-label="Close roll log"
                  className="p-0.5 rounded hover:bg-slate-200">
                  <X size={14} />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {rollLog.map((item) => (
                  <div
                    key={item.id}
                    className="text-[11px] leading-snug border-b border-slate-100 pb-0.5">
                    <span
                      className="font-bold mr-1"
                      style={{color: item.actorInk}}>
                      {item.actorName}:
                    </span>
                    {item.page !== undefined && (
                      <span className="font-bold text-[#D85A30] mr-1">
                        p.{item.page} ({item.digit})
                      </span>
                    )}
                    <span className="text-[#334155]">{item.summary}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>

        {/* 60FPS CANVAS VFX OVERLAY (Bullets, Sweeping Eraser, Particles) */}
        <canvas
          ref={vfxCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        />

        {/* WEAPON-SPECIFIC HAND-SKETCHED KILL ANIMATION OVERLAY (pointer-events-none) */}
        <KillAnimationOverlay anim={activeKillAnim} />

        {/* RULED-PAPER COMIC PANEL DUEL CUTSCENE OVERLAY */}
        <DuelCutsceneOverlay
          duel={activeDuel}
          hasEraserAsset={Boolean(assets['eraser_prop'])}
          eraserAspectRatio={eraserAspect}
          showTouchControls={showTouchControls}
          onSkip={handleSkipDuel}
        />
      </main>

      {/* ==================== LIVE 4-VARIATION CHARACTER STYLE PICKER ==================== */}
      {pendingStylePick &&
        gameState.status === 'PLAYING' &&
        !isGameMenuOpen &&
        !isHowToPlayOpen &&
        human && (
          <StylePickerModal
            pendingPick={pendingStylePick}
            inkHex={human.inkHex}
            inkSoftBg={human.inkSoftBg}
            specialInkId={human.specialInkId}
            penStyleId={human.penStyleId}
            paperStyleClass={paperStyleClass}
            unlockedHeadVariants={unlockedHeadVariants}
            showKeyHints={!showTouchControls}
            onSelectVariant={handlePickPartStyle}
            onSelectRandom={handleRandomPartStyle}
          />
        )}

      {/* ==================== BIGGER, BOLDER FULL-SHEET MAIN MENU (SETUP SCREEN) ==================== */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay
          layout="fill"
          tone="neutral"
          zIndex={40}
          autoFocus={introDone}
          backdropClassName="bg-[#2B1B0E]/20">
          <div className="flex-1 w-full flex flex-col items-center p-2 sm:p-4">
            <div className="m-auto relative w-[min(94vw,760px)] max-h-[calc(100dvh-20px)] min-[460px]:translate-x-[5px] [@media(max-height:450px)]:translate-x-0">
              {/* Left Metallic Spiral Binding Rings overlapping sheet edge */}
              <div
                className="pointer-events-none select-none hidden min-[460px]:flex [@media(max-height:450px)]:hidden absolute -left-[11px] inset-y-6 w-[22px] flex-col justify-evenly z-20"
                aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((ring) => (
                  <div
                    key={ring}
                    className="relative w-[22px] h-[12px] rounded-full bg-[#33383C] shadow-[0_2px_3px_rgba(30,20,10,0.3)] shrink-0">
                    <span className="absolute top-[1.5px] left-[3px] right-[3px] h-[2px] rounded-full bg-[#6D767C]" />
                  </div>
                ))}
              </div>

              {/* Open Notebook Full-Sheet Card (preserves equipped paperStyle, dead-center symmetric padding) */}
              <div
                className={`pageshot-setup-sheet relative w-full max-h-[calc(100dvh-20px)] overflow-y-auto touch-auto ${paperStyleClass} pageshot-notebook-sheet flex flex-col items-center gap-2 sm:gap-2.5 [@media(max-height:450px)]:gap-2 px-5 sm:px-14 py-3 sm:py-3.5 [@media(max-height:450px)]:py-3 text-[#1E293B]`}>
                {/* 3 Classic Hole-Punch Dots (shown on tablet/desktop where symmetric 56px gutter clears content) */}
                <div
                  className="pointer-events-none select-none hidden sm:block absolute inset-y-0 left-0 w-[38px] z-0"
                  aria-hidden="true">
                  {(['16%', '50%', '84%'] as const).map((posY) => (
                    <span
                      key={posY}
                      style={{
                        position: 'absolute',
                        top: posY,
                        left: '16px',
                        width: '11px',
                        height: '11px',
                        transform: 'translateY(-50%)',
                        borderRadius: '9999px',
                        backgroundColor: '#F29A4B',
                        boxShadow:
                          'inset 1px 1.5px 2px rgba(120, 62, 16, 0.34), 0 0 0 1px rgba(186, 118, 56, 0.35)',
                      }}
                    />
                  ))}
                </div>

                {/* Top-left Home pill + DEV-only Test Card shortcut */}
                <div className="relative z-10 w-full flex items-center justify-between gap-2 -mb-1">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      window.history.pushState({}, '', '/');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                    aria-label="Go to Home Page"
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-[#FDF8EC] hover:bg-[#FBE98A] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] active:translate-y-0.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer">
                    <Home size={14} className="shrink-0" />
                    <span className="sm:hidden">Home</span>
                    <span className="hidden sm:inline">Home Page</span>
                  </button>

                  {import.meta.env.DEV && (
                    <button
                      type="button"
                      onClick={async () => {
                        gameAudio.playCrispClick();
                        const saved = await recordFinishedDuel({
                          kills_for: 3,
                          kills_against: 1,
                          pages_flipped: 14,
                          bullets_fired: 3,
                          best_streak: 4,
                          weapon: 'Katana',
                          mode: 'cpu',
                          rival_name: 'Maya',
                          nickname: setup.playerName || 'You',
                          ink: activePickerInkHex,
                          rank: getRankForScore(profile.duelScore).label,
                        });
                        setQuickPinMatch(saved);
                        setIsQuickPinOpen(true);
                      }}
                      className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1D4ED8] border-2 border-dashed border-[#1D4ED8] text-xs font-bold cursor-pointer">
                      <span>[DEV] Test Card</span>
                    </button>
                  )}
                </div>

                {/* Seeded Challenge Banner (shown only when launched with a valid ?ch=... link) */}
                {incomingChallenge && (
                  <div className="relative z-10 w-full max-w-[540px] mx-auto rounded-xl bg-[#FEF9C3] border-[2.5px] border-[#16A34A] shadow-[3px_3px_0px_#16A34A] p-2.5 sm:p-3 flex flex-col gap-2 text-center">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0 text-left sm:text-center">
                        <div className="font-stamp text-xl sm:text-2xl font-bold text-[#14532D] leading-tight">
                          {incomingChallenge.n} challenged you!
                        </div>
                        <p className="text-[11px] sm:text-xs font-bold text-[#1E293B] leading-snug">
                          Can you beat{' '}
                          <span className="text-[#D85A30]">
                            {incomingChallenge.my}–{incomingChallenge.opp}
                          </span>{' '}
                          in <b>{incomingChallenge.t} flips</b>? Same book
                          pages, same rules ({incomingChallenge.diff}, first to{' '}
                          {incomingChallenge.k})!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDismissChallenge}
                        aria-label="Dismiss challenge"
                        className="shrink-0 w-8 h-8 rounded-lg bg-white hover:bg-red-50 border-2 border-[#231F20]/50 inline-flex items-center justify-center text-[#1E293B] cursor-pointer">
                        <X size={15} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAcceptChallenge}
                      className="w-full min-h-[44px] px-4 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                      <Play size={16} className="fill-white" />
                      <span>Accept Challenge</span>
                    </button>
                  </div>
                )}

                {/* Forgiving Daily Streak Login Toast */}
                {streakToast && (
                  <button
                    type="button"
                    onClick={() => {
                      setStreakToast(null);
                      openNotebookHub('homework');
                    }}
                    className="relative z-10 w-full max-w-[480px] mx-auto min-h-[44px] px-3 py-1.5 rounded-xl bg-[#FEF9C3] border-2 border-[#D97706] shadow-[2px_2px_0px_#D97706] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-center text-xs font-bold text-[#1E293B] cursor-pointer">
                    <span className="flex items-center gap-1.5 truncate">
                      <Sparkles size={15} className="text-[#D97706] shrink-0" />
                      <span>
                        Day {streakToast.streakDays} Streak!
                        {streakToast.usedFreePass ? ' (Pass saved!)' : ''}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-[#1D4ED8]">
                      {streakToast.starsEarned > 0
                        ? `+${streakToast.starsEarned} Gold Star!`
                        : `+${streakToast.inkEarned} Ink Drops`}
                    </span>
                  </button>
                )}

                {/* HEADER: Centered Page Shot Title + Underline Flourish + Centered Economy/Rank Pill */}
                <div className="relative z-10 w-full flex flex-col items-center justify-center text-center gap-1">
                  <div className="flex items-center justify-center gap-2 min-w-0">
                    {assets['gold_star_stamp'] ? (
                      <img
                        src={ASSETS_MANIFEST.gold_star_stamp}
                        alt="Gold star victory stamp"
                        style={{
                          width: '36px',
                          aspectRatio: `${goldStarAspect}`,
                        }}
                        className="shrink-0 -rotate-12 drop-shadow-sm [@media(max-height:450px)]:hidden"
                      />
                    ) : (
                      <Star
                        size={30}
                        className="text-amber-500 fill-amber-400 shrink-0 [@media(max-height:450px)]:hidden"
                      />
                    )}
                    <div className="flex flex-col items-center leading-none">
                      <h1 className="font-stamp text-[34px] sm:text-[38px] [@media(max-height:450px)]:text-2xl font-bold tracking-wide text-[#1E293B] leading-none text-center">
                        Page Shot
                      </h1>
                      <svg
                        viewBox="0 0 180 14"
                        className="w-32 sm:w-40 h-2.5 mt-0.5 mx-auto [@media(max-height:450px)]:hidden"
                        fill="none"
                        aria-hidden="true">
                        <path
                          d="M4 9 C52 13, 124 3, 176 8"
                          stroke="#D85A30"
                          strokeWidth="3.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Clickable Centered Ink Drops / Gold Stars / Rank Badge Pill */}
                  <button
                    type="button"
                    onClick={() => openNotebookHub('homework')}
                    aria-label="Open Notebook Hub to view Ink Drops, Gold Stars, and Rank"
                    className="relative mx-auto min-h-[44px] px-3.5 py-1 rounded-full bg-[#FFFDF5] hover:bg-[#FEF9C3] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-bold text-[#1E293B] transition-colors cursor-pointer">
                    {profile.hasUnseenBadge && (
                      <span
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#D85A30] border-2 border-white animate-pulse"
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-[#1D4ED8] whitespace-nowrap">
                      {profile.inkDrops} Ink
                    </span>
                    <span className="text-[#CBD5E1]" aria-hidden="true">
                      |
                    </span>
                    <span className="text-amber-600 inline-flex items-center gap-0.5 whitespace-nowrap">
                      <Star
                        size={13}
                        className="text-amber-500 fill-amber-400"
                      />
                      {profile.goldStars}
                    </span>
                    <span className="text-[#CBD5E1]" aria-hidden="true">
                      |
                    </span>
                    <span className="text-[#231F20] whitespace-nowrap">
                      {getRankForScore(profile.duelScore).label}
                    </span>
                  </button>
                </div>

                {/* Centered Short Hook Copy */}
                <p className="relative z-10 mx-auto max-w-[560px] text-center text-xs sm:text-[13px] text-[#475569] leading-snug line-clamp-2 [@media(max-height:450px)]:hidden">
                  Flip textbook pages to sketch 4 stick-figure defenders stroke
                  by stroke, load ink bullets, and erase rivals first to{' '}
                  <b>{rules.killsToWin} knockouts</b>!
                </p>

                {/* PROMINENT CENTERED PRIMARY CTA ROW (Above the fold on 800x360!) */}
                <div className="relative z-10 w-full max-w-[540px] mx-auto grid grid-cols-1 sm:grid-cols-2 [@media(max-height:450px)]:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={initGame}
                    disabled={!canStartFromSetup}
                    autoFocus={introDone}
                    data-testid="start-button"
                    className="w-full min-h-[48px] px-5 py-2 rounded-xl bg-[#D85A30] text-white border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] hover:bg-[#C24921] hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-50 font-bold text-lg sm:text-xl [@media(max-height:450px)]:text-base flex items-center justify-center gap-2 transition-all cursor-pointer">
                    <Play size={22} className="fill-white" />
                    <span>Play Duel</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Open Notebook Hub for Homework, Badges, Emotes, and Shop"
                    onClick={() => openNotebookHub('homework')}
                    className="relative w-full min-h-[48px] px-4 py-2 rounded-xl bg-[#DBEAFE] text-[#1E293B] border-[3px] border-[#231F20] shadow-[4px_4px_0px_#231F20] hover:bg-[#BFDBFE] hover:-translate-y-0.5 active:translate-y-0.5 font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer">
                    {profile.hasUnseenBadge && (
                      <span
                        className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#D85A30] border-2 border-white animate-pulse"
                        aria-hidden="true"
                      />
                    )}
                    <Star
                      size={19}
                      className="text-amber-500 fill-amber-400 shrink-0"
                    />
                    <span>Notebook</span>
                  </button>
                </div>

                <section className="relative z-10 w-full max-w-[540px] mx-auto grid grid-cols-2 gap-2">
                  <button type="button" aria-pressed={setup.mode === 'cpu'} onClick={() => setSetup((prev) => ({...prev, mode: 'cpu'}))} className={`min-h-[48px] rounded-xl border-2 border-[#231F20] font-bold ${setup.mode === 'cpu' ? 'bg-[#231F20] text-[#FBE98A]' : 'bg-[#FDF8EC] text-[#1E293B]'}`}>Play vs CPU</button>
                  <button type="button" aria-pressed={setup.mode === 'local'} onClick={() => setSetup((prev) => ({...prev, mode: 'local'}))} className={`min-h-[48px] rounded-xl border-2 border-[#231F20] font-bold ${setup.mode === 'local' ? 'bg-[#231F20] text-[#FBE98A]' : 'bg-[#FDF8EC] text-[#1E293B]'}`}>Play vs Friend (same device)</button>
                </section>

                {/* Play online (WebRTC PeerJS — no account, no database) */}
                <section className="relative z-10 w-full max-w-[540px] mx-auto rounded-xl bg-[#FDF8EC]/90 border-2 border-[#231F20]/80 p-2 flex flex-col gap-1.5">
                  <div className="text-center text-xs font-bold text-[#334155]">
                    Play online (direct friend duel)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOnlineNotice(null);
                        setOnlineModeView('create');
                      }}
                      className="min-h-[44px] rounded-xl bg-[#FBE98A] hover:bg-[#FDE047] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-sm cursor-pointer">
                      Create room
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOnlineNotice(null);
                        setOnlineModeView('join');
                      }}
                      className="min-h-[44px] rounded-xl bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-sm cursor-pointer">
                      Join room
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsWallOpen(true);
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[#C8965A] hover:bg-[#B8844A] text-[#FDF8EC] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] font-bold text-sm cursor-pointer">
                    Last Bench Wall
                  </button>
                  {onlineNotice && (
                    <div className="text-center text-xs font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#DC2626] rounded-lg px-2 py-1">
                      {onlineNotice}
                    </div>
                  )}
                </section>

                {/* DIRECT 4-BOX NUMBER PICKER (Centered front-and-center inside Main Menu!) */}
                <section className="relative z-10 w-full mx-auto rounded-xl bg-white/90 border-2 border-[#231F20]/80 shadow-[3px_3px_0px_rgba(35,31,32,0.16)] p-2.5 sm:p-3">
                  <FourNumberPicker
                    centered
                    digits={setup.digits}
                    inkHex={activePickerInkHex}
                    inkGradient={activeSpecialInkDef?.cssGradient}
                    inkSoftBg={activePickerSoftBg}
                    label="Your 4 Numbers"
                    onChange={(nextDigits) =>
                      setSetup((prev) => ({...prev, digits: nextDigits}))
                    }
                  />
                </section>

                {setup.mode === 'local' && (
                  <section className="relative z-10 w-full mx-auto rounded-xl bg-white/90 border-2 border-[#231F20]/80 p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                      <label htmlFor="pageshot-friend-name" className="text-xs sm:text-sm font-bold text-[#334155] text-center">Friend Name</label>
                      <input id="pageshot-friend-name" type="text" maxLength={14} value={setup.friendName} onChange={(e) => setSetup((prev) => ({...prev, friendName: e.target.value}))} className="w-full min-h-[44px] px-3 rounded-xl border-2 border-[#231F20]/70 bg-[#FDF8EC] text-center font-bold" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#334155]">Friend Ink Color</span>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {INK_PALETTE.map((ink) => (
                          <button key={ink.id} type="button" title={ink.name} aria-label={ink.name} onClick={() => setSetup((prev) => ({...prev, friendInkId: ink.id}))} className={`w-8 h-8 rounded-full border-2 ${setup.friendInkId === ink.id ? 'ring-2 ring-[#D85A30] scale-110 border-[#231F20]' : ink.id === setup.inkId ? 'opacity-30 border-black/20' : 'border-black/30'}`} style={{backgroundColor: ink.hex}} disabled={ink.id === setup.inkId} />
                        ))}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <FourNumberPicker centered digits={setup.friendDigits} inkHex={INK_PALETTE.find((i) => i.id === setup.friendInkId)?.hex ?? '#DC2626'} label="Friend's 4 Numbers" onChange={(friendDigits) => setSetup((prev) => ({...prev, friendDigits}))} />
                    </div>
                  </section>
                )}

                {/* CENTERED MATCH CONTROLS: Name, Ink Swatches, CPU Rivals, Difficulty, Kills to Win */}
                <section className="relative z-10 w-full mx-auto rounded-xl bg-white/90 border-2 border-[#231F20]/80 shadow-[3px_3px_0px_rgba(35,31,32,0.16)] p-2.5 sm:p-3 flex flex-col gap-2.5">
                  {/* Row 1: Centered Name + Centered Ink Color Swatches */}
                  <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-2.5 sm:gap-3 items-start">
                    <div className="flex flex-col items-center text-center gap-1">
                      <label
                        htmlFor="pageshot-name"
                        className="text-xs sm:text-sm font-bold text-[#334155]">
                        Player Name
                      </label>
                      <input
                        id="pageshot-name"
                        type="text"
                        maxLength={14}
                        value={setup.playerName}
                        onChange={(e) =>
                          setSetup((prev) => ({
                            ...prev,
                            playerName: e.target.value,
                          }))
                        }
                        className="w-full min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-[#231F20]/70 bg-[#FDF8EC] text-center text-base font-bold text-[#1E293B] focus:border-[#D85A30] focus:outline-none focus:ring-2 focus:ring-[#D85A30]/25"
                      />
                    </div>

                    <div className="flex flex-col items-center text-center gap-1">
                      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                        <span className="text-xs sm:text-sm font-bold text-[#334155]">
                          Ink Color
                        </span>
                        <span className="text-[11px] font-bold text-[#64748B]">
                          ·{' '}
                          {activeSpecialInkDef
                            ? activeSpecialInkDef.name
                            : activeSetupInk.name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center justify-center pt-0.5">
                        {INK_PALETTE.map((ink) => {
                          const active =
                            profile.equipped.ink === 'ink_standard' &&
                            setup.inkId === ink.id;
                          return (
                            <button
                              key={ink.id}
                              type="button"
                              onClick={() => {
                                gameAudio.playCrispClick();
                                setSetup((prev) => ({...prev, inkId: ink.id}));
                                if (profile.equipped.ink !== 'ink_standard') {
                                  handleEquipCosmetic('ink_standard');
                                }
                              }}
                              title={ink.name}
                              aria-label={ink.name}
                              disabled={setup.mode === 'local' && ink.id === setup.friendInkId}
                              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 transition-transform cursor-pointer ${
                                active
                                  ? 'scale-110 border-[#231F20] ring-2 ring-[#D85A30] shadow-[2px_2px_0px_#231F20]'
                                  : setup.mode === 'local' && ink.id === setup.friendInkId
                                    ? 'opacity-30 border-black/20 cursor-not-allowed'
                                    : 'border-black/30 hover:scale-105'
                              }`}
                              style={{backgroundColor: ink.hex}}
                            />
                          );
                        })}
                        {ownedSpecialInks.map((spec) => {
                          const active = profile.equipped.ink === spec.id;
                          return (
                            <button
                              key={spec.id}
                              type="button"
                              onClick={() => handleEquipCosmetic(spec.id)}
                              title={`${spec.name} (Special)`}
                              aria-label={`${spec.name} (Special)`}
                              className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 transition-transform cursor-pointer ${
                                active
                                  ? 'scale-110 border-[#231F20] ring-2 ring-[#D85A30] shadow-[2px_2px_0px_#231F20]'
                                  : 'border-[#231F20]/60 hover:scale-105'
                              }`}
                              style={{background: spec.cssGradient}}>
                              <Sparkles
                                size={11}
                                className="text-white drop-shadow absolute -top-1 -right-1"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: CPU controls remain CPU-only; local hot-seat keeps shared house rules below */}
                  {setup.mode === 'cpu' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    {/* CPU Rival Count */}
                    <div className="flex flex-col items-center text-center gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#334155]">
                        CPU Rivals
                      </span>
                      <div className="w-full grid grid-cols-3 gap-1.5">
                        {([1, 2, 3] as const).map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            aria-pressed={setup.rivalCount === cnt}
                            aria-label={`${cnt} CPU rival${cnt > 1 ? 's' : ''}`}
                            onClick={() => {
                              gameAudio.playCrispClick();
                              setSetup((prev) => ({...prev, rivalCount: cnt}));
                            }}
                            className={`min-h-[44px] rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${
                              setup.rivalCount === cnt
                                ? 'bg-[#231F20] text-[#FBE98A] border-[#231F20] shadow-[2px_2px_0px_#D85A30]'
                                : 'bg-[#FDF8EC] text-[#1E293B] border-[#231F20]/45 hover:bg-[#FEF9C3]'
                            }`}>
                            {cnt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Difficulty Pills */}
                    <div className="flex flex-col items-center text-center gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#334155]">
                        Difficulty
                      </span>
                      <div className="w-full grid grid-cols-3 gap-1.5">
                        {(['easy', 'normal', 'hard'] as Difficulty[]).map(
                          (diff) => (
                            <button
                              key={diff}
                              type="button"
                              aria-pressed={setup.difficulty === diff}
                              aria-label={`Set CPU difficulty to ${diff}`}
                              onClick={() => {
                                gameAudio.playCrispClick();
                                setSetup((prev) => ({
                                  ...prev,
                                  difficulty: diff,
                                }));
                              }}
                              className={`min-h-[44px] rounded-xl border-2 font-bold text-xs sm:text-sm capitalize transition-all cursor-pointer ${
                                setup.difficulty === diff
                                  ? 'bg-[#231F20] text-[#FBE98A] border-[#231F20] shadow-[2px_2px_0px_#D85A30]'
                                  : 'bg-[#FDF8EC] text-[#1E293B] border-[#231F20]/45 hover:bg-[#FEF9C3]'
                              }`}>
                              {diff}
                            </button>
                          ),
                        )}
                      </div>
                    </div>

                    {/* Kills to Win Stepper (2–5) */}
                    <div className="flex flex-col items-center text-center gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#334155]">
                        Kills to Win
                      </span>
                      <div className="w-full flex items-center justify-between gap-1.5 min-h-[44px] px-1.5 rounded-xl bg-[#FDF8EC] border-2 border-[#231F20]/60">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setRules((r) => ({
                              ...r,
                              killsToWin: Math.max(2, r.killsToWin - 1),
                            }));
                          }}
                          disabled={rules.killsToWin <= 2}
                          aria-label="Decrease kills to win"
                          className="w-10 h-9 rounded-lg bg-white border-2 border-[#231F20] font-bold text-lg text-[#1E293B] hover:bg-[#FBE98A] disabled:opacity-40 cursor-pointer flex items-center justify-center leading-none">
                          −
                        </button>
                        <span className="font-stamp text-2xl font-bold text-[#D85A30] leading-none min-w-[28px] text-center">
                          {rules.killsToWin}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setRules((r) => ({
                              ...r,
                              killsToWin: Math.min(5, r.killsToWin + 1),
                            }));
                          }}
                          disabled={rules.killsToWin >= 5}
                          aria-label="Increase kills to win"
                          className="w-10 h-9 rounded-lg bg-white border-2 border-[#231F20] font-bold text-lg text-[#1E293B] hover:bg-[#FBE98A] disabled:opacity-40 cursor-pointer flex items-center justify-center leading-none">
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                  )}
                </section>

                {/* Collapsible "How to Play & FAQ" Notebook Flap (centered flap header, collapsed by default; preserves SEO/AEO semantics) */}
                <details className="group relative z-10 w-full max-w-[600px] mx-auto rounded-xl bg-[#FFFDF5] border-2 border-[#231F20]/55 text-left overflow-hidden [@media(max-height:450px)]:hidden">
                  <summary
                    onClick={() => gameAudio.playCrispClick()}
                    className="list-none cursor-pointer min-h-[44px] px-3.5 py-2 flex items-center justify-center gap-2 text-center text-xs sm:text-sm font-bold text-[#1E293B] hover:bg-[#FEF9C3]/70 transition-colors select-none">
                    <HelpCircle
                      size={16}
                      className="text-[#D85A30] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">How to Play &amp; FAQ</span>
                    <span
                      aria-hidden="true"
                      className="text-[#475569] text-xs font-bold shrink-0 transition-transform duration-150 group-open:rotate-180">
                      ▾
                    </span>
                  </summary>

                  <div className="px-3.5 pb-3.5 pt-2 border-t border-dashed border-[#231F20]/25 flex flex-col gap-2.5 text-[11px] sm:text-xs text-[#334155] leading-relaxed">
                    <section aria-labelledby="pageshot-tldr-heading">
                      <h2
                        id="pageshot-tldr-heading"
                        className="font-stamp text-lg font-bold text-[#1E293B] leading-tight">
                        What Is Page Shot?
                      </h2>
                      <p className="mt-0.5">
                        <strong>Page Shot</strong> (<em>Notebook Showdown</em>)
                        is a free, single-player hand-sketched notebook duel
                        game: flip random textbook pages (10–999) to sketch 4
                        stick-figure defenders, arm ink bullets, and erase CPU
                        rivals first to {rules.killsToWin} knockouts.
                      </p>
                    </section>

                    <section aria-labelledby="pageshot-controls-heading">
                      <h2
                        id="pageshot-controls-heading"
                        className="font-stamp text-lg font-bold text-[#1E293B] leading-tight">
                        Rules &amp; Controls
                      </h2>
                      <ul className="mt-1 space-y-1 list-disc pl-4">
                        <li>
                          <strong>Space / Enter</strong> (or tap the textbook):
                          Flip the book to roll a random page (10–999) and apply
                          its last digit.
                        </li>
                        <li>
                          <strong>1–4</strong> (or tap a box): Select an armed
                          box, target a rival box, or pick a style variation.
                        </li>
                        <li>
                          <strong>S</strong> (or tap Shoot): Enter aiming mode
                          or switch between armed boxes.
                        </li>
                        <li>
                          <strong>E</strong> (or tap Emotes): Open the 6-slot
                          animated sticker tray mid-game or post-match.
                        </li>
                        <li>
                          <strong>M / Esc</strong> (or tap Menu): Open House
                          Rules, audio toggles, or return to Setup.
                        </li>
                      </ul>
                    </section>

                    <section aria-labelledby="pageshot-highlights-heading">
                      <h2
                        id="pageshot-highlights-heading"
                        className="font-stamp text-lg font-bold text-[#1E293B] leading-tight">
                        Key Highlights
                      </h2>
                      <ul className="mt-1 space-y-1 list-disc pl-4">
                        <li>
                          <strong>Modular 4-Variation Parts:</strong> 4 starter
                          styles each for Head, Body, Legs, Hands, and
                          Weapon—plus 4 unlockable bonus Heads (
                          <em>Cat, Robot, Ninja, Ghost</em>).
                        </li>
                        <li>
                          <strong>4 Weapons &amp; Comic Duels:</strong>{' '}
                          <em>Pistol, Katana, AK-47, and Gatling Gun</em>, each
                          with animated weapon-vs-weapon comic-panel kill
                          cutscenes.
                        </li>
                        <li>
                          <strong>16 Animated Sticker Emotes:</strong> Collect
                          and equip a 6-slot loadout in the Emote Deck.
                        </li>
                        <li>
                          <strong>Spiral Notebook Hub:</strong> Page-turning
                          hub for Daily Homework, Weekly Projects, Sticker
                          Badges (<em>Cadet → Headmaster</em>), and the free
                          cosmetic-only Stationery Shop.
                        </li>
                      </ul>
                    </section>

                    <section
                      aria-labelledby="pageshot-faq-heading"
                      className="flex flex-col gap-2">
                      <h2
                        id="pageshot-faq-heading"
                        className="font-stamp text-lg font-bold text-[#1E293B] leading-tight">
                        Frequently Asked Questions
                      </h2>
                      {PAGE_SHOT_FAQ.map((item) => (
                        <div
                          key={item.question}
                          className="rounded-lg bg-[#FDF8EC] border border-[#231F20]/20 p-2">
                          <h3 className="font-bold text-[#1E293B] leading-snug">
                            {item.question}
                          </h3>
                          <p className="mt-0.5 text-[#475569] leading-snug">
                            {item.answer}
                          </p>
                        </div>
                      ))}
                    </section>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== ENLARGED IN-MATCH MENU DRAWER + MY NUMBERS EDITOR ==================== */}
      {pendingShot && gameState.status === 'PLAYING' && (
        <MenuOverlay tone="danger" zIndex={72} autoFocus={true}>
          <div className="w-full max-w-sm mx-auto bg-[#FDF8EC] border-[3px] border-[#231F20] rounded-xl p-5 text-center shadow-[5px_5px_0px_#231F20]">
            <h2 className="font-stamp text-2xl font-bold text-[#1E293B]">Erase this fighter?</h2>
            <p className="mt-2 text-sm font-bold text-[#475569]">
              {competitors[pendingShot.rivalCompIdx]?.name} · Box #{competitors[pendingShot.rivalCompIdx]?.boxes[pendingShot.boxIdx]?.digit}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPendingShot(null)} className="min-h-[48px] rounded-xl border-2 border-[#231F20] bg-white font-bold">Cancel</button>
              <button type="button" onClick={() => {
                if (selectedShooterBox !== null) executeShot(0, selectedShooterBox, pendingShot.rivalCompIdx, pendingShot.boxIdx);
                setPendingShot(null);
              }} className="min-h-[48px] rounded-xl border-2 border-[#231F20] bg-[#DC2626] text-white font-bold">Erase</button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <MenuOverlay
          layout="fill"
          tone="neutral"
          zIndex={40}
          backdropClassName="bg-black/55 backdrop-blur-[2px]">
          <div className="min-h-full w-full flex flex-col items-center p-2 sm:p-4">
            <div className="m-auto relative w-[min(94vw,660px)] max-h-[calc(100dvh-16px)]">
              {/* Subtle Left Spiral Rings matching the open-notebook aesthetic */}
              <div
                className="pointer-events-none select-none absolute -left-[10px] inset-y-6 w-[20px] flex flex-col justify-evenly z-20 [@media(max-height:450px)]:hidden"
                aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((ring) => (
                  <div
                    key={ring}
                    className="relative w-[20px] h-[11px] rounded-full bg-[#33383C] shadow-[0_2px_3px_rgba(30,20,10,0.3)] shrink-0">
                    <span className="absolute top-[1.5px] left-[3px] right-[3px] h-[2px] rounded-full bg-[#6D767C]" />
                  </div>
                ))}
              </div>

              <div
                className={`relative w-full max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto ${paperStyleClass} pageshot-notebook-sheet flex flex-col gap-3 [@media(max-height:450px)]:gap-2 pl-9 sm:pl-12 pr-3.5 sm:pr-6 py-4 sm:py-5 [@media(max-height:450px)]:py-3 text-[#1E293B]`}>
                {/* Header Row */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#231F20]/20 pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Settings
                      size={22}
                      className="text-[#D85A30] shrink-0"
                    />
                    <h2 className="font-stamp text-3xl sm:text-[36px] [@media(max-height:450px)]:text-2xl font-bold text-[#1E293B] leading-none">
                      Game Menu
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsGameMenuOpen(false);
                    }}
                    aria-label="Close Game Menu"
                    className="shrink-0 min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-[#FBE98A] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] inline-flex items-center justify-center text-[#1E293B] cursor-pointer">
                    <X size={20} />
                  </button>
                </div>

                {/* ONLY Resume is full-width */}
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsGameMenuOpen(false);
                  }}
                  className="w-full min-h-[50px] [@media(max-height:450px)]:min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D85A30] text-white border-[2.5px] border-[#231F20] shadow-[3px_3px_0px_#231F20] hover:bg-[#C24921] active:translate-y-0.5 font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer">
                  <Play size={19} className="fill-white" />
                  <span>Resume Duel</span>
                </button>

                {/* MY NUMBERS 4-Box Digit Editor (Dirty Draft State — Applies on Restart) */}
                <section className="w-full rounded-xl bg-white/95 border-2 border-[#231F20]/80 shadow-[2px_3px_0px_rgba(35,31,32,0.16)] p-3 flex flex-col gap-2.5">
                  <FourNumberPicker
                    compact
                    digits={menuDraftDigits}
                    inkHex={activePickerInkHex}
                    inkGradient={activeSpecialInkDef?.cssGradient}
                    inkSoftBg={activePickerSoftBg}
                    label="My Numbers"
                    note="Applies on restart"
                    onChange={setMenuDraftDigits}
                  />

                  {menuDigitsDirty && (
                    <div className="w-full pt-2 border-t-2 border-dashed border-[#D85A30]/40 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleApplyMenuDigitsAndRestart}
                        className="flex-1 min-w-[180px] min-h-[48px] px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#231F20] shadow-[3px_3px_0px_#231F20] active:translate-y-0.5 font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                        <RotateCw size={17} />
                        <span>Apply &amp; Restart Duel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setMenuDraftDigits([...liveMatchDigits]);
                        }}
                        className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#FDF8EC] hover:bg-slate-200 text-[#1E293B] border-2 border-[#231F20]/70 font-bold text-xs sm:text-sm cursor-pointer">
                        Reset Draft
                      </button>
                    </div>
                  )}
                </section>

                {/* House Rules & Match Settings (Larger Tactile Toggles) */}
                <section className="w-full rounded-xl bg-white/95 border-2 border-[#231F20]/80 shadow-[2px_3px_0px_rgba(35,31,32,0.16)] p-3 flex flex-col gap-2 text-xs sm:text-sm">
                  <div className="font-bold text-[#334155] border-b border-slate-200 pb-1 flex items-center justify-between">
                    <span>House Rules (Saved)</span>
                    <span className="text-[11px] font-normal text-[#64748B]">
                      Updates immediately
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRules((r) => ({...r, shareRoll: !r.shareRoll}));
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 font-bold text-left flex items-center justify-between gap-2 leading-tight cursor-pointer ${
                        rules.shareRoll
                          ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                          : 'bg-[#FDF8EC] border-[#231F20]/40 text-[#334155]'
                      }`}>
                      <span className="flex flex-col">
                        <span>Share Roll</span>
                        <span className="text-[10px] font-normal opacity-80">
                          {rules.shareRoll
                            ? 'All owners of digit draw'
                            : 'Active player only'}
                        </span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          rules.shareRoll
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-600 border-slate-400'
                        }`}>
                        {rules.shareRoll ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRules((r) => ({
                          ...r,
                          restAfterShot: !r.restAfterShot,
                        }));
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 font-bold text-left flex items-center justify-between gap-2 leading-tight cursor-pointer ${
                        rules.restAfterShot
                          ? 'bg-amber-100 border-amber-600 text-amber-950'
                          : 'bg-[#FDF8EC] border-[#231F20]/40 text-[#334155]'
                      }`}>
                      <span className="flex flex-col">
                        <span>Rest After Shot</span>
                        <span className="text-[10px] font-normal opacity-80">
                          {rules.restAfterShot
                            ? 'Skip turn after firing'
                            : 'No cooldown turn'}
                        </span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          rules.restAfterShot
                            ? 'bg-amber-600 text-white border-amber-700'
                            : 'bg-white text-slate-600 border-slate-400'
                        }`}>
                        {rules.restAfterShot ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRules((r) => ({
                          ...r,
                          reloadScope:
                            r.reloadScope === 'box' ? 'player' : 'box',
                        }));
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#231F20]/40 bg-[#FDF8EC] hover:bg-[#FEF9C3] text-[#1E293B] font-bold text-left flex items-center justify-between gap-2 cursor-pointer">
                      <span>Reload Scope</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-white border border-[#231F20]/40">
                        {rules.reloadScope === 'box' ? 'Per Box' : 'Per Player'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRules((r) => ({
                          ...r,
                          cutsceneMode:
                            r.cutsceneMode === 'full' ? 'fast' : 'full',
                        }));
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 font-bold text-left flex items-center justify-between gap-2 cursor-pointer ${
                        rules.cutsceneMode === 'full'
                          ? 'bg-[#FBE98A]/75 border-[#231F20] text-[#1E293B]'
                          : 'bg-sky-100 border-sky-600 text-sky-950'
                      }`}>
                      <span>Cutscenes</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-white border border-[#231F20]/40">
                        {rules.cutsceneMode === 'full' ? 'Full' : 'Fast'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMuteRivals}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 font-bold text-left flex items-center justify-between gap-2 cursor-pointer ${
                        rivalEmotesMuted
                          ? 'bg-slate-200 border-slate-400 text-slate-700'
                          : 'bg-[#FEF2F2] border-[#DC2626]/60 text-[#7F1D1D]'
                      }`}>
                      <span>Rival Emotes</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-white border border-[#231F20]/40">
                        {rivalEmotesMuted ? 'Muted' : 'On'}
                      </span>
                    </button>

                    {/* Kills to Win Stepper (2–5) */}
                    <div className="min-h-[48px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border-2 border-[#231F20]/45 bg-[#FDF8EC]">
                      <span className="font-bold text-[#1E293B]">
                        Kills to Win
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setRules((r) => ({
                              ...r,
                              killsToWin: Math.max(2, r.killsToWin - 1),
                            }));
                          }}
                          disabled={rules.killsToWin <= 2}
                          aria-label="Decrease kills to win"
                          className="w-9 h-9 rounded-lg bg-white border-2 border-[#231F20] font-bold text-lg text-[#1E293B] hover:bg-[#FBE98A] disabled:opacity-40 cursor-pointer flex items-center justify-center leading-none">
                          −
                        </button>
                        <span className="font-stamp text-2xl font-bold text-[#D85A30] min-w-[24px] text-center leading-none">
                          {rules.killsToWin}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setRules((r) => ({
                              ...r,
                              killsToWin: Math.min(5, r.killsToWin + 1),
                            }));
                          }}
                          disabled={rules.killsToWin >= 5}
                          aria-label="Increase kills to win"
                          className="w-9 h-9 rounded-lg bg-white border-2 border-[#231F20] font-bold text-lg text-[#1E293B] hover:bg-[#FBE98A] disabled:opacity-40 cursor-pointer flex items-center justify-center leading-none">
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Secondary Actions Grid (Audio, Assist, Notebook, Rules) */}
                <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = gameAudio.toggleMute();
                      setSfxMuted(next);
                      if (!next) gameAudio.playCrispClick();
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-white text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-[#FBE98A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    {sfxMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    <span>SFX: {sfxMuted ? 'Off' : 'On'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setMusicMuted((prev) => !prev);
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-white text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-[#FBE98A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    {musicMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    <span>Music: {musicMuted ? 'Off' : 'On'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setAssistOn((prev) => !prev);
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-white text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-[#FBE98A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    <Shield size={16} />
                    <span>Assist: {assistOn ? 'On' : 'Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsGameMenuOpen(false);
                      openNotebookHub('homework');
                    }}
                    className="relative min-h-[48px] px-3 py-2 rounded-xl bg-[#DBEAFE] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-[#BFDBFE] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    {profile.hasUnseenBadge && (
                      <span
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#D85A30] border-2 border-white animate-pulse"
                        aria-hidden="true"
                      />
                    )}
                    <Star size={16} className="text-amber-500 fill-amber-400" />
                    <span>Notebook</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsHowToPlayOpen(true);
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-[#FBE98A] text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-[#FDE047] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    <HelpCircle size={16} />
                    <span>How to Play</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsGameMenuOpen(false);
                      startRun(
                        gameStateRef.current.level,
                        levelStartScoreRef.current,
                      );
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-white text-[#1E293B] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    <RotateCw size={16} />
                    <span>Try Level Again</span>
                  </button>
                </div>

                {/* Return to Menu Button */}
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    returnToSetup();
                  }}
                  className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-white text-[#DC2626] border-2 border-[#231F20] shadow-[2px_2px_0px_#231F20] hover:bg-red-50 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer">
                  <Home size={17} />
                  <span>Return to Menu</span>
                </button>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== HOW TO PLAY OVERLAY (Stacks over Game Menu / Start) ==================== */}
      {isHowToPlayOpen && (
        <MenuOverlay
          tone="neutral"
          zIndex={50}
          backdropClassName="bg-black/85">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto flex flex-col items-center bg-[#FDF8EC] text-[#1E293B] border-[3px] border-[#2B2B2B] rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[6px_6px_0px_#2B2B2B]">
            <h2 className="font-stamp text-3xl [@media(max-height:450px)]:text-2xl font-bold text-[#1E293B] leading-tight">
              How to Play
            </h2>

            <ol className="w-full flex flex-col gap-1.5 text-xs sm:text-sm text-[#1E293B] bg-white border-2 border-[#2B2B2B]/50 rounded-xl p-3">
              <li>
                <span className="font-bold text-[#D85A30]">1. Flip Book:</span>{' '}
                Tap the closed hardcover textbook (or press Flip Book /
                Space) to swing it open to a random page (10–999). Its last
                digit gets circled in ink right on the open pages!
              </li>
              <li>
                <span className="font-bold text-[#1D4ED8]">
                  2. Sketch &amp; Style 6 Parts:
                </span>{' '}
                When your box matches, draw{' '}
                <b>{STAGE_NAMES.slice(1).join(' → ')}</b> — choosing from{' '}
                <b>4 hand-sketched styles</b> for every Head, Body, Leg, Hand,
                and Weapon (Pistol, Katana, AK-47, Gatling Gun)! (Optional:
                toggle Share Roll in Menu.)
              </li>
              <li>
                <span className="font-bold text-[#D85A30]">
                  3. Shoot &amp; Erase:
                </span>{' '}
                When a box reaches <b>6/6 (Bullet)</b>, it glows orange. Tap any
                rival box to fire an ink bullet, erase it clean to 0/6, and
                score <b>+1 Knockout</b>!
              </li>
              <li>
                <span className="font-bold text-[#16A34A]">
                  4. Escalating Reload:
                </span>{' '}
                After shooting, your gun drops to 5/6. Reloading its 2nd bullet
                needs 2 matching hits, 3rd needs 3 hits — watch the reload pips!
              </li>
            </ol>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-[#2B2B2B] text-[#FDF8EC] border-2 border-[#2B2B2B] hover:bg-[#1E293B] font-bold text-base flex items-center justify-center gap-2">
              <ArrowLeft size={18} />
              <span>Close</span>
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== VICTORY GOLD STAR STAMP OVERLAY ==================== */}
      {gameState.status === 'VICTORY' && (
        <MenuOverlay tone="victory" zIndex={45}>
          <div className="relative w-full max-w-md">
            {/* Post-Match Floating Comic Speech Bubbles (pointer-events-none, high z-index) */}
            {rivalBubble && (
              <EmoteSpeechBubble
                bubble={rivalBubble}
                tailPosition="bottom-right"
                className="absolute -top-3 right-1 sm:-right-10 z-[60]"
              />
            )}
            {playerBubble && (
              <EmoteSpeechBubble
                bubble={playerBubble}
                tailPosition="bottom-left"
                className="absolute bottom-14 sm:bottom-16 left-1 sm:-left-10 z-[60]"
              />
            )}

            {/* Post-Match Quick Emote Tray */}
            <QuickEmoteTray
              isOpen={isEmoteTrayOpen}
              equippedEmotes={profile.equippedEmotes}
              cooldownProgress={playerEmoteCooldown}
              rivalEmotesMuted={rivalEmotesMuted}
              onSelectEmote={handleSendPlayerEmote}
              onToggleMuteRivals={handleToggleMuteRivals}
              onClose={() => setIsEmoteTrayOpen(false)}
              positionClassName="bottom-16 [@media(max-height:450px)]:bottom-14 inset-x-0 mx-auto z-[65]"
            />

            <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto flex flex-col items-center bg-[#FDF8EC] text-[#1E293B] border-[3px] border-[#2B2B2B] rounded-xl p-4 sm:p-5 [@media(max-height:450px)]:p-3 gap-2.5 [@media(max-height:450px)]:gap-1.5 shadow-[6px_6px_0px_#2B2B2B]">
              <div className="flex items-center justify-center gap-2">
                <WinStampGraphic
                  stampId={profile.equipped.stamp}
                  hasGoldStarAsset={Boolean(assets['gold_star_stamp'])}
                  goldStarAspect={goldStarAspect}
                  sizePx={66}
                  className="pageshot-stamp-slam [@media(max-height:450px)]:w-11"
                />
                <div className="text-left">
                  <h2 className="font-stamp text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#16A34A] leading-tight">
                    {profile.equipped.stamp === 'stamp_topper'
                      ? 'TOPPER WIN!'
                      : profile.equipped.stamp === 'stamp_medal'
                        ? 'HONOR WIN!'
                        : 'GOLD STAR WIN!'}
                  </h2>
                  <p className="text-xs sm:text-sm font-bold text-[#475569]">
                    {winnerName} ruled the notebook!
                  </p>
                  {challengeBeaten && (
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-[#FEF9C3] border-2 border-[#16A34A] text-[10px] sm:text-[11px] font-bold text-[#15803D] -rotate-2">
                      CHALLENGE BEATEN! (+25 Ink)
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full grid grid-cols-3 gap-2 bg-white border-2 border-[#2B2B2B]/50 rounded-xl p-2 [@media(max-height:450px)]:p-1.5 text-center">
                <div>
                  <div className="text-[10px] font-bold text-[#64748B]">
                    SCORE
                  </div>
                  <div className="text-base font-bold text-[#1E293B]">
                    {gameState.score}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#64748B]">
                    KNOCKOUTS
                  </div>
                  <div className="text-base font-bold text-[#D85A30]">
                    {matchStats.humanKills}/{rules.killsToWin}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#64748B]">
                    STREAK
                  </div>
                  <div className="text-base font-bold text-[#16A34A]">
                    {stats.winStreak}
                  </div>
                </div>
              </div>

              {/* Compact Post-Match Reward Summary Card */}
              {lastRewardReport && (
                <div className="w-full rounded-xl bg-[#FFFDF5] border-2 border-[#2B2B2B]/70 p-2.5 flex flex-col gap-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-[#1E293B] inline-flex items-center gap-1">
                      <Trophy size={13} className="text-amber-500" />
                      {getRankForScore(lastRewardReport.newScore).label}
                      {lastRewardReport.rankedUp && (
                        <span className="px-1.5 py-[1px] rounded-full bg-[#D85A30] text-white text-[9px] font-bold">
                          RANK UP!
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-[11px] flex items-center gap-2">
                      <span className="text-[#1D4ED8]">
                        +{lastRewardReport.inkEarned} Ink
                      </span>
                      {lastRewardReport.starsEarned > 0 && (
                        <span className="text-amber-600">
                          +{lastRewardReport.starsEarned}★
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden border border-[#2B2B2B]/20">
                    <div
                      className="h-full bg-gradient-to-r from-[#D85A30] to-[#F59E0B]"
                      style={{
                        width: `${getRankProgressPct(lastRewardReport.newScore)}%`,
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-2 text-[10px] text-[#475569]">
                    <span>Base +{lastRewardReport.scoreBreakdown.base}</span>
                    <span>Kills +{lastRewardReport.scoreBreakdown.kills}</span>
                    <span>Parts +{lastRewardReport.scoreBreakdown.parts}</span>
                    <span>Result +{lastRewardReport.scoreBreakdown.result}</span>
                    {lastRewardReport.scoreBreakdown.speed > 0 && (
                      <span>Speed +{lastRewardReport.scoreBreakdown.speed}</span>
                    )}
                  </div>
                  {lastRewardReport.newCompletions.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200">
                      {lastRewardReport.newCompletions.map((c, idx) => (
                        <span
                          key={`${c.kind}-${idx}`}
                          className="px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-400 text-[10px] font-bold text-amber-950">
                          {c.label} ({c.rewardText})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    resetGame();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#16A34A] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#15803D] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                  <RotateCw size={17} className="shrink-0" />
                  <span className="whitespace-nowrap">{setup.mode === 'local' ? 'REMATCH · SWAP START' : 'PLAY AGAIN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsEmoteTrayOpen(false);
                    setIsShareCardOpen(true);
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#DBEAFE] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#BFDBFE] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span className="whitespace-nowrap">Share Card</span>
                </button>
                <EmoteTriggerButton
                  isOpen={isEmoteTrayOpen}
                  cooldownProgress={playerEmoteCooldown}
                  showKeyHint={!showTouchControls}
                  label="Emotes"
                  className="w-full min-h-[48px]"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsEmoteTrayOpen((prev) => !prev);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    returnToSetup();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#FBE98A] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] hover:bg-[#FDE047] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                  <Settings size={16} className="shrink-0" />
                  <span className="whitespace-nowrap">BACK TO MENU</span>
                </button>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== GAME OVER / DEFEAT OVERLAY ==================== */}
      {gameState.status === 'GAME_OVER' && (
        <MenuOverlay tone="danger" zIndex={45}>
          <div className="relative w-full max-w-md">
            {/* Post-Match Floating Comic Speech Bubbles (pointer-events-none, high z-index) */}
            {rivalBubble && (
              <EmoteSpeechBubble
                bubble={rivalBubble}
                tailPosition="bottom-right"
                className="absolute -top-3 right-1 sm:-right-10 z-[60]"
              />
            )}
            {playerBubble && (
              <EmoteSpeechBubble
                bubble={playerBubble}
                tailPosition="bottom-left"
                className="absolute bottom-14 sm:bottom-16 left-1 sm:-left-10 z-[60]"
              />
            )}

            {/* Post-Match Quick Emote Tray */}
            <QuickEmoteTray
              isOpen={isEmoteTrayOpen}
              equippedEmotes={profile.equippedEmotes}
              cooldownProgress={playerEmoteCooldown}
              rivalEmotesMuted={rivalEmotesMuted}
              onSelectEmote={handleSendPlayerEmote}
              onToggleMuteRivals={handleToggleMuteRivals}
              onClose={() => setIsEmoteTrayOpen(false)}
              positionClassName="bottom-16 [@media(max-height:450px)]:bottom-14 inset-x-0 mx-auto z-[65]"
            />

            <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto touch-auto flex flex-col items-center bg-[#FDF8EC] text-[#1E293B] border-[3px] border-[#2B2B2B] rounded-xl p-4 sm:p-5 [@media(max-height:450px)]:p-3 gap-2.5 [@media(max-height:450px)]:gap-1.5 shadow-[6px_6px_0px_#2B2B2B]">
              <div className="flex items-center justify-center gap-2">
                {assets['eraser_prop'] && (
                  <img
                    src={ASSETS_MANIFEST.eraser_prop}
                    alt="Pink and blue rubber eraser"
                    style={{
                      width: '58px',
                      aspectRatio: `${eraserAspect}`,
                    }}
                    className="-rotate-12 drop-shadow-sm [@media(max-height:450px)]:hidden"
                  />
                )}
                <div className="text-center">
                  <h2 className="font-stamp text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-[#DC2626] leading-tight">
                    ERASED!
                  </h2>
                  <p className="text-xs sm:text-sm font-bold text-[#475569]">
                    {winnerName} reached {rules.killsToWin} knockouts first.
                  </p>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-2 bg-white border-2 border-[#2B2B2B]/50 rounded-xl p-2 [@media(max-height:450px)]:p-1.5 text-center">
                <div>
                  <div className="text-[10px] font-bold text-[#64748B]">
                    FINAL SCORE
                  </div>
                  <div className="text-base font-bold text-[#1E293B]">
                    {gameState.score}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#64748B]">
                    YOUR KOs
                  </div>
                  <div className="text-base font-bold text-[#D85A30]">
                    {matchStats.humanKills}/{rules.killsToWin}
                  </div>
                </div>
              </div>

              {/* Compact Post-Match Reward Summary Card */}
              {lastRewardReport && (
                <div className="w-full rounded-xl bg-[#FFFDF5] border-2 border-[#2B2B2B]/70 p-2.5 flex flex-col gap-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-[#1E293B] inline-flex items-center gap-1">
                      <Trophy size={13} className="text-amber-500" />
                      {getRankForScore(lastRewardReport.newScore).label}
                      {lastRewardReport.rankedUp && (
                        <span className="px-1.5 py-[1px] rounded-full bg-[#D85A30] text-white text-[9px] font-bold">
                          RANK UP!
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-[11px] flex items-center gap-2">
                      <span className="text-[#1D4ED8]">
                        +{lastRewardReport.inkEarned} Ink
                      </span>
                      {lastRewardReport.starsEarned > 0 && (
                        <span className="text-amber-600">
                          +{lastRewardReport.starsEarned}★
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden border border-[#2B2B2B]/20">
                    <div
                      className="h-full bg-gradient-to-r from-[#D85A30] to-[#F59E0B]"
                      style={{
                        width: `${getRankProgressPct(lastRewardReport.newScore)}%`,
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-2 text-[10px] text-[#475569]">
                    <span>Base +{lastRewardReport.scoreBreakdown.base}</span>
                    <span>Kills +{lastRewardReport.scoreBreakdown.kills}</span>
                    <span>Parts +{lastRewardReport.scoreBreakdown.parts}</span>
                  </div>
                  {lastRewardReport.newCompletions.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200">
                      {lastRewardReport.newCompletions.map((c, idx) => (
                        <span
                          key={`${c.kind}-${idx}`}
                          className="px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-400 text-[10px] font-bold text-amber-950">
                          {c.label} ({c.rewardText})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    resetGame();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#D85A30] text-white border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#C24921] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                  <RotateCw size={17} className="shrink-0" />
                  <span className="whitespace-nowrap">{setup.mode === 'local' ? 'REMATCH · SWAP START' : 'TRY AGAIN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsEmoteTrayOpen(false);
                    setIsShareCardOpen(true);
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#DBEAFE] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] hover:bg-[#BFDBFE] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span className="whitespace-nowrap">Share Card</span>
                </button>
                <EmoteTriggerButton
                  isOpen={isEmoteTrayOpen}
                  cooldownProgress={playerEmoteCooldown}
                  showKeyHint={!showTouchControls}
                  label="Emotes"
                  className="w-full min-h-[48px]"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsEmoteTrayOpen((prev) => !prev);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    returnToSetup();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-[#FBE98A] text-[#1E293B] border-2 border-[#2B2B2B] shadow-[2px_2px_0px_#2B2B2B] hover:bg-[#FDE047] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                  <Settings size={16} className="shrink-0" />
                  <span className="whitespace-nowrap">BACK TO MENU</span>
                </button>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== TORN-NOTEBOOK SHARE SCORE CARD MODAL ==================== */}
      {isShareCardOpen && scoreCardData && (
        <ShareCardModal
          data={scoreCardData}
          paperStyleClass={paperStyleClass}
          onClose={() => setIsShareCardOpen(false)}
          onShareAction={handleShareAction}
          onPinToWall={() => {
            setIsShareCardOpen(false);
            setIsQuickPinOpen(true);
          }}
        />
      )}

      {/* Direct post-match Pin to Last Bench Wall wizard (jumps straight to Camera & Filters!) */}
      {isQuickPinOpen && (
        <PinCardModal
          profile={null}
          fallbackNickname={setup.playerName}
          fallbackInkHex={activePickerInkHex}
          fallbackRank={getRankForScore(profile.duelScore).label}
          initialStep={quickPinMatch ? 2 : 1}
          preselectedMatch={quickPinMatch}
          onClose={() => setIsQuickPinOpen(false)}
          onPosted={() => {
            setIsQuickPinOpen(false);
            setIsWallOpen(true);
          }}
          onOpenPrivacy={() => {
            setIsQuickPinOpen(false);
            setIsPrivacyOpen(true);
          }}
        />
      )}

      {/* ==================== NOTEBOOK HUB MODAL (Homework, Badges, Emote Deck, Shop) ==================== */}
      {isNotebookOpen && (
        <NotebookHubModal
          profile={profile}
          setupInkId={setup.inkId}
          deskThemeId={profile.equipped.desk}
          hadUnseenBadge={notebookHadUnseen}
          hasGoldStarAsset={Boolean(assets['gold_star_stamp'])}
          goldStarAspect={goldStarAspect}
          initialTab={notebookInitialTab}
          onClose={() => setIsNotebookOpen(false)}
          onBuyEmote={handleBuyEmote}
          onEquipEmote={handleEquipEmote}
          onBuyCosmetic={handleBuyCosmetic}
          onEquipCosmetic={handleEquipCosmetic}
        />
      )}

      {/* ==================== LAST BENCH WALL, PRIVACY & ADMIN MODERATION ==================== */}
      {isWallOpen && (
        <LastBenchWall
          fallbackNickname={setup.playerName}
          fallbackInkHex={activePickerInkHex}
          fallbackRank={getRankForScore(profile.duelScore).label}
          onClose={() => setIsWallOpen(false)}
          onChallengeNickname={() => {
            setIsWallOpen(false);
            setOnlineModeView('create');
          }}
        />
      )}

      {isAdminWallOpen && (
        <AdminWallPage
          onClose={() => {
            setIsAdminWallOpen(false);
            if (window.location.pathname.startsWith('/admin/wall')) {
              window.history.replaceState({}, '', '/');
            }
          }}
        />
      )}

      {isPrivacyOpen && (
        <PrivacyStub
          onClose={() => {
            setIsPrivacyOpen(false);
            if (window.location.pathname.startsWith('/privacy')) {
              window.history.replaceState({}, '', '/');
            }
          }}
        />
      )}

      {/* ==================== ONLINE FRIEND DUEL (WEBRTC / PEERJS) ==================== */}
      {onlineModeView !== null && (
        <OnlineDuelHost
          initialView={onlineModeView}
          initialJoinCode={initialRoomHash ?? ''}
          setup={setup}
          defaultRules={rules}
          paperStyleClass={paperStyleClass}
          hasClosedBookAsset={Boolean(assets['closed_book_prop'])}
          hasOpenBookAsset={Boolean(assets['open_book_prop'])}
          unlockedHeadVariants={unlockedHeadVariants}
          isPageVisible={isPageVisible}
          profile={profile}
          onProfileUpdate={(next) => {
            profileRef.current = next;
            setProfile(next);
          }}
          onClose={(notice) => {
            setOnlineModeView(null);
            if (notice) setOnlineNotice(notice);
          }}
        />
      )}

      {/* ==================== BOOK-OPENING INTRO LOADING CUTSCENE (Plays once on initial launch) ==================== */}
      {!introDone && !autoStartPending && (
        <BookOpeningIntro
          paperStyleClass={paperStyleClass}
          hasClosedBookAsset={Boolean(assets['closed_book_prop'])}
          onComplete={() => setIntroDone(true)}
        />
      )}
    </div>
  );
}
