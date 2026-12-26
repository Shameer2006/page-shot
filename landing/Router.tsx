import React, {useCallback, useEffect, useState} from 'react';
import App from '../App';
import {AdminWallPage} from '../wall/admin/AdminWallPage';
import {PrivacyStub} from '../wall/ui/PrivacyStub';
import {AboutPage} from './AboutPage';
import {BlogIndexPage} from './blog/BlogIndexPage';
import {BlogPostPage} from './blog/BlogPostPage';
import {getBlogPostBySlug} from './blog/posts';
import {BookCricketPage} from './BookCricketPage';
import {BookPageGamePillar} from './BookPageGamePillar';
import {DailyPage} from './DailyPage';
import {FaqPage} from './FaqPage';
import {HowToPlayPage} from './HowToPlayPage';
import {InfoPage} from './InfoPages';
import {LandingPage} from './LandingPage';
import {ModeLandingPage} from './ModeLandingPage';
import {NotFoundPage} from './NotFoundPage';
import {RulesPage} from './RulesPage';
import {normalizeRoutePath, usePageMeta} from './usePageMeta';

function getInitialPath(): string {
  if (typeof window === 'undefined') return '/';
  const {pathname, search, hash} = window.location;
  // Backwards compatibility: existing room invites (/#room=CODE) or challenge links (/?ch=...)
  // automatically redirect into /play without breaking old shared URLs.
  if (
    pathname === '/' &&
    (hash.includes('room=') || search.includes('ch=') || search.includes('autoplay'))
  ) {
    window.history.replaceState({}, '', `/play${search}${hash}`);
    return '/play';
  }
  return normalizeRoutePath(pathname);
}

export const Router: React.FC = () => {
  const [path, setPath] = useState<string>(getInitialPath);

  useEffect(() => {
    const onPopState = () => setPath(normalizeRoutePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep head metadata & clean canonical tags (stripping ?ref, ?mode, ?daily) synced
  usePageMeta(path);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
    setPath(normalizeRoutePath(url.pathname));
    window.scrollTo(0, 0);
  }, []);

  if (path === '/') {
    return <LandingPage onNavigate={navigate} />;
  }

  // Dedicated SEO landing pages for each play mode (unique copy + direct launch CTA)
  if (path === '/play/vs-cpu') {
    return <ModeLandingPage mode="cpu" onNavigate={navigate} />;
  }
  if (path === '/play/two-player') {
    return <ModeLandingPage mode="local" onNavigate={navigate} />;
  }
  if (path === '/play/online') {
    return <ModeLandingPage mode="online" onNavigate={navigate} />;
  }

  if (path === '/play') {
    return (
      <div
        style={{
          position: 'relative',
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
        }}>
        <App />
      </div>
    );
  }

  if (path === '/book-page-game') {
    return <BookPageGamePillar onNavigate={navigate} />;
  }
  if (path === '/how-to-play') {
    return <HowToPlayPage onNavigate={navigate} />;
  }
  if (path === '/rules') {
    return <RulesPage onNavigate={navigate} />;
  }
  if (path === '/book-cricket') {
    return <BookCricketPage onNavigate={navigate} />;
  }
  if (path === '/daily') {
    return <DailyPage onNavigate={navigate} />;
  }
  if (path === '/about') {
    return <AboutPage onNavigate={navigate} />;
  }
  if (path === '/faq') {
    return <FaqPage onNavigate={navigate} />;
  }
  if (path === '/blog') {
    return <BlogIndexPage onNavigate={navigate} />;
  }
  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    const post = getBlogPostBySlug(slug);
    if (post) {
      return <BlogPostPage post={post} onNavigate={navigate} />;
    }
    return <NotFoundPage onNavigate={navigate} />;
  }
  if (path === '/contact') {
    return <InfoPage kind="contact" onNavigate={navigate} />;
  }
  if (path === '/privacy') {
    return <PrivacyStub onClose={() => navigate('/')} />;
  }
  if (path === '/admin/wall') {
    return <AdminWallPage onClose={() => navigate('/')} />;
  }

  return <NotFoundPage onNavigate={navigate} />;
};
