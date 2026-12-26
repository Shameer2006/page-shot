import React, {useEffect} from 'react';
import {SITE_URL} from '../config';
import {PageShell} from '../PageShell';
import {BLOG_POSTS, type BlogPost, type BlogSection} from './posts';

function renderSection(section: BlogSection, idx: number) {
  switch (section.type) {
    case 'h2':
      return (
        <h2 key={idx} className="text-2xl sm:text-3xl font-bold text-[#1D4ED8] pt-3">
          {section.text}
        </h2>
      );
    case 'p':
      return (
        <p key={idx} className="text-lg leading-relaxed text-[#2B2B2B]/90">
          {section.text}
        </p>
      );
    case 'ul':
      return (
        <ul key={idx} className="list-disc list-inside space-y-2 text-lg leading-relaxed pl-1">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={idx} className="list-decimal list-inside space-y-2 text-lg leading-relaxed pl-1">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case 'callout':
      return (
        <aside
          key={idx}
          className="rounded-2xl bg-[#FBE98A] border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.16)] p-4 sm:p-5 space-y-1">
          <div className="font-bold text-xl">{section.title}</div>
          <p className="text-base sm:text-lg leading-snug">{section.text}</p>
        </aside>
      );
    case 'table':
      return (
        <div
          key={idx}
          className="overflow-x-auto rounded-2xl border-[3px] border-[#2B2B2B] bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FBE98A] border-b-2 border-[#2B2B2B]">
                {section.headers.map((h) => (
                  <th key={h} className="p-3 font-bold text-base sm:text-lg">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-t border-dashed border-[#2B2B2B]/25">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3 text-base">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return null;
  }
}

export const BlogPostPage: React.FC<{
  post: BlogPost;
  onNavigate: (path: string) => void;
}> = ({post, onNavigate}) => {
  const nav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  // Inject Article JSON-LD for the active post
  useEffect(() => {
    const id = 'lbd-article-jsonld';
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
      author: {
        '@type': 'Organization',
        name: 'Last Bench Duel',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Last Bench Duel',
      },
    });
    return () => {
      script?.remove();
    };
  }, [post]);

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <PageShell onNavigate={onNavigate} maxWidthClass="max-w-[780px]">
      <article className="space-y-5">
        <nav aria-label="Breadcrumb" className="text-sm font-bold text-[#2B2B2B]/70 flex flex-wrap gap-1.5">
          <a href="/blog" onClick={(e) => nav(e, '/blog')} className="text-[#1D4ED8] hover:underline">
            ← All Blog Posts
          </a>
          <span>·</span>
          <span>{post.category}</span>
          <span>·</span>
          <span>{post.readTime}</span>
        </nav>

        <h1 className="text-4xl sm:text-5xl font-bold text-[#1D4ED8] leading-tight">
          {post.title}
        </h1>

        <p className="text-xl text-[#2B2B2B]/85 leading-snug border-l-4 border-[#1D4ED8] pl-4">
          {post.excerpt}
        </p>

        <div className="rounded-2xl bg-white border-[3px] border-[#2B2B2B] shadow-[4px_5px_0_rgba(43,43,43,0.14)] p-5 sm:p-7 space-y-4">
          {post.sections.map((section, idx) => renderSection(section, idx))}
        </div>

        {/* Internal links: Pillar + Play Now */}
        <section className="rounded-2xl bg-[#1D4ED8] text-white border-[3px] border-[#152047] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Ready to flip a page?</h2>
            <p className="text-white/90">
              Play solo, pass one phone, or share an online room code.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href="/play"
              onClick={(e) => nav(e, '/play')}
              className="min-h-[46px] px-6 rounded-[12px] bg-[#FBE98A] text-[#2B2B2B] border-2 border-[#2B2B2B] font-bold text-lg inline-flex items-center">
              Play now
            </a>
            <a
              href="/book-page-game"
              onClick={(e) => nav(e, '/book-page-game')}
              className="min-h-[46px] px-5 rounded-[12px] bg-white text-[#1D4ED8] border-2 border-[#2B2B2B] font-bold text-lg inline-flex items-center">
              Full Guide
            </a>
          </div>
        </section>

        {/* Related posts */}
        <section className="space-y-3 pt-2">
          <h2 className="text-2xl font-bold text-[#1D4ED8]">More from Last Bench Notes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map((r) => (
              <a
                key={r.slug}
                href={`/blog/${r.slug}`}
                onClick={(e) => nav(e, `/blog/${r.slug}`)}
                className="rounded-xl bg-white border-2 border-[#2B2B2B] p-3.5 hover:border-[#1D4ED8] transition-colors">
                <div className="text-xs font-bold text-[#2B2B2B]/65">{r.category}</div>
                <div className="text-base font-bold text-[#1D4ED8] leading-snug mt-1">
                  {r.title}
                </div>
              </a>
            ))}
          </div>
        </section>
      </article>
    </PageShell>
  );
};
