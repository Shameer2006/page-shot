import React from 'react';
import {PageShell} from './PageShell';

export type ModeRouteKey = 'cpu' | 'local' | 'online';

const MODE_COPY: Record<
  ModeRouteKey,
  {
    badge: string;
    title: string;
    intro: string;
    playHref: string;
    playLabel: string;
    highlights: Array<{title: string; desc: string}>;
    tipTitle: string;
    tipBody: string;
    altLinks: Array<{href: string; label: string}>;
  }
> = {
  cpu: {
    badge: 'Single Player',
    title: 'Play vs CPU',
    intro:
      'Take on 1 to 3 hand-sketched CPU rivals across Easy, Normal, and Hard difficulties. Ideal for testing weapon combos, learning the reload rhythm, and earning free Ink Drops on your own schedule.',
    playHref: '/play?mode=cpu',
    playLabel: 'Start vs CPU Match',
    highlights: [
      {title: '3 difficulty tiers', desc: 'Warm up on Easy or face sharp target selection on Hard.'},
      {title: '1 to 3 rivals', desc: 'Turn a quick duel into a chaotic four-corner notebook brawl.'},
      {title: 'Zero wait time', desc: 'Instant turns with smooth sketch and eraser animations.'},
    ],
    tipTitle: 'CPU Strategy Tip',
    tipBody:
      'Hard bots prioritize erasing your fighters closest to stage 6 (Bullet). Spreading digits evenly and saving your first shot for their highest-stage box flips close matches.',
    altLinks: [
      {href: '/play/two-player', label: 'Play 2 players on one phone'},
      {href: '/play/online', label: 'Challenge a friend online'},
    ],
  },
  local: {
    badge: 'Pass & Play',
    title: 'Two Players on One Phone',
    intro:
      'Slide the phone across the desk just like sharing a ruled notebook on the last bench. Both players choose their own name, ink color, and 4 unique digits, then trade flips until someone scores 3 knockouts.',
    playHref: '/play?mode=local',
    playLabel: 'Start 2-Player Match',
    highlights: [
      {title: 'Same-screen duel', desc: 'No internet needed once loaded—great for classrooms or travel.'},
      {title: 'Custom house rules', desc: 'Toggle Share Roll, Rest After Shot, and Reload Scope before starting.'},
      {title: 'Big touch targets', desc: 'Built for quick thumb flips on phones in portrait or landscape.'},
    ],
    tipTitle: 'House-Rule Idea',
    tipBody:
      'Turn on Share Roll for faster, higher-tension lunch-break duels where every page flip can advance boxes for both players at once.',
    altLinks: [
      {href: '/play/online', label: 'Not together? Play online'},
      {href: '/play/vs-cpu', label: 'Practice solo vs CPU'},
    ],
  },
  online: {
    badge: 'Direct WebRTC · No Account',
    title: 'Online Friend Duel',
    intro:
      'Generate a 5-character room code or share an invite link on WhatsApp. Your match runs directly browser-to-browser using PeerJS WebRTC with zero accounts, zero logins, and host-authoritative seeded page flips.',
    playHref: '/play?mode=online',
    playLabel: 'Create or Join Room',
    highlights: [
      {title: '5-character codes', desc: 'Avoids confusing letters like 0/O and 1/I for easy sharing.'},
      {title: 'Live sticker emotes', desc: 'Send quick notebook sticker reactions straight across the room.'},
      {title: 'Rematch with swap', desc: 'Agree to rematch and automatically swap who flips first.'},
    ],
    tipTitle: 'Connection Tip',
    tipBody:
      'Your friend can tap the shared /#room=CODE link directly to auto-fill the room code. If a strict mobile network blocks peer connections, try switching Wi-Fi/data.',
    altLinks: [
      {href: '/play/two-player', label: 'Play on one phone instead'},
      {href: '/faq', label: 'Read online mode FAQ'},
    ],
  },
};

export const ModeLandingPage: React.FC<{
  mode: ModeRouteKey;
  onNavigate: (path: string) => void;
}> = ({mode, onNavigate}) => {
  const copy = MODE_COPY[mode];
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <article className="space-y-6">
        <p className="inline-block text-sm font-bold text-[#1D4ED8] bg-[#FBE98A] border-2 border-[#2B2B2B] rounded-full px-3 py-0.5">
          {copy.badge}
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8] leading-tight">
          {copy.title}
        </h1>
        <p className="text-lg sm:text-xl leading-relaxed text-[#2B2B2B]/90">
          {copy.intro}
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={copy.playHref}
            onClick={(e) => nav(e, copy.playHref)}
            className="min-h-[52px] px-8 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_4px_0_#102F7C] font-bold text-xl inline-flex items-center">
            {copy.playLabel}
          </a>
          <a
            href="/rules"
            onClick={(e) => nav(e, '/rules')}
            className="min-h-[52px] px-6 rounded-[14px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] font-bold text-xl inline-flex items-center">
            Rules &amp; Sheet
          </a>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {copy.highlights.map((h) => (
            <div
              key={h.title}
              className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] p-4 shadow-[3px_4px_0_rgba(43,43,43,0.14)]">
              <h2 className="text-xl font-bold text-[#1D4ED8]">{h.title}</h2>
              <p className="text-sm text-[#2B2B2B]/85 mt-1">{h.desc}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-[#FBE98A] border-[3px] border-[#2B2B2B] p-5 space-y-1.5">
          <h2 className="text-2xl font-bold">{copy.tipTitle}</h2>
          <p className="text-lg">{copy.tipBody}</p>
        </section>

        <div className="flex flex-wrap gap-3">
          {copy.altLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => nav(e, link.href)}
              className="px-4 py-2 rounded-xl bg-white border-2 border-[#2B2B2B] font-bold text-[#1D4ED8] hover:bg-[#FDF8EC]">
              {link.label} →
            </a>
          ))}
        </div>
      </article>
    </PageShell>
  );
};
