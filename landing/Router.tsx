import React, {useCallback, useEffect, useState} from 'react';
import App from '../App';
import {AdminWallPage} from '../wall/admin/AdminWallPage';
import {PrivacyStub} from '../wall/ui/PrivacyStub';
import {HowToPlayPage} from './HowToPlayPage';
import {InfoPage} from './InfoPages';
import {LandingPage} from './LandingPage';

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
  return pathname;
}

export const Router: React.FC = () => {
  const [path, setPath] = useState<string>(getInitialPath);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
    setPath(url.pathname);
    window.scrollTo(0, 0);
  }, []);

  if (path.startsWith('/play')) {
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

  if (path.startsWith('/how-to-play')) {
    return <HowToPlayPage onNavigate={navigate} />;
  }
  if (path.startsWith('/rules')) {
    return <InfoPage kind="rules" onNavigate={navigate} />;
  }
  if (path.startsWith('/blog')) {
    return <InfoPage kind="blog" onNavigate={navigate} />;
  }
  if (path.startsWith('/contact')) {
    return <InfoPage kind="contact" onNavigate={navigate} />;
  }
  if (path.startsWith('/privacy')) {
    return <PrivacyStub onClose={() => navigate('/')} />;
  }
  if (path.startsWith('/admin/wall')) {
    return <AdminWallPage onClose={() => navigate('/')} />;
  }

  return <LandingPage onNavigate={navigate} />;
};
