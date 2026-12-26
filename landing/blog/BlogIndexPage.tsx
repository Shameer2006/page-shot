import React, {useState} from 'react';
import {PageShell} from '../PageShell';
import {BLOG_POSTS, type BlogCategory} from './posts';

const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Guides',
  'Nostalgia',
  'Lists',
  'Strategy',
  'Dev Story',
];

export const BlogIndexPage: React.FC<{onNavigate: (path: string) => void}> = ({
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | BlogCategory>('All');
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const visiblePosts =
    activeCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === activeCategory);

  return (
    <PageShell onNavigate={onNavigate} maxWidthClass="max-w-[960px]">
      <div className="space-y-7">
        <div>
          <p className="inline-block text-sm font-bold text-[#1D4ED8] bg-[#FBE98A] border-2 border-[#2B2B2B] rounded-full px-3 py-0.5 mb-2">
            {BLOG_POSTS.length} Articles · Last Bench Notes
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8] leading-tight">
            Blog &amp; Guides
          </h1>
          <p className="text-lg sm:text-xl text-[#2B2B2B]/85 mt-2 max-w-[660px]">
            Rules, strategy, nostalgia, classroom game lists, maths breakdowns, and dev stories behind Last Bench Duel.
          </p>
        </div>

        {/* Featured Pillar Card */}
        <a
          href="/book-page-game"
          onClick={(e) => nav(e, '/book-page-game')}
          className="block rounded-2xl bg-[#FBE98A] border-[3px] border-[#2B2B2B] shadow-[5px_6px_0_rgba(43,43,43,0.18)] p-5 sm:p-6 hover:brightness-[1.03] transition">
          <div className="text-xs font-bold uppercase tracking-wide text-[#5B3A14] mb-1">
            ★ Pillar Guide
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D4ED8]">
            The Page Number Game: Rules, How to Play &amp; Online Version
          </h2>
          <p className="text-base sm:text-lg text-[#2B2B2B]/90 mt-1.5">
            Start here for the complete guide, worked example, printable paper sheet, and quick-play links.
          </p>
          <span className="inline-block mt-3 font-bold text-[#1D4ED8] underline underline-offset-4">
            Read the pillar guide →
          </span>
        </a>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter blog posts by category">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[40px] px-4 rounded-full border-2 border-[#2B2B2B] font-bold text-base cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white text-[#2B2B2B] hover:bg-[#FBE98A]'
                }`}>
                {cat}
              </button>
            );
          })}
        </div>

        {/* Post Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {visiblePosts.map((post, idx) => (
            <a
              key={post.slug}
              href={`/blog/${post.slug}`}
              onClick={(e) => nav(e, `/blog/${post.slug}`)}
              style={{transform: `rotate(${idx % 2 === 0 ? '-0.6deg' : '0.6deg'})`}}
              className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.16)] p-5 flex flex-col justify-between gap-3 hover:border-[#1D4ED8] hover:-translate-y-0.5 transition motion-reduce:transform-none">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDF8EC] border border-[#2B2B2B]">
                    {post.category}
                  </span>
                  <span className="text-[#2B2B2B]/65">{post.readTime}</span>
                </div>
                <h2 className="text-2xl font-bold text-[#1D4ED8] leading-snug">
                  {post.title}
                </h2>
                <p className="text-base text-[#2B2B2B]/85 leading-snug">
                  {post.excerpt}
                </p>
              </div>
              <span className="text-sm font-bold text-[#1D4ED8]">
                Read article →
              </span>
            </a>
          ))}
        </div>
      </div>
    </PageShell>
  );
};
