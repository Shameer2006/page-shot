import React from 'react';
import {BLOG_POSTS} from './blog/posts';
import {GAME_TITLE, SKETCH_STAGES} from './config';
import {PageShell} from './PageShell';

export const BookPageGamePillar: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell onNavigate={onNavigate}>
      <article className="space-y-6">
        <p className="inline-block text-sm font-bold text-[#1D4ED8] bg-[#FBE98A] border-2 border-[#2B2B2B] rounded-full px-3 py-0.5">
          Complete Guide
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-[#1D4ED8]">
          The Page Number Game: Rules, How to Play &amp; Online Version
        </h1>
        <p className="text-lg sm:text-xl leading-relaxed text-[#2B2B2B]/90">
          Every school bench had a thick textbook and a torn notebook page. You picked four
          digits from 0 to 9, flipped to a random page, looked at the <strong>last digit</strong>,
          and drew your stick-figure fighter one stroke at a time. Whoever loaded a bullet
          first erased the rival&apos;s box.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="/play"
            onClick={(e) => nav(e, '/play')}
            className="min-h-[50px] px-7 rounded-[14px] bg-[#1D4ED8] text-white border-2 border-[#152047] shadow-[0_4px_0_#102F7C] font-bold text-xl inline-flex items-center">
            Play Online Now
          </a>
          <a
            href="/rules"
            onClick={(e) => nav(e, '/rules')}
            className="min-h-[50px] px-6 rounded-[14px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] shadow-[0_4px_0_#C9A626] font-bold text-xl inline-flex items-center">
            Printable Paper Sheet
          </a>
        </div>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.16)] p-5 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">Quick Rules</h2>
          <ol className="list-decimal list-inside space-y-2 text-lg leading-snug">
            <li>Each player chooses <strong>4 unique digits</strong> between 0 and 9.</li>
            <li>On your turn, flip a random page (10–999). Only the <strong>final digit</strong> counts.</li>
            <li>
              If that digit matches one of your 4 boxes, draw the next stage in order:
              <span className="flex flex-wrap gap-2 mt-2">
                {SKETCH_STAGES.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`px-2.5 py-0.5 rounded-full border-2 border-[#2B2B2B] text-sm font-bold ${
                      s.id === 'bullet' ? 'bg-[#D85A30] text-white' : 'bg-[#FDF8EC]'
                    }`}>
                    {idx + 1}. {s.label}
                  </span>
                ))}
              </span>
            </li>
            <li>When a fighter reaches stage 6 (Bullet), shoot any rival box to erase it (+1 KO).</li>
            <li>First player to <strong>3 knockouts</strong> wins the duel.</li>
          </ol>
        </section>

        <section className="rounded-2xl bg-[#FBE98A] border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.18)] p-5 space-y-2">
          <h2 className="text-2xl font-bold">Worked Example</h2>
          <p className="text-lg">
            Suppose your boxes are <strong>2, 5, 7, 9</strong> and box <strong>7</strong> already
            has Head and Body. You flip page <strong>247</strong>. Its last digit is{' '}
            <strong className="text-[#D85A30]">7</strong>, so box 7 draws its <strong>Legs</strong>!
            Once it reaches stage 6 (Bullet), you can tap it and erase any rival fighter.
          </p>
        </section>

        <section className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.16)] p-5 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">
            Choose How You Want to Play
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {title: 'Vs CPU', desc: 'Solo practice against Easy, Normal, or Hard AI.', href: '/play/vs-cpu'},
              {title: '2 on One Phone', desc: 'Pass-and-play beside a friend.', href: '/play/two-player'},
              {title: 'Online Room', desc: 'Browser-to-browser duel via 5-char code.', href: '/play/online'},
            ].map((m) => (
              <a
                key={m.href}
                href={m.href}
                onClick={(e) => nav(e, m.href)}
                className="rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] p-4 hover:bg-[#FBE98A] transition-colors">
                <h3 className="text-xl font-bold text-[#1D4ED8]">{m.title}</h3>
                <p className="text-sm text-[#2B2B2B]/85 mt-1">{m.desc}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">
              All Articles in This Series
            </h2>
            <a
              href="/blog"
              onClick={(e) => nav(e, '/blog')}
              className="text-base font-bold text-[#1D4ED8] hover:underline">
              Open Blog Index →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BLOG_POSTS.map((post) => (
              <a
                key={post.slug}
                href={`/blog/${post.slug}`}
                onClick={(e) => nav(e, `/blog/${post.slug}`)}
                className="rounded-xl bg-white border-2 border-[#2B2B2B] p-4 hover:border-[#1D4ED8] transition-colors">
                <div className="text-xs font-bold text-[#2B2B2B]/65">
                  {post.category} · {post.readTime}
                </div>
                <div className="text-lg font-bold text-[#1D4ED8] leading-snug mt-0.5">
                  {post.title} →
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">More Pages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {href: '/how-to-play', title: 'How to play in 2 minutes', sub: 'Step-by-step beginner walkthrough'},
              {href: '/rules', title: 'House rules & printable PDF', sub: 'Share Roll, Rest After Shot, Reload Scope'},
              {href: '/book-cricket', title: 'Book cricket vs page number duel', sub: 'Side-by-side comparison'},
              {href: '/daily', title: "Today's IST daily duel", sub: 'Shared seed challenge for everyone'},
              {href: '/faq', title: 'Frequently asked questions', sub: 'Online play, privacy, and reload rules'},
              {href: '/about', title: `About ${GAME_TITLE}`, sub: 'Why we preserved the notebook duel'},
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => nav(e, item.href)}
                className="rounded-xl bg-white border-2 border-[#2B2B2B] p-4 hover:border-[#1D4ED8] transition-colors">
                <div className="text-lg font-bold text-[#1D4ED8]">{item.title} →</div>
                <div className="text-sm text-[#2B2B2B]/80">{item.sub}</div>
              </a>
            ))}
          </div>
        </section>
      </article>
    </PageShell>
  );
};
